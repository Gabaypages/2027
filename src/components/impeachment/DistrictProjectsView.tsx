import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Building2,
  FileText,
  Info,
  MapPin,
  Minus,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import impeachmentVotesRaw from '../../data/impeachment_votes_2026.json';
import {
  fetchDistrictDetail,
  fetchSenateDpwhProjectsForOffice,
  getSenatePdfUrl,
} from '../../services/bettergov';
import type {
  BudgetBundle,
  DistrictDetailOffice,
  DistrictDetailResponse,
  ImpeachmentDataset,
  ImpeachmentVoteValue,
  SenateDpwhProjectRow,
  SenateProjectStatus,
} from '../../types/budget';
import type { ComplexityMode, Language } from '../../types/ui';
import { buildJoinedImpeachmentRecords } from '../../utils/budgetMath';
import { formatPhpCompact, formatPhpExact } from '../../utils/format';
import { formatChangePhrase, formatPhpSpoken, t } from '../../utils/i18n';
import { CurrencyValue } from '../CurrencyValue';

interface DistrictProjectsViewProps {
  districtId: string;
  bundle: BudgetBundle;
  language: Language;
  mode: ComplexityMode;
  onBack: () => void;
  onSelectDistrict: (districtId: string) => void;
}

const impeachmentDataset = impeachmentVotesRaw as ImpeachmentDataset;
const PROJECTS_PAGE_SIZE = 40;

type StatusFilterTab = 'all' | 'house_insertions' | SenateProjectStatus;
type ProjectSortKey =
  | 'senate'
  | 'house'
  | 'biggest_cut'
  | 'abs_change'
  | 'nep'
  | 'title';

const STATUS_TAB_ORDER: SenateProjectStatus[] = [
  'cut',
  'reduced',
  'raised',
  'added',
  'restored',
  'renamed',
  'unchanged',
  'nep_only',
];

function getVoteBadge(vote: ImpeachmentVoteValue, lang: Language): {
  label: string;
  className: string;
} {
  switch (vote) {
    case 'Yes':
      return {
        label: t(lang, {
          fil: 'Bumoto ng OO',
          pag: 'Bimmotos na ON',
          ceb: 'Mibotar og OO',
          ilo: 'Bimmoto ti WEN',
          en: 'Voted YES',
        }),
        className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      };
    case 'No':
      return {
        label: t(lang, {
          fil: 'Bumoto ng HINDI',
          pag: 'Bimmotos na ANDI',
          ceb: 'Mibotar og DILI',
          ilo: 'Bimmoto ti SAAN',
          en: 'Voted NO',
        }),
        className: 'border-rose-200 bg-rose-50 text-rose-800',
      };
    case 'Abstain':
      return {
        label: t(lang, {
          fil: 'Walang pinili (Abstain)',
          pag: 'Anggapoy pinili (Abstain)',
          ceb: 'Nag-abstain',
          ilo: 'Nag-abstain',
          en: 'Abstained',
        }),
        className: 'border-amber-200 bg-amber-50 text-amber-800',
      };
    case 'Presiding':
      return {
        label: t(lang, {
          fil: 'Namuno sa sesyon',
          pag: 'Nangulo ed sesyon',
          ceb: 'Nangulo sa sesyon',
          ilo: 'Nangidaulo iti sesion',
          en: 'Presided',
        }),
        className: 'border-slate-200 bg-slate-100 text-slate-700',
      };
    case 'Absent':
      return {
        label: t(lang, {
          fil: 'Wala sa sesyon',
          pag: 'Anggapod sesyon',
          ceb: 'Wala sa sesyon',
          ilo: 'Awan iti sesion',
          en: 'Absent',
        }),
        className: 'border-slate-200 bg-slate-100 text-slate-700',
      };
    default:
      return {
        label: t(lang, {
          fil: 'Hindi bumoto',
          pag: 'Agyo bimmotos',
          ceb: 'Wala mibotar',
          ilo: 'Saan a bimmoto',
          en: 'Did not vote',
        }),
        className: 'border-slate-200 bg-slate-100 text-slate-700',
      };
  }
}

function getStatusTabLabel(tab: StatusFilterTab, lang: Language): string {
  switch (tab) {
    case 'all':
      return t(lang, {
        fil: 'Lahat ng proyekto',
        pag: 'Amin ya proyekto',
        ceb: 'Tanang proyekto',
        ilo: 'Amin a proyekto',
        en: 'All projects',
      });
    case 'cut':
      return t(lang, {
        fil: 'Tinanggal ng Senado (₱0)',
        pag: 'Inikkat na Senado (₱0)',
        ceb: 'Gikuha sa Senado (₱0)',
        ilo: 'Inikkat ti Senado (₱0)',
        en: 'Cut to ₱0 by Senate',
      });
    case 'reduced':
      return t(lang, {
        fil: 'Binawasan ng Senado',
        pag: 'Inbawasan na Senado',
        ceb: 'Gikunhoran sa Senado',
        ilo: 'Kinissayan ti Senado',
        en: 'Reduced by Senate',
      });
    case 'raised':
      return t(lang, {
        fil: 'Dinagdagan ng Senado',
        pag: 'Inaruman na Senado',
        ceb: 'Gidugangan sa Senado',
        ilo: 'Innayonan ti Senado',
        en: 'Raised by Senate',
      });
    case 'added':
      return t(lang, {
        fil: 'Idinagdag ng Senado',
        pag: 'Inyarum na Senado',
        ceb: 'Gidugang sa Senado',
        ilo: 'Innayon ti Senado',
        en: 'Inserted by Senate',
      });
    case 'restored':
      return t(lang, {
        fil: 'Ibinalik mula sa NEP',
        pag: 'Impasubli manlapud NEP',
        ceb: 'Gibanhaw gikan sa NEP',
        ilo: 'Insubli manipud NEP',
        en: 'Restored from NEP',
      });
    case 'renamed':
      return t(lang, {
        fil: 'Bagong pangalan',
        pag: 'Balon ngaran',
        ceb: 'Bag-ong ngalan',
        ilo: 'Baro a nagan',
        en: 'Renamed',
      });
    case 'unchanged':
      return t(lang, {
        fil: 'Walang binago',
        pag: 'Anggapoy nauman',
        ceb: 'Walay giusab',
        ilo: 'Awan nagbaliw',
        en: 'Unchanged',
      });
    case 'nep_only':
      return t(lang, {
        fil: 'Tinanggal ng Kongreso',
        pag: 'Inikkat na Kongreso',
        ceb: 'Gikuha sa Kongreso',
        ilo: 'Inikkat ti Kongreso',
        en: 'Dropped in House (NEP only)',
      });
    case 'house_insertions':
      return t(lang, {
        fil: 'Idinagdag ng Kongreso',
        pag: 'Inyarum na Kongreso',
        ceb: 'Gidugang sa Kongreso',
        ilo: 'Innayon ti Kongreso',
        en: 'House insertions',
      });
  }
}

