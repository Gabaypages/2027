import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Info,
  MapPin,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import impeachmentVotesRaw from '../../data/impeachment_votes_2026.json';
import type {
  BudgetBundle,
  ImpeachmentDataset,
  ImpeachmentVoteValue,
  VoteGroupKey,
} from '../../types/budget';
import type { Language } from '../../types/ui';
import { buildJoinedImpeachmentRecords } from '../../utils/budgetMath';
import { formatPhpExact } from '../../utils/format';
import {
  type IslandGroup,
  formatPhpSpoken,
  getIslandGroup,
  t,
} from '../../utils/i18n';

interface SimpleImpeachmentViewProps {
  bundle: BudgetBundle;
  language: Language;
  onOpenDetailed: () => void;
  onOpenDistrict: (districtId: string) => void;
}

const impeachmentDataset = impeachmentVotesRaw as ImpeachmentDataset;
const INITIAL_CARD_COUNT = 12;

function getPlainVoteLabel(vote: ImpeachmentVoteValue, lang: Language): {
  label: string;
  subFil: string;
  subEn: string;
  badgeClass: string;
} {
  const fil = lang !== 'en';
  switch (vote) {
    case 'Yes':
      return {
        label: fil ? 'Bumoto ng OO' : 'Voted YES',
        subFil: 'Pabor na i-impeach si VP Sara',
        subEn: 'In favor of impeachment',
        badgeClass:
          'border-emerald-200 bg-emerald-50 text-emerald-800',
      };
    case 'No':
      return {
        label: fil ? 'Bumoto ng HINDI' : 'Voted NO',
        subFil: 'Tutol sa impeachment',
        subEn: 'Against impeachment',
        badgeClass:
          'border-rose-200 bg-rose-50 text-rose-800',
      };
    case 'Abstain':
      return {
        label: fil ? 'Walang pinili (Abstain)' : 'Abstained',
        subFil: 'Hindi pumili ng Oo o Hindi',
        subEn: 'Chose neither Yes nor No',
        badgeClass:
          'border-amber-200 bg-amber-50 text-amber-800',
      };
    case 'Presiding':
      return {
        label: fil ? 'Namuno sa sesyon' : 'Presided over session',
        subFil: 'Tagapanguna kaya hindi bumoto',
        subEn: 'Session chair (did not vote)',
        badgeClass:
          'border-slate-200 bg-slate-100 text-slate-700',
      };
    case 'Absent':
      return {
        label: fil ? 'Wala sa sesyon' : 'Absent from session',
        subFil: 'Hindi dumalo noong Mayo 11, 2026',
        subEn: 'Not present on May 11, 2026',
        badgeClass:
          'border-slate-200 bg-slate-100 text-slate-700',
      };
    default:
      return {
        label: fil ? 'Hindi bumoto' : 'Did not vote',
        subFil: 'Walang naitalang boto',
        subEn: 'No vote recorded',
        badgeClass:
          'border-slate-200 bg-slate-100 text-slate-700',
      };
  }
}

