import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Droplets,
  HeartPulse,
  Sprout,
} from 'lucide-react';
import type {
  BudgetBundle,
  SenateAgencyEntry,
  SenateDepartmentEntry,
  SenateProgramSummary,
} from '../../types/budget';
import type { ComplexityMode, Language, SectorTopicId } from '../../types/ui';
import {
  formatIsoDate,
  formatPctDelta,
  formatPhpCompact,
  formatPhpExact,
} from '../../utils/format';
import { formatPhpSpoken } from '../../utils/i18n';

interface SectorDetailViewProps {
  bundle: BudgetBundle;
  sector: SectorTopicId;
  language: Language;
  mode: ComplexityMode;
  onBackToBudget: () => void;
  onSelectSector: (sector: SectorTopicId) => void;
  onOpenFullDetailedBudget: () => void;
}

const AGENCY_DESCRIPTIONS: Record<string, { fil: string; en: string }> = {
  'Office of the Secretary': {
    fil: 'Pangunahing opisina na nagpapatakbo ng mga pambansang programa, ospital, at serbisyo sa mga rehiyon.',
    en: 'Main office managing nationwide programs, regional operations, and flagship frontline services.',
  },
  'National Nutrition Council': {
    fil: 'Programa laban sa malnutrisyon at suporta sa nutrisyon ng mga bata at nanay.',
    en: 'Coordinates national nutrition programs and child/maternal anti-malnutrition campaigns.',
  },
  'Philippine National AIDS Council': {
    fil: 'Pambansang programa para sa pag-iwas, pagsusuri, at gamutan laban sa HIV/AIDS.',
    en: 'Leads national HIV/AIDS prevention, testing, and treatment coordination.',
  },
  'Agricultural Credit Policy Council': {
    fil: 'Pautang na mababa ang interes at tulong pinansyal para sa maliliit na magsasaka at mangingisda.',
    en: 'Low-interest credit programs and financial support for small farmers and fisherfolk.',
  },
  'Bureau of Fisheries and Aquatic Resources': {
    fil: 'Suporta sa mangingisda, bangka, gamit-pangisda, at pangangalaga ng yamang-dagat.',
    en: 'Supports fisherfolk, boats, fishing gear, aquaculture, and coastal resource protection.',
  },
  'Fertilizer and Pesticide Authority': {
    fil: 'Nagbabantay sa kalidad at ligtas na paggamit ng abono at pestisidyo sa sakahan.',
    en: 'Regulates quality, safety, and supply of agricultural fertilizers and pesticides.',
  },
  'National Fisheries Research and Development Institute': {
    fil: 'Pananaliksik para maparami ang huli at mapabuti ang kabuhayan sa pangisdaan.',
    en: 'Conducts fisheries science and aquaculture research to improve yields.',
  },
  'National Meat Inspection Service': {
    fil: 'Sumusuri sa kalinisan at kaligtasan ng karne sa mga katayan at palengke.',
    en: 'Inspects slaughterhouses and markets to ensure meat safety for consumers.',
  },
  'Philippine Carabao Center': {
    fil: 'Pagpaparami ng kalabaw at pagpapalago ng industriya ng gatas sa kanayunan.',
    en: 'Supports carabao breeding, dairy farming, and rural milk production.',
  },
  'Philippine Center for Postharvest Development and Mechanization': {
    fil: 'Mga makinaryang pambukid (traktora, dryer, gilingan) para mabawasan ang nasasayang na ani.',
    en: 'Provides farm machinery, dryers, and postharvest equipment to cut harvest losses.',
  },
  'Philippine Council for Agriculture and Fisheries': {
    fil: 'Ugnayan ng gobyerno at mga grupo ng magsasaka at mangingisda sa paggawa ng polisiya.',
    en: 'Consultative body linking farmer and fisherfolk groups with agricultural policymaking.',
  },
  'Philippine Fiber Industry Development Authority': {
    fil: 'Suporta sa mga magsasaka ng abaka, koton, at iba pang lokal na hibla.',
    en: 'Supports abaca, cotton, and natural fiber farmers and processing.',
  },
};