function getSenateStatusBadge(
  status: SenateProjectStatus,
  lang: Language
): { label: string; className: string } {
  switch (status) {
    case 'cut':
      return {
        label: t(lang, {
          fil: 'Tinanggal ng Senado (₱0)',
          pag: 'Inikkat na Senado (₱0)',
          ceb: 'Gikuha sa Senado (₱0)',
          ilo: 'Inikkat ti Senado (₱0)',
          en: 'Cut to ₱0',
        }),
        className: 'border-rose-200 bg-rose-50 text-rose-800',
      };
    case 'reduced':
      return {
        label: t(lang, {
          fil: 'Binawasan ng Senado',
          pag: 'Inbawasan na Senado',
          ceb: 'Gikunhoran sa Senado',
          ilo: 'Kinissayan ti Senado',
          en: 'Reduced',
        }),
        className: 'border-orange-200 bg-orange-50 text-orange-800',
      };
    case 'raised':
      return {
        label: t(lang, {
          fil: 'Dinagdagan ng Senado',
          pag: 'Inaruman na Senado',
          ceb: 'Gidugangan sa Senado',
          ilo: 'Innayonan ti Senado',
          en: 'Raised',
        }),
        className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      };
    case 'added':
      return {
        label: t(lang, {
          fil: 'Idinagdag ng Senado',
          pag: 'Inyarum na Senado',
          ceb: 'Gidugang sa Senado',
          ilo: 'Innayon ti Senado',
          en: 'Senate insertion',
        }),
        className: 'border-blue-200 bg-blue-50 text-blue-800',
      };
    case 'restored':
      return {
        label: t(lang, {
          fil: 'Ibinalik mula sa NEP',
          pag: 'Impasubli manlapud NEP',
          ceb: 'Gibanhaw gikan sa NEP',
          ilo: 'Insubli manipud NEP',
          en: 'Restored',
        }),
        className: 'border-sky-200 bg-sky-50 text-sky-800',
      };
    case 'renamed':
      return {
        label: t(lang, {
          fil: 'Bagong pangalan',
          pag: 'Balon ngaran',
          ceb: 'Bag-ong ngalan',
          ilo: 'Baro a nagan',
          en: 'Renamed',
        }),
        className: 'border-amber-200 bg-amber-50 text-amber-800',
      };
    case 'nep_only':
      return {
        label: t(lang, {
          fil: 'Tinanggal ng Kongreso',
          pag: 'Inikkat na Kongreso',
          ceb: 'Gikuha sa Kongreso',
          ilo: 'Inikkat ti Kongreso',
          en: 'Dropped in House',
        }),
        className: 'border-slate-200 bg-slate-100 text-slate-600',
      };
    default:
      return {
        label: t(lang, {
          fil: 'Walang binago',
          pag: 'Anggapoy nauman',
          ceb: 'Walay giusab',
          ilo: 'Awan nagbaliw',
          en: 'Unchanged',
        }),
        className: 'border-slate-200 bg-slate-100 text-slate-700',
      };
  }
}

function getOfficeNameCandidates(office: DistrictDetailOffice): string[] {
  const candidates: string[] = [];
  const hgab3Year = office.years.find((y) => y.fy === 2027 && y.stage === 'hgab3');
  if (hgab3Year?.matched_label) candidates.push(hgab3Year.matched_label);
  if (office.projects_api) {
    try {
      const parsed = new URL(office.projects_api, 'https://budget.bettergov.ph/');
      const officeParam = parsed.searchParams.get('office');
      if (officeParam) candidates.push(officeParam);
    } catch {
      // Ignore malformed path
    }
  }
  candidates.push(office.name);
  return candidates;
}