export function SimpleImpeachmentView({
  bundle,
  language,
  onOpenDetailed,
  onOpenDistrict,
}: SimpleImpeachmentViewProps) {
  const fil = language !== 'en';
  const [query, setQuery] = useState('');
  const [islandGroup, setIslandGroup] = useState<IslandGroup>('all');
  const [voteFilter, setVoteFilter] = useState<'all' | VoteGroupKey>('all');
  const [visibleCount, setVisibleCount] = useState(INITIAL_CARD_COUNT);

  const records = useMemo(
    () => buildJoinedImpeachmentRecords(impeachmentDataset, bundle),
    [bundle]
  );

  const islandCounts = useMemo(() => {
    const counts: Record<IslandGroup, number> = {
      all: records.length,
      ncr: 0,
      luzon: 0,
      visayas: 0,
      mindanao: 0,
      partylist: 0,
    };
    for (const r of records) {
      const g = getIslandGroup(r.region, r.isPartyList);
      counts[g] += 1;
    }
    return counts;
  }, [records]);

  const tallies = impeachmentDataset.meta.tallies;
  const totalMembers = impeachmentDataset.meta.total_members;
  const absentDnvTotal = tallies.absent + tallies.did_not_vote + tallies.presiding;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records
      .filter((r) => {
        if (islandGroup !== 'all') {
          const g = getIslandGroup(r.region, r.isPartyList);
          if (g !== islandGroup) return false;
        }
        if (voteFilter !== 'all' && r.voteGroup !== voteFilter) return false;
        if (!q) return true;
        const hay = `${r.representative} ${r.seatLabel} ${r.party} ${r.region} ${r.officeNames.join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        if (q) {
          return a.seatLabel.localeCompare(b.seatLabel);
        }
        return (b.fy2027Senate ?? -1) - (a.fy2027Senate ?? -1);
      });
  }, [records, query, islandGroup, voteFilter]);

  const shownRecords = filtered.slice(0, visibleCount);

  const islandButtons: Array<{ key: IslandGroup; labelFil: string; labelEn: string }> = [
    { key: 'all', labelFil: 'Lahat ng lugar', labelEn: 'All areas' },
    { key: 'ncr', labelFil: 'Metro Manila', labelEn: 'Metro Manila' },
    { key: 'luzon', labelFil: 'Luzon', labelEn: 'Luzon' },
    { key: 'visayas', labelFil: 'Visayas', labelEn: 'Visayas' },
    { key: 'mindanao', labelFil: 'Mindanao', labelEn: 'Mindanao' },
    { key: 'partylist', labelFil: 'Party-list', labelEn: 'Party-list' },
  ];

  const voteButtons: Array<{ key: 'all' | VoteGroupKey; label: string; count: number }> = [
    { key: 'all', label: fil ? 'Lahat ng boto' : 'All votes', count: totalMembers },
    { key: 'Yes', label: fil ? 'OO' : 'Yes', count: tallies.yes },
    { key: 'No', label: fil ? 'HINDI' : 'No', count: tallies.no },
    { key: 'Abstain', label: fil ? 'Walang pinili' : 'Abstained', count: tallies.abstain },
    {
      key: 'AbsentDNV',
      label: fil ? 'Wala / Hindi bumoto' : 'Absent / DNV',
      count: absentDnvTotal,
    },
  ];

  return (
    <div className="space-y-9">
      {/* 1. Citizen-First Hero ("Saan ka nakatira?") */}
      <section className="w-full">
        <p className="text-xs font-semibold tracking-wide text-slate-500">
          {fil ? 'Ang lugar mo · 254 distrito at 64 party-list' : 'Your area · 254 districts & 64 party-lists'}
        </p>

        <h1 className="mt-2.5 w-full font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
          {fil
            ? 'Saan ka nakatira? Tingnan ang pondo at ang Kongresista sa lugar mo.'
            : 'Where do you live? Look up your area’s road budget and Representative.'}
        </h1>

        <p className="mt-3 w-full text-base leading-relaxed text-slate-700 sm:text-lg">
          {fil
            ? 'Pindutin ang rehiyon mo o i-type ang lungsod o probinsya ninyo para makita ang tatlong bagay: sino ang Kongresista mo, magkano ang pondo sa kalsada at tulay sa lugar ninyo, at paano siya bumoto sa impeachment noong Mayo 11, 2026.'
            : 'Tap your island group or type your city or province to see three simple facts: who represents you, how much DPWH road and bridge funding goes to your local office, and how they voted on May 11, 2026.'}
        </p>

        {/* Honest, plain-language disclaimer */}
        <div className="mt-5 flex w-full items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-sm leading-relaxed text-amber-950">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <p>
            <strong className="font-semibold">
              {fil ? 'Mahalagang paalala:' : 'Important reminder:'}
            </strong>{' '}
            {fil
              ? 'Ang pondo sa kalsada at tulay ay para sa opisina ng DPWH sa lugar ninyo — hindi ito personal na pera o hawak ng Kongresista. Nakalista lang ang pangalan nila para madali mong mahanap ang distrito mo. Hindi pa rin final ang bersyon ng Senado.'
              : 'Road and bridge amounts are budgets for your local DPWH engineering office — not personal money controlled by any Representative. Lawmakers are listed only so you can find your district easily. Senate figures are not final yet.'}
          </p>
        </div>
      </section>

      {/* 2. Effortless Location Finder (Zero-Typing Island Buttons + Big Search Box) */}
      <section
        aria-labelledby="area-finder-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(1,64,127,0.06)] sm:p-6"
      >
        <h2
          id="area-finder-heading"
          className="font-display text-lg font-bold text-slate-950"
        >
          <span className="lg:hidden">
            {fil ? 'Maghanap ng lugar o Kongresista' : 'Search your area or Representative'}
          </span>
          <span className="hidden lg:inline">
            {fil ? '1. Piliin ang lugar mo o maghanap' : '1. Pick your area or search'}
          </span>
        </h2>

        {/* One-tap island group buttons (desktop only) */}
        <div
          role="group"
          aria-label={fil ? 'Piliin ang bahagi ng Pilipinas' : 'Filter by island group'}
          className="mt-3 hidden flex-wrap gap-2 lg:flex"
        >
          {islandButtons.map((btn) => {
            const active = islandGroup === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                onClick={() => {
                  setIslandGroup(btn.key);
                  setVisibleCount(INITIAL_CARD_COUNT);
                }}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span>{fil ? btn.labelFil : btn.labelEn}</span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {islandCounts[btn.key]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Big Search Input */}
        <div className="relative mt-3 lg:mt-4">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(INITIAL_CARD_COUNT);
            }}
            placeholder={
              fil
                ? 'I-type ang probinsya o lungsod (hal. Cebu, Davao, Bulacan, Manila) o pangalan ng Kongresista...'
                : 'Type your city or province (e.g. Cebu, Davao, Bulacan, Manila) or Representative name...'
            }
            aria-label={fil ? 'Maghanap ng lugar o Kongresista' : 'Search area or Representative'}
            className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 pr-11 pl-12 text-base text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setVisibleCount(INITIAL_CARD_COUNT);
              }}
              aria-label={fil ? 'Burahin' : 'Clear search'}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Optional Vote Filter Strip + Overall Tally Context (desktop only) */}
        <div className="mt-4 hidden flex-col gap-3 border-t border-slate-100 pt-4 lg:flex lg:flex-row lg:items-center lg:justify-between">
          <div className="text-xs text-slate-600">
            {fil
              ? 'Salain ayon sa boto noong Mayo 11, 2026 (257 OO · 25 HINDI · 9 Abstain · 27 Wala):'
              : 'Filter by May 11, 2026 impeachment vote (257 Yes · 25 No · 9 Abstain · 27 Absent/DNV):'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {voteButtons.map((btn) => {
              const active = voteFilter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => {
                    setVoteFilter(btn.key);
                    setVisibleCount(INITIAL_CARD_COUNT);
                  }}
                  className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{btn.label}</span>
                  <span className="font-mono text-[11px] tabular-nums opacity-75">
                    {btn.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Three-Question "Ulat sa Lugar Namin" Cards */}
      <section aria-labelledby="area-results-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="area-results-heading"
            className="font-display text-xl font-bold tracking-tight text-slate-950"
          >
            {fil ? 'Ulat sa bawat lugar' : 'Local area report cards'}
          </h2>
          <p className="text-xs text-slate-500">
            {fil
              ? `Ipinapakita ang ${shownRecords.length} sa ${filtered.length} na nahanap`
              : `Showing ${shownRecords.length} of ${filtered.length} matching areas`}
          </p>
        </div>

        {shownRecords.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-medium text-slate-900">
              {fil
                ? 'Walang nahanap na lugar o Kongresista. Subukang ibalik sa "Lahat ng lugar".'
                : 'No matching area or Representative found. Try resetting the filters.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setIslandGroup('all');
                setVoteFilter('all');
              }}
              className="mt-4 min-h-10 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              {fil ? 'Ipakita lahat ng lugar' : 'Show all areas'}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {shownRecords.map((row) => {
                const cardId = `district-${row.districtId ?? row.representative}`;
                const voteInfo = getPlainVoteLabel(row.vote, language);
                const hasDeoNumbers =
                  row.deoTier === 'A' || row.deoTier === 'B';

                const maxStageVal = Math.max(
                  row.fy2026Gaa ?? 0,
                  row.fy2027Nep ?? 0,
                  row.fy2027House ?? 0,
                  row.fy2027Senate ?? 0,
                  1
                );

                const gaaToSenateDiff =
                  row.fy2027Senate !== null && row.fy2026Gaa !== null
                    ? row.fy2027Senate - row.fy2026Gaa
                    : null;

                return (
                  <article
                    key={cardId}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="space-y-4">
                      {/* Card Header */}
                      <div className="border-b border-slate-100 pb-3.5">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{row.region}</span>
                        </div>
                        <h3 className="mt-1 font-display text-lg font-bold leading-snug text-slate-950">
                          {row.seatLabel}
                        </h3>
                      </div>

                      {/* Question 1: Who represents you? */}
                      <div>
                        <div className="text-xs font-medium text-slate-500">
                          {fil ? 'Sino ang Kongresista mo?' : 'Who represents this area?'}
                        </div>
                        <div className="mt-0.5 text-base font-semibold text-slate-950">
                          {row.representative}
                        </div>
                        <div className="text-xs text-slate-500">
                          {fil ? 'Partido:' : 'Party:'} {row.party}
                        </div>
                      </div>

                      {/* Question 2: How much road/bridge budget goes to your DPWH office? */}
                      <div className="rounded-xl bg-slate-50 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-xs font-semibold text-slate-800">
                            {fil
                              ? 'Pondo ng DPWH sa kalsada at tulay'
                              : 'Local DPWH road & bridge budget'}
                          </span>
                          {gaaToSenateDiff !== null && gaaToSenateDiff !== 0 && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                gaaToSenateDiff > 0
                                  ? 'text-blue-700'
                                  : 'text-orange-700'
                              }`}
                            >
                              {gaaToSenateDiff > 0 ? (
                                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              {gaaToSenateDiff > 0
                                ? fil
                                  ? 'Mas malaki kaysa 2026'
                                  : 'Higher than 2026'
                                : fil
                                  ? 'Mas maliit kaysa 2026'
                                  : 'Lower than 2026'}
                            </span>
                          )}
                        </div>

                        {row.deoTier === 'partylist' ? (
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            {fil
                              ? 'Walang sariling distrito — kinakatawan ng party-list ang isang sektor sa buong bansa kaya wala itong opisina ng DPWH.'
                              : 'No single geographic district — party-list seats represent national sectors and do not have a local DPWH office.'}
                          </p>
                        ) : row.deoTier === 'none' ? (
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            {fil
                              ? 'Walang hiwalay na opisina ng DPWH sa datos dahil sakop ito ng sariling tanggapan ng pagawaing-bayan ng BARMM.'
                              : 'No separate national DPWH office is listed because public works here are managed under BARMM.'}
                          </p>
                        ) : (
                          <>
                            <div className="mt-3 space-y-2">
                              {[
                                {
                                  label: fil ? 'Noong 2026' : 'In 2026',
                                  val: row.fy2026Gaa,
                                  bar: 'bg-slate-400',
                                },
                                {
                                  label: fil ? 'Plano ng Pangulo' : "President's plan",
                                  val: row.fy2027Nep,
                                  bar: 'bg-sky-500',
                                },
                                {
                                  label: fil ? 'Binago ng Kongreso' : 'House version',
                                  val: row.fy2027House,
                                  bar: 'bg-blue-600',
                                },
                                {
                                  label: fil ? 'Binago ng Senado' : 'Senate version',
                                  val: row.fy2027Senate,
                                  bar: 'bg-slate-900',
                                },
                              ].map((stage) => {
                                const pct = stage.val ? (stage.val / maxStageVal) * 100 : 0;
                                return (
                                  <div key={stage.label} className="space-y-0.5">
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                      <span className="text-slate-600">
                                        {stage.label}
                                      </span>
                                      <span
                                        title={formatPhpExact(stage.val)}
                                        className="font-mono font-semibold tabular-nums text-slate-900"
                                      >
                                        {formatPhpSpoken(stage.val, language)}
                                      </span>
                                    </div>
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                                      <div
                                        className={`h-full rounded-full ${stage.bar}`}
                                        style={{ width: `${Math.max(pct, stage.val ? 3 : 0)}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {row.senateVsHbDelta !== null && row.senateVsHbDelta !== 0 && (
                              <p className="mt-2.5 border-t border-slate-200/80 pt-2 text-xs leading-relaxed text-slate-700">
                                {row.senateVsHbDelta < 0
                                  ? fil
                                    ? `Binawasan ng Senado ng ${formatPhpSpoken(Math.abs(row.senateVsHbDelta), 'fil')} kumpara sa Kongreso.`
                                    : `Senate cut ${formatPhpSpoken(Math.abs(row.senateVsHbDelta), 'en')} compared with the House version.`
                                  : fil
                                    ? `Dinagdagan ng Senado ng ${formatPhpSpoken(row.senateVsHbDelta, 'fil')} kumpara sa Kongreso.`
                                    : `Senate added ${formatPhpSpoken(row.senateVsHbDelta, 'en')} compared with the House version.`}
                              </p>
                            )}

                            {row.deoTier === 'B' && (
                              <p className="mt-2 text-[11px] leading-snug text-amber-800">
                                {fil
                                  ? `Paalala: Hati-hati ang ${row.coServedCount + 1} distrito sa iisang opisina ng DPWH — hindi pa ito hinahati bawat distrito.`
                                  : `Note: Shared office serving ${row.coServedCount + 1} districts — this total is undivided across them.`}
                              </p>
                            )}
                          </>
                        )}
                      </div>

                      {/* Question 3: How did they vote? */}
                      <div>
                        <div className="text-xs font-medium text-slate-500">
                          {fil
                            ? 'Paano siya bumoto sa impeachment ni VP Sara?'
                            : 'How did they vote on VP Sara’s impeachment?'}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${voteInfo.badgeClass}`}
                          >
                            {voteInfo.label}
                          </span>
                          <span className="text-xs text-slate-600">
                            {fil ? voteInfo.subFil : voteInfo.subEn}
                          </span>
                        </div>
                      </div>
                    </div>

                    {hasDeoNumbers && row.districtId && (
                      <button
                        type="button"
                        onClick={() => onOpenDistrict(row.districtId!)}
                        className="mt-4 inline-flex min-h-9 items-center gap-1.5 border-t border-slate-100 pt-3 text-left text-xs font-semibold text-blue-700 hover:underline"
                      >
                        <span>
                          {t(language, {
                            fil: 'Tingnan ang mga proyekto sa distrito mo',
                            ceb: 'Tan-awa ang mga proyekto sa imong distrito',
                            ilo: 'Kitaen dagiti proyekto iti distritom',
                            en: "View your District's Projects",
                          })}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    )}
                  </article>
                );
              })}
            </div>

            {filtered.length > visibleCount && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + 18)}
                  className="min-h-11 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
                >
                  {fil
                    ? `Magpakita pa (${filtered.length - visibleCount} pang natitira)`
                    : `Show more (${filtered.length - visibleCount} remaining)`}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* 4. Bottom CTA to Detailed 318-Member Analytical Table & Charts */}
      <section className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#01407f] p-6 text-white shadow-[0_12px_28px_rgba(1,64,127,0.14)] sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-white">
            {fil
              ? 'Gusto mo ng buong talahanayan at tsart ng lahat ng 318 Kongresista?'
              : 'Want the full 318-member comparison table and charts?'}
          </h2>
          <p className="mt-1.5 text-sm text-[#e3ecf8] sm:text-base">
            {fil
              ? 'Buksan ang detalyadong view para ihambing ang average na pondo bawat grupo ng boto at suriin ang lahat ng 318 na upuan.'
              : 'Open the detailed view to compare vote-group averages, Tier A vs. All Districts charts, and sort all 318 seats.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenDetailed}
          className="bp-btn-gold inline-flex min-h-11 items-center gap-2 rounded-full px-6 py-2.5 text-sm whitespace-nowrap shrink-0"
        >
          <span>{fil ? 'Detalyadong view' : 'Detailed view'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
