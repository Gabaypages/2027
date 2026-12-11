import { parquetReadObjects } from 'hyparquet';
import { compressors } from 'hyparquet-compressors';
import type {
  BudgetBundle,
  DistrictDetailResponse,
  DistrictProjectsQuery,
  DistrictProjectsResponse,
  HgabDistrictsResponse,
  NepOverviewResponse,
  SenateDepartmentsResponse,
  SenateDistrictsResponse,
  SenateDpwhProjectRow,
  SenateOverviewResponse,
  SenateProjectStatus,
} from '../types/budget';

const BUDGET_API_BASE =
  (import.meta.env.VITE_BUDGET_API_BASE as string | undefined)?.replace(/\/$/, '') ||
  'https://budget.bettergov.ph';

const BUDGET_ASSETS_BASE =
  (import.meta.env.VITE_BUDGET_ASSETS_BASE as string | undefined)?.replace(/\/$/, '') ||
  'https://budget-assets.bettergov.ph';

export const BETTERGOV_ENDPOINTS = {
  nepOverview: `${BUDGET_API_BASE}/api/v1/nep/2027`,
  senateOverview: `${BUDGET_ASSETS_BASE}/senate/2027/overview.json`,
  senateDepartments: `${BUDGET_ASSETS_BASE}/senate/2027/departments.json`,
  senateDistricts: `${BUDGET_ASSETS_BASE}/senate/2027/districts.json`,
  senateDpwhProjectsParquet: `${BUDGET_ASSETS_BASE}/senate/2027/cr/dpwh/projects.parquet`,
  hgabDistricts: `${BUDGET_API_BASE}/api/v1/hgab/2027/districts?limit=300`,
} as const;

const districtDetailCache = new Map<string, DistrictDetailResponse>();
const officeProjectsCache = new Map<string, DistrictProjectsResponse>();
const MAX_PROJECTS_CACHE_ENTRIES = 60;

let senateDpwhIndexCache: Map<string, SenateDpwhProjectRow[]> | null = null;
let senateDpwhIndexPromise: Promise<Map<string, SenateDpwhProjectRow[]>> | null = null;

export function normalizeDpwhOfficeKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/^office:/, '')
    .replace(/\bdistrict engineering office\b/g, 'deo')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function getSenatePdfUrl(doc: string | null, page: number | null): string | null {
  if (!doc) return null;
  const base = `${BUDGET_ASSETS_BASE}/senate/2027/pdf/${encodeURIComponent(doc)}.pdf`;
  return page && page > 0 ? `${base}#page=${page}` : base;
}

function toNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'bigint') return Number(value);
  if (typeof value === 'number') return Number.isNaN(value) ? null : value;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function normalizeSenateStatus(raw: unknown): SenateProjectStatus {
  switch (String(raw ?? '').toLowerCase()) {
    case 'cut':
      return 'cut';
    case 'reduced':
      return 'reduced';
    case 'raised':
      return 'raised';
    case 'added':
      return 'added';
    case 'restored':
      return 'restored';
    case 'renamed':
      return 'renamed';
    case 'nep_only':
    case 'dropped':
      return 'nep_only';
    default:
      return 'unchanged';
  }
}