export function DistrictProjectsView({
  districtId,
  bundle,
  language,
  mode,
  onBack,
  onSelectDistrict,
}: DistrictProjectsViewProps) {
  const isSimple = mode === 'simple';

  // Match representative + Senate CR data from existing bundle
  const joinedRecord = useMemo(() => {
    const records = buildJoinedImpeachmentRecords(impeachmentDataset, bundle);
    return records.find((r) => r.districtId === districtId) ?? null;
  }, [bundle, districtId]);

  const hgabSummary = useMemo(
    () => bundle.hgabDistricts.data.districts.find((d) => d.id === districtId) ?? null,
    [bundle, districtId]
  );

  const [detail, setDetail] = useState<DistrictDetailResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(true);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailRetryToken, setDetailRetryToken] = useState(0);

  const [selectedOfficeId, setSelectedOfficeId] = useState<string | null>(null);

  // Per-project Senate CR Parquet data for active office
  const [officeProjects, setOfficeProjects] = useState<SenateDpwhProjectRow[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [projectsRetryToken, setProjectsRetryToken] = useState(0);

  // Client-side instant filtering, search, sorting & pagination
  const [statusTab, setStatusTab] = useState<StatusFilterTab>('all');
  const [searchInput, setSearchInput] = useState('');
  const [sortBy, setSortBy] = useState<ProjectSortKey>('senate');
  const [page, setPage] = useState(1);

  // Reset filters when district changes
  useEffect(() => {
    setSelectedOfficeId(null);
    setStatusTab('all');
    setSearchInput('');
    setSortBy('senate');
    setPage(1);
    setOfficeProjects([]);
    setProjectsError(null);
  }, [districtId]);

  // Fetch district detail (multi-year history + office metadata)
  useEffect(() => {
    const controller = new AbortController();
    setDetailLoading(true);
    setDetailError(null);

    fetchDistrictDetail(districtId, controller.signal)
      .then((res) => {
        setDetail(res);
        setSelectedOfficeId((prev) => {
          if (prev && res.data.offices.some((o) => o.id === prev)) return prev;
          return res.data.offices[0]?.id ?? null;
        });
        setDetailLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setDetailError(
          err instanceof Error
            ? err.message
            : 'Unable to load district details from BetterGov.ph.'
        );
        setDetailLoading(false);
      });

    return () => controller.abort();
  }, [districtId, detailRetryToken]);

  const offices = detail?.data.offices ?? [];
  const activeOffice: DistrictDetailOffice | null = useMemo(() => {
    if (offices.length === 0) return null;
    if (selectedOfficeId) {
      return offices.find((o) => o.id === selectedOfficeId) ?? offices[0];
    }
    return offices[0];
  }, [offices, selectedOfficeId]);

  // Load Senate CR per-project Parquet rows for the active office
  useEffect(() => {
    if (!activeOffice) {
      setOfficeProjects([]);
      setProjectsLoading(false);
      setProjectsError(null);
      return;
    }

    let cancelled = false;
    setProjectsLoading(true);
    setProjectsError(null);

    const candidates = getOfficeNameCandidates(activeOffice);
    fetchSenateDpwhProjectsForOffice(candidates)
      .then((rows) => {
        if (cancelled) return;
        setOfficeProjects(rows);
        setProjectsLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setProjectsError(
          err instanceof Error
            ? err.message
            : 'Unable to load per-project Senate Committee Report data.'
        );
        setProjectsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeOffice, projectsRetryToken]);

  const activeSenateOffice = activeOffice
    ? bundle.senateDistricts.offices[activeOffice.id] ?? null
    : null;

  const displayLabel =
    detail?.data.label ?? joinedRecord?.seatLabel ?? hgabSummary?.label ?? districtId;
  const displayRegion =
    detail?.data.region ?? joinedRecord?.region ?? hgabSummary?.region ?? '';
  const repName =
    joinedRecord?.representative ??
    detail?.data.representative?.name ??
    hgabSummary?.representative?.name ??
    '';
  const repParty = joinedRecord?.party ?? '';
  const attributionCode =
    detail?.data.attribution?.code ??
    hgabSummary?.attribution?.code ??
    joinedRecord?.deoTier ??
    'none';

  const coServedDistricts =
    activeOffice?.co_served_districts ?? detail?.data.co_served_districts ?? [];

  // 4-stage headline numbers for the active office
  const fy26Gaa = useMemo(() => {
    if (activeOffice) {
      const y26 = activeOffice.years.find((y) => y.fy === 2026);
      if (y26 && y26.php !== null) return y26.php;
    }
    return detail?.data.headline?.fy2026_gaa_php ?? joinedRecord?.fy2026Gaa ?? null;
  }, [activeOffice, detail, joinedRecord]);

  const fy27Nep =
    activeOffice?.fy2027?.nep_php ??
    detail?.data.headline?.fy2027_nep_php ??
    joinedRecord?.fy2027Nep ??
    null;
  const fy27House =
    activeSenateOffice?.house_php ??
    activeOffice?.fy2027?.hgab3_php ??
    detail?.data.headline?.fy2027_hgab3_php ??
    joinedRecord?.fy2027House ??
    null;
  const fy27Senate =
    activeSenateOffice?.senate_php ??
    (offices.length <= 1 ? joinedRecord?.fy2027Senate ?? null : null);
  const senateVsHouseDelta =
    fy27Senate !== null && fy27House !== null ? fy27Senate - fy27House : null;

  // Build dynamic Senate status tabs from loaded per-project rows
  const statusTabs = useMemo(() => {
    const counts: Record<StatusFilterTab, number> = {
      all: officeProjects.length,
      house_insertions: 0,
      cut: 0,
      reduced: 0,
      raised: 0,
      added: 0,
      restored: 0,
      renamed: 0,
      unchanged: 0,
      nep_only: 0,
    };

    for (const row of officeProjects) {
      counts[row.status] += 1;
      if (row.isHouseInsertion) counts.house_insertions += 1;
    }

    const tabs: Array<{ key: StatusFilterTab; label: string; count: number }> = [
      { key: 'all', label: getStatusTabLabel('all', language), count: counts.all },
    ];

    for (const key of STATUS_TAB_ORDER) {
      if (counts[key] > 0) {
        tabs.push({
          key,
          label: getStatusTabLabel(key, language),
          count: counts[key],
        });
      }
    }

    if (counts.house_insertions > 0) {
      tabs.push({
        key: 'house_insertions',
        label: getStatusTabLabel('house_insertions', language),
        count: counts.house_insertions,
      });
    }

    return tabs;
  }, [officeProjects, language]);

  // Filter & sort projects client-side (instant)
  const filteredProjects = useMemo(() => {
    const q = searchInput.trim().toLowerCase();

    const matched = officeProjects.filter((row) => {
      if (statusTab === 'house_insertions') {
        if (!row.isHouseInsertion) return false;
      } else if (statusTab !== 'all' && row.status !== statusTab) {
        return false;
      }

      if (q) {
        const hay =
          `${row.title} ${row.hbTitle ?? ''} ${row.program} ${row.pap}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      switch (sortBy) {
        case 'senate': {
          const diff = (b.senatePhp ?? -1) - (a.senatePhp ?? -1);
          if (diff !== 0) return diff;
          return (b.housePhp ?? -1) - (a.housePhp ?? -1);
        }
        case 'house':
          return (b.housePhp ?? -1) - (a.housePhp ?? -1);
        case 'nep':
          return (b.nepPhp ?? -1) - (a.nepPhp ?? -1);
        case 'biggest_cut': {
          const aCut = a.changePhp ?? 0;
          const bCut = b.changePhp ?? 0;
          if (aCut !== bCut) return aCut - bCut; // Most negative first
          return (b.housePhp ?? -1) - (a.housePhp ?? -1);
        }
        case 'abs_change': {
          const diff = Math.abs(b.changePhp ?? 0) - Math.abs(a.changePhp ?? 0);
          if (diff !== 0) return diff;
          return (b.housePhp ?? -1) - (a.housePhp ?? -1);
        }
        case 'title':
          return a.title.localeCompare(b.title);
      }
    });
  }, [officeProjects, statusTab, searchInput, sortBy]);

  // Compute filtered subtotals (NEP / House / Senate)
  const filteredTotals = useMemo(() => {
    let nep = 0;
    let house = 0;
    let senate = 0;
    for (const r of filteredProjects) {
      nep += r.nepPhp ?? 0;
      house += r.housePhp ?? 0;
      senate += r.senatePhp ?? 0;
    }
    return { nep, house, senate, senateVsHouse: senate - house };
  }, [filteredProjects]);

  const totalProjects = filteredProjects.length;
  const totalPages = Math.max(1, Math.ceil(totalProjects / PROJECTS_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStartIdx = (safePage - 1) * PROJECTS_PAGE_SIZE;
  const visibleProjects = filteredProjects.slice(
    pageStartIdx,
    pageStartIdx + PROJECTS_PAGE_SIZE
  );
  const pageStart = totalProjects === 0 ? 0 : pageStartIdx + 1;
  const pageEnd = Math.min(pageStartIdx + visibleProjects.length, totalProjects);

  const yearsOrdered = useMemo(() => {
    if (!activeOffice?.years?.length) return [];
    const stageRank = (stage: string) => {
      const s = stage.toLowerCase();
      if (s === 'gaa') return 0;
      if (s === 'nep') return 1;
      if (s === 'hgab2') return 2;
      if (s === 'hgab3') return 3;
      if (s === 'senate_cr') return 4;
      return 5;
    };

    const list = [...activeOffice.years].sort((a, b) => {
      if (a.fy !== b.fy) return a.fy - b.fy;
      return stageRank(a.stage) - stageRank(b.stage);
    });

    if (fy27Senate !== null) {
      list.push({
        fy: 2027,
        stage: 'senate_cr',
        stage_label: t(language, {
          fil: 'Senado (Committee Report)',
          pag: 'Senado (Committee Report)',
          ceb: 'Senado (Committee Report)',
          ilo: 'Senado (Committee Report)',
          en: 'Senate (Committee Report)',
        }),
        php: fy27Senate,
      });
    }

    return list;
  }, [activeOffice, fy27Senate, language]);

  const maxYearPhp = useMemo(
    () => Math.max(...yearsOrdered.map((y) => y.php ?? 0), 1),
    [yearsOrdered]
  );

  const voteInfo = joinedRecord ? getVoteBadge(joinedRecord.vote, language) : null;

  const formatAmount = (val: number | null | undefined) =>
    isSimple ? formatPhpSpoken(val, language) : formatPhpCompact(val);

  const renderSenateChange = (row: SenateDpwhProjectRow) => {
    if (row.status === 'nep_only') {
      return (
        <span className="text-xs text-slate-500">
          {t(language, {
            fil: 'Wala sa House at Senado',
            pag: 'Anggapod House tan Senado',
            ceb: 'Wala sa House ug Senado',
            ilo: 'Awan iti House ken Senado',
            en: 'Not in House or Senate',
          })}
        </span>
      );
    }

    const delta = row.changePhp;
    if (delta === null || delta === undefined || Math.abs(delta) < 1) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
          <Minus className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>
            {t(language, {
              fil: 'Walang binago',
              pag: 'Anggapoy nauman',
              ceb: 'Walay giusab',
              ilo: 'Awan nagbaliw',
              en: 'No change',
            })}
          </span>
        </span>
      );
    }

    if (isSimple) {
      const isUp = delta > 0;
      return (
        <span
          title={formatPhpExact(delta, { signed: true })}
          className={`inline-flex items-center gap-1 text-xs font-semibold ${
            isUp ? 'text-blue-700' : 'text-orange-700'
          }`}
        >
          {isUp ? (
            <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{formatChangePhrase(delta, language)}</span>
        </span>
      );
    }

    return <CurrencyValue value={delta} signed colorBySign />;
  };

  return (
    <div className="space-y-8">
      {/* Top navigation back to districts list */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {districtId.toLowerCase().startsWith('leg:pangasinan:')
              ? t(language, {
                  fil: 'Bumalik sa Pangasinan',
                  pag: 'Ompawil ed Pangasinan',
                  ceb: 'Balik sa Pangasinan',
                  ilo: 'Agsubli iti Pangasinan',
                  en: 'Back to Pangasinan',
                })
              : t(language, {
                  fil: 'Bumalik sa Ang Lugar Mo',
                  pag: 'Ompawil ed Lugar Mo',
                  ceb: 'Balik sa Imong Lugar',
                  ilo: 'Agsubli iti Lugarmo',
                  en: 'Back to Your Area',
                })}
          </span>
        </button>
      </div>

      {/* 1. District Hero */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
          {displayRegion && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{displayRegion}</span>
            </span>
          )}
          {attributionCode && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={
                  attributionCode === 'B'
                    ? 'text-amber-800'
                    : attributionCode === 'A'
                      ? 'text-slate-700'
                      : 'text-slate-500'
                }
              >
                {attributionCode === 'A'
                  ? t(language, {
                      fil: 'Sariling opisina ng DPWH (Tier A)',
                      pag: 'Bukor ya opisina na DPWH (Tier A)',
                      ceb: 'Kaugalingong opisina sa DPWH (Tier A)',
                      ilo: 'Bukod nga opisina ti DPWH (Tier A)',
                      en: 'Lone DPWH Office (Tier A)',
                    })
                  : attributionCode === 'B'
                    ? t(language, {
                        fil: 'Magkahating opisina ng DPWH (Tier B)',
                        pag: 'Mankabingay ya opisina na DPWH (Tier B)',
                        ceb: 'Nagbahin nga opisina sa DPWH (Tier B)',
                        ilo: 'Pagbibingayan nga opisina ti DPWH (Tier B)',
                        en: 'Shared DPWH Office (Tier B)',
                      })
                    : t(language, {
                        fil: 'Walang nakalistang DPWH DEO',
                        pag: 'Anggapoy akalista ya DPWH DEO',
                        ceb: 'Walay nakalistang DPWH DEO',
                        ilo: 'Awan nakalista a DPWH DEO',
                        en: 'No mapped DPWH DEO',
                      })}
              </span>
            </>
          )}
        </div>

        <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
          {displayLabel}
        </h1>

        {/* Representative & Vote Strip */}
        {(repName || voteInfo) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5">
            {repName && (
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-500">
                  {t(language, {
                    fil: 'Kongresista ng Distrito',
                    pag: 'Kongresista na Distrito',
                    ceb: 'Kongresista sa Distrito',
                    ilo: 'Kongresista ti Distrito',
                    en: 'District Representative',
                  })}
                </div>
                <div className="text-sm font-bold text-slate-950 sm:text-base">
                  {repName}
                  {repParty && (
                    <span className="ml-2 text-xs font-normal text-slate-500">
                      ({repParty})
                    </span>
                  )}
                </div>
              </div>
            )}

            {voteInfo && (
              <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                <span className="text-xs text-slate-500">
                  {t(language, {
                    fil: 'Boto sa impeachment (Mayo 11, 2026):',
                    pag: 'Botos ed impeachment (Mayo 11, 2026):',
                    ceb: 'Boto sa impeachment (Mayo 11, 2026):',
                    ilo: 'Boto iti impeachment (Mayo 11, 2026):',
                    en: 'May 11, 2026 impeachment vote:',
                  })}
                </span>
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${voteInfo.className}`}
                >
                  {voteInfo.label}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Attribution & Honest Disclaimer Banner */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-sm leading-relaxed text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="space-y-1.5">
            <p>
              <strong className="font-semibold">
                {t(language, {
                  fil: 'Paalala sa datos:',
                  pag: 'Panonot ed datos:',
                  ceb: 'Pahinumdom sa datos:',
                  ilo: 'Palagip iti datos:',
                  en: 'Data reminder:',
                })}
              </strong>{' '}
              {t(language, {
                fil: 'Ang mga proyektong ito ay nasa ilalim ng lokal na opisina ng DPWH (District Engineering Office) — hindi personal na pondo o hawak ng Kongresista. Ipinapakita rito ang bawat proyekto mula sa plano ng Pangulo (2027 NEP), binago ng Kongreso (HB 10858), hanggang sa bersyon ng Senate Committee Report (hindi pa final).',
                pag: 'Saray proyekto dia et walad silong na lokal ya opisina na DPWH (District Engineering Office) — aliwan personal a pondo na Kongresista. Ipapanengneng dia so balang proyekto manlapud plano na Presidente (2027 NEP), bersion na Kongreso (HB 10858), anggad Senate Committee Report (agni final).',
                ceb: 'Kini nga mga proyekto ubos sa lokal nga opisina sa DPWH (District Engineering Office) — dili personal nga pondo sa Kongresista. Gipakita dinhi ang matag proyekto gikan sa plano sa Presidente (2027 NEP), bersyon sa Kongreso (HB 10858), hangtod sa Senate Committee Report (dili pa final).',
                ilo: 'Dagitoy a proyekto ket adda iti lokal nga opisina ti DPWH (District Engineering Office) — saan a personal a pondo ti Kongresista. Maipakpakita ditoy ti tunggal proyekto manipud iti plano ti Presidente (2027 NEP), bersion ti Kongreso (HB 10858), agingga iti Senate Committee Report (saan pay a final).',
                en: 'These projects belong to the local DPWH District Engineering Office — not personal funds controlled by any Representative. Every project below tracks all three FY2027 stages: President’s NEP proposal, House Bill 10858, and the Senate Committee Report (not final yet).',
              })}
            </p>

            {attributionCode === 'B' && coServedDistricts.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs text-amber-900">
                <span className="font-semibold">
                  {t(language, {
                    fil: 'Magkahating opisina kasama ang:',
                    pag: 'Mankabingay ya opisina kaiba so:',
                    ceb: 'Nagbahin nga opisina uban sa:',
                    ilo: 'Kadua iti daytoy nga opisina:',
                    en: 'Shared office co-serving:',
                  })}
                </span>
                {coServedDistricts.map((co) => (
                  <button
                    key={co.id}
                    type="button"
                    onClick={() => onSelectDistrict(co.id)}
                    className="rounded-md border border-amber-300 bg-white/80 px-2 py-0.5 font-medium text-amber-950 transition-colors hover:bg-white"
                  >
                    {co.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Loading / Error states for district detail */}
      {detailLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
        </div>
      ) : detailError ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center">
          <p className="text-sm font-semibold text-slate-900">
            {t(language, {
              fil: 'Hindi ma-load ang detalye ng distrito sa ngayon.',
              pag: 'Agyo na-load so detalye na distrito natan.',
              ceb: 'Dili ma-load ang detalye sa distrito karon.',
              ilo: 'Saan a ma-load ti detalye ti distrito ita.',
              en: 'Could not load district project details right now.',
            })}
          </p>
          <p className="mt-1 text-xs text-slate-500">{detailError}</p>
          <button
            type="button"
            onClick={() => setDetailRetryToken((n) => n + 1)}
            className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t(language, {
                fil: 'Subukan muli',
                pag: 'Salien lamet',
                ceb: 'Sulayi pag-usab',
                ilo: 'Padasen manen',
                en: 'Try again',
              })}
            </span>
          </button>
        </div>
      ) : offices.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="font-display text-lg font-bold text-slate-950">
            {t(language, {
              fil: 'Walang nakalistang DPWH District Engineering Office sa distritong ito',
              pag: 'Anggapoy akalista ya DPWH District Engineering Office ed sayan distrito',
              ceb: 'Walay nakalistang DPWH District Engineering Office niining distritoha',
              ilo: 'Awan nakalista a DPWH District Engineering Office iti daytoy a distrito',
              en: 'No national DPWH District Engineering Office is mapped for this district',
            })}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            {t(language, {
              fil: 'Karaniwan itong nangyayari sa mga distrito sa BARMM kung saan ang sariling Ministry of Public Works ng rehiyon ang namamahala sa lokal na imprastraktura.',
              pag: 'Kaslakan ya nagagawa iya ed saray distrito na BARMM no iner say bukod dan Ministry of Public Works so mangaasikaso ed lokal ya imprastraktura.',
              ceb: 'Kasagaran kini mahitabo sa mga distrito sa BARMM diin ang ilang kaugalingong Ministry of Public Works ang nagdumala sa lokal nga imprastraktura.',
              ilo: 'Kadawyan daytoy kadagiti distrito iti BARMM a ti bukodda a Ministry of Public Works ti mangimatmaton kadagiti lokal a proyekto.',
              en: 'This applies to BARMM districts where public works are administered regionally by the BARMM Ministry of Public Works rather than a national DPWH DEO.',
            })}
          </p>
        </section>
      ) : (
        <>
          {/* Office Switcher when a district is served by >1 DPWH DEO */}
          {offices.length > 1 && (
            <section aria-label="Select DPWH engineering office" className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                {t(language, {
                  fil: `Piliin ang opisina ng DPWH (${offices.length} opisina sa distritong ito)`,
                  pag: `Pilien so opisina na DPWH (${offices.length} opisina ed sayan distrito)`,
                  ceb: `Pilia ang opisina sa DPWH (${offices.length} ka opisina niining distritoha)`,
                  ilo: `Pilien ti opisina ti DPWH (${offices.length} nga opisina iti daytoy a distrito)`,
                  en: `Select DPWH Engineering Office (${offices.length} offices serve this district)`,
                })}
              </div>
              <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto md:flex-wrap md:overflow-visible">
                {offices.map((office) => {
                  const active = office.id === activeOffice?.id;
                  return (
                    <button
                      key={office.id}
                      type="button"
                      onClick={() => {
                        setSelectedOfficeId(office.id);
                        setStatusTab('all');
                        setPage(1);
                      }}
                      className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{office.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 2. Active Office 4-Stage Summary Cards */}
          {activeOffice && (
            <section aria-labelledby="office-summary-heading" className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2
                    id="office-summary-heading"
                    className="font-display text-xl font-bold tracking-tight text-slate-950"
                  >
                    {activeOffice.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {activeOffice.kind_label} · {activeOffice.tier_text}
                  </p>
                </div>
                {senateVsHouseDelta !== null && senateVsHouseDelta !== 0 && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      senateVsHouseDelta > 0 ? 'text-blue-700' : 'text-orange-700'
                    }`}
                  >
                    {senateVsHouseDelta > 0 ? (
                      <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <TrendingDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {t(language, {
                        fil: `Senado vs Kongreso: ${formatChangePhrase(senateVsHouseDelta, 'fil')}`,
                        pag: `Senado vs Kongreso: ${formatChangePhrase(senateVsHouseDelta, 'pag')}`,
                        ceb: `Senado vs Kongreso: ${formatChangePhrase(senateVsHouseDelta, 'ceb')}`,
                        ilo: `Senado vs Kongreso: ${formatChangePhrase(senateVsHouseDelta, 'ilo')}`,
                        en: `Senate vs House: ${formatChangePhrase(senateVsHouseDelta, 'en')}`,
                      })}
                    </span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: t(language, {
                      fil: 'Noong 2026 (GAA)',
                      pag: 'Nen 2026 (GAA)',
                      ceb: 'Niadtong 2026 (GAA)',
                      ilo: 'Idi 2026 (GAA)',
                      en: 'FY2026 GAA',
                    }),
                    value: fy26Gaa,
                    accent: 'border-slate-200 bg-white',
                    sub: t(language, {
                      fil: 'Badyet ng opisina noong 2026',
                      pag: 'Badyet na opisina nen 2026',
                      ceb: 'Badyet sa opisina niadtong 2026',
                      ilo: 'Badyet ti opisina idi 2026',
                      en: 'Prior-year enacted office budget',
                    }),
                  },
                  {
                    label: t(language, {
                      fil: 'Plano ng Pangulo (2027 NEP)',
                      pag: 'Plano na Presidente (2027 NEP)',
                      ceb: 'Plano sa Presidente (2027 NEP)',
                      ilo: 'Plano ti Presidente (2027 NEP)',
                      en: 'FY2027 NEP (Proposal)',
                    }),
                    value: fy27Nep,
                    accent: 'border-slate-200 bg-white',
                    sub: activeOffice.fy2027?.nep_records
                      ? `${activeOffice.fy2027.nep_records} ${t(language, {
                          fil: 'proyekto sa NEP',
                          pag: 'proyekto ed NEP',
                          ceb: 'ka proyekto sa NEP',
                          ilo: 'a proyekto iti NEP',
                          en: 'NEP projects',
                        })}`
                      : undefined,
                  },
                  {
                    label: t(language, {
                      fil: 'Binago ng Kongreso (HB 10858)',
                      pag: 'Bersion na Kongreso (HB 10858)',
                      ceb: 'Bersyon sa Kongreso (HB 10858)',
                      ilo: 'Bersion ti Kongreso (HB 10858)',
                      en: 'FY2027 House Bill',
                    }),
                    value: fy27House,
                    accent: 'border-blue-200 bg-blue-50/40',
                    sub: activeOffice.fy2027?.hgab3_records
                      ? `${activeOffice.fy2027.hgab3_records} ${t(language, {
                          fil: 'proyekto sa House bill',
                          pag: 'proyekto ed House bill',
                          ceb: 'ka proyekto sa House bill',
                          ilo: 'a proyekto iti House bill',
                          en: 'House bill projects',
                        })}`
                      : undefined,
                  },
                  {
                    label: t(language, {
                      fil: 'Binago ng Senado (CR)',
                      pag: 'Bersion na Senado (CR)',
                      ceb: 'Bersyon sa Senado (CR)',
                      ilo: 'Bersion ti Senado (CR)',
                      en: 'FY2027 Senate CR',
                    }),
                    value: fy27Senate,
                    accent:
                      'border-[#01407f] bg-[#01407f] text-white shadow-[0_8px_24px_rgba(1,64,127,0.14)]',
                    darkCard: true,
                    sub: activeSenateOffice?.inserted
                      ? t(language, {
                          fil: `${activeSenateOffice.inserted.cut_rows} sa ${activeSenateOffice.inserted.rows} idinagdag ng Kongreso ang tinanggal`,
                          pag: `${activeSenateOffice.inserted.cut_rows} ed ${activeSenateOffice.inserted.rows} inyarum na Kongreso so inikkat`,
                          ceb: `${activeSenateOffice.inserted.cut_rows} sa ${activeSenateOffice.inserted.rows} nga gidugang sa Kongreso ang gikuha`,
                          ilo: `${activeSenateOffice.inserted.cut_rows} kadagiti ${activeSenateOffice.inserted.rows} nga innayon ti Kongreso ti inikkat`,
                          en: `${activeSenateOffice.inserted.cut_rows} of ${activeSenateOffice.inserted.rows} House insertions cut`,
                        })
                      : t(language, {
                          fil: 'Hindi pa final (Committee Report)',
                          pag: 'Agni final (Committee Report)',
                          ceb: 'Dili pa final (Committee Report)',
                          ilo: 'Saan pay a final (Committee Report)',
                          en: 'Committee Report (not final yet)',
                        }),
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className={`rounded-2xl border p-4 sm:p-5 ${card.accent}`}
                  >
                    <div
                      className={`text-xs font-semibold ${
                        card.darkCard ? 'text-[#fbc711]' : 'text-slate-500'
                      }`}
                    >
                      {card.label}
                    </div>
                    <div
                      title={formatPhpExact(card.value)}
                      className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                        card.darkCard ? 'text-white' : 'text-slate-950'
                      }`}
                    >
                      {formatAmount(card.value)}
                    </div>
                    {card.sub && (
                      <div
                        className={`mt-1 text-xs ${
                          card.darkCard ? 'text-[#e3ecf8]' : 'text-slate-500'
                        }`}
                      >
                        {card.sub}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Multi-Year Office History (FY2020–FY2027) */}
              {yearsOrdered.length > 1 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(1,64,127,0.06)]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-950">
                      {t(language, {
                        fil: 'Kasaysayan ng badyet ng opisina (2020–2027)',
                        pag: 'Kasaysayan na badyet na opisina (2020–2027)',
                        ceb: 'Kasaysayan sa badyet sa opisina (2020–2027)',
                        ilo: 'Pakasaritaan ti badyet ti opisina (2020–2027)',
                        en: 'Multi-year office budget history (2020–2027)',
                      })}
                    </h3>
                    <span className="text-xs text-slate-500">
                      {t(language, {
                        fil: 'Buong taunang alokasyon ng DPWH DEO',
                        pag: 'Pakabuklan ya tinaon a pondo na DPWH DEO',
                        ceb: 'Kinatibuk-ang tinuig nga alokasyon sa DPWH DEO',
                        ilo: 'Pakabuklan a tinawen a pondo ti DPWH DEO',
                        en: 'Annual DPWH DEO totals',
                      })}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {yearsOrdered.map((entry) => {
                      const pct = entry.php ? (entry.php / maxYearPhp) * 100 : 0;
                      const isSenate = entry.stage === 'senate_cr';
                      const is2027Nep = entry.fy === 2027 && entry.stage === 'nep';
                      const is2027House = entry.fy === 2027 && !isSenate && !is2027Nep;
                      const barClass = isSenate
                        ? 'bg-slate-900'
                        : is2027House
                          ? 'bg-blue-600'
                          : is2027Nep
                            ? 'bg-sky-500'
                            : 'bg-slate-400';

                      return (
                        <div key={`${entry.fy}-${entry.stage}`} className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs">
                            <span className="font-medium text-slate-700">
                              <span className="font-mono font-semibold text-slate-950">
                                {entry.fy}
                              </span>{' '}
                              <span
                                className={
                                  isSenate
                                    ? 'font-semibold text-slate-900'
                                    : 'text-slate-500'
                                }
                              >
                                · {entry.stage_label}
                              </span>
                            </span>
                            <div className="flex items-center gap-2">
                              {isSenate &&
                                senateVsHouseDelta !== null &&
                                senateVsHouseDelta !== 0 && (
                                  <span
                                    title={formatPhpExact(senateVsHouseDelta, {
                                      signed: true,
                                    })}
                                    className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${
                                      senateVsHouseDelta > 0
                                        ? 'text-blue-700'
                                        : 'text-orange-700'
                                    }`}
                                  >
                                    {senateVsHouseDelta > 0 ? (
                                      <ArrowUp
                                        className="h-3 w-3 shrink-0"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <ArrowDown
                                        className="h-3 w-3 shrink-0"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span>
                                      {isSimple
                                        ? formatChangePhrase(senateVsHouseDelta, language)
                                        : formatPhpCompact(senateVsHouseDelta, {
                                            signed: true,
                                          })}
                                    </span>
                                  </span>
                                )}
                              <span
                                title={formatPhpExact(entry.php)}
                                className="font-mono font-semibold tabular-nums text-slate-950"
                              >
                                {formatAmount(entry.php)}
                              </span>
                            </div>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${barClass}`}
                              style={{ width: `${Math.max(pct, entry.php ? 2.5 : 0)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* 3. Project-by-Project Line Items (NEP -> House -> Senate CR) */}
          {activeOffice && (
            <section
              aria-labelledby="district-projects-heading"
              className="rounded-2xl border border-slate-200 bg-white"
            >
              <div className="space-y-4 border-b border-slate-200 p-5 sm:p-6">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <h2
                      id="district-projects-heading"
                      className="font-display text-xl font-bold tracking-tight text-slate-950"
                    >
                      {t(language, {
                        fil: 'Mga eksaktong proyekto sa distrito mo (NEP → Kongreso → Senado)',
                        pag: 'Saray eksakton proyekto ed distritom (NEP → Kongreso → Senado)',
                        ceb: 'Mga eksaktong proyekto sa imong distrito (NEP → Kongreso → Senado)',
                        ilo: 'Dagiti eksakto a proyekto iti distritom (NEP → Kongreso → Senado)',
                        en: 'Exact local projects in your district (NEP → House → Senate)',
                      })}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {t(language, {
                        fil: `Maghanap ng barangay, kalsada, tulay, o flood control sa ${activeOffice.name} at makita kung alin ang tinanggal, binawasan, dinagdagan, o pinanatili ng Senado.`,
                        pag: `Mananap na barangay, dalan, taytay, o flood control ed ${activeOffice.name} pian nanengneng no dinan so inikkat, inbawasan, inaruman, o tinilak na Senado.`,
                        ceb: `Pangitaa ang barangay, karsada, tulay, o flood control sa ${activeOffice.name} ug tan-awa kon hain ang gikuha, gikunhoran, gidugangan, o gipabilin sa Senado.`,
                        ilo: `Biroken ti barangay, kalsada, rangtay, wenno flood control iti ${activeOffice.name} tapno makita no ania ti inikkat, kinissayan, innayonan, wenno pinagtalinaed ti Senado.`,
                        en: `Search by road, bridge, barangay, or flood-control project under ${activeOffice.name} to see exact NEP, House Bill 10858, and Senate Committee Report figures.`,
                      })}
                    </p>
                  </div>

                  {/* Search Input */}
                  <div className="relative w-full lg:w-80">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchInput}
                      onChange={(e) => {
                        setSearchInput(e.target.value);
                        setPage(1);
                      }}
                      placeholder={t(language, {
                        fil: 'Maghanap ng kalsada, tulay, barangay...',
                        pag: 'Mananap na dalan, taytay, barangay...',
                        ceb: 'Pangitaa ang karsada, tulay, barangay...',
                        ilo: 'Biroken ti kalsada, rangtay, barangay...',
                        en: 'Search road, bridge, barangay, flood control...',
                      })}
                      aria-label={t(language, {
                        fil: 'Maghanap ng proyekto',
                        pag: 'Mananap na proyekto',
                        ceb: 'Pangita og proyekto',
                        ilo: 'Biroken ti proyekto',
                        en: 'Search district projects',
                      })}
                      className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pr-9 pl-9 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none md:h-10 md:text-sm"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchInput('');
                          setPage(1);
                        }}
                        aria-label={t(language, {
                          fil: 'Burahin ang paghahanap',
                          pag: 'Buralen so anapen',
                          ceb: 'Papason ang pagpangita',
                          ilo: 'Ikkaten ti biroken',
                          en: 'Clear search',
                        })}
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Senate Status Filter Tabs + Sort Dropdown */}
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div
                    role="tablist"
                    aria-label={t(language, {
                      fil: 'Salain ayon sa aksyon ng Senado',
                      pag: 'Pilien unong ed aramid na Senado',
                      ceb: 'Salaa sumala sa aksyon sa Senado',
                      ilo: 'Pilien sigun iti aramid ti Senado',
                      en: 'Filter projects by Senate action',
                    })}
                    className="no-scrollbar -mx-5 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-5 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
                  >
                    {statusTabs.map((tab) => {
                      const active = statusTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          role="tab"
                          aria-selected={active}
                          type="button"
                          onClick={() => {
                            setStatusTab(tab.key);
                            setPage(1);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              active ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <label className="flex w-full items-center gap-2.5 text-xs text-slate-600 md:w-auto">
                    <span className="w-16 shrink-0 font-medium whitespace-nowrap md:w-auto md:font-normal">
                      {t(language, {
                        fil: 'Ayusin',
                        pag: 'Urnosen',
                        ceb: 'Han-ay',
                        ilo: 'Urnos',
                        en: 'Sort',
                      })}
                    </span>
                    <select
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value as ProjectSortKey);
                        setPage(1);
                      }}
                      className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-base font-medium text-slate-800 focus:border-blue-500 focus:outline-none md:h-9 md:flex-none md:px-2.5 md:text-xs"
                    >
                      <option value="senate">
                        {t(language, {
                          fil: 'Pinakamalaki sa Senado (CR)',
                          pag: 'Sankabalgan ed Senado (CR)',
                          ceb: 'Labing dako sa Senado (CR)',
                          ilo: 'Kadakkelan iti Senado (CR)',
                          en: 'Largest in Senate CR',
                        })}
                      </option>
                      <option value="biggest_cut">
                        {t(language, {
                          fil: 'Pinakamalaking bawas ng Senado',
                          pag: 'Sankabalgan ya inbawas na Senado',
                          ceb: 'Labing dakong kuha sa Senado',
                          ilo: 'Kadakkelan a kinissayan ti Senado',
                          en: 'Biggest Senate Cut',
                        })}
                      </option>
                      <option value="house">
                        {t(language, {
                          fil: 'Pinakamalaki sa House bill',
                          pag: 'Sankabalgan ed House bill',
                          ceb: 'Labing dako sa House bill',
                          ilo: 'Kadakkelan iti House bill',
                          en: 'Largest in House Bill',
                        })}
                      </option>
                      <option value="abs_change">
                        {t(language, {
                          fil: 'Pinakamalaking binago ng Senado',
                          pag: 'Sankabalgan ya inuman na Senado',
                          ceb: 'Labing dakong giusab sa Senado',
                          ilo: 'Kadakkelan a binaliwan ti Senado',
                          en: 'Biggest Senate Change',
                        })}
                      </option>
                      <option value="nep">
                        {t(language, {
                          fil: 'Pinakamalaki sa plano ng Pangulo (NEP)',
                          pag: 'Sankabalgan ed plano na Presidente (NEP)',
                          ceb: 'Labing dako sa plano sa Presidente (NEP)',
                          ilo: 'Kadakkelan iti plano ti Presidente (NEP)',
                          en: 'Largest in NEP Proposal',
                        })}
                      </option>
                      <option value="title">
                        {t(language, {
                          fil: 'Pangalan (A–Z)',
                          pag: 'Ngaran (A–Z)',
                          ceb: 'Ngalan (A–Z)',
                          ilo: 'Nagan (A–Z)',
                          en: 'Project Title (A–Z)',
                        })}
                      </option>
                    </select>
                  </label>
                </div>

                {/* Filtered Subtotals Bar */}
                {!projectsLoading && !projectsError && filteredProjects.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">
                      {t(language, {
                        fil: `Kabuuan ng ${filteredProjects.length} proyekto:`,
                        pag: `Pakabuklan na ${filteredProjects.length} proyekto:`,
                        ceb: `Total sa ${filteredProjects.length} ka proyekto:`,
                        ilo: `Pakabuklan ti ${filteredProjects.length} a proyekto:`,
                        en: `Filtered total (${filteredProjects.length} projects):`,
                      })}
                    </span>
                    <span>
                      NEP:{' '}
                      <strong
                        title={formatPhpExact(filteredTotals.nep)}
                        className="font-mono tabular-nums text-slate-800"
                      >
                        {formatAmount(filteredTotals.nep)}
                      </strong>
                    </span>
                    <span>
                      {t(language, {
                        fil: 'Kongreso:',
                        pag: 'Kongreso:',
                        ceb: 'Kongreso:',
                        ilo: 'Kongreso:',
                        en: 'House:',
                      })}{' '}
                      <strong
                        title={formatPhpExact(filteredTotals.house)}
                        className="font-mono tabular-nums text-slate-900"
                      >
                        {formatAmount(filteredTotals.house)}
                      </strong>
                    </span>
                    <span>
                      {t(language, {
                        fil: 'Senado:',
                        pag: 'Senado:',
                        ceb: 'Senado:',
                        ilo: 'Senado:',
                        en: 'Senate:',
                      })}{' '}
                      <strong
                        title={formatPhpExact(filteredTotals.senate)}
                        className="font-mono tabular-nums text-slate-950"
                      >
                        {formatAmount(filteredTotals.senate)}
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Projects List Content */}
              {projectsLoading ? (
                <div className="space-y-2 p-6">
                  <p className="text-xs font-medium text-slate-500">
                    {t(language, {
                      fil: 'Ikinakarga ang eksaktong listahan ng mga proyekto (NEP, Kongreso, at Senado)...',
                      pag: 'Ilo-load so eksakton listaan na saray proyekto (NEP, Kongreso, tan Senado)...',
                      ceb: 'Gikarga ang eksaktong listahan sa mga proyekto (NEP, Kongreso, ug Senado)...',
                      ilo: 'Malkarga ti eksakto a listaan dagiti proyekto (NEP, Kongreso, ken Senado)...',
                      en: 'Loading per-project NEP, House, and Senate Committee Report records...',
                    })}
                  </p>
                  <div className="divide-y divide-slate-100">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="py-4">
                        <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                        <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : projectsError ? (
                <div className="p-8 text-center">
                  <p className="text-sm font-semibold text-slate-900">
                    {t(language, {
                      fil: 'Hindi ma-load ang listahan ng mga proyekto.',
                      pag: 'Agyo na-load so listaan na saray proyekto.',
                      ceb: 'Dili ma-load ang listahan sa mga proyekto.',
                      ilo: 'Saan a ma-load ti listaan dagiti proyekto.',
                      en: 'Could not load the per-project Senate dataset.',
                    })}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{projectsError}</p>
                  <button
                    type="button"
                    onClick={() => setProjectsRetryToken((n) => n + 1)}
                    className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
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
              ) : visibleProjects.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-sm font-medium text-slate-900">
                    {t(language, {
                      fil: 'Walang nahanap na proyekto sa piniling filter.',
                      pag: 'Anggapoy nalmo ya proyekto ed pinilin filter.',
                      ceb: 'Walay nakit-an nga proyekto sa napiling filter.',
                      ilo: 'Awan nasarakan a proyekto iti napili a filter.',
                      en: 'No matching projects found for this filter.',
                    })}
                  </p>
                  {(searchInput || statusTab !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput('');
                        setStatusTab('all');
                        setPage(1);
                      }}
                      className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {t(language, {
                        fil: 'Ipakita lahat ng proyekto',
                        pag: 'Ipanengneng amin ya proyekto',
                        ceb: 'Ipakita ang tanang proyekto',
                        ilo: 'Ipakita amin a proyekto',
                        en: 'Show all projects',
                      })}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Mobile Project Cards (<md) */}
                  <div className="divide-y divide-slate-100 md:hidden">
                    {visibleProjects.map((row) => {
                      const badge = getSenateStatusBadge(row.status, language);
                      const senatePdf = getSenatePdfUrl(row.senateDoc, row.senatePage);
                      return (
                        <article key={`m-${row.id}`} className="space-y-3 p-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                            {row.isHouseInsertion && (
                              <span className="inline-flex items-center rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-800">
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

                          <div className="min-w-0">
                            <h3 className="break-words text-sm font-semibold leading-snug text-slate-950">
                              {row.title}
                            </h3>
                            {row.renamed && row.hbTitle && row.hbTitle !== row.title && (
                              <p className="mt-1 break-words text-[11px] text-slate-500">
                                HB 10858: {row.hbTitle}
                              </p>
                            )}
                            {row.program && (
                              <p className="mt-1 break-words text-[11px] text-slate-500">
                                {row.program}
                                {row.pap ? ` · ${row.pap}` : ''}
                              </p>
                            )}
                          </div>

                          <dl className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                            <div>
                              <dt className="text-[11px] text-slate-500">2027 NEP</dt>
                              <dd
                                title={formatPhpExact(row.nepPhp)}
                                className="mt-0.5 font-mono font-semibold tabular-nums text-slate-700"
                              >
                                {row.isHouseInsertion
                                  ? t(language, {
                                      fil: 'Wala',
                                      pag: 'Anggapo',
                                      ceb: 'Wala',
                                      ilo: 'Awan',
                                      en: 'Not in NEP',
                                    })
                                  : formatAmount(row.nepPhp)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">
                                {t(language, {
                                  fil: 'Kongreso',
                                  pag: 'Kongreso',
                                  ceb: 'Kongreso',
                                  ilo: 'Kongreso',
                                  en: 'House',
                                })}
                              </dt>
                              <dd
                                title={formatPhpExact(row.housePhp)}
                                className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900"
                              >
                                {formatAmount(row.housePhp)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">
                                {t(language, {
                                  fil: 'Senado CR',
                                  pag: 'Senado CR',
                                  ceb: 'Senado CR',
                                  ilo: 'Senado CR',
                                  en: 'Senate CR',
                                })}
                              </dt>
                              <dd
                                title={formatPhpExact(row.senatePhp)}
                                className={`mt-0.5 font-mono font-bold tabular-nums ${
                                  row.status === 'cut'
                                    ? 'text-rose-700'
                                    : 'text-slate-950'
                                }`}
                              >
                                {formatAmount(row.senatePhp)}
                              </dd>
                            </div>
                            <div className="col-span-3 border-t border-slate-200/80 pt-2">
                              <dt className="text-[11px] text-slate-500">
                                {t(language, {
                                  fil: 'Binago ng Senado vs Kongreso',
                                  pag: 'Inuman na Senado vs Kongreso',
                                  ceb: 'Giusab sa Senado vs Kongreso',
                                  ilo: 'Binaliwan ti Senado vs Kongreso',
                                  en: 'Senate Change vs House',
                                })}
                              </dt>
                              <dd className="mt-0.5">{renderSenateChange(row)}</dd>
                            </div>
                          </dl>

                          {senatePdf && (
                            <div>
                              <a
                                href={senatePdf}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline"
                              >
                                <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>
                                  {t(language, {
                                    fil: 'Opisyal na Senate Annex A-4 PDF',
                                    pag: 'Opisial ya Senate Annex A-4 PDF',
                                    ceb: 'Opisyal nga Senate Annex A-4 PDF',
                                    ilo: 'Opisial a Senate Annex A-4 PDF',
                                    en: 'Official Senate Annex A-4 PDF',
                                  })}
                                  {row.senatePage ? ` (p. ${row.senatePage})` : ''}
                                </span>
                              </a>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>

                  {/* Desktop Project Table (md+) */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[980px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-600">
                          <th className="py-3 pr-4 pl-5">
                            {t(language, {
                              fil: 'Proyekto',
                              pag: 'Proyekto',
                              ceb: 'Proyekto',
                              ilo: 'Proyekto',
                              en: 'Project',
                            })}
                          </th>
                          <th className="px-3 py-3 whitespace-nowrap">
                            {t(language, {
                              fil: 'Aksyon ng Senado',
                              pag: 'Aramid na Senado',
                              ceb: 'Aksyon sa Senado',
                              ilo: 'Aramid ti Senado',
                              en: 'Senate Action',
                            })}
                          </th>
                          <th className="px-3 py-3 text-right whitespace-nowrap">
                            {t(language, {
                              fil: '2027 NEP',
                              pag: '2027 NEP',
                              ceb: '2027 NEP',
                              ilo: '2027 NEP',
                              en: 'FY27 NEP',
                            })}
                          </th>
                          <th className="px-3 py-3 text-right whitespace-nowrap">
                            {t(language, {
                              fil: 'House Bill 10858',
                              pag: 'House Bill 10858',
                              ceb: 'House Bill 10858',
                              ilo: 'House Bill 10858',
                              en: 'FY27 House',
                            })}
                          </th>
                          <th className="px-3 py-3 text-right whitespace-nowrap">
                            {t(language, {
                              fil: 'Senado (CR)',
                              pag: 'Senado (CR)',
                              ceb: 'Senado (CR)',
                              ilo: 'Senado (CR)',
                              en: 'FY27 Senate CR',
                            })}
                          </th>
                          <th className="py-3 pr-5 pl-3 text-right whitespace-nowrap">
                            {t(language, {
                              fil: 'Binago ng Senado',
                              pag: 'Inuman na Senado',
                              ceb: 'Giusab sa Senado',
                              ilo: 'Binaliwan ti Senado',
                              en: 'Senate Change',
                            })}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {visibleProjects.map((row) => {
                          const badge = getSenateStatusBadge(row.status, language);
                          const senatePdf = getSenatePdfUrl(row.senateDoc, row.senatePage);
                          return (
                            <tr key={row.id} className="align-top hover:bg-slate-50/70">
                              <td className="py-3 pr-4 pl-5">
                                <div className="font-medium leading-snug text-slate-950">
                                  {row.title}
                                </div>
                                {row.renamed && row.hbTitle && row.hbTitle !== row.title && (
                                  <div className="mt-0.5 text-xs text-slate-500">
                                    HB 10858: {row.hbTitle}
                                  </div>
                                )}
                                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                                  {row.isHouseInsertion && (
                                    <span className="inline-flex items-center rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-800">
                                      {t(language, {
                                        fil: 'Idinagdag ng Kongreso',
                                        pag: 'Inyarum na Kongreso',
                                        ceb: 'Gidugang sa Kongreso',
                                        ilo: 'Innayon ti Kongreso',
                                        en: 'House insertion',
                                      })}
                                    </span>
                                  )}
                                  {row.program && <span>{row.program}</span>}
                                  {senatePdf && (
                                    <a
                                      href={senatePdf}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                                    >
                                      <FileText
                                        className="h-3 w-3 shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span>
                                        {t(language, {
                                          fil: 'PDF ng Senado',
                                          pag: 'PDF na Senado',
                                          ceb: 'PDF sa Senado',
                                          ilo: 'PDF ti Senado',
                                          en: 'Senate PDF',
                                        })}
                                        {row.senatePage ? ` p.${row.senatePage}` : ''}
                                      </span>
                                    </a>
                                  )}
                                </div>
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${badge.className}`}
                                >
                                  {badge.label}
                                </span>
                              </td>
                              <td
                                title={formatPhpExact(row.nepPhp)}
                                className="px-3 py-3 text-right font-mono text-xs font-medium whitespace-nowrap tabular-nums text-slate-600"
                              >
                                {row.isHouseInsertion ? (
                                  <span className="font-sans text-slate-400">
                                    {t(language, {
                                      fil: 'Wala sa NEP',
                                      pag: 'Anggapod NEP',
                                      ceb: 'Wala sa NEP',
                                      ilo: 'Awan iti NEP',
                                      en: 'Not in NEP',
                                    })}
                                  </span>
                                ) : (
                                  formatAmount(row.nepPhp)
                                )}
                              </td>
                              <td
                                title={formatPhpExact(row.housePhp)}
                                className="px-3 py-3 text-right font-mono text-xs font-medium whitespace-nowrap tabular-nums text-slate-800"
                              >
                                {formatAmount(row.housePhp)}
                              </td>
                              <td
                                title={formatPhpExact(row.senatePhp)}
                                className={`px-3 py-3 text-right font-mono text-xs font-bold whitespace-nowrap tabular-nums ${
                                  row.status === 'cut'
                                    ? 'text-rose-700'
                                    : 'text-slate-950'
                                }`}
                              >
                                {formatAmount(row.senatePhp)}
                              </td>
                              <td className="py-3 pr-5 pl-3 text-right whitespace-nowrap">
                                {renderSenateChange(row)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
                    <div className="font-mono tabular-nums text-slate-600">
                      {t(language, {
                        fil: `Ipinapakita ang ${pageStart}–${pageEnd} sa ${totalProjects} proyekto`,
                        pag: `Ipapanengneng iray ${pageStart}–${pageEnd} ed ${totalProjects} proyekto`,
                        ceb: `Gipakita ang ${pageStart}–${pageEnd} sa ${totalProjects} ka proyekto`,
                        ilo: `Maipakpakita ti ${pageStart}–${pageEnd} kadagiti ${totalProjects} a proyekto`,
                        en: `Showing ${pageStart}–${pageEnd} of ${totalProjects} projects`,
                      })}
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-between gap-2 sm:justify-end">
                        <button
                          type="button"
                          disabled={safePage <= 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          className="min-h-10 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {t(language, {
                            fil: 'Nakaraan',
                            pag: 'Imuna',
                            ceb: 'Miagi',
                            ilo: 'Napalabas',
                            en: 'Previous',
                          })}
                        </button>
                        <span className="px-1 font-mono tabular-nums text-slate-600">
                          {safePage} / {totalPages}
                        </span>
                        <button
                          type="button"
                          disabled={safePage >= totalPages}
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          className="min-h-10 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {t(language, {
                            fil: 'Susunod',
                            pag: 'Ontumbok',
                            ceb: 'Sunod',
                            ilo: 'Sumaruno',
                            en: 'Next',
                          })}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
