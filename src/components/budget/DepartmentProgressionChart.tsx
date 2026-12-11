import { useMemo, useState } from 'react';
import type { SenateDepartmentEntry } from '../../types/budget';
import { getDepartmentNepValue } from '../../utils/budgetMath';
import {
  formatDepartmentName,
  formatPhpCompact,
  formatPhpExact,
  getShortDepartmentLabel,
} from '../../utils/format';

interface DepartmentProgressionChartProps {
  departments: SenateDepartmentEntry[];
}

type ChartMode = 'movers' | 'largest';

export function DepartmentProgressionChart({
  departments,
}: DepartmentProgressionChartProps) {
  const [mode, setMode] = useState<ChartMode>('movers');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const items = useMemo(() => {
    const sorted = [...departments].sort((a, b) => {
      if (mode === 'movers') {
        return Math.abs(b.net) - Math.abs(a.net);
      }
      return b.senate - a.senate;
    });
    return sorted.slice(0, 12);
  }, [departments, mode]);

  const maxValue = useMemo(() => {
    let max = 0;
    for (const d of items) {
      const nep = getDepartmentNepValue(d);
      if (nep > max) max = nep;
      if (d.house > max) max = d.house;
      if (d.senate > max) max = d.senate;
    }
    return max > 0 ? max : 1;
  }, [items]);

  const ticks = useMemo(() => {
    return [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
      ratio,
      value: maxValue * ratio,
    }));
  }, [maxValue]);

  const hoveredItem = useMemo(
    () => items.find((d) => d.id === hoveredId) ?? null,
    [items, hoveredId]
  );

  return (
    <section
      aria-labelledby="dept-chart-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="dept-chart-heading"
            className="font-display text-lg font-semibold tracking-tight text-slate-900"
          >
            Department Progression Across Budget Stages
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {mode === 'movers'
              ? 'Top 12 departments ranked by magnitude of Senate Committee Report adjustment against House Bill 10858.'
              : 'Top 12 departments ranked by total Senate Committee Report allocation.'}
          </p>
        </div>

        <div
          role="group"
          aria-label="Chart ranking mode"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setMode('movers')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              mode === 'movers'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Biggest Senate Movers
          </button>
          <button
            type="button"
            onClick={() => setMode('largest')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              mode === 'largest'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Largest Budgets
          </button>
        </div>
      </div>

      {/* Legend + active hover readout */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-slate-100 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-5 text-slate-700">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-slate-400" aria-hidden="true" />
            Original NEP
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-blue-500" aria-hidden="true" />
            Congress HB 10858
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-slate-900" aria-hidden="true" />
            Senate CR
          </span>
        </div>

        <div className="text-xs text-slate-500">
          {hoveredItem ? (
            <span className="font-mono tabular-nums text-slate-800">
              {getShortDepartmentLabel(hoveredItem.name)}: NEP{' '}
              {hoveredItem.nep !== null ? formatPhpExact(hoveredItem.nep) : 'N/A'} · HB{' '}
              {formatPhpExact(hoveredItem.house)} · Senate {formatPhpExact(hoveredItem.senate)}
            </span>
          ) : (
            <span>Tap or hover any department row to inspect exact peso totals</span>
          )}
        </div>
      </div>

      {/* Grouped Horizontal Bar Chart */}
      <div className="mt-4 space-y-2.5">
        {items.map((dept) => {
          const nepVal = getDepartmentNepValue(dept);
          const nepPct = (nepVal / maxValue) * 100;
          const housePct = (dept.house / maxValue) * 100;
          const senatePct = (dept.senate / maxValue) * 100;
          const isHovered = hoveredId === dept.id;
          const fullName = formatDepartmentName(dept.name);

          return (
            <div
              key={dept.id}
              tabIndex={0}
              onClick={() => setHoveredId((curr) => (curr === dept.id ? null : dept.id))}
              onMouseEnter={() => setHoveredId(dept.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(dept.id)}
              onBlur={() => setHoveredId(null)}
              className={`grid cursor-pointer grid-cols-1 items-center gap-2 rounded-lg px-2.5 py-2 transition-colors sm:grid-cols-12 sm:gap-4 ${
                isHovered
                  ? 'bg-slate-50'
                  : 'hover:bg-slate-50/70'
              }`}
            >
              <div className="sm:col-span-3 min-w-0">
                <div
                  title={fullName}
                  className="truncate text-sm font-medium text-slate-900"
                >
                  {getShortDepartmentLabel(dept.name)}
                </div>
                <div className="text-[11px] text-slate-500">
                  {dept.nep === null ? 'NEP baseline omitted' : `NEP ${formatPhpCompact(dept.nep)}`}
                </div>
              </div>

              <div className="sm:col-span-7">
                <div className="relative space-y-1">
                  {/* Faint vertical gridlines */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex justify-between"
                  >
                    {ticks.map((t) => (
                      <div
                        key={t.ratio}
                        className="h-full border-l border-slate-100"
                      />
                    ))}
                  </div>

                  {/* Bar 1: NEP */}
                  <div className="relative flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-xs bg-slate-100">
                      <div
                        className="h-full rounded-xs bg-slate-400 transition-opacity"
                        style={{ width: `${Math.max(nepPct, 0.5)}%` }}
                      />
                    </div>
                  </div>

                  {/* Bar 2: House */}
                  <div className="relative flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-xs bg-slate-100">
                      <div
                        className="h-full rounded-xs bg-blue-500 transition-opacity"
                        style={{ width: `${Math.max(housePct, 0.5)}%` }}
                      />
                    </div>
                  </div>

                  {/* Bar 3: Senate */}
                  <div className="relative flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-xs bg-slate-100">
                      <div
                        className="h-full rounded-xs bg-slate-900 transition-opacity"
                        style={{ width: `${Math.max(senatePct, 0.5)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 sm:col-span-2 sm:flex-col sm:items-end sm:justify-center sm:gap-0.5">
                <span
                  title={`Senate CR: ${formatPhpExact(dept.senate)}`}
                  className="font-mono text-xs font-semibold tabular-nums text-slate-900"
                >
                  {formatPhpCompact(dept.senate)}
                </span>
                <span
                  title={`Senate vs House change: ${formatPhpExact(dept.net, { signed: true })}`}
                  className={`font-mono text-[11px] font-medium tabular-nums ${
                    dept.net > 0
                      ? 'text-emerald-700'
                      : dept.net < 0
                        ? 'text-rose-700'
                        : 'text-slate-500'
                  }`}
                >
                  {dept.net > 0 ? 'Raised ' : dept.net < 0 ? 'Cut ' : ''}
                  {formatPhpCompact(dept.net, { signed: true })}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Axis scale ticks aligned to bar column */}
      <div className="mt-3 hidden grid-cols-12 gap-4 px-2.5 sm:grid">
        <div className="col-span-3" />
        <div className="col-span-7 flex justify-between font-mono text-[11px] tabular-nums text-slate-400">
          {ticks.map((t) => (
            <span key={t.ratio}>{formatPhpCompact(t.value)}</span>
          ))}
        </div>
        <div className="col-span-2" />
      </div>
    </section>
  );
}