async function loadSenateDpwhProjectsIndex(): Promise<Map<string, SenateDpwhProjectRow[]>> {
  if (senateDpwhIndexCache) return senateDpwhIndexCache;
  if (senateDpwhIndexPromise) return senateDpwhIndexPromise;

  senateDpwhIndexPromise = (async () => {
    const response = await fetch(BETTERGOV_ENDPOINTS.senateDpwhProjectsParquet, {
      method: 'GET',
    });
    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status} while fetching Senate DPWH projects parquet`
      );
    }

    const buffer = await response.arrayBuffer();
    const rawRows = await parquetReadObjects({
      file: buffer,
      compressors,
      columns: [
        'house_id',
        'status',
        'listed',
        'title',
        'hb_title',
        'renamed',
        'region',
        'office',
        'program',
        'pap',
        'nep_php',
        'house_php',
        'senate_php',
        'change_php',
        'senate_doc',
        'senate_page',
        'house_page',
        'nep_page',
      ],
    });

    const byOffice = new Map<string, SenateDpwhProjectRow[]>();

    for (let i = 0; i < rawRows.length; i += 1) {
      const r = rawRows[i];
      const officeName = typeof r.office === 'string' ? r.office : '';
      if (!officeName) continue;

      const nepPhp = toNullableNumber(r.nep_php);
      const housePhp = toNullableNumber(r.house_php);
      const senatePhp = toNullableNumber(r.senate_php);
      const changePhp =
        toNullableNumber(r.change_php) ??
        (senatePhp !== null && housePhp !== null ? senatePhp - housePhp : null);

      const row: SenateDpwhProjectRow = {
        id:
          typeof r.house_id === 'string' && r.house_id
            ? `${r.house_id}-${i}`
            : `senate-dpwh-${i}`,
        status: normalizeSenateStatus(r.status),
        listed: Boolean(r.listed),
        title: typeof r.title === 'string' ? r.title : '',
        hbTitle: typeof r.hb_title === 'string' && r.hb_title ? r.hb_title : null,
        renamed: Boolean(r.renamed),
        region: typeof r.region === 'string' ? r.region : '',
        office: officeName,
        program: typeof r.program === 'string' ? r.program : '',
        pap: typeof r.pap === 'string' ? r.pap : '',
        nepPhp,
        housePhp,
        senatePhp,
        changePhp,
        isHouseInsertion: (nepPhp === null || nepPhp === 0) && (housePhp ?? 0) > 0,
        senateDoc: typeof r.senate_doc === 'string' && r.senate_doc ? r.senate_doc : null,
        senatePage: toNullableNumber(r.senate_page),
        housePage: toNullableNumber(r.house_page),
        nepPage: toNullableNumber(r.nep_page),
      };

      const key = normalizeDpwhOfficeKey(officeName);
      const bucket = byOffice.get(key);
      if (bucket) {
        bucket.push(row);
      } else {
        byOffice.set(key, [row]);
      }
    }

    senateDpwhIndexCache = byOffice;
    return byOffice;
  })().catch((err) => {
    senateDpwhIndexPromise = null;
    throw err;
  });

  return senateDpwhIndexPromise;
}

export async function fetchSenateDpwhProjectsForOffice(
  officeNames: string[]
): Promise<SenateDpwhProjectRow[]> {
  const index = await loadSenateDpwhProjectsIndex();
  for (const candidate of officeNames) {
    if (!candidate) continue;
    const hit = index.get(normalizeDpwhOfficeKey(candidate));
    if (hit) return hit;
  }
  return [];
}

export interface PangasinanSenateProjectsBundle {
  deoProjects: SenateDpwhProjectRow[];
  centralProjects: SenateDpwhProjectRow[];
  allProjects: SenateDpwhProjectRow[];
}

export async function fetchAllPangasinanSenateProjects(
  deoOfficeKeys: readonly string[],
  isCentralMatch: (row: SenateDpwhProjectRow) => boolean
): Promise<PangasinanSenateProjectsBundle> {
  const index = await loadSenateDpwhProjectsIndex();
  const deoProjects: SenateDpwhProjectRow[] = [];

  for (const key of deoOfficeKeys) {
    const rows = index.get(key);
    if (rows) deoProjects.push(...rows);
  }

  const centralAll = index.get('central office') ?? [];
  const centralProjects = centralAll.filter(isCentralMatch);

  return {
    deoProjects,
    centralProjects,
    allProjects: [...deoProjects, ...centralProjects],
  };
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} while fetching ${url}`);
  }

  return (await response.json()) as T;
}

export async function fetchAllBudgetData(signal?: AbortSignal): Promise<BudgetBundle> {
  const [nep, overview, departments, senateDistricts, hgabDistricts] = await Promise.all([
    fetchJson<NepOverviewResponse>(BETTERGOV_ENDPOINTS.nepOverview, signal),
    fetchJson<SenateOverviewResponse>(BETTERGOV_ENDPOINTS.senateOverview, signal),
    fetchJson<SenateDepartmentsResponse>(BETTERGOV_ENDPOINTS.senateDepartments, signal),
    fetchJson<SenateDistrictsResponse>(BETTERGOV_ENDPOINTS.senateDistricts, signal),
    fetchJson<HgabDistrictsResponse>(BETTERGOV_ENDPOINTS.hgabDistricts, signal),
  ]);

  return {
    nep,
    overview,
    departments,
    senateDistricts,
    hgabDistricts,
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchDistrictDetail(
  districtId: string,
  signal?: AbortSignal
): Promise<DistrictDetailResponse> {
  const cached = districtDetailCache.get(districtId);
  if (cached) return cached;

  const url = `${BUDGET_API_BASE}/api/v1/hgab/2027/districts/${encodeURIComponent(districtId)}`;
  const data = await fetchJson<DistrictDetailResponse>(url, signal);
  districtDetailCache.set(districtId, data);
  return data;
}

export async function fetchOfficeProjects(
  projectsApiPath: string,
  query: DistrictProjectsQuery = {},
  signal?: AbortSignal
): Promise<DistrictProjectsResponse> {
  const url = new URL(projectsApiPath, `${BUDGET_API_BASE}/`);

  if (query.q && query.q.trim()) {
    url.searchParams.set('q', query.q.trim());
  } else {
    url.searchParams.delete('q');
  }

  if (query.group && query.group !== 'all') {
    url.searchParams.set('group', query.group);
  } else {
    url.searchParams.delete('group');
  }

  if (query.sort) {
    url.searchParams.set('sort', query.sort);
  }
  if (query.order) {
    url.searchParams.set('order', query.order);
  }

  url.searchParams.set('limit', String(query.limit ?? 40));
  url.searchParams.set('offset', String(query.offset ?? 0));

  const requestUrl = url.toString();
  const cached = officeProjectsCache.get(requestUrl);
  if (cached) return cached;

  const data = await fetchJson<DistrictProjectsResponse>(requestUrl, signal);

  if (officeProjectsCache.size >= MAX_PROJECTS_CACHE_ENTRIES) {
    const oldestKey = officeProjectsCache.keys().next().value;
    if (oldestKey) officeProjectsCache.delete(oldestKey);
  }
  officeProjectsCache.set(requestUrl, data);
  return data;
}


