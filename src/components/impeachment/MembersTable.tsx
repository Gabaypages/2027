import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Search,
  X,
} from 'lucide-react';
import type {
  DeoTierCode,
  ImpeachmentVoteValue,
  JoinedMemberRecord,
  VoteGroupKey,
} from '../../types/budget';
import { CurrencyValue } from '../CurrencyValue';

interface MembersTableProps {
  records: JoinedMemberRecord[];
  onOpenDistrict: (districtId: string) => void;
}

type VoteTab = 'all' | VoteGroupKey;
type SeatTypeFilter = 'all' | DeoTierCode;
type SortKey =
  | 'representative'
  | 'seatLabel'
  | 'vote'
  | 'deoTier'
  | 'fy2026Gaa'
  | 'fy2027Nep'
  | 'fy2027House'
  | 'hbVsNepDelta'
  | 'fy2027Senate'
  | 'senateVsHbDelta';

const PAGE_SIZE = 50;

function getVoteBadgeStyle(vote: ImpeachmentVoteValue): string {
  switch (vote) {
    case 'Yes':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'No':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'Abstain':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function MembersTable({ records, onOpenDistrict }: MembersTableProps) {
  const [voteTab, setVoteTab] = useState<VoteTab>('all');
  const [seatFilter, setSeatFilter] = useState<SeatTypeFilter>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('fy2027House');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  const regions = useMemo(() => {
    const set = new Set<string>();
    for (const r of records) {
      if (r.region) set.add(r.region);
    }
    return Array.from(set).sort((a, b) => {
      if (a.startsWith('National')) return 1;
      if (b.startsWith('National')) return -1;
      return a.localeCompare(b);
    });
  }, [records]);

  const voteTabCounts = useMemo(() => {
    const counts = { all: records.length, Yes: 0, No: 0, Abstain: 0, AbsentDNV: 0 };
    for (const r of records) {
      counts[r.voteGroup] += 1;
    }
    return counts;
  }, [records]);

  const seatCounts = useMemo(() => {
    const counts = { all: records.length, A: 0, B: 0, none: 0, partylist: 0 };
    for (const r of records) {
      counts[r.deoTier] += 1;
    }
    return counts;
  }, [records]);

  const handleSort = (key: SortKey) => {
    setPage(1);
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      const isText =
        key === 'representative' ||
        key === 'seatLabel' ||
        key === 'vote' ||
        key === 'deoTier';
      setSortDir(isText ? 'asc' : 'desc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = records.filter((r) => {
      if (voteTab !== 'all' && r.voteGroup !== voteTab) return false;
      if (seatFilter !== 'all' && r.deoTier !== seatFilter) return false;
      if (regionFilter !== 'all' && r.region !== regionFilter) return false;
      if (q) {
        const hay = `${r.representative} ${r.seatLabel} ${r.party} ${r.region} ${r.officeNames.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const compareNullableNum = (a: number | null, b: number | null) => {
      if (a === null && b === null) return 0;
      if (a === null) return 1;
      if (b === null) return -1;
      return sortDir === 'asc' ? a - b : b - a;
    };

    const sorted = [...filtered].sort((a, b) => {
      switch (sortKey) {
        case 'representative':
          return sortDir === 'asc'
            ? a.representative.localeCompare(b.representative)
            : b.representative.localeCompare(a.representative);
        case 'seatLabel':
          return sortDir === 'asc'
            ? a.seatLabel.localeCompare(b.seatLabel)
            : b.seatLabel.localeCompare(a.seatLabel);
        case 'vote':
          return sortDir === 'asc'
            ? a.vote.localeCompare(b.vote)
            : b.vote.localeCompare(a.vote);
        case 'deoTier':
          return sortDir === 'asc'
            ? a.deoTierLabel.localeCompare(b.deoTierLabel)
            : b.deoTierLabel.localeCompare(a.deoTierLabel);
        case 'fy2026Gaa':
          return compareNullableNum(a.fy2026Gaa, b.fy2026Gaa);
        case 'fy2027Nep':
          return compareNullableNum(a.fy2027Nep, b.fy2027Nep);
        case 'fy2027House':
          return compareNullableNum(a.fy2027House, b.fy2027House);
        case 'hbVsNepDelta':
          return compareNullableNum(a.hbVsNepDelta, b.hbVsNepDelta);
        case 'fy2027Senate':
          return compareNullableNum(a.fy2027Senate, b.fy2027Senate);
        case 'senateVsHbDelta':
          return compareNullableNum(a.senateVsHbDelta, b.senateVsHbDelta);
      }
    });

    return sorted;
  }, [records, voteTab, seatFilter, regionFilter, query, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleRows = showAll
    ? filteredAndSorted
    : filteredAndSorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 shrink-0 text-slate-900" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 shrink-0 text-slate-900" aria-hidden="true" />
    );
  };

  const resetAllFilters = () => {
    setVoteTab('all');
    setSeatFilter('all');
    setRegionFilter('all');
    setQuery('');
    setPage(1);
  };

  const voteTabs: Array<{ key: VoteTab; label: string; count: number }> = [
    { key: 'all', label: 'All', count: voteTabCounts.all },
    { key: 'Yes', label: 'Yes', count: voteTabCounts.Yes },
    { key: 'No', label: 'No', count: voteTabCounts.No },
    { key: 'Abstain', label: 'Abstain', count: voteTabCounts.Abstain },
    { key: 'AbsentDNV', label: 'Absent / DNV', count: voteTabCounts.AbsentDNV },
  ];

  const seatTypeOptions: Array<{ key: SeatTypeFilter; label: string }> = [
    { key: 'all', label: `All Seats (${seatCounts.all})` },
    { key: 'A', label: `Lone A (${seatCounts.A})` },
    { key: 'B', label: `Shared B (${seatCounts.B})` },
    { key: 'partylist', label: `Party-list (${seatCounts.partylist})` },
    { key: 'none', label: `No DPWH DEO (${seatCounts.none})` },
  ];

  return (
    <section
      aria-labelledby="members-table-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      <div className="space-y-4 border-b border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="members-table-heading"
              className="font-display text-lg font-semibold tracking-tight text-slate-900"
            >
              318 House Members &amp; District DEO Allocations
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Showing {filteredAndSorted.length} of {records.length} House seats. Click any district
              to view its exact local projects right here.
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
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search representative, district, party..."
              aria-label="Search representative, district, or party"
              className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pr-9 pl-9 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none md:h-10 md:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Vote Tabs + Seat Type + Region controls */}
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div
            role="tablist"
            aria-label="Filter by impeachment vote"
            className="no-scrollbar -mx-5 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-5 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
          >
            {voteTabs.map((tab) => {
              const active = voteTab === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    setVoteTab(tab.key);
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

          <div className="grid grid-cols-1 gap-2.5 md:flex md:flex-wrap md:items-center md:gap-2.5">
            <label className="flex w-full items-center gap-2.5 text-xs text-slate-600 md:w-auto">
              <span className="w-16 shrink-0 font-medium whitespace-nowrap md:w-auto md:font-normal">
                Seat Type
              </span>
              <select
                value={seatFilter}
                onChange={(e) => {
                  setSeatFilter(e.target.value as SeatTypeFilter);
                  setPage(1);
                }}
                className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-base font-medium text-slate-800 focus:border-blue-500 focus:outline-none md:h-9 md:flex-none md:px-2.5 md:text-xs"
              >
                {seatTypeOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex w-full items-center gap-2.5 text-xs text-slate-600 md:w-auto">
              <span className="w-16 shrink-0 font-medium whitespace-nowrap md:w-auto md:font-normal">
                Region
              </span>
              <select
                value={regionFilter}
                onChange={(e) => {
                  setRegionFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-base font-medium text-slate-800 focus:border-blue-500 focus:outline-none md:h-9 md:max-w-[200px] md:flex-none md:px-2.5 md:text-xs"
              >
                <option value="all">All Regions</option>
                {regions.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex w-full items-center gap-2.5 text-xs text-slate-600 md:hidden">
              <span className="w-16 shrink-0 font-medium whitespace-nowrap">Sort</span>
              <select
                value={sortKey}
                onChange={(e) => handleSort(e.target.value as SortKey)}
                className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-base font-medium text-slate-800 focus:border-blue-500 focus:outline-none md:text-xs"
              >
                <option value="fy2027House">FY27 House Bill</option>
                <option value="fy2027Senate">FY27 Senate CR</option>
                <option value="senateVsHbDelta">Senate vs HB Δ</option>
                <option value="hbVsNepDelta">HB vs NEP Δ</option>
                <option value="fy2026Gaa">FY26 GAA</option>
                <option value="representative">Representative</option>
                <option value="seatLabel">District / Seat</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Mobile Card List (<md) */}
      <div className="divide-y divide-slate-100 md:hidden">
        {visibleRows.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-slate-900">
              No House members match your active filters.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          visibleRows.map((row) => (
            <div
              key={`mobile-${row.representative}-${row.districtId ?? row.party}`}
              className="p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-950">
                    {row.representative}
                  </div>
                  <div className="text-xs text-slate-500">
                    {row.party}
                    {row.bloc ? ` · ${row.bloc}` : ''}
                  </div>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${getVoteBadgeStyle(row.vote)}`}
                >
                  {row.vote}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  {row.districtId && (row.deoTier === 'A' || row.deoTier === 'B') ? (
                    <button
                      type="button"
                      onClick={() => onOpenDistrict(row.districtId!)}
                      className="inline-flex items-center gap-1 text-left font-medium text-blue-700 hover:underline"
                    >
                      <span>{row.seatLabel}</span>
                      <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </button>
                  ) : (
                    <span className="font-medium text-slate-700">{row.seatLabel}</span>
                  )}
                  <span className="ml-1.5 text-slate-500">· {row.region}</span>
                </div>
                <span
                  className={`font-medium whitespace-nowrap ${
                    row.deoTier === 'A'
                      ? 'text-slate-900'
                      : row.deoTier === 'B'
                        ? 'text-amber-800'
                        : 'text-slate-500'
                  }`}
                >
                  {row.deoTier === 'A'
                    ? 'Lone A'
                    : row.deoTier === 'B'
                      ? 'Shared B'
                      : row.deoTier === 'none'
                        ? 'No DEO'
                        : 'Party-list'}
                </span>
              </div>

              {(row.deoTier === 'A' || row.deoTier === 'B') && (
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <dt className="text-slate-500">FY26 GAA</dt>
                    <dd className="font-medium text-slate-800">
                      <CurrencyValue value={row.fy2026Gaa} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">FY27 NEP</dt>
                    <dd className="font-medium text-slate-800">
                      <CurrencyValue value={row.fy2027Nep} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">FY27 House Bill</dt>
                    <dd className="font-medium text-slate-900">
                      <CurrencyValue value={row.fy2027House} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">HB vs NEP Δ</dt>
                    <dd>
                      <CurrencyValue value={row.hbVsNepDelta} signed colorBySign />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">FY27 Senate CR</dt>
                    <dd className="font-semibold text-slate-950">
                      <CurrencyValue value={row.fy2027Senate} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Senate vs HB Δ</dt>
                    <dd>
                      <CurrencyValue value={row.senateVsHbDelta} signed colorBySign />
                    </dd>
                  </div>
                </dl>
              )}
            </div>
          ))
        )}
      </div>

      {/* Desktop Data Grid (md+) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[1120px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-600">
              <th className="py-3 pr-3 pl-5">
                <button
                  type="button"
                  onClick={() => handleSort('representative')}
                  className="inline-flex items-center gap-1 hover:text-slate-950"
                >
                  <span>Representative</span>
                  {renderSortIcon('representative')}
                </button>
              </th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('seatLabel')}
                  className="inline-flex items-center gap-1 hover:text-slate-950"
                >
                  <span>Constituency / Seat</span>
                  {renderSortIcon('seatLabel')}
                </button>
              </th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('vote')}
                  className="inline-flex items-center gap-1 hover:text-slate-950"
                >
                  <span>Vote</span>
                  {renderSortIcon('vote')}
                </button>
              </th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('deoTier')}
                  className="inline-flex items-center gap-1 hover:text-slate-950"
                >
                  <span>DEO Tier</span>
                  {renderSortIcon('deoTier')}
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('fy2026Gaa')}
                  className="inline-flex items-center gap-1 hover:text-slate-950"
                >
                  <span>FY26 GAA</span>
                  {renderSortIcon('fy2026Gaa')}
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('fy2027Nep')}
                  className="inline-flex items-center gap-1 hover:text-slate-950"
                >
                  <span>FY27 NEP</span>
                  {renderSortIcon('fy2027Nep')}
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('fy2027House')}
                  className="inline-flex items-center gap-1 hover:text-slate-950"
                >
                  <span>FY27 House Bill</span>
                  {renderSortIcon('fy2027House')}
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('hbVsNepDelta')}
                  title="Like-for-like named projects change (House Bill 3rd Reading minus NEP named projects)"
                  className="inline-flex items-center gap-1 hover:text-slate-950"
                >
                  <span>HB vs NEP Δ</span>
                  {renderSortIcon('hbVsNepDelta')}
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('fy2027Senate')}
                  className="inline-flex items-center gap-1 hover:text-slate-950"
                >
                  <span>FY27 Senate CR</span>
                  {renderSortIcon('fy2027Senate')}
                </button>
              </th>
              <th className="py-3 pr-5 pl-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('senateVsHbDelta')}
                  className="inline-flex items-center gap-1 hover:text-slate-950"
                >
                  <span>Senate vs HB Δ</span>
                  {renderSortIcon('senateVsHbDelta')}
                </button>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-6 py-12 text-center">
                  <p className="text-sm font-medium text-slate-900">
                    No House members match your active filters.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Reset all filters
                  </button>
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => {
                const deoTooltip =
                  row.deoTier === 'A'
                    ? `Lone DEO: ${row.officeNames.join(', ')}`
                    : row.deoTier === 'B'
                      ? `Shared DEO (${row.coServedCount + 1} districts share undivided total): ${row.officeNames.join(', ')}`
                      : row.deoTier === 'none'
                        ? 'No DPWH District Engineering Office mapped (BARMM regional jurisdiction)'
                        : 'Party-list seat has no geographic District Engineering Office';

                return (
                  <tr
                    key={`${row.representative}-${row.districtId ?? row.party}`}
                    className="hover:bg-slate-50/70"
                  >
                    <td className="py-2.5 pr-3 pl-5">
                      <div className="font-medium text-slate-900">
                        {row.representative}
                      </div>
                      <div className="text-xs text-slate-500">
                        {row.party}
                        {row.bloc ? ` · ${row.bloc}` : ''}
                      </div>
                    </td>

                    <td className="px-3 py-2.5">
                      {row.districtId && (row.deoTier === 'A' || row.deoTier === 'B') ? (
                        <button
                          type="button"
                          onClick={() => onOpenDistrict(row.districtId!)}
                          className="group inline-flex items-center gap-1.5 text-left font-medium text-blue-700 hover:underline"
                        >
                          <span>{row.seatLabel}</span>
                          <ArrowRight
                            className="h-3 w-3 shrink-0 opacity-60 transition-opacity group-hover:opacity-100"
                            aria-hidden="true"
                          />
                        </button>
                      ) : (
                        <span className="text-slate-700">{row.seatLabel}</span>
                      )}
                      <div className="text-xs text-slate-500">{row.region}</div>
                    </td>

                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${getVoteBadgeStyle(row.vote)}`}
                      >
                        {row.vote}
                      </span>
                    </td>

                    <td className="px-3 py-2.5">
                      <span
                        title={deoTooltip}
                        className={`text-xs font-medium whitespace-nowrap cursor-help ${
                          row.deoTier === 'A'
                            ? 'text-slate-900'
                            : row.deoTier === 'B'
                              ? 'text-amber-800'
                              : 'text-slate-500'
                        }`}
                      >
                        {row.deoTier === 'A'
                          ? 'Lone A'
                          : row.deoTier === 'B'
                            ? 'Shared B'
                            : row.deoTier === 'none'
                              ? 'No DEO'
                              : 'Party-list'}
                      </span>
                    </td>

                    <td className="px-3 py-2.5 text-right text-slate-700">
                      <CurrencyValue value={row.fy2026Gaa} tooltipPrefix="FY2026 GAA (whole office)" />
                    </td>

                    <td className="px-3 py-2.5 text-right text-slate-700">
                      <CurrencyValue value={row.fy2027Nep} tooltipPrefix="FY2027 NEP (whole office)" />
                    </td>

                    <td className="px-3 py-2.5 text-right font-medium text-slate-900">
                      <CurrencyValue
                        value={row.fy2027House}
                        tooltipPrefix="FY2027 House Bill 10858 (named projects)"
                      />
                    </td>

                    <td className="px-3 py-2.5 text-right">
                      <CurrencyValue
                        value={row.hbVsNepDelta}
                        signed
                        colorBySign
                        tooltipPrefix="HB 10858 vs NEP like-for-like named projects"
                      />
                    </td>

                    <td className="px-3 py-2.5 text-right font-semibold text-slate-950">
                      <CurrencyValue
                        value={row.fy2027Senate}
                        tooltipPrefix="FY2027 Senate Committee Report"
                      />
                    </td>

                    <td className="py-2.5 pr-5 pl-3 text-right">
                      <CurrencyValue
                        value={row.senateVsHbDelta}
                        signed
                        colorBySign
                        tooltipPrefix="Senate CR minus House Bill 10858"
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {filteredAndSorted.length > PAGE_SIZE && (
        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="font-mono tabular-nums text-slate-600">
            {showAll
              ? `Showing all ${filteredAndSorted.length} rows`
              : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filteredAndSorted.length)} of ${filteredAndSorted.length} rows`}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!showAll && (
              <>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="px-2 font-mono tabular-nums text-slate-600">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-800 hover:bg-slate-100"
            >
              {showAll ? 'Paginate (50 / page)' : `Show all ${filteredAndSorted.length}`}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
