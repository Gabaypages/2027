import { useMemo } from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import impeachmentVotesRaw from '../../data/impeachment_votes_2026.json';
import type { BudgetBundle, ImpeachmentDataset } from '../../types/budget';
import type { Language } from '../../types/ui';
import {
  buildJoinedImpeachmentRecords,
  computeVoteGroupStats,
} from '../../utils/budgetMath';
import { CurrencyValue } from '../CurrencyValue';
import { MembersTable } from './MembersTable';
import { VoteGroupChart } from './VoteGroupChart';

interface ImpeachmentDistrictsViewProps {
  bundle: BudgetBundle;
  language: Language;
  onOpenSimple: () => void;
  onOpenDistrict: (districtId: string) => void;
}

const impeachmentDataset = impeachmentVotesRaw as ImpeachmentDataset;

export function ImpeachmentDistrictsView({
  bundle,
  language,
  onOpenSimple,
  onOpenDistrict,
}: ImpeachmentDistrictsViewProps) {
  const fil = language !== 'en';

  const joinedRecords = useMemo(
    () => buildJoinedImpeachmentRecords(impeachmentDataset, bundle),
    [bundle]
  );

  const tierAStats = useMemo(
    () => computeVoteGroupStats(joinedRecords, 'tierA'),
    [joinedRecords]
  );

  const allDistrictStats = useMemo(
    () => computeVoteGroupStats(joinedRecords, 'allDistricts'),
    [joinedRecords]
  );

  const tierCounts = useMemo(() => {
    let tierA = 0;
    let tierB = 0;
    let noDeo = 0;
    let partyList = 0;
    for (const r of joinedRecords) {
      if (r.deoTier === 'A') tierA += 1;
      else if (r.deoTier === 'B') tierB += 1;
      else if (r.deoTier === 'none') noDeo += 1;
      else partyList += 1;
    }
    return { tierA, tierB, noDeo, partyList };
  }, [joinedRecords]);

  const tallies = impeachmentDataset.meta.tallies;
  const totalMembers = impeachmentDataset.meta.total_members;
  const absentDnvTotal = tallies.absent + tallies.did_not_vote + tallies.presiding;

  const voteSegments = useMemo(
    () => [
      {
        key: 'Yes',
        label: fil ? 'OO (Pabor)' : 'Yes',
        count: tallies.yes,
        pct: (tallies.yes / totalMembers) * 100,
        barClass: 'bg-emerald-600',
        dotClass: 'bg-emerald-600',
      },
      {
        key: 'No',
        label: fil ? 'HINDI (Tutol)' : 'No',
        count: tallies.no,
        pct: (tallies.no / totalMembers) * 100,
        barClass: 'bg-rose-600',
        dotClass: 'bg-rose-600',
      },
      {
        key: 'Abstain',
        label: fil ? 'Abstain' : 'Abstain',
        count: tallies.abstain,
        pct: (tallies.abstain / totalMembers) * 100,
        barClass: 'bg-amber-500',
        dotClass: 'bg-amber-500',
      },
      {
        key: 'AbsentDNV',
        label: fil ? 'Wala / Hindi bumoto / Presiding' : 'Absent / DNV / Presiding',
        count: absentDnvTotal,
        pct: (absentDnvTotal / totalMembers) * 100,
        barClass: 'bg-slate-400',
        dotClass: 'bg-slate-400',
      },
    ],
    [absentDnvTotal, fil, tallies.abstain, tallies.no, tallies.yes, totalMembers]
  );

  const cardSubtitles: Record<string, string> = fil
    ? {
        Yes: 'Bumoto ng OO sa HR 989',
        No: 'Bumoto ng HINDI sa HR 989',
        Abstain: 'Nag-abstain sa nominal vote',
        AbsentDNV: '13 Absent · 13 Did not vote · 1 Presiding',
      }
    : {
        Yes: 'Voted to adopt HR 989',
        No: 'Voted against HR 989',
        Abstain: 'Abstained on nominal vote',
        AbsentDNV: '13 Absent · 13 Did not vote · 1 Presiding',
      };

  const cardAccentDot: Record<string, string> = {
    Yes: 'bg-emerald-600',
    No: 'bg-rose-600',
    Abstain: 'bg-amber-500',
    AbsentDNV: 'bg-slate-400',
  };

  return (
    <div className="space-y-9">
      {/* 1. Hero & Methodological / Attribution Notice (mirrors SimpleImpeachmentView) */}
      <section className="space-y-5">
        <div className="w-full">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide text-slate-500">
            <span>{fil ? 'Mayo 11, 2026 Plenary Vote' : 'May 11, 2026 Plenary Vote'}</span>
            <span aria-hidden="true">·</span>
            <span>House Resolution No. 989 (Committee Report No. 261)</span>
            <span aria-hidden="true">·</span>
            <span>
              20th Congress ({totalMembers} {fil ? 'upuan' : 'seats'})
            </span>
          </div>

          <h1 className="mt-2.5 w-full font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
            {fil
              ? 'Rekord ng Distrito: Pondo ng DPWH at Boto sa Kamara'
              : 'District Records: DPWH Allocations & House Plenary Vote'}
          </h1>

          <p className="mt-3 w-full text-base leading-relaxed text-slate-700 sm:text-lg">
            {fil
              ? 'Eksaktong paghahambing ng nominal roll-call vote noong Mayo 11, 2026 kay Bise Presidente Sara Duterte at ng FY2026–FY2027 DPWH District Engineering Office (DEO) infrastructure allocations mula sa BetterGov.ph sa lahat ng 254 distrito at 64 party-list.'
              : "Cross-reference the May 11, 2026 House nominal roll-call vote on Vice President Sara Duterte with BetterGov.ph's exact FY2026–FY2027 DPWH District Engineering Office (DEO) infrastructure allocations across all 254 geographic districts and 64 party-list seats."}
          </p>
        </div>

        {/* Methodological & Attribution Banner */}
        <div
          role="region"
          aria-label="Methodology and attribution disclaimer"
          className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5"
        >
          <div className="flex items-start gap-3">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-800"
              aria-hidden="true"
            />
            <div className="space-y-2.5 text-sm leading-relaxed text-slate-800">
              <p className="font-semibold text-slate-950">
                {fil
                  ? 'Paalala sa Metodolohiya at Attribution (BetterGov.ph)'
                  : 'Methodological & Attribution Notice (BetterGov.ph)'}
              </p>
              <p className="text-slate-700">
                {fil ? (
                  <>
                    Ang mga halaga sa ibaba ay{' '}
                    <strong className="font-semibold text-slate-900">
                      pondo ng DPWH District Engineering Office (DEO), hindi personal na pondo ng
                      sinumang Kongresista
                    </strong>
                    . &ldquo;Representatives are listed so a reader can find their district. Nothing
                    here establishes that a representative requested, sponsored or controlled any
                    project or amount.&rdquo;
                  </>
                ) : (
                  <>
                    Figures below represent{' '}
                    <strong className="font-semibold text-slate-900">
                      DPWH District Engineering Office (DEO) allocations, not personal lawmaker
                      funds
                    </strong>
                    . &ldquo;Representatives are listed so a reader can find their district. Nothing
                    here establishes that a representative requested, sponsored or controlled any
                    project or amount.&rdquo;
                  </>
                )}
              </p>
              <div className="grid grid-cols-1 gap-2 pt-1 text-xs text-slate-700 md:grid-cols-3">
                <div>
                  <span className="font-semibold text-slate-900">
                    Lone DEO (Tier A · {tierCounts.tierA} {fil ? 'distrito' : 'districts'}):
                  </span>{' '}
                  {fil
                    ? 'Bawat opisina ay naglilingkod lang sa iisang distrito; ito ang ginagamit sa malinis na average.'
                    : 'Every serving office builds exclusively within that district; used for non-overlapping averages.'}
                </div>
                <div>
                  <span className="font-semibold text-slate-900">
                    Shared DEO (Tier B · {tierCounts.tierB} {fil ? 'distrito' : 'districts'}
                    {tierCounts.noDeo > 0
                      ? fil
                        ? ` + ${tierCounts.noDeo} BARMM na walang DPWH DEO`
                        : ` + ${tierCounts.noDeo} BARMM w/o DPWH DEO`
                      : ''}
                    ):
                  </span>{' '}
                  {fil
                    ? 'Buong kabuuang pondo ng magkahating opisina ang nakalista sa bawat magkahating distrito.'
                    : 'Shared offices report undivided totals across co-served districts.'}
                </div>
                <div>
                  <span className="font-semibold text-slate-900">
                    Party-list ({tierCounts.partyList} {fil ? 'kinatawan' : 'members'}):
                  </span>{' '}
                  {fil
                    ? 'Walang heograpikong DPWH DEO. Paalala: hindi pa final ang Senate 3rd reading at Bicam.'
                    : 'National sectoral seats with no geographic DPWH DEO. Note: Senate 3rd reading and Bicameral Conference changes are not yet finalized.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Exact May 11, 2026 Proportional Vote Bar + 4 Tier-A KPI Cards */}
      <section aria-labelledby="vote-summary-heading" className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2
                id="vote-summary-heading"
                className="font-display text-lg font-bold text-slate-950 sm:text-xl"
              >
                {fil
                  ? 'Hati ng Boto sa Kamara (Mayo 11, 2026)'
                  : 'House Plenary Vote Distribution (May 11, 2026)'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {fil
                  ? `Kabuuang ${totalMembers} na upuan sa ika-20 Kongreso — kailangan ng 1/3 (106 boto) para maipasa sa Senado.`
                  : `All ${totalMembers} seats of the 20th Congress — 1/3 threshold (106 votes) required for transmittal to the Senate.`}
              </p>
            </div>
            <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
              {tallies.yes}–{tallies.no}–{tallies.abstain} ({absentDnvTotal}{' '}
              {fil ? 'wala/presiding' : 'absent/DNV/presiding'})
            </span>
          </div>

          {/* Proportional Stacked Bar */}
          <div
            className="mt-4 flex h-8 w-full overflow-hidden rounded-xl bg-slate-100"
            role="img"
            aria-label={`May 11, 2026 nominal vote: ${tallies.yes} Yes, ${tallies.no} No, ${tallies.abstain} Abstain, ${absentDnvTotal} Absent/DNV/Presiding`}
          >
            {voteSegments.map((seg) => (
              <div
                key={seg.key}
                style={{ width: `${seg.pct}%` }}
                title={`${seg.label}: ${seg.count} (${seg.pct.toFixed(1)}%)`}
                className={`h-full border-r border-white/40 last:border-r-0 ${seg.barClass}`}
              />
            ))}
          </div>

          {/* Inline Legend */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {voteSegments.map((seg) => (
              <div
                key={seg.key}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-sm ${seg.dotClass}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{seg.label}</span>
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-950">
                  {seg.count}{' '}
                  <span className="font-normal text-slate-500">
                    ({seg.pct.toFixed(1)}%)
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Vote Group KPI Cards (Tier A Lone DEO Averages) */}
        <div>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-slate-950">
              {fil
                ? 'Buod Bawat Grupo ng Boto (Tier A Lone DEO Averages)'
                : 'Vote Group Summary (Tier A Lone DEO Averages)'}
            </h3>
            <span className="text-xs text-slate-500">
              {fil
                ? 'Ang HB vs NEP Δ ay like-for-like named projects · I-hover ang halaga para sa eksaktong PHP'
                : 'HB vs NEP Δ reflects like-for-like named projects · Hover amounts for exact PHP'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {tierAStats.map((group) => {
              const seatSharePct = (group.totalMembers / totalMembers) * 100;
              return (
                <article
                  key={group.key}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="flex items-center gap-2 font-display text-base font-bold text-slate-950">
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${cardAccentDot[group.key]}`}
                          aria-hidden="true"
                        />
                        <span>{group.label}</span>
                      </h4>
                      <div className="text-right">
                        <span className="font-mono text-xl font-bold tabular-nums text-slate-950">
                          {group.totalMembers}
                        </span>
                        <span className="ml-1 font-mono text-xs tabular-nums text-slate-500">
                          ({seatSharePct.toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {cardSubtitles[group.key]}
                    </p>

                    <dl className="mt-4 space-y-2.5 border-t border-slate-100 pt-3.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-500">Avg FY2026 GAA</dt>
                        <dd className="font-semibold text-slate-900">
                          <CurrencyValue
                            value={group.avgFy26Gaa}
                            tooltipPrefix={`${group.label} Tier A mean FY2026 GAA`}
                          />
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-500">Avg HB vs NEP Δ</dt>
                        <dd className="font-semibold">
                          <CurrencyValue
                            value={group.avgHbVsNepDelta}
                            signed
                            colorBySign
                            tooltipPrefix={`${group.label} Tier A mean HB vs NEP named-project delta`}
                          />
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-500">
                          Avg Senate CR vs HB Δ
                        </dt>
                        <dd className="font-semibold">
                          <CurrencyValue
                            value={group.avgSenateVsHbDelta}
                            signed
                            colorBySign
                            tooltipPrefix={`${group.label} Tier A mean Senate CR vs HB delta`}
                          />
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                    {fil ? 'Kinuwenta mula sa' : 'Computed from'}{' '}
                    <span className="font-mono font-semibold tabular-nums text-slate-700">
                      {group.includedDistricts}
                    </span>{' '}
                    {fil ? 'Lone DEO (Tier A) distrito' : 'Lone DEO (Tier A) districts'}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Interactive Grouped Bar Chart */}
      <VoteGroupChart tierAStats={tierAStats} allDistrictStats={allDistrictStats} />

      {/* 4. Full Searchable, Sortable 318-Member Table */}
      <MembersTable records={joinedRecords} onOpenDistrict={onOpenDistrict} />

      {/* 5. Bottom Switch Back to Simple View Banner (mirrors BudgetProgressionView) */}
      <section className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight">
            {fil
              ? 'Gusto mo ng mas madaling hanapan para sa lugar mo?'
              : 'Prefer a quick, plain-language lookup for your area?'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            {fil
              ? 'Bumalik sa Simple view para sa isang-pindot na paghahanap ng probinsya o lungsod at madaling basahin na ulat.'
              : 'Switch back to Simple mode for one-tap region filters and plain-language 3-question district cards.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSimple}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{fil ? 'Bumalik sa Simple view' : 'Back to Simple view'}</span>
        </button>
      </section>
    </div>
  );
}
