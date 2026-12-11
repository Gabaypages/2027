import type {
  BudgetBundle,
  HgabDistrictsResponse,
  NepOverviewResponse,
  SenateDepartmentsResponse,
  SenateDistrictsResponse,
  SenateOverviewResponse,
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
  hgabDistricts: `${BUDGET_API_BASE}/api/v1/hgab/2027/districts?limit=300`,
} as const;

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
