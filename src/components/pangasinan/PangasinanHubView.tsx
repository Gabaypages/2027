import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Info,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  isPangasinanCentralOfficeProject,
  PANGASINAN_DEO_KEYS,
  PANGASINAN_DISTRICTS_META,
  PANGASINAN_TOWNS,
} from '../../data/pangasinan';
import impeachmentDataRaw from '../../data/impeachment_votes_2026.json';
import {
  fetchAllPangasinanSenateProjects,
  getSenatePdfUrl,
  normalizeDpwhOfficeKey,
  type PangasinanSenateProjectsBundle,
} from '../../services/bettergov';
import type {
  BudgetBundle,
  HgabDistrictEntry,
  ImpeachmentDataset,
  SenateDistrictOfficeEntry,
  SenateDpwhProjectRow,
  SenateProjectStatus,
} from '../../types/budget';
import type { Language, SectorTopicId } from '../../types/ui';
import { formatPhpCompact, formatPhpExact } from '../../utils/format';
import { formatPhpSpoken, t } from '../../utils/i18n';

interface PangasinanHubViewProps {
  bundle: BudgetBundle;
  language: Language;
  onOpenDistrict: (districtId: string) => void;
  onOpenNational: () => void;
  onOpenNationalImpact: () => void;
  onOpenNationalSector: (sector: SectorTopicId) => void;
}

type ProjectScopeFilter =
  | 'all'
  | 'deo_only'
  | 'central_only'
  | 'pangasinan 1st deo'
  | 'pangasinan 2nd deo'
  | 'pangasinan 3rd deo'
  | 'pangasinan 4th deo';

type ProjectStatusFilter = 'all' | 'house_inserted' | SenateProjectStatus;
type ProjectSortKey = 'house' | 'senate' | 'change' | 'title';

const PAGE_SIZE = 20;
const impeachmentDataset = impeachmentDataRaw as ImpeachmentDataset;