export function SectorDetailView({
  bundle,
  sector,
  language,
  mode,
  onBackToBudget,
  onSelectSector,
  onOpenFullDetailedBudget,
}: SectorDetailViewProps) {
  const fil = language !== 'en';
  const detailed = mode === 'detailed';

  const formatAmount = (val: number | null | undefined, signed = false): string => {
    if (val === null || val === undefined || Number.isNaN(val)) return '—';
    if (detailed) {
      return val === 0 ? '₱0' : formatPhpExact(val, { signed });
    }
    return formatPhpSpoken(val, language, { signed });
  };

  const data = useMemo(() => {
    const depts = bundle.departments.departments;
    const programs = bundle.overview.programs;

    const findDept = (id: string): SenateDepartmentEntry | undefined =>
      depts.find((d) => d.id === id);
    const findProg = (key: string): SenateProgramSummary | undefined =>
      programs.find((p) => p.key === key);

    if (sector === 'doh') {
      const dept = findDept('department-of-health');
      const program = findProg('hfep');
      return {
        icon: HeartPulse,
        iconBg: 'bg-emerald-50',
        iconColor: 'text-emerald-700',
        kicker: fil
          ? 'Kalusugan · Department of Health (DOH)'
          : 'Public Health · Department of Health (DOH)',
        title: fil
          ? 'Pondo ng Department of Health (DOH) at mga Health Center para sa 2027'
          : 'FY2027 Department of Health (DOH) & Health Facilities Budget',
        subtitle: fil
          ? 'Nakatuon lang ang pahinang ito sa DOH, sa tatlong opisina sa ilalim nito, at sa pondo para sa pagpapatayo at gamit ng mga pampublikong ospital at health center (HFEP) — walang ibang ahensyang nakahalo.'
          : 'Dedicated exclusively to the Department of Health, its 3 constituent offices, and the Health Facilities Enhancement Program (HFEP) — with zero unrelated departments mixed in.',
        overallTitle: fil ? 'Kabuuang Pondo ng DOH' : 'Overall DOH Department Budget',
        overallSub: fil
          ? 'Kasama ang operasyon ng mga ospital, sahod ng health workers, bakuna, gamot, at pasilidad.'
          : 'Covers public hospital operations, health worker pay, vaccines, medicines, and facility upgrades.',
        overallNep: dept?.nep ?? null,
        overallHouse: dept?.house ?? 0,
        overallSenate: dept?.senate ?? 0,
        overallIncrease: dept?.increase ?? 0,
        overallDecrease: dept?.decrease ?? 0,
        overallNetVsHouse: dept?.net ?? 0,
        program,
        programTitle: fil
          ? 'Pagpapatayo at Gamit ng Health Center at Ospital (HFEP)'
          : 'Health Facilities Enhancement Program (HFEP)',
        programExplain: fil
          ? 'Binawasan ng Kongreso ang pondo ng HFEP, pero ibinalik at dinagdagan pa ito ng Senado kaya mas malaki ito ng higit ₱1 bilyon kaysa unang plano ng Pangulo.'
          : 'The House cut HFEP sharply, but the Senate restored and expanded it — finishing over ₱1 billion higher than the President’s original proposal.',
        agencies: dept?.agencies ?? [],
        agenciesHeading: fil
          ? 'Tatlong Opisina sa Ilalim ng DOH'
          : 'Constituent Offices Under DOH (3)',
        agenciesSub: fil
          ? 'Tanging mga opisina ng DOH lang ang nakalista rito.'
          : 'Showing only offices belonging to the Department of Health.',
        parentNote: null as string | null,
      };
    }

    if (sector === 'agriculture') {
      const dept = findDept('department-of-agriculture');
      const program = findProg('fmr');
      return {
        icon: Sprout,
        iconBg: 'bg-lime-50',
        iconColor: 'text-lime-700',
        kicker: fil
          ? 'Agrikultura · Department of Agriculture (DA)'
          : 'Agriculture · Department of Agriculture (DA)',
        title: fil
          ? 'Pondo ng Department of Agriculture (DA) at Farm-to-Market Roads para sa 2027'
          : 'FY2027 Department of Agriculture (DA) & Farm-to-Market Roads Budget',
        subtitle: fil
          ? 'Nakatuon lang ang pahinang ito sa Department of Agriculture, sa 10 ahensya sa ilalim nito (tulad ng BFAR, PHilMech, at Carabao Center), at sa mga daang mula bukid hanggang palengke.'
          : 'Dedicated exclusively to the Department of Agriculture, its 10 attached bureaus and agencies (such as BFAR, PHilMech, and Carabao Center), and Farm-to-Market Roads.',
        overallTitle: fil ? 'Kabuuang Pondo ng DA' : 'Overall DA Department Budget',
        overallSub: fil
          ? 'Kasama ang tulong sa magsasaka at mangingisda, binhi, makinarya, kredito, at farm-to-market roads.'
          : 'Covers farmer and fisherfolk programs, seeds, farm mechanization, credit, and farm-to-market roads.',
        overallNep: dept?.nep ?? null,
        overallHouse: dept?.house ?? 0,
        overallSenate: dept?.senate ?? 0,
        overallIncrease: dept?.increase ?? 0,
        overallDecrease: dept?.decrease ?? 0,
        overallNetVsHouse: dept?.net ?? 0,
        program,
        programTitle: fil
          ? 'Daan Mula Bukid Hanggang Palengke (Farm-to-Market Roads)'
          : 'Farm-to-Market Roads (FMR)',
        programExplain: fil
          ? 'Dinagdagan ito ng Kongreso ng ₱3.6 bilyon, pero ibinalik ito ng Senado sa eksaktong ₱16 bilyon na orihinal na plano ng Pangulo.'
          : 'The House added ₱3.6 billion to Farm-to-Market Roads, and the Senate returned the total to the exact ₱16 billion original proposal.',
        agencies: dept?.agencies ?? [],
        agenciesHeading: fil
          ? 'Sampung Ahensya sa Ilalim ng DA'
          : 'Constituent Agencies Under DA (10)',
        agenciesSub: fil
          ? 'Tanging mga ahensya ng Department of Agriculture lang ang nakalista rito.'
          : 'Showing only bureaus and agencies belonging to the Department of Agriculture.',
        parentNote: null as string | null,
      };
    }

    // Irrigation (NIA) — cleanly isolated from BSGC
    const bsgc = findDept('budgetary-support-to-government-corporations');
    const niaAgency: SenateAgencyEntry | undefined = (bsgc?.agencies ?? []).find((a) =>
      /national irrigation/i.test(a.name ?? '')
    );
    const program = findProg('nia');

    return {
      icon: Droplets,
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-700',
      kicker: fil
        ? 'Patubig sa Bukid · National Irrigation Administration (NIA)'
        : 'Farm Irrigation · National Irrigation Administration (NIA)',
      title: fil
        ? 'Pondo ng National Irrigation Administration (NIA) para sa 2027'
        : 'FY2027 National Irrigation Administration (NIA) Budget',
      subtitle: fil
        ? 'Nakahiwalay rito ang buong pondo ng NIA (mula sa BSGC) at ang mga proyektong patubig sa bukid — walang ibang kumpanya ng gobyerno na nakahalo para hindi nakakalito.'
        : 'Isolates the National Irrigation Administration’s full national government subsidy and its tracked irrigation projects — without unrelated government corporations mixed in.',
      overallTitle: fil
        ? 'Kabuuang Suporta ng Gobyerno sa NIA'
        : 'Total National Budgetary Support to NIA',
      overallSub: fil
        ? 'Buong taunang subsidyo para sa NIA (kasama ang operasyon, pagkukumpuni, at pagpapatayo ng irigasyon).'
        : 'Full annual subsidy to NIA under Budgetary Support to Government Corporations (Item L.5).',
      overallNep: null as number | null,
      overallHouse: niaAgency?.house ?? 0,
      overallSenate: niaAgency?.senate ?? 0,
      overallIncrease: niaAgency?.increase ?? 0,
      overallDecrease: niaAgency?.decrease ?? 0,
      overallNetVsHouse: niaAgency?.net ?? 0,
      program,
      programTitle: fil
        ? 'Mga Proyektong Patubig sa Bukid (Tracked NIA Projects)'
        : 'Project-Level Irrigation Projects (NIA)',
      programExplain: fil
        ? 'Halos walang nagbago sa mga tinututukang proyektong patubig (mas malaki ng ₱150 milyon sa orihinal na plano), habang tumaas naman ng ₱2.33 bilyon ang kabuuang suporta sa NIA sa bersyon ng Senado.'
        : 'Tracked irrigation projects stayed nearly level (+₱150 million vs. the President’s proposal), while overall NIA corporate support rose by ₱2.33 billion in the Senate version.',
      agencies: niaAgency ? [niaAgency] : [],
      agenciesHeading: fil ? 'Nakahiwalay na Detalye ng NIA' : 'Isolated NIA Budget Line Item',
      agenciesSub: fil
        ? 'Sa pambansang badyet, nakapaloob ang NIA sa BSGC (Budgetary Support to Government Corporations). Dito, NIA lang ang ipinapakita.'
        : 'In the national budget, NIA sits inside BSGC alongside dozens of other state corporations. Only NIA is shown here.',
      parentNote: fil
        ? 'Paalala: Hindi nagbibigay ang pampublikong dataset ng hiwalay na NEP baseline para sa bawat indibidwal na korporasyon sa loob ng BSGC, kaya House HB 10858 vs. Senate CR ang makikita sa kabuuang NIA subsidy, habang buo ang 3-stage (NEP → House → Senate) sa mga proyektong patubig sa ibaba.'
        : 'Note: The public dataset reports individual GOCC subsidies from House HB 10858 to Senate CR (without a per-GOCC NEP line), while the tracked irrigation projects card shows the complete 3-stage NEP → House → Senate progression.',
    };
  }, [bundle, fil, sector]);

  const Icon = data.icon;
  const netVsNep =
    data.overallNep !== null ? data.overallSenate - data.overallNep : null;

  const overallStages = [
    ...(data.overallNep !== null
      ? [
          {
            label: fil ? '1. Plano ng Pangulo (NEP)' : '1. Original (NEP)',
            value: data.overallNep,
            barClass: 'bg-slate-400',
          },
        ]
      : []),
    {
      label: fil ? (data.overallNep !== null ? '2. Kongreso (HB 10858)' : '1. Kongreso (HB 10858)') : (data.overallNep !== null ? '2. House (HB 10858)' : '1. House (HB 10858)'),
      value: data.overallHouse,
      barClass: 'bg-blue-500',
    },
    {
      label: fil ? (data.overallNep !== null ? '3. Senado (Committee Report)' : '2. Senado (Committee Report)') : (data.overallNep !== null ? '3. Senate (Committee Report)' : '2. Senate (Committee Report)'),
      value: data.overallSenate,
      barClass: 'bg-slate-900',
    },
  ];
  const overallMax = Math.max(...overallStages.map((s) => s.value), 1);

  const prog = data.program;
  const progStages = prog
    ? [
        {
          label: fil ? '1. Plano ng Pangulo (NEP)' : '1. Original (NEP)',
          value: prog.nep_php,
          barClass: 'bg-slate-400',
        },
        {
          label: fil ? '2. Kongreso (HB 10858)' : '2. House (HB 10858)',
          value: prog.house_php,
          barClass: 'bg-blue-500',
        },
        {
          label: fil ? '3. Senado (CR)' : '3. Senate (CR)',
          value: prog.senate_php,
          barClass: 'bg-slate-900',
        },
      ]
    : [];
  const progMax = Math.max(...progStages.map((s) => s.value), 1);

  const siblingTabs: Array<{ id: SectorTopicId; labelFil: string; labelEn: string }> = [
    { id: 'doh', labelFil: 'DOH · Kalusugan', labelEn: 'DOH · Health' },
    { id: 'agriculture', labelFil: 'DA · Agrikultura', labelEn: 'DA · Agriculture' },
    { id: 'irrigation', labelFil: 'NIA · Patubig', labelEn: 'NIA · Irrigation' },
  ];

  return (
    <div className="space-y-9">
      {/* Top Back Bar + Dedicated Sector Switcher */}
      <div className="flex items-center justify-center border-b border-slate-200 pb-4 lg:justify-between">
        <button
          type="button"
          onClick={onBackToBudget}
          className="hidden min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 lg:inline-flex"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{fil ? 'Bumalik sa Badyet 2027' : 'Back to Budget 2027'}</span>
        </button>

        <div
          role="tablist"
          aria-label={fil ? 'Pumili ng sektor' : 'Switch dedicated sector page'}
          className="flex flex-wrap items-center justify-center gap-1.5 lg:justify-end"
        >
          {siblingTabs.map((tab) => {
            const active = tab.id === sector;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onSelectSector(tab.id)}
                className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {fil ? tab.labelFil : tab.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Full-Width Sector Hero */}
      <section className="w-full space-y-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${data.iconBg} ${data.iconColor}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="text-xs font-semibold tracking-wide text-slate-500">
            {data.kicker}
            {bundle.overview.built_at && (
              <>
                {' · '}
                {fil ? 'Datos:' : 'Snapshot:'} {formatIsoDate(bundle.overview.built_at)}
              </>
            )}
          </div>
        </div>

        <h1 className="w-full font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
          {data.title}
        </h1>

        <p className="w-full text-base leading-relaxed text-slate-700 sm:text-lg">
          {data.subtitle}
        </p>

        <div className="flex w-full items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm leading-relaxed text-amber-950">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <p>
            <strong className="font-semibold">
              {fil ? 'Hindi pa ito final.' : 'Not final yet.'}
            </strong>{' '}
            {fil
              ? 'Ang mga numerong ito ay hanggang Senate Committee Report pa lamang at dadaan pa sa bicameral conference bago pirmahan ng Pangulo.'
              : 'Figures reflect the Senate Committee Report on HB 10858 and still have to pass bicameral reconciliation before Presidential signing.'}
          </p>
        </div>
      </section>

      {/* 2. Two Core Cards: Overall Agency Budget + Tracked Project-Level Program */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Overall Agency Budget Card */}
        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-950">
              {data.overallTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{data.overallSub}</p>

            {/* Stage bars */}
            <div className="mt-5 space-y-3.5">
              {overallStages.map((st) => {
                const widthPct = (st.value / overallMax) * 100;
                return (
                  <div key={st.label} className="space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs sm:text-sm">
                      <span className="font-medium text-slate-700">{st.label}</span>
                      <span
                        title={formatPhpExact(st.value)}
                        className="font-mono font-semibold tabular-nums text-slate-950 whitespace-nowrap"
                      >
                        {formatAmount(st.value)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${st.barClass}`}
                        style={{ width: `${Math.max(widthPct, 4)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-slate-100 pt-4">
            <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-slate-500">
                  {fil ? 'Dinagdag ng Senado' : 'Senate Additions'}
                </dt>
                <dd
                  title={formatPhpExact(data.overallIncrease, { signed: true })}
                  className="mt-1 font-mono font-semibold tabular-nums text-emerald-700"
                >
                  {data.overallIncrease > 0 ? formatAmount(data.overallIncrease, true) : '₱0'}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-slate-500">
                  {fil ? 'Binawas ng Senado' : 'Senate Reductions'}
                </dt>
                <dd
                  title={formatPhpExact(data.overallDecrease, { signed: true })}
                  className="mt-1 font-mono font-semibold tabular-nums text-rose-700"
                >
                  {data.overallDecrease < 0 ? formatAmount(data.overallDecrease, true) : '₱0'}
                </dd>
              </div>
              <div className="col-span-2 rounded-xl bg-slate-50 p-3 sm:col-span-1">
                <dt className="text-slate-500">
                  {fil ? 'Net vs. Kongreso' : 'Net vs. House'}
                </dt>
                <dd
                  title={formatPhpExact(data.overallNetVsHouse, { signed: true })}
                  className={`mt-1 font-mono font-semibold tabular-nums ${
                    data.overallNetVsHouse > 0
                      ? 'text-emerald-700'
                      : data.overallNetVsHouse < 0
                        ? 'text-rose-700'
                        : 'text-slate-700'
                  }`}
                >
                  {formatAmount(data.overallNetVsHouse, true)}{' '}
                  <span className="font-normal text-slate-500">
                    ({formatPctDelta(data.overallNetVsHouse, data.overallHouse)})
                  </span>
                </dd>
              </div>
            </dl>

            {netVsNep !== null && data.overallNep !== null && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
                <span className="font-medium text-slate-600">
                  {fil
                    ? 'Kabuuang pagbabago kumpara sa plano ng Pangulo (Senate − NEP):'
                    : 'Net change vs. President’s original proposal (Senate − NEP):'}
                </span>
                <span
                  title={formatPhpExact(netVsNep, { signed: true })}
                  className={`font-mono font-semibold tabular-nums ${
                    netVsNep > 0
                      ? 'text-emerald-700'
                      : netVsNep < 0
                        ? 'text-rose-700'
                        : 'text-slate-700'
                  }`}
                >
                  {formatAmount(netVsNep, true)} ({formatPctDelta(netVsNep, data.overallNep)})
                </span>
              </div>
            )}

            {data.parentNote && (
              <p className="text-xs leading-relaxed text-slate-500">{data.parentNote}</p>
            )}
          </div>
        </article>

        {/* Tracked Project-Level Program Card */}
        {prog && (
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-950">
                {data.programTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{data.programExplain}</p>

              <div className="mt-5 space-y-3.5">
                {progStages.map((st) => {
                  const widthPct = (st.value / progMax) * 100;
                  return (
                    <div key={st.label} className="space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs sm:text-sm">
                        <span className="font-medium text-slate-700">{st.label}</span>
                        <span
                          title={formatPhpExact(st.value)}
                          className="font-mono font-semibold tabular-nums text-slate-950 whitespace-nowrap"
                        >
                          {formatAmount(st.value)}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${st.barClass}`}
                          style={{ width: `${Math.max(widthPct, 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-slate-500">
                    {fil ? 'Senado vs. Kongreso' : 'Senate vs. House'}
                  </div>
                  <div
                    title={formatPhpExact(prog.change_php, { signed: true })}
                    className={`mt-1 font-mono font-semibold tabular-nums ${
                      prog.change_php > 0
                        ? 'text-emerald-700'
                        : prog.change_php < 0
                          ? 'text-rose-700'
                          : 'text-slate-700'
                    }`}
                  >
                    {formatAmount(prog.change_php, true)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-slate-500">
                    {fil ? 'Net vs. Plano ng Pangulo' : 'Net vs. Original NEP'}
                  </div>
                  <div
                    title={formatPhpExact(prog.senate_php - prog.nep_php, { signed: true })}
                    className={`mt-1 font-mono font-semibold tabular-nums ${
                      prog.senate_php - prog.nep_php > 0
                        ? 'text-emerald-700'
                        : prog.senate_php - prog.nep_php < 0
                          ? 'text-rose-700'
                          : 'text-slate-700'
                    }`}
                  >
                    {prog.senate_php - prog.nep_php === 0
                      ? fil
                        ? '₱0 (Walang pagbabago)'
                        : '₱0 (Unchanged)'
                      : formatAmount(prog.senate_php - prog.nep_php, true)}
                  </div>
                </div>
              </div>

              {/* Project line-item status counts */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
                <div className="font-semibold text-slate-800">
                  {fil
                    ? 'Bilang ng indibidwal na proyekto ayon sa galaw ng Senado:'
                    : 'Individual project line-item breakdown by Senate action:'}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    {
                      label: fil ? 'Dinagdag / Ibinalik' : 'Added / Restored',
                      count:
                        (prog.status?.added?.count ?? 0) +
                        (prog.status?.restored?.count ?? 0),
                      color: 'text-emerald-700',
                    },
                    {
                      label: fil ? 'Tinaasan' : 'Raised',
                      count: prog.status?.raised?.count ?? 0,
                      color: 'text-blue-700',
                    },
                    {
                      label: fil ? 'Binawasan / Tinanggal' : 'Cut / Reduced',
                      count:
                        (prog.status?.cut?.count ?? 0) +
                        (prog.status?.reduced?.count ?? 0),
                      color: 'text-rose-700',
                    },
                    {
                      label: fil ? 'Hindi nagbago' : 'Unchanged',
                      count:
                        (prog.status?.unchanged?.count ?? 0) +
                        (prog.status?.renamed?.count ?? 0),
                      color: 'text-slate-700',
                    },
                  ].map((bucket) => (
                    <div
                      key={bucket.label}
                      className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-2"
                    >
                      <div className="text-[11px] text-slate-500">{bucket.label}</div>
                      <div className={`mt-0.5 font-mono text-sm font-bold tabular-nums ${bucket.color}`}>
                        {bucket.count.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </article>
        )}
      </section>

      {/* 3. Exclusive Constituent Offices / Agencies List (ZERO unrelated departments) */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-slate-950">
            {data.agenciesHeading}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{data.agenciesSub}</p>
        </div>

        {/* Mobile Cards (<md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {data.agencies.map((agency) => {
            const desc = AGENCY_DESCRIPTIONS[agency.name];
            return (
              <div key={`${agency.no}-${agency.name}`} className="p-4">
                <div className="text-sm font-semibold text-slate-950">
                  <span className="mr-1.5 font-mono text-xs text-slate-400">
                    {agency.no}.
                  </span>
                  {agency.name}
                </div>
                {desc && (
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {fil ? desc.fil : desc.en}
                  </p>
                )}

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <dt className="text-slate-500">
                      {fil ? 'Kongreso (HB 10858)' : 'House HB 10858'}
                    </dt>
                    <dd
                      title={formatPhpExact(agency.house)}
                      className="font-mono font-medium tabular-nums text-slate-800"
                    >
                      {formatAmount(agency.house)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">
                      {fil ? 'Senado (CR)' : 'Senate CR'}
                    </dt>
                    <dd
                      title={formatPhpExact(agency.senate)}
                      className="font-mono font-semibold tabular-nums text-slate-950"
                    >
                      {formatAmount(agency.senate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">
                      {fil ? 'Dagdag / Bawas' : 'Add / Cut'}
                    </dt>
                    <dd className="font-mono text-[11px] tabular-nums text-slate-600">
                      {agency.increase > 0 ? `+${formatPhpCompact(agency.increase)}` : '₱0'} /{' '}
                      {agency.decrease < 0 ? formatPhpCompact(agency.decrease) : '₱0'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">{fil ? 'Net na Galaw' : 'Net Change'}</dt>
                    <dd
                      title={formatPhpExact(agency.net, { signed: true })}
                      className={`font-mono font-semibold tabular-nums ${
                        agency.net > 0
                          ? 'text-emerald-700'
                          : agency.net < 0
                            ? 'text-rose-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {agency.net === 0 ? '₱0' : formatAmount(agency.net, true)}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>

        {/* Desktop Table (md+) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-600">
                <th className="py-3 pr-3 pl-6">
                  {fil ? 'Opisina / Ahensya' : 'Office / Agency'}
                </th>
                <th className="px-3 py-3 text-right">
                  {fil ? 'Kongreso (HB 10858)' : 'House HB 10858'}
                </th>
                <th className="px-3 py-3 text-right">
                  {fil ? 'Dagdag' : 'Additions'}
                </th>
                <th className="px-3 py-3 text-right">
                  {fil ? 'Bawas' : 'Reductions'}
                </th>
                <th className="px-3 py-3 text-right">
                  {fil ? 'Net na Galaw' : 'Net Change'}
                </th>
                <th className="py-3 pr-6 pl-3 text-right">
                  {fil ? 'Senado (CR)' : 'Senate CR'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.agencies.map((agency) => {
                const desc = AGENCY_DESCRIPTIONS[agency.name];
                return (
                  <tr key={`${agency.no}-${agency.name}`} className="hover:bg-slate-50/60">
                    <td className="py-3.5 pr-4 pl-6">
                      <div className="font-medium text-slate-950">
                        <span className="mr-2 font-mono text-xs text-slate-400">
                          {agency.no}.
                        </span>
                        {agency.name}
                      </div>
                      {desc && (
                        <div className="mt-0.5 text-xs text-slate-500">
                          {fil ? desc.fil : desc.en}
                        </div>
                      )}
                    </td>
                    <td
                      title={formatPhpExact(agency.house)}
                      className="px-3 py-3.5 text-right font-mono text-xs tabular-nums whitespace-nowrap text-slate-700"
                    >
                      {formatAmount(agency.house)}
                    </td>
                    <td
                      title={formatPhpExact(agency.increase, { signed: true })}
                      className="px-3 py-3.5 text-right font-mono text-xs tabular-nums whitespace-nowrap text-emerald-700"
                    >
                      {agency.increase > 0 ? formatAmount(agency.increase, true) : '—'}
                    </td>
                    <td
                      title={formatPhpExact(agency.decrease, { signed: true })}
                      className="px-3 py-3.5 text-right font-mono text-xs tabular-nums whitespace-nowrap text-rose-700"
                    >
                      {agency.decrease < 0 ? formatAmount(agency.decrease, true) : '—'}
                    </td>
                    <td
                      title={formatPhpExact(agency.net, { signed: true })}
                      className={`px-3 py-3.5 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                        agency.net > 0
                          ? 'text-emerald-700'
                          : agency.net < 0
                            ? 'text-rose-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {agency.net === 0 ? '₱0' : formatAmount(agency.net, true)}
                    </td>
                    <td
                      title={formatPhpExact(agency.senate)}
                      className="py-3.5 pr-6 pl-3 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap text-slate-950"
                    >
                      {formatAmount(agency.senate)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Bottom Navigation Banner */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:p-7">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">
            {fil
              ? 'Gusto mo bang ikumpara ito sa buong ₱7.20T pambansang badyet?'
              : 'Want to compare this against the full ₱7.20T national budget?'}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {fil
              ? 'Bumalik sa buod ng Badyet 2027 o buksan ang buong listahan ng lahat ng 44 na kagawaran.'
              : 'Head back to the Budget 2027 overview or open the complete 44-department comparison table.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBackToBudget}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{fil ? 'Buod ng Badyet' : 'Budget overview'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenFullDetailedBudget}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-slate-100"
          >
            <span>{fil ? 'Lahat ng 44 kagawaran' : 'All 44 departments'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
