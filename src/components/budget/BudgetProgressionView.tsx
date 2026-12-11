import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Droplets,
  HeartPulse,
  MapPin,
  Sprout,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { BudgetBundle } from '../../types/budget';
import type { DetailedJumpTarget, Language } from '../../types/ui';
import { buildNationalReconciliation } from '../../utils/budgetMath';
import {
  formatIsoDate,
  formatPctDelta,
  formatPhpCompact,
  formatPhpExact,
} from '../../utils/format';
import { getPlainAgencyLabel } from '../../utils/i18n';
import { CurrencyValue } from '../CurrencyValue';
import { DepartmentProgressionChart } from './DepartmentProgressionChart';
import { DepartmentsTable } from './DepartmentsTable';

interface BudgetProgressionViewProps {
  bundle: BudgetBundle;
  language: Language;
  jumpTarget?: DetailedJumpTarget | null;
  onOpenSimple: () => void;
}

export function BudgetProgressionView({
  bundle,
  language,
  jumpTarget,
  onOpenSimple,
}: BudgetProgressionViewProps) {
  const fil = language !== 'en';
  const [selectedSliceId, setSelectedSliceId] = useState<string | null>(null);
  const [hoveredSliceId, setHoveredSliceId] = useState<string | null>(null);
  const recon = useMemo(() => buildNationalReconciliation(bundle), [bundle]);

  const dpwhProgram = useMemo(
    () => recon.programs.find((p) => p.key === 'dpwh'),
    [recon.programs]
  );
  const dpwhCutVsNep = dpwhProgram
    ? dpwhProgram.senate_php - dpwhProgram.nep_php
    : -52_047_689_750;
  const netTotalCut = bundle.overview.totals['TOTAL NEW APPROPRIATIONS'].net;
  const netTotalCutPct = (netTotalCut / recon.obligationTotal) * 100;

  // Same stacked bar composition as Simple mode, showing exact PHP and % of ₱7.20T
  const budgetSlices = useMemo(() => {
    const deptById = new Map(bundle.departments.departments.map((d) => [d.id, d]));
    const total = recon.obligationTotal;

    const specs = [
      {
        id: 'department-of-education',
        label: fil ? 'Eskwelahan (DepEd)' : 'Department of Education (DepEd)',
        php: deptById.get('department-of-education')?.senate ?? 0,
        colorClass: 'bg-blue-600',
      },
      {
        id: 'department-of-public-works-and-highways',
        label: fil ? 'Kalsada at tulay (DPWH)' : 'Public Works & Highways (DPWH)',
        php: deptById.get('department-of-public-works-and-highways')?.senate ?? 0,
        colorClass: 'bg-orange-600',
      },
      {
        id: 'department-of-the-interior-and-local-government',
        label: fil ? 'Lokal na gobyerno at pulis (DILG)' : 'Interior & Local Gov (DILG)',
        php: deptById.get('department-of-the-interior-and-local-government')?.senate ?? 0,
        colorClass: 'bg-teal-600',
      },
      {
        id: 'department-of-national-defense',
        label: fil ? 'Sundalo at seguridad (DND)' : 'National Defense (DND)',
        php: deptById.get('department-of-national-defense')?.senate ?? 0,
        colorClass: 'bg-emerald-700',
      },
      {
        id: 'department-of-transportation',
        label: fil ? 'Transportasyon (DOTr)' : 'Transportation (DOTr)',
        php: deptById.get('department-of-transportation')?.senate ?? 0,
        colorClass: 'bg-violet-600',
      },
      {
        id: 'department-of-health',
        label: fil ? 'Ospital at kalusugan (DOH)' : 'Department of Health (DOH)',
        php: deptById.get('department-of-health')?.senate ?? 0,
        colorClass: 'bg-rose-600',
      },
      {
        id: 'department-of-social-welfare-and-development',
        label: fil ? 'Ayuda at tulong (DSWD)' : 'Social Welfare (DSWD)',
        php: deptById.get('department-of-social-welfare-and-development')?.senate ?? 0,
        colorClass: 'bg-amber-600',
      },
      {
        id: 'budgetary-support-to-government-corporations',
        label: fil ? 'Kumpanya ng gobyerno (BSGC)' : 'Gov Corporations (BSGC)',
        php: deptById.get('budgetary-support-to-government-corporations')?.senate ?? 0,
        colorClass: 'bg-fuchsia-700',
      },
      {
        id: 'department-of-agriculture',
        label: fil ? 'Magsasaka at pagkain (DA)' : 'Agriculture (DA)',
        php: deptById.get('department-of-agriculture')?.senate ?? 0,
        colorClass: 'bg-lime-700',
      },
      {
        id: 'state-universities-and-colleges',
        label: fil ? 'State universities (SUCs)' : 'State Universities (SUCs)',
        php: deptById.get('state-universities-and-colleges')?.senate ?? 0,
        colorClass: 'bg-cyan-700',
      },
      {
        id: 'automatic-appropriations',
        label: fil ? 'Automatic Appropriations (AUTO)' : 'Automatic Appropriations (AUTO)',
        php: recon.automaticTotal,
        colorClass: 'bg-slate-500',
      },
    ];

    const usedPhp = specs.reduce((acc, s) => acc + s.php, 0);
    const otherPhp = Math.max(0, total - usedPhp);

    return [
      ...specs,
      {
        id: 'other-agencies',
        label: fil
          ? 'Iba pang ahensya, korte at RLIP'
          : 'All Other Agencies, SPFs & Built-in RLIP',
        php: otherPhp,
        colorClass: 'bg-slate-300',
      },
    ].map((s) => ({
      ...s,
      pct: (s.php / total) * 100,
    }));
  }, [bundle.departments.departments, fil, recon.automaticTotal, recon.obligationTotal]);

  const activeSliceId = hoveredSliceId ?? selectedSliceId;
  const activeSlice = useMemo(
    () => budgetSlices.find((s) => s.id === activeSliceId) ?? null,
    [budgetSlices, activeSliceId]
  );

  // Top 5 Senate additions & Top 3 Senate cuts (exact figures)
  const { topAdditions, topCuts } = useMemo(() => {
    const depts = bundle.departments.departments.filter(
      (d) => d.id !== 'unprogrammed-appropriations'
    );
    return {
      topAdditions: [...depts]
        .filter((d) => d.net > 0)
        .sort((a, b) => b.net - a.net)
        .slice(0, 5),
      topCuts: [...depts]
        .filter((d) => d.net < 0)
        .sort((a, b) => a.net - b.net)
        .slice(0, 3),
    };
  }, [bundle.departments.departments]);

  const programMeta: Record<
    string,
    {
      title: string;
      icon: typeof MapPin;
      iconColor: string;
      iconBg: string;
    }
  > = {
    dpwh: {
      title: fil ? 'Mga Proyekto ng DPWH (Annex A-4)' : 'DPWH Projects (Annex A-4)',
      icon: MapPin,
      iconColor: 'text-orange-700',
      iconBg: 'bg-orange-50',
    },
    fmr: {
      title: fil ? 'Farm-to-Market Roads (DA / Annex A-1)' : 'Farm-to-Market Roads (DA / Annex A-1)',
      icon: Sprout,
      iconColor: 'text-emerald-700',
      iconBg: 'bg-emerald-50',
    },
    hfep: {
      title: fil ? 'Health Facilities / HFEP (DOH / Annex A-2)' : 'Health Facilities / HFEP (DOH / Annex A-2)',
      icon: HeartPulse,
      iconColor: 'text-blue-700',
      iconBg: 'bg-blue-50',
    },
    nia: {
      title: fil ? 'Irrigation Projects (NIA / Annex A-3)' : 'Irrigation Projects (NIA / Annex A-3)',
      icon: Droplets,
      iconColor: 'text-cyan-700',
      iconBg: 'bg-cyan-50',
    },
  };

  const steps = fil
    ? [
        { num: '1. NEP', desc: 'Isinumite ng Pangulo (₱7.20T)', status: 'done' as const },
        { num: '2. HB 10858', desc: 'Inaprubahan ng Kongreso', status: 'done' as const },
        { num: '3. Senate CR', desc: 'Ulat ng Komite ng Senado (-₱812.8M)', status: 'done' as const },
        { num: '4. Bicam', desc: 'Pag-iisa ng bersyon ng dalawang kapulungan', tag: 'SUSUNOD', status: 'next' as const },
        { num: '5. FY2027 GAA', desc: 'Lagda ng Pangulo upang maging batas', tag: 'HULI', status: 'later' as const },
      ]
    : [
        { num: '1. FY2027 NEP', desc: 'Executive proposal (₱7.20T)', status: 'done' as const },
        { num: '2. HB 10858', desc: 'Passed by the House (3rd Reading)', status: 'done' as const },
        { num: '3. Senate CR', desc: 'Committee Report (-₱812.8M net)', status: 'done' as const },
        { num: '4. Bicameral', desc: 'House & Senate reconcile versions', tag: 'NEXT', status: 'next' as const },
        { num: '5. FY2027 GAA', desc: 'Enacted upon Presidential signing', tag: 'FINAL', status: 'later' as const },
      ];

  return (
    <div className="space-y-12">
      {/* 1. Same Hero Structure as Simple Mode + 4 Grand Totals Cards */}
      <section className="space-y-6">
        <div className="w-full">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>{fil ? 'Detalyadong Datos · FY2027' : 'Detailed Data · FY2027'}</span>
            <span aria-hidden="true">·</span>
            <span>Original NEP → House Bill 10858 → Senate Committee Report</span>
            {bundle.overview.built_at && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {fil ? 'Huling update:' : 'Snapshot:'} {formatIsoDate(bundle.overview.built_at)}
                </span>
              </>
            )}
          </div>

          <h1 className="mt-2.5 w-full font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
            {fil ? (
              <>
                ₱7.20T Pambansang Badyet —{' '}
                <span className="text-orange-700">
                  {formatPhpCompact(dpwhCutVsNep, { signed: true })}
                </span>{' '}
                sa mga proyekto ng DPWH vs. NEP
              </>
            ) : (
              <>
                FY2027 ₱7.20T National Budget Progression —{' '}
                <span className="text-orange-700">
                  {formatPhpCompact(dpwhCutVsNep, { signed: true })}
                </span>{' '}
                in DPWH Projects vs. NEP
              </>
            )}
          </h1>

          <p className="mt-3 w-full text-base leading-relaxed text-slate-600">
            {fil
              ? 'Parehong daloy ng Simple view ngunit ipinapakita ang eksaktong halaga sa piso, buong ₱7.20T accounting reconciliation, at lahat ng 44 na kagawaran at Special Purpose Funds mula sa BetterGov.ph.'
              : 'Follows the exact same narrative flow as Simple mode while surfacing exact peso figures, the full ₱7.20T Obligation Program reconciliation, and all 44 departments and Special Purpose Funds from BetterGov.ph.'}
          </p>

          <div className="mt-4 flex w-full items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm leading-relaxed text-amber-950">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <p>
              <strong className="font-semibold">
                {fil ? 'Hindi pa final:' : 'Not yet enacted:'}
              </strong>{' '}
              {fil
                ? 'Ang mga numerong ito ay hanggang Senate Committee Report pa lamang. Wala pa ang Senate 3rd reading at Bicameral Conference amendments.'
                : 'Figures reflect the Senate Committee Report on HB 10858. Senate 3rd reading and Bicameral Conference amendments are not yet finalized.'}
            </p>
          </div>
        </div>

        {/* Grand Totals Row (4 Cards) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {recon.cards.map((card) => {
            const netColorClass =
              card.net > 0
                ? 'text-emerald-700'
                : card.net < 0
                  ? 'text-rose-700'
                  : 'text-slate-600';

            return (
              <article
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-950">
                    {card.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">{card.subtitle}</p>

                  <dl className="mt-4 space-y-2.5 border-y border-slate-100 py-3 text-xs">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <dt className="text-slate-500">1. Original (NEP)</dt>
                      <dd
                        title={`Compact: ${formatPhpCompact(card.nep)}`}
                        className="font-mono font-medium tabular-nums text-slate-800 whitespace-nowrap"
                      >
                        {formatPhpExact(card.nep)}
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <dt className="text-slate-500">2. House (HB 10858)</dt>
                      <dd
                        title={`Compact: ${formatPhpCompact(card.house)}`}
                        className="font-mono font-medium tabular-nums text-blue-700 whitespace-nowrap"
                      >
                        {formatPhpExact(card.house)}
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <dt className="font-medium text-slate-700">3. Senate (CR)</dt>
                      <dd
                        title={`Compact: ${formatPhpCompact(card.senate)}`}
                        className="font-mono font-semibold tabular-nums text-slate-950 whitespace-nowrap"
                      >
                        {formatPhpExact(card.senate)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span className="text-xs font-medium text-slate-500">
                      Net (Senate − NEP)
                    </span>
                    <span
                      title={`Compact: ${formatPhpCompact(card.net, { signed: true, zeroLabel: '₱0 net' })}`}
                      className={`font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${netColorClass}`}
                    >
                      {card.net === 0 ? '₱0 net' : formatPhpExact(card.net, { signed: true })}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">{card.note}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 2. Same Stacked Breakdown Card as Simple Mode (Actual ₱7.20T & %) + Full ₱7.20T Reconciliation Table */}
      <section aria-labelledby="detailed-breakdown-heading" className="space-y-5">
        <div>
          <h2
            id="detailed-breakdown-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950"
          >
            {fil
              ? 'Buong Hati ng ₱7.20T Badyet at Accounting Reconciliation'
              : 'Full ₱7.20T Budget Breakdown & Accounting Reconciliation'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {fil
              ? 'Eksaktong bahagi ng bawat kagawaran sa ₱7,200,186,000,000 National Obligation Program (Senate CR), kasama ang buong reconciliation table bawat yugto.'
              : 'Exact peso share of every major component in the ₱7,200,186,000,000 National Obligation Program (Senate CR), followed by full stage-by-stage reconciliation.'}
          </p>
        </div>

        {/* Exact Stacked Proportional Bar Card (mirrors Simple's ₱1,000 bar) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div
            role="group"
            aria-label="Exact ₱7.20T budget share bar"
            className="flex h-10 w-full overflow-hidden rounded-lg bg-slate-100"
          >
            {budgetSlices.map((slice) => {
              const isSelected = activeSliceId === slice.id;
              const isDimmed = activeSliceId !== null && !isSelected;
              return (
                <button
                  key={slice.id}
                  type="button"
                  onClick={() => {
                    setHoveredSliceId(null);
                    setSelectedSliceId((curr) => (curr === slice.id ? null : slice.id));
                  }}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setHoveredSliceId(slice.id);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') setHoveredSliceId(null);
                  }}
                  title={`${slice.label}: ${formatPhpExact(slice.php)} (${slice.pct.toFixed(2)}%)`}
                  aria-label={`${slice.label}: ${slice.pct.toFixed(2)}%`}
                  aria-pressed={selectedSliceId === slice.id}
                  className={`h-full transition-opacity ${slice.colorClass} ${
                    isDimmed ? 'opacity-35' : 'opacity-100'
                  }`}
                  style={{ width: `${slice.pct}%` }}
                />
              );
            })}
          </div>

          {activeSlice && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm">
              <span className="font-semibold text-slate-950">
                {activeSlice.label}
              </span>
              <span className="font-mono tabular-nums text-slate-800">
                {formatPhpExact(activeSlice.php)} ({activeSlice.pct.toFixed(2)}% of ₱7.20T)
              </span>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {budgetSlices.map((slice) => (
              <button
                key={slice.id}
                type="button"
                onClick={() => {
                  setHoveredSliceId(null);
                  setSelectedSliceId((curr) => (curr === slice.id ? null : slice.id));
                }}
                aria-pressed={selectedSliceId === slice.id}
                className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                  activeSliceId === slice.id
                    ? 'bg-slate-100'
                    : 'hover:bg-slate-50'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-xs ${slice.colorClass}`}
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium text-slate-800">
                    {slice.label}
                  </span>
                </span>
                <span
                  title={formatPhpExact(slice.php)}
                  className="font-mono font-semibold tabular-nums whitespace-nowrap text-slate-950"
                >
                  {formatPhpCompact(slice.php)}{' '}
                  <span className="font-normal text-slate-500">
                    ({slice.pct.toFixed(1)}%)
                  </span>
                </span>
              </button>
            ))}
          </div>

          {/* Exact Net Cut Callout (mirrors Simple's 11¢ callout) */}
          <div className="mt-5 flex flex-row items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:items-center sm:gap-4">
            <div className="flex h-11 min-w-14 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white px-2 font-mono text-[11px] font-bold tabular-nums text-slate-900 sm:h-14 sm:min-w-16 sm:text-xs">
              {netTotalCutPct.toFixed(3)}%
            </div>
            <p className="text-sm leading-relaxed text-slate-700">
              {fil ? (
                <>
                  Ang net na bawas ng Senado sa buong GAB ay{' '}
                  <strong className="font-mono font-semibold text-slate-950">
                    {formatPhpExact(netTotalCut, { signed: true })}
                  </strong>{' '}
                  ({formatPhpCompact(netTotalCut, { signed: true })}), galing lahat sa Unprogrammed
                  Appropriations, habang{' '}
                  <strong className="font-mono font-semibold text-slate-950">
                    {formatPhpCompact(recon.reallocatedProgrammed)}
                  </strong>{' '}
                  ang inilipat sa loob ng Programmed ceiling (₱0 net).
                </>
              ) : (
                <>
                  The Senate CR net reduction across Total New Appropriations is{' '}
                  <strong className="font-mono font-semibold text-slate-950">
                    {formatPhpExact(netTotalCut, { signed: true })}
                  </strong>{' '}
                  ({formatPhpCompact(netTotalCut, { signed: true })}), all from Unprogrammed
                  Appropriations, while{' '}
                  <strong className="font-mono font-semibold text-slate-950">
                    {formatPhpCompact(recon.reallocatedProgrammed)}
                  </strong>{' '}
                  was reallocated internally within the Programmed ceiling (₱0 net).
                </>
              )}
            </p>
          </div>
        </div>

        {/* Full ₱7.20T Accounting Reconciliation Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-950">
                {fil
                  ? 'Buong ₱7.20T Pambansang Badyet Accounting Table'
                  : 'Full ₱7.20T National Budget Accounting Reconciliation'}
              </h3>
              <p className="text-xs text-slate-500">
                {fil
                  ? 'Bawat hanay ay umaabot nang eksakto sa ₱7,200,186,000,000 Obligation Program.'
                  : 'Every stage column explicitly reconciles to the ₱7,200,186,000,000 Obligation Program ceiling.'}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-slate-600">
              <span>NEP</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
              <span>House HB 10858</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
              <span>Senate CR</span>
            </div>
          </div>

          {/* Mobile Card List (<md) */}
          <div className="divide-y divide-slate-100 md:hidden">
            {recon.accountingRows.map((row) => {
              const isTotal = row.category === 'total';
              const isUnchangedStatutory =
                row.category === 'automatic' || row.category === 'builtin';

              return (
                <div
                  key={row.id}
                  className={`p-4 ${isTotal ? 'border-t-2 border-slate-300 bg-slate-50' : ''}`}
                >
                  <div className={isTotal ? 'font-display text-sm font-bold text-slate-950' : 'text-sm font-semibold text-slate-900'}>
                    {row.label}
                  </div>
                  {row.note && (
                    <p className="mt-0.5 text-xs text-slate-500">{row.note}</p>
                  )}

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                    <div>
                      <dt className="text-slate-500">1. Original NEP</dt>
                      <dd className="font-medium text-slate-800">
                        <CurrencyValue value={row.nep} tooltipPrefix={`${row.label} (NEP)`} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">2. House HB 10858</dt>
                      <dd className="font-medium text-slate-800">
                        <CurrencyValue value={row.house} tooltipPrefix={`${row.label} (House HB)`} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">3. Senate CR</dt>
                      <dd className="font-semibold text-slate-950">
                        <CurrencyValue value={row.senate} tooltipPrefix={`${row.label} (Senate CR)`} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Net (Senate − NEP)</dt>
                      <dd>
                        {isUnchangedStatutory || isTotal ? (
                          <span className="font-mono text-slate-400">
                            {isTotal ? '₱0 (0.0%)' : 'Unchanged'}
                          </span>
                        ) : (
                          <CurrencyValue
                            value={row.netSenateVsNep}
                            signed
                            colorBySign
                            zeroLabel="₱0"
                          />
                        )}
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
                  <th className="py-3 pr-3 pl-5">Budget Component</th>
                  <th className="px-3 py-3 text-right">1. Original NEP</th>
                  <th className="px-3 py-3 text-right">2. Congress HB 10858</th>
                  <th className="px-3 py-3 text-right">3. Senate CR</th>
                  <th className="px-3 py-3 text-right">Senate vs HB</th>
                  <th className="py-3 pr-5 pl-3 text-right">Net (Senate − NEP)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recon.accountingRows.map((row) => {
                  const isTotal = row.category === 'total';
                  const isUnchangedStatutory =
                    row.category === 'automatic' || row.category === 'builtin';

                  return (
                    <tr
                      key={row.id}
                      className={
                        isTotal
                          ? 'border-t-2 border-slate-300 bg-slate-50 font-semibold text-slate-950'
                          : 'hover:bg-slate-50/60'
                      }
                    >
                      <td className="py-3 pr-3 pl-5">
                        <div
                          className={
                            isTotal
                              ? 'font-display font-semibold'
                              : 'font-medium text-slate-900'
                          }
                        >
                          {row.label}
                        </div>
                        {row.note && (
                          <div className="mt-0.5 text-xs font-normal text-slate-500">
                            {row.note}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right text-slate-700">
                        <CurrencyValue value={row.nep} tooltipPrefix={`${row.label} (NEP)`} />
                      </td>
                      <td className="px-3 py-3 text-right text-slate-700">
                        <CurrencyValue value={row.house} tooltipPrefix={`${row.label} (House HB)`} />
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-slate-950">
                        <CurrencyValue value={row.senate} tooltipPrefix={`${row.label} (Senate CR)`} />
                      </td>
                      <td className="px-3 py-3 text-right">
                        {isUnchangedStatutory || isTotal ? (
                          <span className="font-mono text-xs text-slate-400">
                            {isTotal ? '₱0' : 'Unchanged'}
                          </span>
                        ) : (
                          <CurrencyValue
                            value={row.senateVsHouse}
                            signed
                            colorBySign
                            zeroLabel="₱0"
                          />
                        )}
                      </td>
                      <td className="py-3 pr-5 pl-3 text-right">
                        {isUnchangedStatutory || isTotal ? (
                          <span className="font-mono text-xs text-slate-400">
                            {isTotal ? '₱0 (0.0%)' : 'Unchanged'}
                          </span>
                        ) : (
                          <span className="inline-flex flex-col items-end">
                            <CurrencyValue
                              value={row.netSenateVsNep}
                              signed
                              colorBySign
                              zeroLabel="₱0"
                            />
                            <span
                              title={`Exact Net vs NEP: ${formatPhpExact(row.netSenateVsNep, { signed: true })}`}
                              className="font-mono text-[11px] tabular-nums text-slate-400"
                            >
                              {formatPctDelta(row.netSenateVsNep, row.nep)}
                            </span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500">
            Memo item outside Obligation Program ceiling: Unprogrammed Appropriations moved from{' '}
            <span className="font-mono tabular-nums text-slate-700">
              {formatPhpExact(recon.unprogrammedHouse)}
            </span>{' '}
            in HB 10858 to{' '}
            <span className="font-mono tabular-nums text-slate-700">
              {formatPhpExact(recon.unprogrammedSenate)}
            </span>{' '}
            in the Senate CR ({formatPhpCompact(recon.unprogrammedSenate - recon.unprogrammedHouse, { signed: true })}).
          </div>
        </div>
      </section>

      {/* 3. Same 2×2 Four Programs Grid as Simple Mode — Now with Exact PHP & Line-Item Counts */}
      <section aria-labelledby="detailed-programs-heading" className="space-y-4">
        <div>
          <h2
            id="detailed-programs-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950"
          >
            {fil
              ? 'Apat na Project-Level na Programa (Eksaktong Datos)'
              : 'Four Project-Level Programs (Exact Line-Item Data)'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {fil
              ? 'Parehong apat na programa sa Simple view, kasama ang eksaktong halaga sa piso, porsyento, at bilang ng proyektong binawasan o dinagdagan.'
              : 'The same four tracked programs from Simple mode, showing exact PHP amounts, percentage deltas, and line-item counts by Senate action.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {recon.programs.map((program) => {
            const meta = programMeta[program.key] ?? programMeta.dpwh;
            const Icon = meta.icon;
            const maxStage = Math.max(program.nep_php, program.house_php, program.senate_php, 1);
            const houseVsNep = program.house_php - program.nep_php;
            const netVsNep = program.senate_php - program.nep_php;
            const cutCount = program.status?.cut?.count ?? 0;
            const addedCount =
              (program.status?.added?.count ?? 0) + (program.status?.restored?.count ?? 0);
            const unchangedCount =
              (program.status?.unchanged?.count ?? 0) + (program.status?.renamed?.count ?? 0);

            const bars = [
              {
                label: '1. NEP',
                val: program.nep_php,
                barClass: 'bg-slate-400',
              },
              {
                label: '2. HB 10858',
                val: program.house_php,
                barClass: 'bg-blue-500',
              },
              {
                label: '3. Senate CR',
                val: program.senate_php,
                barClass: 'bg-slate-900',
              },
            ];

            return (
              <article
                key={program.key}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div>
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.iconBg} ${meta.iconColor}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-950">
                        {meta.title}
                      </h3>
                      <p className="text-xs text-slate-500">{program.agency}</p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    {bars.map((stage) => {
                      const pct = (stage.val / maxStage) * 100;
                      return (
                        <div key={stage.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                          <span className="col-span-3 font-medium text-slate-600">
                            {stage.label}
                          </span>
                          <div className="col-span-5">
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${stage.barClass}`}
                                style={{ width: `${Math.max(pct, 3)}%` }}
                              />
                            </div>
                          </div>
                          <div className="col-span-4 text-right font-semibold text-slate-950">
                            <CurrencyValue
                              value={stage.val}
                              tooltipPrefix={`${program.label} (${stage.label})`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3.5">
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <div className="text-[11px] text-slate-500">HB vs NEP</div>
                      <CurrencyValue value={houseVsNep} signed colorBySign className="font-semibold" />
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Senate vs HB</div>
                      <CurrencyValue
                        value={program.change_php}
                        signed
                        colorBySign
                        className="font-semibold"
                      />
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-slate-500">
                        Net vs NEP ({formatPctDelta(netVsNep, program.nep_php)})
                      </div>
                      <CurrencyValue value={netVsNep} signed colorBySign className="font-semibold" />
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 px-3.5 py-2 font-mono text-[11px] tabular-nums text-slate-600">
                    Line items: {cutCount.toLocaleString()} cut · {addedCount.toLocaleString()} added/restored ·{' '}
                    {unchangedCount.toLocaleString()} kept/renamed
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Same 2-Column Senate Additions vs Cuts + Interactive Department Progression Chart */}
      <section aria-labelledby="detailed-movers-heading" className="space-y-5">
        <div>
          <h2
            id="detailed-movers-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950"
          >
            {fil
              ? 'Saan Dinagdagan at Binawasan ng Senado (Eksaktong Galaw)'
              : 'Where the Senate Added & Cut (Exact Department Movements)'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {fil
              ? 'Pinakamalalaking dagdag at bawas kumpara sa House Bill 10858, kasama ang interactive 3-stage chart.'
              : 'Largest Senate Committee Report additions and cuts against House Bill 10858, paired with the full 3-stage interactive chart.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-blue-700">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold">
                {fil ? 'Top 5 Dinagdagan ng Senado (vs. HB 10858)' : 'Top 5 Senate Additions (vs. HB 10858)'}
              </h3>
            </div>
            <ul className="mt-2 divide-y divide-slate-100">
              {topAdditions.map((dept) => {
                const plain = getPlainAgencyLabel(dept.id, dept.name, language);
                return (
                  <li key={dept.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="truncate font-medium text-slate-900">
                      {plain.title}
                      {plain.code ? (
                        <span className="ml-1.5 text-xs font-normal text-slate-500">
                          ({plain.code})
                        </span>
                      ) : null}
                    </span>
                    <span className="flex items-baseline gap-2 whitespace-nowrap shrink-0">
                      <CurrencyValue
                        value={dept.net}
                        signed
                        colorBySign
                        className="text-sm font-semibold"
                      />
                      <span className="font-mono text-xs tabular-nums text-slate-400">
                        ({formatPctDelta(dept.net, dept.house)})
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-orange-700">
              <TrendingDown className="h-4 w-4" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold">
                {fil ? 'Top 3 Binawasan ng Senado (vs. HB 10858)' : 'Top 3 Senate Cuts (vs. HB 10858)'}
              </h3>
            </div>
            <ul className="mt-2 divide-y divide-slate-100">
              {topCuts.map((dept) => {
                const plain = getPlainAgencyLabel(dept.id, dept.name, language);
                return (
                  <li key={dept.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="truncate font-medium text-slate-900">
                      {plain.title}
                      {plain.code ? (
                        <span className="ml-1.5 text-xs font-normal text-slate-500">
                          ({plain.code})
                        </span>
                      ) : null}
                    </span>
                    <span className="flex items-baseline gap-2 whitespace-nowrap shrink-0">
                      <CurrencyValue
                        value={dept.net}
                        signed
                        colorBySign
                        className="text-sm font-semibold"
                      />
                      <span className="font-mono text-xs tabular-nums text-slate-400">
                        ({formatPctDelta(dept.net, dept.house)})
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <DepartmentProgressionChart departments={bundle.departments.departments} />
      </section>

      {/* 5. Complete 44-Department & Agency Explorer Table */}
      <DepartmentsTable
        departments={bundle.departments.departments}
        jumpTarget={jumpTarget}
      />

      {/* 6. Same 5-Step Legislative Process Stepper */}
      <section aria-labelledby="detailed-steps-heading" className="space-y-4">
        <h2
          id="detailed-steps-heading"
          className="font-display text-xl font-bold tracking-tight text-slate-950"
        >
          {fil ? 'Nasaan na tayo sa proseso ng batas?' : 'Legislative Budget Status'}
        </h2>

        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step) => {
            const isNext = step.status === 'next';
            const isDone = step.status === 'done';
            return (
              <li
                key={step.num}
                className={`rounded-2xl border p-4 ${
                  isNext
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-white text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {fil ? 'Tapos na' : 'Completed'}
                    </span>
                  ) : (
                    <span className={isNext ? 'text-blue-100' : 'text-slate-500'}>
                      {step.tag}
                    </span>
                  )}
                </div>
                <div className="mt-2 font-display text-base font-bold">{step.num}</div>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    isNext ? 'text-blue-100' : 'text-slate-600'
                  }`}
                >
                  {step.desc}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 7. Bottom Switch Back to Simple View Banner */}
      <section className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#01407f] p-6 text-white shadow-[0_12px_28px_rgba(1,64,127,0.14)] sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            {fil
              ? 'Gusto mo ng mas madali at mabilis basahin na paliwanag?'
              : 'Prefer a plain-language summary with the ₱1,000 analogy?'}
          </h2>
          <p className="mt-1.5 text-sm text-[#e3ecf8]">
            {fil
              ? 'Bumalik sa Simple view para sa madaling Filipino/English na paliwanag gamit ang ₱1,000 na halimbawa.'
              : 'Switch back to Simple mode for everyday Filipino/English explanations and the ₱1,000 analogy.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSimple}
          className="bp-btn-gold inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{fil ? 'Bumalik sa Simple view' : 'Back to Simple view'}</span>
        </button>
      </section>
    </div>
  );
}
