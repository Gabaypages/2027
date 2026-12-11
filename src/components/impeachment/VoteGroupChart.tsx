import { useMemo, useState } from 'react';
import type { VoteGroupKey } from '../../types/budget';
import type { VoteGroupStats } from '../../utils/budgetMath';
import { formatPhpCompact, formatPhpExact } from '../../utils/format';

interface VoteGroupChartProps {
  tierAStats: VoteGroupStats[];
  allDistrictStats: VoteGroupStats[];
}

type ScopeMode = 'tierA' | 'allDistricts';

const SERIES = [
  {
    key: 'avgFy26Gaa' as const,
    label: 'FY26 GAA',
    colorClass: 'bg-slate-400',
  },
  {
    key: 'avgFy27Nep' as const,
    label: 'FY27 NEP',
    colorClass: 'bg-sky-500',
  },
  {
    key: 'avgFy27House' as const,
    label: 'FY27 House Bill',
    colorClass: 'bg-blue-600',
  },
  {
    key: 'avgFy27Senate' as const,
    label: 'FY27 Senate CR',
    colorClass: 'bg-slate-900',
  },
];

export function VoteGroupChart({
  tierAStats,
  allDistrictStats,
}: VoteGroupChartProps) {
  const [scope, setScope] = useState<ScopeMode>('tierA');
  const [activeGroup, setActiveGroup] = useState<VoteGroupKey | null>(null);

  const stats = scope === 'tierA' ? tierAStats : allDistrictStats;

  const maxVal = useMemo(() => {
    let max = 0;
    for (const g of stats) {
      for (const s of SERIES) {
        const v = g[s.key] ?? 0;
        if (v > max) max = v;
      }
    }
    return max > 0 ? max * 1.12 : 1;
  }, [stats]);

  const yTicks = useMemo(() => {
    return [1, 0.75, 0.5, 0.25, 0].map((ratio) => ({
      ratio,
      value: maxVal * ratio,
    }));
  }, [maxVal]);

  const inspected = useMemo(
    () => stats.find((g) => g.key === activeGroup) ?? null,
    [stats, activeGroup]
  );

  return (
    <section
      aria-labelledby="vote-group-chart-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="vote-group-chart-heading"
            className="font-display text-lg font-semibold tracking-tight text-slate-900"
          >
            Average District DEO Allocations by Impeachment Vote Group
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {scope === 'tierA'
              ? 'Mean per-district DPWH DEO figures restricted to Lone DEO (Tier A) districts so no shared office is counted twice.'
              : 'Mean per-district figures across all geographic seats with a DPWH DEO (includes undivided Tier B shared office totals).'}
          </p>
        </div>

        <div
          role="group"
          aria-label="District inclusion scope"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setScope('tierA')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              scope === 'tierA'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lone DEO Only (Tier A)
          </button>
          <button
            type="button"
            onClick={() => setScope('allDistricts')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              scope === 'allDistricts'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All District Seats
          </button>
        </div>
      </div>

      {/* Legend & exact readout bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-slate-100 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-700">
          {SERIES.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-xs ${s.colorClass}`} aria-hidden="true" />
              {s.label}
            </span>
          ))}
        </div>

        <div className="text-xs text-slate-500">
          {inspected ? (
            <span className="font-mono tabular-nums text-slate-800">
              {inspected.label} (n={inspected.includedDistricts}): GAA{' '}
              {formatPhpExact(inspected.avgFy26Gaa)} · NEP {formatPhpExact(inspected.avgFy27Nep)} ·
              HB {formatPhpExact(inspected.avgFy27House)} · Senate{' '}
              {formatPhpExact(inspected.avgFy27Senate)}
            </span>
          ) : (
            <span>Tap or hover any vote group to inspect exact mean peso allocations</span>
          )}
        </div>
      </div>

      {/* Vertical Grouped Bar Chart */}
      <div className="mt-6 overflow-x-auto pb-1">
        <div className="flex min-w-[440px] gap-3 sm:gap-5">
          {/* Y-Axis */}
          <div className="flex h-64 flex-col justify-between pb-10 text-right font-mono text-[11px] tabular-nums text-slate-400">
            {yTicks.map((t) => (
              <span key={t.ratio} className="leading-none">
                {formatPhpCompact(t.value)}
              </span>
            ))}
          </div>

          {/* Plot Area */}
          <div className="relative flex-1">
            {/* Horizontal gridlines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 bottom-10 flex flex-col justify-between"
            >
              {yTicks.map((t) => (
                <div
                  key={t.ratio}
                  className="w-full border-t border-slate-100"
                />
              ))}
            </div>

            <div className="relative grid h-64 grid-cols-4 gap-3 sm:gap-6">
              {stats.map((group) => {
                const isSelected = activeGroup === group.key;
                return (
                  <div
                    key={group.key}
                    tabIndex={0}
                    onClick={() =>
                      setActiveGroup((curr) => (curr === group.key ? null : group.key))
                    }
                    onMouseEnter={() => setActiveGroup(group.key)}
                    onMouseLeave={() => setActiveGroup(null)}
                    onFocus={() => setActiveGroup(group.key)}
                    onBlur={() => setActiveGroup(null)}
                    className={`flex h-full cursor-pointer flex-col justify-end rounded-lg px-1.5 pt-2 transition-colors sm:px-3 ${
                      isSelected
                        ? 'bg-slate-50/90'
                        : 'hover:bg-slate-50/60'
                    }`}
                  >
                  <div className="flex flex-1 items-end justify-center gap-1 sm:gap-2 pb-1">
                    {SERIES.map((s) => {
                      const val = group[s.key] ?? 0;
                      const heightPct = Math.max((val / maxVal) * 100, val > 0 ? 1.5 : 0);
                      return (
                        <div
                          key={s.key}
                          className="flex h-full flex-1 flex-col items-center justify-end"
                        >
                          <span className="mb-1 hidden font-mono text-[10px] tabular-nums text-slate-500 lg:inline">
                            {val > 0 ? formatPhpCompact(val) : '—'}
                          </span>
                          <div
                            title={`${group.label} · ${s.label}: ${formatPhpExact(val)}`}
                            className={`w-full max-w-9 rounded-t-xs transition-opacity ${s.colorClass}`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="h-10 border-t border-slate-200 pt-1.5 text-center">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {group.label}
                    </div>
                    <div className="font-mono text-[11px] tabular-nums text-slate-500">
                      n = {group.includedDistricts}
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        </div>
      </div>

      {scope === 'allDistricts' && (
        <p className="mt-4 text-xs text-amber-800">
          Caution: All District Seats includes Shared DEO (Tier B) offices whose undivided project
          totals appear on every co-served district. Switch to Lone DEO Only (Tier A) for
          non-overlapping averages.
        </p>
      )}
    </section>
  );
}
