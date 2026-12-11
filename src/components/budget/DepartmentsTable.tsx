import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import type { SenateDepartmentEntry } from '../../types/budget';
import type { DetailedJumpTarget } from '../../types/ui';
import { formatDepartmentName, formatPctDelta, formatPhpExact } from '../../utils/format';
import { CurrencyValue } from '../CurrencyValue';

interface DepartmentsTableProps {
  departments: SenateDepartmentEntry[];
  jumpTarget?: DetailedJumpTarget | null;
}

type DirectionFilter = 'all' | 'senate_raised' | 'senate_cut' | 'net_gt_nep' | 'net_lt_nep';
type SortKey = 'roman' | 'nep' | 'house' | 'senate' | 'senateVsHouse' | 'netVsNep';

const ROMAN_VALUES: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
};

function parseRoman(roman: string | null | undefined): number {
  if (!roman) return 999;
  const clean = roman.trim().toUpperCase();
  if (!clean) return 999;
  let total = 0;
  for (let i = 0; i < clean.length; i++) {
    const curr = ROMAN_VALUES[clean[i]] ?? 0;
    const next = ROMAN_VALUES[clean[i + 1]] ?? 0;
    total += curr < next ? -curr : curr;
  }
  return total || 999;
}

export function DepartmentsTable({ departments, jumpTarget }: DepartmentsTableProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState(jumpTarget?.searchQuery ?? '');
  const [direction, setDirection] = useState<DirectionFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('senate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() =>
    jumpTarget?.expandDeptId ? new Set([jumpTarget.expandDeptId]) : new Set()
  );

  useEffect(() => {
    if (!jumpTarget) return;
    if (jumpTarget.searchQuery !== undefined) {
      setQuery(jumpTarget.searchQuery);
      setDirection('all');
    }
    if (jumpTarget.expandDeptId) {
      setExpandedIds(new Set([jumpTarget.expandDeptId]));
    }
    if (jumpTarget.searchQuery || jumpTarget.expandDeptId) {
      window.requestAnimationFrame(() => {
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [jumpTarget]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'roman' ? 'asc' : 'desc');
    }
  };

  const counts = useMemo(() => {
    let senateRaised = 0;
    let senateCut = 0;
    let netGtNep = 0;
    let netLtNep = 0;
    for (const d of departments) {
      if (d.net > 0) senateRaised += 1;
      if (d.net < 0) senateCut += 1;
      if (d.nep !== null && d.senate > d.nep) netGtNep += 1;
      if (d.nep !== null && d.senate < d.nep) netLtNep += 1;
    }
    return {
      all: departments.length,
      senate_raised: senateRaised,
      senate_cut: senateCut,
      net_gt_nep: netGtNep,
      net_lt_nep: netLtNep,
    };
  }, [departments]);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matches = departments
      .map((dept) => {
        const formattedName = formatDepartmentName(dept.name);
        const matchedAgencies = q
          ? (dept.agencies ?? []).filter((a) => (a.name ?? '').toLowerCase().includes(q))
          : [];
        const deptMatches =
          !q ||
          formattedName.toLowerCase().includes(q) ||
          (dept.name ?? '').toLowerCase().includes(q) ||
          (dept.roman ?? '').toLowerCase().includes(q) ||
          matchedAgencies.length > 0;

        return { dept, formattedName, matchedAgencies, deptMatches };
      })
      .filter(({ dept, deptMatches }) => {
        if (!deptMatches) return false;
        if (direction === 'senate_raised') return dept.net > 0;
        if (direction === 'senate_cut') return dept.net < 0;
        if (direction === 'net_gt_nep') return dept.nep !== null && dept.senate > dept.nep;
        if (direction === 'net_lt_nep') return dept.nep !== null && dept.senate < dept.nep;
        return true;
      });

    matches.sort((a, b) => {
      const da = a.dept;
      const db = b.dept;
      let cmp = 0;
      switch (sortKey) {
        case 'roman':
          cmp = parseRoman(da.roman) - parseRoman(db.roman);
          break;
        case 'nep':
          cmp = (da.nep ?? -1) - (db.nep ?? -1);
          break;
        case 'house':
          cmp = da.house - db.house;
          break;
        case 'senate':
          cmp = da.senate - db.senate;
          break;
        case 'senateVsHouse':
          cmp = da.net - db.net;
          break;
        case 'netVsNep': {
          const na = da.nep !== null ? da.senate - da.nep : Number.NEGATIVE_INFINITY;
          const nb = db.nep !== null ? db.senate - db.nep : Number.NEGATIVE_INFINITY;
          cmp = na - nb;
          break;
        }
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return matches;
  }, [departments, query, direction, sortKey, sortDir]);

  const filterButtons: Array<{ key: DirectionFilter; label: string; count: number }> = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'senate_raised', label: 'Senate Raised', count: counts.senate_raised },
    { key: 'senate_cut', label: 'Senate Cut', count: counts.senate_cut },
    { key: 'net_gt_nep', label: 'Net > NEP', count: counts.net_gt_nep },
    { key: 'net_lt_nep', label: 'Net < NEP', count: counts.net_lt_nep },
  ];

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-slate-900" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-slate-900" aria-hidden="true" />
    );
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="all-departments-heading"
      className="scroll-mt-20 rounded-xl border border-slate-200 bg-white"
    >
      <div className="border-b border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="all-departments-heading"
              className="font-display text-lg font-semibold tracking-tight text-slate-900"
            >
              All 44 Departments &amp; Special Purpose Funds
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Click any department row to inspect constituent agencies. Showing {filteredAndSorted.length} of{' '}
              {departments.length} entries.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search department or agency..."
              aria-label="Search department or agency"
              className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pr-9 pl-9 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none md:h-10 md:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <div className="no-scrollbar -mx-5 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-5 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {filterButtons.map((btn) => {
              const active = direction === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setDirection(btn.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{btn.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {btn.count}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="flex w-full items-center gap-2.5 text-xs text-slate-600 md:hidden">
            <span className="shrink-0 font-medium whitespace-nowrap">Sort</span>
            <select
              value={sortKey}
              onChange={(e) => handleSort(e.target.value as SortKey)}
              className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-base font-medium text-slate-800 focus:border-blue-500 focus:outline-none md:text-xs"
            >
              <option value="senate">Senate CR</option>
              <option value="senateVsHouse">Senate vs HB</option>
              <option value="netVsNep">Net vs NEP</option>
              <option value="house">Congress HB</option>
              <option value="nep">Original NEP</option>
              <option value="roman">Order (Roman)</option>
            </select>
          </label>
        </div>
      </div>

      {/* Mobile Card List (<md) */}
      <div className="divide-y divide-slate-100 md:hidden">
        {filteredAndSorted.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-slate-900">
              No departments or agencies match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDirection('all');
              }}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset filters
            </button>
          </div>
        ) : (
          filteredAndSorted.map(({ dept, formattedName, matchedAgencies }) => {
            const hasAgencies = dept.agencies.length > 0;
            const isExpanded = expandedIds.has(dept.id);
            const netVsNep = dept.nep !== null ? dept.senate - dept.nep : null;

            return (
              <div key={dept.id} className={isExpanded ? 'bg-slate-50/70' : ''}>
                <div
                  onClick={() => hasAgencies && toggleExpand(dept.id)}
                  className={`p-4 ${hasAgencies ? 'cursor-pointer' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-950">
                        {dept.roman ? (
                          <span className="mr-1.5 font-mono text-xs text-slate-400">
                            {dept.roman}.
                          </span>
                        ) : null}
                        {formattedName}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>
                          {dept.agencies.length}{' '}
                          {dept.agencies.length === 1 ? 'agency' : 'agencies'}
                        </span>
                        {matchedAgencies.length > 0 && (
                          <span className="font-medium text-blue-700">
                            · Matches {matchedAgencies.length}
                          </span>
                        )}
                      </div>
                    </div>
                    {hasAgencies && (
                      <span className="mt-0.5 shrink-0 text-slate-400">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-slate-700" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                    )}
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                    <div>
                      <dt className="text-slate-500">Original NEP</dt>
                      <dd className="font-medium text-slate-800">
                        <CurrencyValue value={dept.nep} tooltipPrefix="Original NEP" />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Congress HB</dt>
                      <dd className="font-medium text-slate-800">
                        <CurrencyValue value={dept.house} tooltipPrefix="House Bill 10858" />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Senate CR</dt>
                      <dd className="font-semibold text-slate-950">
                        <CurrencyValue value={dept.senate} tooltipPrefix="Senate CR" />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Senate vs HB</dt>
                      <dd>
                        <CurrencyValue
                          value={dept.net}
                          signed
                          colorBySign
                          className="font-medium"
                        />
                        <span className="ml-1 font-mono text-[11px] text-slate-400">
                          ({formatPctDelta(dept.net, dept.house)})
                        </span>
                      </dd>
                    </div>
                  </dl>
                  {netVsNep !== null && (
                    <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                      <span className="text-slate-500">Net vs NEP</span>
                      <span>
                        <CurrencyValue
                          value={netVsNep}
                          signed
                          colorBySign
                          className="font-medium"
                        />
                        <span className="ml-1 font-mono text-[11px] text-slate-400">
                          ({formatPctDelta(netVsNep, dept.nep)})
                        </span>
                      </span>
                    </div>
                  )}
                </div>

                {isExpanded && hasAgencies && (
                  <div className="border-t border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="mb-2 text-xs font-medium text-slate-600">
                      Constituent Agencies ({dept.agencies.length})
                    </div>
                    <ul className="space-y-2">
                      {dept.agencies.map((agency) => {
                        const q = query.trim().toLowerCase();
                        const highlighted = q && agency.name.toLowerCase().includes(q);
                        return (
                          <li
                            key={`${dept.id}-${agency.no}-${agency.name}`}
                            className={`rounded-lg border p-3 text-xs ${
                              highlighted
                                ? 'border-blue-200 bg-blue-50/70'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            <div className="font-medium text-slate-900">
                              <span className="mr-1.5 font-mono text-[11px] text-slate-400">
                                {agency.no}.
                              </span>
                              {agency.name}
                            </div>
                            <div className="mt-2 grid grid-cols-3 gap-2">
                              <div>
                                <div className="text-[11px] text-slate-500">House</div>
                                <div className="font-medium text-slate-700">
                                  <CurrencyValue value={agency.house} />
                                </div>
                              </div>
                              <div>
                                <div className="text-[11px] text-slate-500">Senate</div>
                                <div className="font-semibold text-slate-950">
                                  <CurrencyValue value={agency.senate} />
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-[11px] text-slate-500">Net</div>
                                <CurrencyValue
                                  value={agency.net}
                                  signed
                                  colorBySign
                                  zeroLabel="₱0"
                                />
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table (md+) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[920px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-600">
              <th className="py-3 pr-3 pl-5">
                <button
                  type="button"
                  onClick={() => handleSort('roman')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-950"
                >
                  <span>Department / Fund</span>
                  {renderSortIcon('roman')}
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('nep')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-950"
                >
                  <span>Original NEP</span>
                  {renderSortIcon('nep')}
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('house')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-950"
                >
                  <span>Congress HB</span>
                  {renderSortIcon('house')}
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('senate')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-950"
                >
                  <span>Senate CR</span>
                  {renderSortIcon('senate')}
                </button>
              </th>
              <th className="px-3 py-3 text-center">3-Stage Profile</th>
              <th className="px-3 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('senateVsHouse')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-950"
                >
                  <span>Senate vs HB</span>
                  {renderSortIcon('senateVsHouse')}
                </button>
              </th>
              <th className="py-3 pr-5 pl-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('netVsNep')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-950"
                >
                  <span>Net vs NEP</span>
                  {renderSortIcon('netVsNep')}
                </button>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <p className="text-sm font-medium text-slate-900">
                    No departments or agencies match your current filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setDirection('all');
                    }}
                    className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Reset filters
                  </button>
                </td>
              </tr>
            ) : (
              filteredAndSorted.map(({ dept, formattedName, matchedAgencies }) => {
                const hasAgencies = dept.agencies.length > 0;
                const isExpanded = expandedIds.has(dept.id);
                const netVsNep = dept.nep !== null ? dept.senate - dept.nep : null;
                const sparkMax = Math.max(dept.nep ?? 0, dept.house, dept.senate, 1);
                const nepBarW = dept.nep !== null ? (dept.nep / sparkMax) * 100 : 0;
                const houseBarW = (dept.house / sparkMax) * 100;
                const senateBarW = (dept.senate / sparkMax) * 100;

                return (
                  <Fragment key={dept.id}>
                    <tr
                      onClick={() => hasAgencies && toggleExpand(dept.id)}
                      className={`transition-colors ${
                        hasAgencies ? 'cursor-pointer' : ''
                      } ${
                        isExpanded
                          ? 'bg-slate-50/90'
                          : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 pr-3 pl-5">
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-slate-400">
                            {hasAgencies ? (
                              isExpanded ? (
                                <ChevronDown className="h-4 w-4 text-slate-700" aria-hidden="true" />
                              ) : (
                                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                              )
                            ) : (
                              <span className="text-[11px] font-mono text-slate-300">—</span>
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="font-medium text-slate-900">
                              {dept.roman ? (
                                <span className="mr-2 font-mono text-xs text-slate-400">
                                  {dept.roman}.
                                </span>
                              ) : null}
                              {formattedName}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span>
                                {dept.agencies.length}{' '}
                                {dept.agencies.length === 1 ? 'agency' : 'agencies'}
                              </span>
                              {matchedAgencies.length > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-blue-700">
                                    Matches {matchedAgencies.length}{' '}
                                    {matchedAgencies.length === 1 ? 'agency' : 'agencies'}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right text-slate-700">
                        <CurrencyValue value={dept.nep} tooltipPrefix="Original NEP" />
                      </td>

                      <td className="px-3 py-3 text-right text-slate-700">
                        <CurrencyValue value={dept.house} tooltipPrefix="House Bill 10858" />
                      </td>

                      <td className="px-3 py-3 text-right font-semibold text-slate-900">
                        <CurrencyValue value={dept.senate} tooltipPrefix="Senate CR" />
                      </td>

                      <td className="px-3 py-3">
                        <div
                          title={`NEP: ${dept.nep !== null ? formatPhpExact(dept.nep) : 'N/A'} | House: ${formatPhpExact(dept.house)} | Senate: ${formatPhpExact(dept.senate)}`}
                          className="mx-auto w-24 space-y-1"
                        >
                          <div className="h-1.5 w-full overflow-hidden rounded-xs bg-slate-100">
                            <div
                              className="h-full bg-slate-400"
                              style={{ width: `${nepBarW}%` }}
                            />
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-xs bg-slate-100">
                            <div
                              className="h-full bg-blue-500"
                              style={{ width: `${houseBarW}%` }}
                            />
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-xs bg-slate-100">
                            <div
                              className="h-full bg-slate-900"
                              style={{ width: `${senateBarW}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right">
                        <div className="flex flex-col items-end">
                          <CurrencyValue
                            value={dept.net}
                            signed
                            colorBySign
                            tooltipPrefix="Senate CR minus House Bill 10858"
                            className="font-medium"
                          />
                          <span className="font-mono text-[11px] tabular-nums text-slate-400">
                            {formatPctDelta(dept.net, dept.house)}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 pr-5 pl-3 text-right">
                        <div className="flex flex-col items-end">
                          <CurrencyValue
                            value={netVsNep}
                            signed
                            colorBySign
                            tooltipPrefix="Senate CR minus Original NEP"
                            className="font-medium"
                          />
                          <span className="font-mono text-[11px] tabular-nums text-slate-400">
                            {dept.nep !== null ? formatPctDelta(netVsNep, dept.nep) : '—'}
                          </span>
                        </div>
                      </td>
                    </tr>

                    {isExpanded && hasAgencies && (
                      <tr className="bg-slate-50/70">
                        <td colSpan={7} className="px-5 py-4">
                          <div className="pl-7">
                            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                              <span>
                                Constituent Agencies under {formattedName} ({dept.agencies.length})
                              </span>
                              <span className="font-mono tabular-nums">
                                Senate Additions: +{formatPhpExact(dept.increase)} · Reductions:{' '}
                                {formatPhpExact(dept.decrease)}
                              </span>
                            </div>
                            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                              <table className="w-full min-w-[680px] border-collapse text-xs">
                                <thead>
                                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                                    <th className="py-2 pr-3 pl-3.5 text-left font-medium">Agency</th>
                                    <th className="px-3 py-2 text-right font-medium">House HB</th>
                                    <th className="px-3 py-2 text-right font-medium">Increase</th>
                                    <th className="px-3 py-2 text-right font-medium">Decrease</th>
                                    <th className="px-3 py-2 text-right font-medium">Net Change</th>
                                    <th className="py-2 pr-3.5 pl-3 text-right font-medium">Senate CR</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {dept.agencies.map((agency) => {
                                    const q = query.trim().toLowerCase();
                                    const highlighted = q && agency.name.toLowerCase().includes(q);
                                    return (
                                      <tr
                                        key={`${dept.id}-${agency.no}-${agency.name}`}
                                        className={
                                          highlighted
                                            ? 'bg-blue-50/70'
                                            : 'hover:bg-slate-50/60'
                                        }
                                      >
                                        <td className="py-2 pr-3 pl-3.5 text-slate-800">
                                          <span className="mr-2 font-mono text-[11px] text-slate-400">
                                            {agency.no}.
                                          </span>
                                          {agency.name}
                                        </td>
                                        <td className="px-3 py-2 text-right text-slate-600">
                                          <CurrencyValue value={agency.house} tooltipPrefix="House HB" />
                                        </td>
                                        <td className="px-3 py-2 text-right text-emerald-700">
                                          {agency.increase > 0 ? (
                                            <CurrencyValue value={agency.increase} signed />
                                          ) : (
                                            <span className="font-mono text-slate-400">—</span>
                                          )}
                                        </td>
                                        <td className="px-3 py-2 text-right text-rose-700">
                                          {agency.decrease < 0 ? (
                                            <CurrencyValue value={agency.decrease} signed />
                                          ) : (
                                            <span className="font-mono text-slate-400">—</span>
                                          )}
                                        </td>
                                        <td className="px-3 py-2 text-right">
                                          <CurrencyValue
                                            value={agency.net}
                                            signed
                                            colorBySign
                                            zeroLabel="₱0"
                                          />
                                        </td>
                                        <td className="py-2 pr-3.5 pl-3 text-right font-semibold text-slate-900">
                                          <CurrencyValue value={agency.senate} tooltipPrefix="Senate CR" />
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