export function PangasinanHubView({
  bundle,
  language,
  onOpenDistrict,
  onOpenNational,
  onOpenNationalImpact,
  onOpenNationalSector,
}: PangasinanHubViewProps) {

  const [projectsBundle, setProjectsBundle] =
    useState<PangasinanSenateProjectsBundle | null>(null);
  const [projectsLoading, setProjectsLoading] = useState<boolean>(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [scopeFilter, setScopeFilter] = useState<ProjectScopeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<ProjectStatusFilter>('all');
  const [projectSearch, setProjectSearch] = useState('');
  const [sortBy, setSortBy] = useState<ProjectSortKey>('house');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setProjectsLoading(true);
    setProjectsError(null);

    fetchAllPangasinanSenateProjects(
      PANGASINAN_DEO_KEYS,
      isPangasinanCentralOfficeProject
    )
      .then((res) => {
        if (cancelled) return;
        setProjectsBundle(res);
        setProjectsLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setProjectsError(
          err instanceof Error
            ? err.message
            : 'Unable to load Pangasinan FY2027 project list.'
        );
        setProjectsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  const senateOfficeMap = useMemo(() => {
    const map = new Map<string, SenateDistrictOfficeEntry>();
    for (const [officeName, entry] of Object.entries(
      bundle.senateDistricts.offices ?? {}
    )) {
      map.set(normalizeDpwhOfficeKey(officeName), entry);
    }
    return map;
  }, [bundle.senateDistricts.offices]);

  const hgabDistrictMap = useMemo(() => {
    const map = new Map<string, HgabDistrictEntry>();
    for (const d of bundle.hgabDistricts.data.districts) {
      if (d.id.startsWith('leg:pangasinan:')) {
        map.set(d.id, d);
      }
    }
    return map;
  }, [bundle.hgabDistricts.data.districts]);

  const impeachmentByDistrict = useMemo(() => {
    const map = new Map<string, (typeof impeachmentDataset.members)[number]>();
    for (const m of impeachmentDataset.members) {
      if (m.district_id?.startsWith('leg:pangasinan:')) {
        map.set(m.district_id, m);
      }
    }
    return map;
  }, []);

  // Aggregate unique DEO totals (4 DEOs — no double counting of shared 2nd & 3rd DEOs!)
  const deoAggregate = useMemo(() => {
    let nep = 0;
    let house = 0;
    let senate = 0;
    let rows = 0;
    let cutRows = 0;
    let cutPhp = 0;
    let insertedRows = 0;
    let insertedCutRows = 0;

    for (const key of PANGASINAN_DEO_KEYS) {
      const sOffice = senateOfficeMap.get(key);
      if (sOffice) {
        house += sOffice.house_php ?? 0;
        senate += sOffice.senate_php ?? 0;
        rows += sOffice.rows ?? 0;
        cutRows += sOffice.status?.cut?.rows ?? 0;
        cutPhp += sOffice.status?.cut?.house_php ?? 0;
        insertedRows += sOffice.inserted?.rows ?? 0;
        insertedCutRows += sOffice.inserted?.cut_rows ?? 0;
      }
    }

    // Grab DEO-level FY2027 NEP (named projects) once per unique DEO from hgabDistricts
    const seenDeos = new Set<string>();
    for (const meta of PANGASINAN_DISTRICTS_META) {
      if (seenDeos.has(meta.deoOfficeKey)) continue;
      seenDeos.add(meta.deoOfficeKey);
      const d = hgabDistrictMap.get(meta.id);
      nep += d?.fy2027_vs_proposal?.nep_php ?? 0;
    }

    return {
      nep,
      house,
      senate,
      rows,
      cutRows,
      cutPhp,
      insertedRows,
      insertedCutRows,
    };
  }, [hgabDistrictMap, senateOfficeMap]);

  const centralAggregate = useMemo(() => {
    const list = projectsBundle?.centralProjects ?? [];
    let nep = 0;
    let house = 0;
    let senate = 0;
    let cutRows = 0;
    for (const r of list) {
      nep += r.nepPhp ?? 0;
      house += r.housePhp ?? 0;
      senate += r.senatePhp ?? 0;
      if (r.status === 'cut') cutRows += 1;
    }
    return { count: list.length, nep, house, senate, cutRows };
  }, [projectsBundle]);

  // Base scope slice before status/search filters
  const scopedProjects = useMemo(() => {
    if (!projectsBundle) return [];
    let rows = projectsBundle.allProjects;

    if (scopeFilter === 'deo_only') {
      rows = projectsBundle.deoProjects;
    } else if (scopeFilter === 'central_only') {
      rows = projectsBundle.centralProjects;
    } else if (scopeFilter !== 'all') {
      rows = projectsBundle.deoProjects.filter(
        (r) => normalizeDpwhOfficeKey(r.office) === scopeFilter
      );
    }

    return rows;
  }, [projectsBundle, scopeFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<ProjectStatusFilter, number> = {
      all: scopedProjects.length,
      cut: 0,
      reduced: 0,
      raised: 0,
      renamed: 0,
      unchanged: 0,
      added: 0,
      restored: 0,
      nep_only: 0,
      house_inserted: 0,
    };

    for (const r of scopedProjects) {
      counts[r.status] = (counts[r.status] ?? 0) + 1;
      if (r.isHouseInsertion) counts.house_inserted += 1;
    }
    return counts;
  }, [scopedProjects]);

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    const list = scopedProjects.filter((r) => {
      if (statusFilter === 'house_inserted') {
        if (!r.isHouseInsertion) return false;
      } else if (statusFilter !== 'all' && r.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        (r.hbTitle && r.hbTitle.toLowerCase().includes(q)) ||
        r.office.toLowerCase().includes(q) ||
        r.program.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'senate') return (b.senatePhp ?? -1) - (a.senatePhp ?? -1);
      if (sortBy === 'change') {
        return Math.abs(b.changePhp ?? 0) - Math.abs(a.changePhp ?? 0);
      }
      return (b.housePhp ?? -1) - (a.housePhp ?? -1);
    });
    return sorted;
  }, [projectSearch, scopedProjects, sortBy, statusFilter]);

  const filteredSums = useMemo(() => {
    let nep = 0;
    let house = 0;
    let senate = 0;
    for (const r of filteredProjects) {
      nep += r.nepPhp ?? 0;
      house += r.housePhp ?? 0;
      senate += r.senatePhp ?? 0;
    }
    return { nep, house, senate };
  }, [filteredProjects]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStartIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedProjects = filteredProjects.slice(
    pageStartIdx,
    pageStartIdx + PAGE_SIZE
  );

  const statusMeta = (
    status: SenateProjectStatus
  ): { label: string; className: string } => {
    switch (status) {
      case 'cut':
        return {
          label: t(language, {
            fil: 'Tinanggal (₱0)',
            pag: 'Inikkat (₱0)',
            ceb: 'Gikuha (₱0)',
            ilo: 'Naikkat (₱0)',
            en: 'Cut to ₱0',
          }),
          className: 'border-rose-200 bg-rose-50 text-rose-800',
        };
      case 'reduced':
        return {
          label: t(language, {
            fil: 'Binawasan',
            pag: 'Inbawasan',
            ceb: 'Gikunhoran',
            ilo: 'Nakissayan',
            en: 'Reduced',
          }),
          className: 'border-amber-200 bg-amber-50 text-amber-900',
        };
      case 'raised':
        return {
          label: t(language, {
            fil: 'Dinagdagan',
            pag: 'Inaruman',
            ceb: 'Gidugangan',
            ilo: 'Nainayonan',
            en: 'Raised',
          }),
          className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
        };
      case 'added':
      case 'restored':
        return {
          label: t(language, {
            fil: 'Idinagdag ng Senado',
            pag: 'Inyarum na Senado',
            ceb: 'Gidugang sa Senado',
            ilo: 'Innayon ti Senado',
            en: 'Senate added',
          }),
          className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
        };
      case 'renamed':
        return {
          label: t(language, {
            fil: 'Bagong pangalan',
            pag: 'Balon ngaran',
            ceb: 'Bag-ong ngalan',
            ilo: 'Baro a nagan',
            en: 'Renamed',
          }),
          className: 'border-blue-200 bg-blue-50 text-blue-800',
        };
      case 'nep_only':
        return {
          label: t(language, {
            fil: 'Tinanggal ng Kongreso',
            pag: 'Inikkat na Kongreso',
            ceb: 'Gikuha sa Kongreso',
            ilo: 'Inikkat ti Kongreso',
            en: 'Dropped in House',
          }),
          className: 'border-slate-200 bg-slate-100 text-slate-700',
        };
      default:
        return {
          label: t(language, {
            fil: 'Walang binago',
            pag: 'Anggapoy nauman',
            ceb: 'Walay giusab',
            ilo: 'Awan nagbaliw',
            en: 'Unchanged',
          }),
          className: 'border-slate-200 bg-white text-slate-700',
        };
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Institutional Deep-Navy Civic Hero for Pangasinan */}
      <section className="relative w-full overflow-hidden rounded-2xl bg-[#01407f] px-4 pt-6 pb-11 text-white shadow-[0_12px_28px_rgba(1,64,127,0.16)] sm:px-8 sm:pt-9 sm:pb-14 lg:px-10">
        <div className="relative z-10 w-full">
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-wider text-[#fbc711] uppercase">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {t(language, {
                fil: 'PANGASINAN · BADYET 2027 AT MGA PROYEKTO SA IMPRASTRAKTURA',
                pag: 'PANGASINAN · BADYET 2027 TAN SARAY PROYEKTO ED IMPRASTRAKTURA',
                ceb: 'PANGASINAN · BADYET 2027 UG MGA PROYEKTO SA IMPRASTRAKTURA',
                ilo: 'PANGASINAN · BADYET 2027 KEN DAGITI PROYEKTO TI IMPRASTRAKTURA',
                en: 'PANGASINAN · FY2027 BUDGET & INFRASTRUCTURE TRACKER',
              })}
            </span>
          </div>

          <h1 className="mt-3 w-full font-display text-[26px] font-extrabold leading-[1.18] tracking-tight text-white sm:text-4xl lg:text-[42px]">
            {t(language, {
              fil: 'Pondo sa Kalsada, Tulay at Flood Control ng ',
              pag: 'Pondo parad Dalan, Taytay tan Flood Control na ',
              ceb: 'Pondo sa Dalan, Taytayan ug Flood Control sa ',
              ilo: 'Pondo ti Kalsada, Rangtay ken Flood Control ti ',
              en: 'FY2027 Roads, Bridges & Flood Control for ',
            })}
            <span className="text-[#fbc711]">Pangasinan</span>
          </h1>

          <p className="mt-3.5 w-full text-base leading-relaxed text-[#e3ecf8] sm:text-lg">
            {t(language, {
              fil: 'Suriin kung magkano ang pondo sa lahat ng 48 bayan at lungsod, 6 na distrito, at 4 na opisina ng DPWH sa Pangasinan — mula Plano ng Pangulo (NEP), House Bill 10858, hanggang sa bersyon ng Senado.',
              pag: 'Nengnengen no piga so pondo ed amin ya 48 baley tan syudad, 6 ya distrito, tan 4 ya opisina na DPWH ed Pangasinan — manlapud Plano na Presidente (NEP), House Bill 10858, anggad bersion na Senado.',
              ceb: 'Susiha kung pila ang pondo sa tanang 48 ka lungsod ug siyudad, 6 ka distrito, ug 4 ka opisina sa DPWH sa Pangasinan — gikan sa NEP, House Bill 10858, hangtod sa bersyon sa Senado.',
              ilo: 'Kitaen no mano ti pondo iti amin a 48 nga ili ken siudad, 6 a distrito, ken 4 nga opisina ti DPWH iti Pangasinan — manipud NEP, House Bill 10858, agingga iti Senado.',
              en: 'Track live FY2027 infrastructure allocations across all 48 Pangasinan towns and cities, 6 Congressional districts, and 4 DPWH offices — from the President’s NEP to House Bill 10858 to the Senate Committee Report.',
            })}
          </p>

          {/* Summary Pills inside Hero */}
          <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-3">
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-xs">
              <div className="text-[11px] font-semibold text-[#fbc711]">
                {t(language, {
                  fil: '4 Pangasinan DPWH DEO',
                  pag: '4 Pangasinan DPWH DEO',
                  ceb: '4 Pangasinan DPWH DEO',
                  ilo: '4 Pangasinan DPWH DEO',
                  en: '4 Pangasinan DPWH DEOs',
                })}
              </div>
              <div className="mt-2.5 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-end gap-1 sm:gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] leading-tight font-medium text-[#e3ecf8]/85">
                    {t(language, {
                      fil: 'Plano (NEP)',
                      pag: 'Plano (NEP)',
                      ceb: 'Plano (NEP)',
                      ilo: 'Plano (NEP)',
                      en: 'Proposed (NEP)',
                    })}
                  </div>
                  <div
                    title={formatPhpExact(deoAggregate.nep)}
                    className="mt-0.5 font-mono text-[15px] font-bold tabular-nums text-white/90 sm:text-lg"
                  >
                    {formatPhpCompact(deoAggregate.nep)}
                  </div>
                </div>
                <ArrowRight
                  className="mb-1 h-3.5 w-3.5 shrink-0 text-[#fbc711]/75"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-[10px] leading-tight font-medium text-[#e3ecf8]/85">
                    House Bill
                  </div>
                  <div
                    title={formatPhpExact(deoAggregate.house)}
                    className="mt-0.5 font-mono text-[15px] font-bold tabular-nums text-white sm:text-lg"
                  >
                    {formatPhpCompact(deoAggregate.house)}
                  </div>
                </div>
                <ArrowRight
                  className="mb-1 h-3.5 w-3.5 shrink-0 text-[#fbc711]/75"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-[10px] leading-tight font-semibold text-[#fbc711]">
                    {t(language, {
                      fil: 'Senado',
                      pag: 'Senado',
                      ceb: 'Senado',
                      ilo: 'Senado',
                      en: 'Senate',
                    })}
                  </div>
                  <div
                    title={formatPhpExact(deoAggregate.senate)}
                    className="mt-0.5 font-mono text-[15px] font-extrabold tabular-nums text-[#fbc711] sm:text-lg"
                  >
                    {formatPhpCompact(deoAggregate.senate)}
                  </div>
                </div>
              </div>
              <div className="mt-2 text-xs text-[#e3ecf8]">
                {t(language, {
                  fil: `${deoAggregate.cutRows} sa ${deoAggregate.rows} proyekto tinanggal ng Senado`,
                  pag: `${deoAggregate.cutRows} ed ${deoAggregate.rows} proyekto inikkat na Senado`,
                  ceb: `${deoAggregate.cutRows} sa ${deoAggregate.rows} ka proyekto gikuha sa Senado`,
                  ilo: `${deoAggregate.cutRows} kadagiti ${deoAggregate.rows} a proyekto naikkat`,
                  en: `${deoAggregate.cutRows} of ${deoAggregate.rows} DEO projects cut to ₱0`,
                })}
              </div>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-xs">
              <div className="text-[11px] font-semibold text-[#fbc711]">
                {t(language, {
                  fil: 'DPWH Central Office sa Pangasinan',
                  pag: 'DPWH Central Office ed Pangasinan',
                  ceb: 'DPWH Central Office sa Pangasinan',
                  ilo: 'DPWH Central Office iti Pangasinan',
                  en: 'DPWH Central Office (Region I) in Pangasinan',
                })}
              </div>
              <div className="mt-2.5 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-end gap-1 sm:gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] leading-tight font-medium text-[#e3ecf8]/85">
                    {t(language, {
                      fil: 'Plano (NEP)',
                      pag: 'Plano (NEP)',
                      ceb: 'Plano (NEP)',
                      ilo: 'Plano (NEP)',
                      en: 'Proposed (NEP)',
                    })}
                  </div>
                  <div
                    title={projectsBundle ? formatPhpExact(centralAggregate.nep) : undefined}
                    className="mt-0.5 font-mono text-[15px] font-bold tabular-nums text-white/90 sm:text-lg"
                  >
                    {projectsBundle ? formatPhpCompact(centralAggregate.nep) : '…'}
                  </div>
                </div>
                <ArrowRight
                  className="mb-1 h-3.5 w-3.5 shrink-0 text-[#fbc711]/75"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-[10px] leading-tight font-medium text-[#e3ecf8]/85">
                    House Bill
                  </div>
                  <div
                    title={projectsBundle ? formatPhpExact(centralAggregate.house) : undefined}
                    className="mt-0.5 font-mono text-[15px] font-bold tabular-nums text-white sm:text-lg"
                  >
                    {projectsBundle ? formatPhpCompact(centralAggregate.house) : '…'}
                  </div>
                </div>
                <ArrowRight
                  className="mb-1 h-3.5 w-3.5 shrink-0 text-[#fbc711]/75"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-[10px] leading-tight font-semibold text-[#fbc711]">
                    {t(language, {
                      fil: 'Senado',
                      pag: 'Senado',
                      ceb: 'Senado',
                      ilo: 'Senado',
                      en: 'Senate',
                    })}
                  </div>
                  <div
                    title={projectsBundle ? formatPhpExact(centralAggregate.senate) : undefined}
                    className="mt-0.5 font-mono text-[15px] font-extrabold tabular-nums text-[#fbc711] sm:text-lg"
                  >
                    {projectsBundle ? formatPhpCompact(centralAggregate.senate) : '…'}
                  </div>
                </div>
              </div>
              <div className="mt-2 text-xs text-[#e3ecf8]">
                {projectsBundle
                  ? t(language, {
                      fil: `${centralAggregate.count} malalaking tulay, bypass, at flood control`,
                      pag: `${centralAggregate.count} baleg a taytay, bypass, tan flood control`,
                      ceb: `${centralAggregate.count} ka dagkong taytayan, bypass, ug flood control`,
                      ilo: `${centralAggregate.count} a dadakkel a rangtay, bypass, ken flood control`,
                      en: `${centralAggregate.count} major bridges, bypasses & flood projects`,
                    })
                  : t(language, {
                      fil: 'Kinukuha ang live Parquet data...',
                      pag: 'Alaen so live Parquet data...',
                      ceb: 'Gikarga ang live Parquet data...',
                      ilo: 'Malkarga ti live Parquet data...',
                      en: 'Loading live Senate projects…',
                    })}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-xs">
              <div>
                <div className="text-[11px] font-semibold text-[#fbc711]">
                  {t(language, {
                    fil: 'Gusto mo ng buong bansa? (DepEd, DOH, PhilHealth)',
                    pag: 'Labay mon nengnengen so intiron bansa?',
                    ceb: 'Gusto sa tibuok nasud? (DepEd, DOH)',
                    ilo: 'Kayatmo iti intero a pagilian?',
                    en: 'Want full ₱6.9T National Budget?',
                  })}
                </div>
                <p className="mt-1 text-xs leading-snug text-[#e3ecf8]">
                  {t(language, {
                    fil: 'Eskwelahan, ospital, at buwis ay naka-badyet sa nasyonal.',
                    pag: 'Eskuelaan, ospital, tan buis et naka-badyet ed nasyonal.',
                    ceb: 'Eskwelahan, ospital, ug buhis naka-badyet sa nasudnon.',
                    ilo: 'Pagadalan, ospital, ken buis ket naka-badyet iti nasional.',
                    en: 'Schools, hospitals & taxpayer impact live in the National view.',
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenNational}
                className="bp-btn-gold mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs"
              >
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {t(language, {
                    fil: 'Buksan ang Badyet Nasyonal',
                    pag: 'Lukatan so Nasyonal ya Badyet',
                    ceb: 'Ablihi ang Nasudnong Badyet',
                    ilo: 'Lukatan ti Nasional a Badyet',
                    en: 'Browse National Budget',
                  })}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#fbc711]/30 bg-[#fbc711]/12 px-4 py-3 text-xs leading-relaxed text-[#fef6d8]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#fbc711]" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[#fbc711]">
                {t(language, {
                  fil: 'Paalala:',
                  pag: 'Panonot:',
                  ceb: 'Pahinumdom:',
                  ilo: 'Palagip:',
                  en: 'Note:',
                })}
              </strong>{' '}
              {t(language, {
                fil: 'Ang pondo rito ay para sa lokal na opisina ng DPWH — hindi personal na pera ng Kongresista. Hindi pa rin final ang bersyon ng Senado (Committee Report) at maaari pang magbago sa Bicam.',
                pag: 'Say pondo dia et parad lokal ya opisina na DPWH — aliwan personal a kuarta na Kongresista. Agni final so bersion na Senado (Committee Report) tan nayari nin manuman ed Bicam.',
                ceb: 'Ang pondo dinhi para sa lokal nga opisina sa DPWH — dili personal nga kwarta sa Kongresista. Dili pa final ang bersyon sa Senado (Committee Report).',
                ilo: 'Ti pondo ditoy ket para iti lokal nga opisina ti DPWH — saan a personal a kuarta ti Kongresista. Saan pay a final ti bersion ti Senado.',
                en: 'These amounts go to local DPWH engineering offices — not personal funds held by Representatives. Senate Committee Report numbers are not final until signed into law.',
              })}
            </span>
          </div>
        </div>

        {/* Organic Pangasinan Coastal Wave Divider */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-6 w-full text-[#f3f6fa] sm:h-8"
        >
          <path
            fill="currentColor"
            d="M0,24 C240,48 480,0 720,24 C960,48 1200,4 1440,22 L1440,48 L0,48 Z"
          />
        </svg>
      </section>

      {/* 2. All 6 Pangasinan Districts & 4 DEOs */}
      <section aria-labelledby="six-districts-heading" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2
            id="six-districts-heading"
            className="font-display text-xl font-bold text-slate-950"
          >
            {t(language, {
              fil: '1. Ang 6 na Distrito ng Pangasinan (2027 Badyet ng DPWH)',
              pag: '1. Saray 6 ya Distrito na Pangasinan (2027 Badyet na DPWH)',
              ceb: '1. Ang 6 ka Distrito sa Pangasinan (2027 Badyet sa DPWH)',
              ilo: '1. Dagiti 6 a Distrito ti Pangasinan (2027 Badyet ti DPWH)',
              en: '1. All 6 Pangasinan Districts (FY2027 DPWH Budget)',
            })}
          </h2>
          <p className="text-xs text-slate-500">
            {t(language, {
              fil: 'Tandaan: Ang 2nd at 4th District ay magkahati sa 2nd DEO; ang 5th at 6th ay magkahati sa 3rd DEO.',
              pag: 'Tandaan: Say 2nd tan 4th District et mankabingay ed 2nd DEO; say 5th tan 6th et mankabingay ed 3rd DEO.',
              ceb: 'Timan-i: Ang 2nd ug 4th District nagbahin sa 2nd DEO; ang 5th ug 6th nagbahin sa 3rd DEO.',
              ilo: 'Laglagipen: Ti 2nd ken 4th District ket agbinningay iti 2nd DEO; ti 5th ken 6th iti 3rd DEO.',
              en: 'Note: 2nd & 4th Districts share 2nd DEO; 5th & 6th share 3rd DEO.',
            })}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {PANGASINAN_DISTRICTS_META.map((meta) => {
            const hgab = hgabDistrictMap.get(meta.id);
            const senateOffice = senateOfficeMap.get(meta.deoOfficeKey);
            const imp = impeachmentByDistrict.get(meta.id);
            const towns = PANGASINAN_TOWNS.filter((tItem) => tItem.districtId === meta.id);

            const nepVal = hgab?.fy2027_vs_proposal?.nep_php ?? null;
            const houseVal = senateOffice?.house_php ?? hgab?.fy2027_vs_proposal?.hgab3_php ?? null;
            const senateVal = senateOffice?.senate_php ?? null;
            const cutRows = senateOffice?.status?.cut?.rows ?? 0;
            const cutPhp = senateOffice?.status?.cut?.house_php ?? 0;

            return (
              <article
                key={meta.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(1,64,127,0.05)] transition-colors hover:border-[#1a6fd1]/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-[#01407f] px-2 py-0.5 text-xs font-display font-bold text-white">
                          {meta.shortLabel}
                        </span>
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {meta.deoName}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-base font-bold text-slate-950">
                        {hgab?.representative?.name ?? imp?.representative ?? 'Representative'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {imp
                          ? `${imp.party} · ${t(language, {
                              fil: 'Boto sa Mayo 11:',
                              pag: 'Botos ed Mayo 11:',
                              ceb: 'Boto sa Mayo 11:',
                              ilo: 'Botos iti Mayo 11:',
                              en: 'May 11 Vote:',
                            })} `
                          : ''}
                        {imp && (
                          <strong className="font-semibold text-emerald-800">
                            {imp.vote}
                          </strong>
                        )}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                        meta.sharedWithDistrictId
                          ? 'border-amber-200 bg-amber-50 text-amber-900'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      {meta.sharedWithDistrictId
                        ? t(language, {
                            fil: 'Magkahating DEO',
                            pag: 'Mankabingay ya DEO',
                            ceb: 'Nagbahin nga DEO',
                            ilo: 'Agbinningay a DEO',
                            en: 'Shared DEO',
                          })
                        : t(language, {
                            fil: 'Sariling DEO',
                            pag: 'Bukor ya DEO',
                            ceb: 'Kaugalingong DEO',
                            ilo: 'Bukod a DEO',
                            en: 'Lone DEO',
                          })}
                    </span>
                  </div>

                  {/* Towns list */}
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {towns.map((tItem) => tItem.name).join(' · ')}
                  </p>

                  {/* 3-Stage Numbers Box */}
                  <div className="mt-4 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-end gap-1 sm:gap-1.5 rounded-xl border border-slate-200/80 bg-[#f3f6fa] p-2.5 sm:p-3">
                    <div className="min-w-0">
                      <div className="text-[10px] leading-tight font-semibold text-slate-500">
                        {t(language, {
                          fil: 'Plano (NEP)',
                          pag: 'Plano (NEP)',
                          ceb: 'Plano (NEP)',
                          ilo: 'Plano (NEP)',
                          en: 'Proposed (NEP)',
                        })}
                      </div>
                      <div
                        title={formatPhpExact(nepVal)}
                        className="mt-0.5 font-mono text-[13px] font-bold tabular-nums text-slate-900 sm:text-sm"
                      >
                        {formatPhpCompact(nepVal)}
                      </div>
                    </div>
                    <ArrowRight
                      className="mb-0.5 h-3 w-3 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] leading-tight font-semibold text-[#1a6fd1]">
                        House Bill
                      </div>
                      <div
                        title={formatPhpExact(houseVal)}
                        className="mt-0.5 font-mono text-[13px] font-bold tabular-nums text-slate-950 sm:text-sm"
                      >
                        {formatPhpCompact(houseVal)}
                      </div>
                    </div>
                    <ArrowRight
                      className="mb-0.5 h-3 w-3 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] leading-tight font-semibold text-[#01407f]">
                        {t(language, {
                          fil: 'Senado',
                          pag: 'Senado',
                          ceb: 'Senado',
                          ilo: 'Senado',
                          en: 'Senate',
                        })}
                      </div>
                      <div
                        title={formatPhpExact(senateVal)}
                        className="mt-0.5 font-mono text-[13px] font-bold tabular-nums text-[#01407f] sm:text-sm"
                      >
                        {formatPhpCompact(senateVal)}
                      </div>
                    </div>
                  </div>

                  {cutRows > 0 && (
                    <p className="mt-2 text-xs text-rose-800">
                      <strong className="font-mono">{cutRows}</strong>{' '}
                      {t(language, {
                        fil: `proyekto (${formatPhpCompact(cutPhp)}) ang tinanggal ng Senado sa DEO na ito.`,
                        pag: `proyekto (${formatPhpCompact(cutPhp)}) so inikkat na Senado ed sayan DEO.`,
                        ceb: `ka proyekto (${formatPhpCompact(cutPhp)}) ang gikuha sa Senado niining DEO.`,
                        ilo: `a proyekto (${formatPhpCompact(cutPhp)}) ti naikkat ti Senado iti daytoy a DEO.`,
                        en: `projects (${formatPhpCompact(cutPhp)}) cut to ₱0 in Senate CR.`,
                      })}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenDistrict(meta.id)}
                  className="mt-4 inline-flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border border-[#01407f]/20 bg-[#e9eff7] px-3.5 py-2 text-xs font-semibold text-[#01407f] transition-colors hover:bg-[#01407f] hover:text-white"
                >
                  <span>
                    {t(language, {
                      fil: 'Tingnan ang mga Proyekto at Kasaysayan (2020–2027)',
                      pag: 'Nengnengen iray Proyekto tan Kasaysayan (2020–2027)',
                      ceb: 'Tan-awa ang mga Proyekto ug Kasaysayan (2020–2027)',
                      ilo: 'Kitaen dagiti Proyekto ken Pakasaritaan (2020–2027)',
                      en: 'View District Projects & History (2020–2027)',
                    })}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Unified Pangasinan FY2027 Project Explorer (DEOs + Central Office Region I) */}
      <section
        id="pangasinan-projects-section"
        aria-labelledby="pangasinan-projects-heading"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_24px_rgba(1,64,127,0.06)] sm:p-6"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="pangasinan-projects-heading"
                className="font-display text-lg font-bold text-slate-950 sm:text-xl"
              >
                {t(language, {
                  fil: '2. Lahat ng Proyekto sa Pangasinan (2027 NEP → Kongreso → Senado)',
                  pag: '2. Amin ya Proyekto ed Pangasinan (2027 NEP → Kongreso → Senado)',
                  ceb: '2. Tanang Proyekto sa Pangasinan (2027 NEP → Kongreso → Senado)',
                  ilo: '2. Amin a Proyekto iti Pangasinan (2027 NEP → Kongreso → Senado)',
                  en: '2. All Pangasinan FY2027 Projects (NEP → House → Senate CR)',
                })}
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {t(language, {
                fil: 'Kasama rito ang 4 na lokal na DPWH DEO ng Pangasinan pati ang malalaking proyekto sa Pangasinan na nasa ilalim ng DPWH Central Office (Region I).',
                pag: 'Kaiba dia iray 4 ya lokal a DPWH DEO na Pangasinan tan saray baleg a proyektod Pangasinan ya walad silong na DPWH Central Office (Region I).',
                ceb: 'Apil dinhi ang 4 ka lokal nga DPWH DEO sa Pangasinan ug mga dagkong proyekto ubos sa DPWH Central Office (Region I).',
                ilo: 'Karaman ditoy dagiti 4 a lokal a DPWH DEO ti Pangasinan ken dagiti dadakkel a proyekto iti babaen ti DPWH Central Office (Region I).',
                en: 'Includes all 4 Pangasinan DPWH DEOs plus major Pangasinan highways, bridges, and flood-control lines filed under DPWH Central Office (Region I).',
              })}
            </p>
          </div>
        </div>

        {/* Office / Scope Filter Pills (swipeable on mobile, wrapped on sm+) */}
        <div className="no-scrollbar -mx-4 mt-4 flex flex-nowrap gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {(
            [
              {
                key: 'all',
                label: t(language, {
                  fil: 'Lahat sa Pangasinan',
                  pag: 'Amin ed Pangasinan',
                  ceb: 'Tanan sa Pangasinan',
                  ilo: 'Amin iti Pangasinan',
                  en: 'All Pangasinan',
                }),
              },
              {
                key: 'deo_only',
                label: t(language, {
                  fil: '4 Lokal na DEO',
                  pag: '4 Lokal a DEO',
                  ceb: '4 Lokal nga DEO',
                  ilo: '4 Lokal a DEO',
                  en: '4 Local DEOs',
                }),
              },
              { key: 'pangasinan 1st deo', label: '1st DEO' },
              { key: 'pangasinan 2nd deo', label: '2nd DEO' },
              { key: 'pangasinan 3rd deo', label: '3rd DEO' },
              { key: 'pangasinan 4th deo', label: '4th DEO' },
              {
                key: 'central_only',
                label: t(language, {
                  fil: 'Central Office (Region I)',
                  pag: 'Central Office (Region I)',
                  ceb: 'Central Office (Region I)',
                  ilo: 'Central Office (Region I)',
                  en: 'Central Office (Region I)',
                }),
              },
            ] as Array<{ key: ProjectScopeFilter; label: string }>
          ).map((tab) => {
            const active = scopeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setScopeFilter(tab.key);
                  setPage(1);
                }}
                className={`min-h-9 shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#01407f] bg-[#01407f] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Status Filter Chips (swipeable on mobile, wrapped on sm+) */}
        <div className="no-scrollbar -mx-4 mt-2.5 flex flex-nowrap gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:mt-3 sm:flex-wrap sm:overflow-visible sm:px-0">
          {(
            [
              {
                key: 'all',
                label: t(language, {
                  fil: 'Lahat ng status',
                  pag: 'Amin a status',
                  ceb: 'Tanang status',
                  ilo: 'Amin a status',
                  en: 'All statuses',
                }),
              },
              {
                key: 'cut',
                label: t(language, {
                  fil: 'Tinanggal ng Senado (₱0)',
                  pag: 'Inikkat na Senado (₱0)',
                  ceb: 'Gikuha sa Senado (₱0)',
                  ilo: 'Inikkat ti Senado (₱0)',
                  en: 'Cut to ₱0',
                }),
              },
              {
                key: 'house_inserted',
                label: t(language, {
                  fil: 'Idinagdag ng Kongreso',
                  pag: 'Inyarum na Kongreso',
                  ceb: 'Gidugang sa Kongreso',
                  ilo: 'Innayon ti Kongreso',
                  en: 'House insertions',
                }),
              },
              {
                key: 'reduced',
                label: t(language, {
                  fil: 'Binawasan',
                  pag: 'Inbawasan',
                  ceb: 'Gikunhoran',
                  ilo: 'Nakissayan',
                  en: 'Reduced',
                }),
              },
              {
                key: 'raised',
                label: t(language, {
                  fil: 'Dinagdagan',
                  pag: 'Inaruman',
                  ceb: 'Gidugangan',
                  ilo: 'Nainayonan',
                  en: 'Raised',
                }),
              },
              {
                key: 'renamed',
                label: t(language, {
                  fil: 'Bagong pangalan',
                  pag: 'Balon ngaran',
                  ceb: 'Bag-ong ngalan',
                  ilo: 'Baro a nagan',
                  en: 'Renamed',
                }),
              },
              {
                key: 'unchanged',
                label: t(language, {
                  fil: 'Walang binago',
                  pag: 'Anggapoy nauman',
                  ceb: 'Walay giusab',
                  ilo: 'Awan nagbaliw',
                  en: 'Unchanged',
                }),
              },
            ] as Array<{ key: ProjectStatusFilter; label: string }>
          ).map((chip) => {
            const count = statusCounts[chip.key] ?? 0;
            if (chip.key !== 'all' && count === 0) return null;
            const active = statusFilter === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  setStatusFilter(chip.key);
                  setPage(1);
                }}
                className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#1a6fd1] bg-[#e9eff7] text-[#01407f]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{chip.label}</span>
                <span className="font-mono text-[11px] font-semibold tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Sort Bar */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={projectSearch}
              onChange={(e) => {
                setProjectSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t(language, {
                fil: 'Maghanap ng barangay, kalsada, tulay, o dike sa Pangasinan...',
                pag: 'Mananap na barangay, dalan, taytay, o dike ed Pangasinan...',
                ceb: 'Pangita og barangay, dalan, taytayan, o dike sa Pangasinan...',
                ilo: 'Agbirok iti barangay, kalsada, rangtay, wenno dike iti Pangasinan...',
                en: 'Search any barangay, road, bridge, or flood control in Pangasinan...',
              })}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-10 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#1a6fd1] focus:bg-white focus:outline-none md:h-10 md:text-sm"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as ProjectSortKey);
              setPage(1);
            }}
            aria-label={t(language, {
              fil: 'Ayusin ang mga proyekto',
              pag: 'Urnosen iray proyekto',
              ceb: 'Han-ayon ang mga proyekto',
              ilo: 'Urnosen dagiti proyekto',
              en: 'Sort projects',
            })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-base font-semibold text-slate-800 focus:border-[#1a6fd1] focus:bg-white focus:outline-none sm:w-auto md:h-10 md:text-xs"
          >
            <option value="house">
              {t(language, {
                fil: 'Pinakamalaki (House Bill)',
                pag: 'Sankabalgan (House Bill)',
                ceb: 'Pinakadako (House Bill)',
                ilo: 'Kadakkelan (House Bill)',
                en: 'Largest (House Bill)',
              })}
            </option>
            <option value="senate">
              {t(language, {
                fil: 'Pinakamalaki (Senado CR)',
                pag: 'Sankabalgan (Senado CR)',
                ceb: 'Pinakadako (Senado CR)',
                ilo: 'Kadakkelan (Senado CR)',
                en: 'Largest (Senate CR)',
              })}
            </option>
            <option value="change">
              {t(language, {
                fil: 'Pinakamalaking binawas/dagdag',
                pag: 'Sankabalgan ya bawas/arum',
                ceb: 'Pinakadako ang giusab',
                ilo: 'Kadakkelan a nagbaliw',
                en: 'Biggest Senate change',
              })}
            </option>
            <option value="title">
              {t(language, {
                fil: 'Alpabetiko (A–Z)',
                pag: 'Alpabetiko (A–Z)',
                ceb: 'Alpabetiko (A–Z)',
                ilo: 'Alpabetiko (A–Z)',
                en: 'Alphabetical (A–Z)',
              })}
            </option>
          </select>
        </div>

        {/* Filtered Totals Bar */}
        {!projectsLoading && !projectsError && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#f3f6fa] px-4 py-2.5 text-xs">
            <span className="font-semibold text-slate-800">
              {t(language, {
                fil: `Ipinapakita ang ${filteredProjects.length.toLocaleString('en-PH')} proyekto`,
                pag: `Ipapanengneng iray ${filteredProjects.length.toLocaleString('en-PH')} proyekto`,
                ceb: `Gipakita ang ${filteredProjects.length.toLocaleString('en-PH')} ka proyekto`,
                ilo: `Maipakpakita dagiti ${filteredProjects.length.toLocaleString('en-PH')} a proyekto`,
                en: `Showing ${filteredProjects.length.toLocaleString('en-PH')} projects`,
              })}
            </span>
            <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
              <span className="text-slate-600">
                NEP: <strong className="text-slate-900">{formatPhpSpoken(filteredSums.nep, language)}</strong>
              </span>
              <span className="text-[#1a6fd1]">
                {t(language, {
                  fil: 'Kongreso:',
                  pag: 'Kongreso:',
                  ceb: 'Kongreso:',
                  ilo: 'Kongreso:',
                  en: 'House:',
                })}{' '}
                <strong className="text-slate-950">{formatPhpSpoken(filteredSums.house, language)}</strong>
              </span>
              <span className="text-[#01407f]">
                {t(language, {
                  fil: 'Senado:',
                  pag: 'Senado:',
                  ceb: 'Senado:',
                  ilo: 'Senado:',
                  en: 'Senate:',
                })}{' '}
                <strong className="text-[#01407f]">{formatPhpSpoken(filteredSums.senate, language)}</strong>
              </span>
            </div>
          </div>
        )}

        {/* Loading / Error / Empty / Table */}
        {projectsLoading ? (
          <div className="mt-5 space-y-2.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl border border-slate-100 bg-slate-50"
              />
            ))}
          </div>
        ) : projectsError ? (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50/50 p-6 text-center">
            <p className="text-sm font-semibold text-slate-900">{projectsError}</p>
            <button
              type="button"
              onClick={() => setRetryToken((n) => n + 1)}
              className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#01407f] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1a6fd1]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {t(language, {
                  fil: 'Subukan muli',
                  pag: 'Salien lamet',
                  ceb: 'Sulayi pag-usab',
                  ilo: 'Padasen manen',
                  en: 'Retry',
                })}
              </span>
            </button>
          </div>
        ) : paginatedProjects.length === 0 ? (
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/60 p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              {t(language, {
                fil: 'Walang nahanap na proyektong tumutugma sa filter mo.',
                pag: 'Anggapoy nalmo ya proyekton mitukuyan ed filter mo.',
                ceb: 'Walay nakit-an nga proyekto sa napiling filter.',
                ilo: 'Awan nasarakan a proyekto iti napili a filter.',
                en: 'No Pangasinan projects match your current filters.',
              })}
            </p>
            <button
              type="button"
              onClick={() => {
                setScopeFilter('all');
                setStatusFilter('all');
                setProjectSearch('');
                setPage(1);
              }}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              {t(language, {
                fil: 'Ipakita lahat',
                pag: 'Ipanengneng amin',
                ceb: 'Ipakita tanan',
                ilo: 'Ipakita amin',
                en: 'Reset filters',
              })}
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Cards (<lg) */}
            <div className="mt-4 space-y-3 lg:hidden">
              {paginatedProjects.map((proj) => {
                const badge = statusMeta(proj.status);
                const pdfUrl = getSenatePdfUrl(proj.senateDoc, proj.senatePage);
                const delta = proj.changePhp ?? 0;
                return (
                  <article
                    key={proj.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {proj.office.replace(/ District Engineering Office$/i, ' DEO')}
                      </span>
                      {proj.isHouseInsertion && (
                        <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                          {t(language, {
                            fil: 'Idinagdag ng Kongreso',
                            pag: 'Inyarum na Kongreso',
                            ceb: 'Gidugang sa Kongreso',
                            ilo: 'Innayon ti Kongreso',
                            en: 'House insertion',
                          })}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 break-words text-sm font-semibold leading-snug text-slate-950">
                      {proj.title}
                    </h3>

                    <div className="mt-3 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-end gap-1 rounded-lg bg-[#f3f6fa] p-2.5 text-xs">
                      <div className="min-w-0">
                        <div className="text-[10px] text-slate-500">NEP</div>
                        <div className="font-mono font-semibold tabular-nums text-slate-800">
                          {proj.nepPhp === null ? '—' : formatPhpCompact(proj.nepPhp)}
                        </div>
                      </div>
                      <ArrowRight
                        className="mb-0.5 h-3 w-3 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] text-[#1a6fd1]">House Bill</div>
                        <div className="font-mono font-semibold tabular-nums text-slate-950">
                          {proj.housePhp === null ? '—' : formatPhpCompact(proj.housePhp)}
                        </div>
                      </div>
                      <ArrowRight
                        className="mb-0.5 h-3 w-3 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] text-[#01407f]">
                          {t(language, {
                            fil: 'Senado CR',
                            pag: 'Senado CR',
                            ceb: 'Senado CR',
                            ilo: 'Senado CR',
                            en: 'Senate CR',
                          })}
                        </div>
                        <div className="font-mono font-bold tabular-nums text-[#01407f]">
                          {proj.senatePhp === null ? '—' : formatPhpCompact(proj.senatePhp)}
                        </div>
                      </div>
                    </div>

                    {(delta !== 0 || pdfUrl) && (
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        {delta !== 0 ? (
                          <span
                            className={`font-mono text-xs font-semibold tabular-nums ${
                              delta < 0 ? 'text-rose-700' : 'text-emerald-700'
                            }`}
                          >
                            {t(language, {
                              fil: 'Pagbabago:',
                              pag: 'Panag-uman:',
                              ceb: 'Kausaban:',
                              ilo: 'Nagbaliw:',
                              en: 'Senate Δ:',
                            })}{' '}
                            {formatPhpCompact(delta, { signed: true })}
                          </span>
                        ) : (
                          <span />
                        )}

                        {pdfUrl && (
                          <a
                            href={pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-[#1a6fd1] hover:underline"
                          >
                            <span>
                              {t(language, {
                                fil: 'PDF ng Senado',
                                pag: 'PDF na Senado',
                                ceb: 'PDF sa Senado',
                                ilo: 'PDF ti Senado',
                                en: 'Senate PDF',
                              })}
                              {proj.senatePage ? ` (p.${proj.senatePage})` : ''}
                            </span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {/* Desktop Table (lg+) */}
            <div className="mt-4 hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#f3f6fa] text-xs font-semibold text-slate-600">
                    <th className="px-3.5 py-3">
                      {t(language, {
                        fil: 'Proyekto & Opisina',
                        pag: 'Proyekto tan Opisina',
                        ceb: 'Proyekto ug Opisina',
                        ilo: 'Proyekto ken Opisina',
                        en: 'Project & Office',
                      })}
                    </th>
                    <th className="px-3 py-3 whitespace-nowrap">
                      {t(language, {
                        fil: 'Aksyon ng Senado',
                        pag: 'Aramid na Senado',
                        ceb: 'Aksyon sa Senado',
                        ilo: 'Aramid ti Senado',
                        en: 'Senate Status',
                      })}
                    </th>
                    <th className="px-3 py-3 text-right whitespace-nowrap">2027 NEP</th>
                    <th className="px-3 py-3 text-right whitespace-nowrap">House Bill</th>
                    <th className="px-3 py-3 text-right whitespace-nowrap">
                      {t(language, {
                        fil: 'Senado CR',
                        pag: 'Senado CR',
                        ceb: 'Senado CR',
                        ilo: 'Senado CR',
                        en: 'Senate CR',
                      })}
                    </th>
                    <th className="px-3 py-3 text-right whitespace-nowrap">
                      {t(language, {
                        fil: 'Pagbabago',
                        pag: 'Panag-uman',
                        ceb: 'Kausaban',
                        ilo: 'Nagbaliw',
                        en: 'Senate Δ',
                      })}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedProjects.map((proj) => {
                    const badge = statusMeta(proj.status);
                    const pdfUrl = getSenatePdfUrl(proj.senateDoc, proj.senatePage);
                    const delta = proj.changePhp ?? 0;

                    return (
                      <tr key={proj.id} className="align-top hover:bg-slate-50/70">
                        <td className="px-3.5 py-3">
                          <div className="font-medium leading-snug text-slate-900">
                            {proj.title}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700">
                              <Building2 className="h-3 w-3" aria-hidden="true" />
                              {proj.office.replace(
                                / District Engineering Office$/i,
                                ' DEO'
                              )}
                            </span>
                            {proj.isHouseInsertion && (
                              <span className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-semibold text-blue-800">
                                {t(language, {
                                  fil: 'Idinagdag ng Kongreso',
                                  pag: 'Inyarum na Kongreso',
                                  ceb: 'Gidugang sa Kongreso',
                                  ilo: 'Innayon ti Kongreso',
                                  en: 'House insertion',
                                })}
                              </span>
                            )}
                            {pdfUrl && (
                              <a
                                href={pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-[#1a6fd1] hover:underline"
                              >
                                <span>
                                  {t(language, {
                                    fil: 'PDF ng Senado',
                                    pag: 'PDF na Senado',
                                    ceb: 'PDF sa Senado',
                                    ilo: 'PDF ti Senado',
                                    en: 'Senate PDF',
                                  })}
                                  {proj.senatePage ? ` p.${proj.senatePage}` : ''}
                                </span>
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td
                          title={formatPhpExact(proj.nepPhp)}
                          className="px-3 py-3 text-right font-mono text-xs tabular-nums whitespace-nowrap text-slate-600"
                        >
                          {proj.nepPhp === null ? '—' : formatPhpCompact(proj.nepPhp)}
                        </td>
                        <td
                          title={formatPhpExact(proj.housePhp)}
                          className="px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap text-slate-900"
                        >
                          {proj.housePhp === null ? '—' : formatPhpCompact(proj.housePhp)}
                        </td>
                        <td
                          title={formatPhpExact(proj.senatePhp)}
                          className="px-3 py-3 text-right font-mono text-xs font-bold tabular-nums whitespace-nowrap text-[#01407f]"
                        >
                          {proj.senatePhp === null ? '—' : formatPhpCompact(proj.senatePhp)}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                            delta < 0
                              ? 'text-rose-700'
                              : delta > 0
                                ? 'text-emerald-700'
                                : 'text-slate-400'
                          }`}
                        >
                          {delta === 0
                            ? '—'
                            : formatPhpCompact(delta, { signed: true })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  {t(language, {
                    fil: `${pageStartIdx + 1}–${Math.min(pageStartIdx + PAGE_SIZE, filteredProjects.length)} sa ${filteredProjects.length.toLocaleString('en-PH')}`,
                    pag: `${pageStartIdx + 1}–${Math.min(pageStartIdx + PAGE_SIZE, filteredProjects.length)} ed ${filteredProjects.length.toLocaleString('en-PH')}`,
                    ceb: `${pageStartIdx + 1}–${Math.min(pageStartIdx + PAGE_SIZE, filteredProjects.length)} sa ${filteredProjects.length.toLocaleString('en-PH')}`,
                    ilo: `${pageStartIdx + 1}–${Math.min(pageStartIdx + PAGE_SIZE, filteredProjects.length)} kadagiti ${filteredProjects.length.toLocaleString('en-PH')}`,
                    en: `${pageStartIdx + 1}–${Math.min(pageStartIdx + PAGE_SIZE, filteredProjects.length)} of ${filteredProjects.length.toLocaleString('en-PH')}`,
                  })}
                </span>
                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {t(language, {
                        fil: 'Nakaraan',
                        pag: 'Imuna',
                        ceb: 'Miagi',
                        ilo: 'Napalabas',
                        en: 'Prev',
                      })}
                    </span>
                  </button>
                  <span className="font-mono font-semibold text-slate-900">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
                  >
                    <span>
                      {t(language, {
                        fil: 'Susunod',
                        pag: 'Ontumbok',
                        ceb: 'Sunod',
                        ilo: 'Sumaruno',
                        en: 'Next',
                      })}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* 5. National Budget Option Gateway */}
      <section className="rounded-2xl bg-[#01407f] p-5 text-white shadow-[0_12px_28px_rgba(1,64,127,0.14)] sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#fbc711] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {t(language, {
                  fil: 'BUONG PILIPINAS · NASYONAL NA BADYET',
                  pag: 'INTIRON PILIPINAS · NASYONAL YA BADYET',
                  ceb: 'TIBUOK PILIPINAS · NASUDNONG BADYET',
                  ilo: 'INTERO A PAGILIAN · NASIONAL A BADYET',
                  en: 'PHILIPPINES · NATIONAL BUDGET EXPLORER',
                })}
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
              {t(language, {
                fil: 'Naghahanap ng pondo para sa Eskwelahan, Ospital, Magsasaka, o Buwis mo?',
                pag: 'Mananap ka na pondo parad Eskuelaan, Ospital, Dumaralos, o Buis mo?',
                ceb: 'Nangita ka og pondo alang sa Eskwelahan, Ospital, Mag-uuma, o Buhis?',
                ilo: 'Agbirbirokka ti pondo para iti Pagadalan, Ospital, Mannalon, wenno Buismo?',
                en: 'Want to check Schools, Hospitals, Farmers, or how VAT taxes fund the budget?',
              })}
            </h2>
            <p className="mt-1.5 text-sm text-[#e3ecf8]">
              {t(language, {
                fil: 'Buksan ang Nasyonal na view anumang oras para suriin ang ₱6.9T Pambansang Badyet, epekto sa bawat nagbabayad ng buwis, sektor ng DOH/DA/NIA, at 318 distrito sa bansa.',
                pag: 'Lukatan so Nasyonal ya view ed anton oras pian nengnengen so ₱6.9T Nasyonal ya Badyet, epekto ed balang manbabayar na buis, sektor na DOH/DA/NIA, tan 318 distrito ed bansa.',
                ceb: 'Ablihi ang Nasudnong view bisan unsang orasa aron makita ang ₱6.9T Nasudnong Badyet, epekto sa buhis, DOH/DA/NIA, ug 318 ka distrito.',
                ilo: 'Lukatan ti Nasional a view iti aniaman nga oras tapno makita ti ₱6.9T Nasional a Badyet, epekto iti buis, DOH/DA/NIA, ken 318 a distrito.',
                en: 'Switch to the National view anytime to explore the ₱6.9T budget, everyday taxpayer impact, DOH/DA/NIA sectors, and 318 districts nationwide.',
              })}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:shrink-0">
            <button
              type="button"
              onClick={onOpenNational}
              className="bp-btn-gold inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm sm:w-auto"
            >
              <span>
                {t(language, {
                  fil: 'Badyet Nasyonal (₱6.9T)',
                  pag: 'Nasyonal ya Badyet (₱6.9T)',
                  ceb: 'Nasudnong Badyet (₱6.9T)',
                  ilo: 'Nasional a Badyet (₱6.9T)',
                  en: 'National Budget (₱6.9T)',
                })}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenNationalImpact}
                className="inline-flex min-h-10 items-center rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                {t(language, {
                  fil: 'Epekto sa Buwis',
                  pag: 'Epekto ed Buis',
                  ceb: 'Epekto sa Buhis',
                  ilo: 'Epekto iti Buis',
                  en: 'Taxpayer Impact',
                })}
              </button>

              <button
                type="button"
                onClick={() => onOpenNationalSector('agriculture')}
                className="inline-flex min-h-10 items-center rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                {t(language, {
                  fil: 'Agrikultura (DA)',
                  pag: 'Agrikultura (DA)',
                  ceb: 'Agrikultura (DA)',
                  ilo: 'Agrikultura (DA)',
                  en: 'Agriculture (DA)',
                })}
              </button>

              <button
                type="button"
                onClick={() => onOpenNationalSector('doh')}
                className="inline-flex min-h-10 items-center rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                DOH
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
