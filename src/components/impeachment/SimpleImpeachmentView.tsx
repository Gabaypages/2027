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
  sub: string;
  badgeClass: string;
} {
  switch (vote) {
    case 'Yes':
      return {
        label: t(lang, {
          fil: 'Bumoto ng OO',
          pag: 'Bimmoto na ON',
          ceb: 'Mibotar og OO',
          ilo: 'Bimmotos ti WEN',
          en: 'Voted YES',
        }),
        sub: t(lang, {
          fil: 'Pabor na i-impeach si VP Sara',
          pag: 'Pabor ya i-impeach si VP Sara',
          ceb: 'Pabor nga i-impeach si VP Sara',
          ilo: 'Pabor a ma-impeach ni VP Sara',
          en: 'In favor of impeachment',
        }),
        badgeClass:
          'border-emerald-200 bg-emerald-50 text-emerald-800',
      };
    case 'No':
      return {
        label: t(lang, {
          fil: 'Bumoto ng HINDI',
          pag: 'Bimmoto na ANDI',
          ceb: 'Mibotar og DILI',
          ilo: 'Bimmotos ti SAAN',
          en: 'Voted NO',
        }),
        sub: t(lang, {
          fil: 'Tutol sa impeachment',
          pag: 'Kontra ed impeachment',
          ceb: 'Supak sa impeachment',
          ilo: 'Kontra iti impeachment',
          en: 'Against impeachment',
        }),
        badgeClass:
          'border-rose-200 bg-rose-50 text-rose-800',
      };
    case 'Abstain':
      return {
        label: t(lang, {
          fil: 'Walang pinili (Abstain)',
          pag: 'Anggapoy pinili (Abstain)',
          ceb: 'Walay gipili (Abstain)',
          ilo: 'Awan ti pinili (Abstain)',
          en: 'Abstained',
        }),
        sub: t(lang, {
          fil: 'Hindi pumili ng Oo o Hindi',
          pag: 'Agyo nampili na On o Andi',
          ceb: 'Wala mipili og Oo o Dili',
          ilo: 'Saan a nagpili iti Wen wenno Saan',
          en: 'Chose neither Yes nor No',
        }),
        badgeClass:
          'border-amber-200 bg-amber-50 text-amber-800',
      };
    case 'Presiding':
      return {
        label: t(lang, {
          fil: 'Namuno sa sesyon',
          pag: 'Nangidaulo ed sesyon',
          ceb: 'Nanguna sa sesyon',
          ilo: 'Nangidaulo iti sesion',
          en: 'Presided over session',
        }),
        sub: t(lang, {
          fil: 'Tagapanguna kaya hindi bumoto',
          pag: 'Nangidaulo kanian agbimmoto',
          ceb: 'Nanguna busa wala mibotar',
          ilo: 'Nangidaulo isunga saan a bimmotos',
          en: 'Session chair (did not vote)',
        }),
        badgeClass:
          'border-slate-200 bg-slate-100 text-slate-700',
      };
    case 'Absent':
      return {
        label: t(lang, {
          fil: 'Wala sa sesyon',
          pag: 'Anggapo ed sesyon',
          ceb: 'Wala sa sesyon',
          ilo: 'Awan iti sesion',
          en: 'Absent from session',
        }),
        sub: t(lang, {
          fil: 'Hindi dumalo noong Mayo 11, 2026',
          pag: 'Agyo inmatendi nen Mayo 11, 2026',
          ceb: 'Wala mitambong niadtong Mayo 11, 2026',
          ilo: 'Saan a timmabuno idi Mayo 11, 2026',
          en: 'Not present on May 11, 2026',
        }),
        badgeClass:
          'border-slate-200 bg-slate-100 text-slate-700',
      };
    default:
      return {
        label: t(lang, {
          fil: 'Hindi bumoto',
          pag: 'Agbimmoto',
          ceb: 'Wala mibotar',
          ilo: 'Saan a bimmotos',
          en: 'Did not vote',
        }),
        sub: t(lang, {
          fil: 'Walang naitalang boto',
          pag: 'Anggapoy nailistan botos',
          ceb: 'Walay natala nga boto',
          ilo: 'Awan ti nairehistro a butos',
          en: 'No vote recorded',
        }),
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

  const islandButtons: Array<{ key: IslandGroup; label: string }> = [
    {
      key: 'all',
      label: t(language, {
        fil: 'Lahat ng lugar',
        pag: 'Amin a lugar',
        ceb: 'Tanang lugar',
        ilo: 'Amin a lugar',
        en: 'All areas',
      }),
    },
    { key: 'ncr', label: 'Metro Manila' },
    { key: 'luzon', label: 'Luzon' },
    { key: 'visayas', label: 'Visayas' },
    { key: 'mindanao', label: 'Mindanao' },
    { key: 'partylist', label: 'Party-list' },
  ];

  const voteButtons: Array<{ key: 'all' | VoteGroupKey; label: string; count: number }> = [
    {
      key: 'all',
      label: t(language, {
        fil: 'Lahat ng boto',
        pag: 'Amin a botos',
        ceb: 'Tanang boto',
        ilo: 'Amin a butos',
        en: 'All votes',
      }),
      count: totalMembers,
    },
    {
      key: 'Yes',
      label: t(language, { fil: 'OO', pag: 'ON', ceb: 'OO', ilo: 'WEN', en: 'Yes' }),
      count: tallies.yes,
    },
    {
      key: 'No',
      label: t(language, { fil: 'HINDI', pag: 'ANDI', ceb: 'DILI', ilo: 'SAAN', en: 'No' }),
      count: tallies.no,
    },
    {
      key: 'Abstain',
      label: t(language, {
        fil: 'Walang pinili',
        pag: 'Anggapoy pinili',
        ceb: 'Walay gipili',
        ilo: 'Awan ti pinili',
        en: 'Abstained',
      }),
      count: tallies.abstain,
    },
    {
      key: 'AbsentDNV',
      label: t(language, {
        fil: 'Wala / Hindi bumoto',
        pag: 'Anggapo / Agbimmoto',
        ceb: 'Wala / Wala mibotar',
        ilo: 'Awan / Saan a bimmotos',
        en: 'Absent / DNV',
      }),
      count: absentDnvTotal,
    },
  ];

  return (
    <div className="space-y-9">
      {/* 1. Citizen-First Hero ("Saan ka nakatira?") */}
      <section className="w-full">
        <p className="text-xs font-semibold tracking-wide text-slate-500">
          {t(language, {
            fil: 'Ang lugar mo · 254 distrito at 64 party-list (318 distrito at upuan)',
            pag: 'Say lugar mo · 254 distrito tan 64 party-list (318 distrito tan yurongan)',
            ceb: 'Imong lugar · 254 ka distrito ug 64 ka party-list (318 ka puwesto)',
            ilo: 'Ti lugarmo · 254 a distrito ken 64 a party-list (318 a puwesto)',
            en: 'Your area · 254 districts & 64 party-lists (318 seats)',
          })}
        </p>

        <h1 className="mt-2.5 w-full font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
          {t(language, {
            fil: 'Saan ka nakatira? Tingnan ang pondo at ang Kongresista sa lugar mo.',
            pag: 'Iner ka manaayam? Nengnengen so pondo tan say Kongresista ed lugar mo.',
            ceb: 'Asa ka nagpuyo? Tan-awa ang pondo ug ang Kongresista sa imong lugar.',
            ilo: 'Sadino ti pagnanaedam? Kitaen ti pondo ken ti Kongresista iti lugarmo.',
            en: 'Where do you live? Look up your area’s road budget and Representative.',
          })}
        </h1>

        <p className="mt-3 w-full text-base leading-relaxed text-slate-700 sm:text-lg">
          {t(language, {
            fil: 'Pindutin ang rehiyon mo o i-type ang lungsod o probinsya ninyo para makita ang tatlong bagay: sino ang Kongresista mo, magkano ang pondo sa kalsada at tulay sa lugar ninyo, at paano siya bumoto sa impeachment noong Mayo 11, 2026.',
            pag: 'Pindoten so rehiyon mo o i-type so syudad o probinsya yo pian nanengneng so taloran bengatla: siopa so Kongresista mo, piga so pondo ed dalan tan taytay ed lugar yo, tan panon a bimmoto ed impeachment nen Mayo 11, 2026.',
            ceb: 'Pindota ang imong rehiyon o i-type ang inyong siyudad o probinsya aron makita ang tulo ka butang: kinsa ang imong Kongresista, pila ang pondo sa dalan ug taytayan sa inyong lugar, ug giunsa niya pagbotar sa impeachment niadtong Mayo 11, 2026.',
            ilo: 'Pinduten ti rehionmo wenno i-type ti siudad wenno probinsiayo tapno makita ti tallo a banag: asino ti Kongresistam, mano ti pondo iti kalsada ken rangtay iti lugaryo, ken kasano a bimmotos iti impeachment idi Mayo 11, 2026.',
            en: 'Tap your island group or type your city or province to see three simple facts: who represents you, how much DPWH road and bridge funding goes to your local office, and how they voted on May 11, 2026.',
          })}
        </p>

        {/* Honest, plain-language disclaimer */}
        <div className="mt-5 flex w-full items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-sm leading-relaxed text-amber-950">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <p>
            <strong className="font-semibold">
              {t(language, {
                fil: 'Mahalagang paalala:',
                pag: 'Importanten panonot:',
                ceb: 'Importante nga pahinumdom:',
                ilo: 'Napateg a palagip:',
                en: 'Important reminder:',
              })}
            </strong>{' '}
            {t(language, {
              fil: 'Ang pondo sa kalsada at tulay ay para sa opisina ng DPWH sa lugar ninyo — hindi ito personal na pera o hawak ng Kongresista. Nakalista lang ang pangalan nila para madali mong mahanap ang distrito mo. Hindi pa rin final ang bersyon ng Senado (Committee Report).',
              pag: 'Say pondo ed dalan tan taytay et parad opisina na DPWH ed lugar yo — aliwan personal a kuarta o bemben na Kongresista iya. Akalista labat so ngaran da pian mainomay mon naanap so distritom. Agni pinal so bersion na Senado (Committee Report).',
              ceb: 'Ang pondo sa dalan ug taytayan para kini sa opisina sa DPWH sa inyong lugar — dili kini personal nga kwarta o gunit sa Kongresista. Nakalista lang ang ilang ngalan aron dali nimo makit-an ang imong distrito. Dili pa pinal ang bersyon sa Senado (Committee Report).',
              ilo: 'Ti pondo iti kalsada ken rangtay ket para iti opisina ti DPWH iti lugaryo — saan a personal a kuarta wenno iggem ti Kongresista daytoy. Nailista laeng ti naganda tapno nalakam a mabirokan ti distritom. Saan pay a pinal ti bersion ti Senado (Committee Report).',
              en: 'Road and bridge amounts are budgets for your local DPWH engineering office — not personal money controlled by any Representative. Lawmakers are listed only so you can find your district easily. Senate Committee Report figures are not final yet.',
            })}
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
            {t(language, {
              fil: 'Maghanap ng lugar o Kongresista',
              pag: 'Mananap na lugar o Kongresista',
              ceb: 'Pangita og lugar o Kongresista',
              ilo: 'Agbirok ti lugar wenno Kongresista',
              en: 'Search your area or Representative',
            })}
          </span>
          <span className="hidden lg:inline">
            {t(language, {
              fil: '1. Piliin ang lugar mo o maghanap',
              pag: '1. Pilien so lugar mo o mananap',
              ceb: '1. Pilia ang imong lugar o pangita',
              ilo: '1. Pilien ti lugarmo wenno agbirok',
              en: '1. Pick your area or search',
            })}
          </span>
        </h2>

        {/* One-tap island group buttons (desktop only) */}
        <div
          role="group"
          aria-label={t(language, {
            fil: 'Piliin ang bahagi ng Pilipinas',
            pag: 'Pilien so parte na Pilipinas',
            ceb: 'Pilia ang bahin sa Pilipinas',
            ilo: 'Pilien ti paset ti Pilipinas',
            en: 'Filter by island group',
          })}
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
                <span>{btn.label}</span>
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
            placeholder={t(language, {
              fil: 'I-type ang probinsya o lungsod (hal. Pangasinan, Cebu, Davao, Manila) o pangalan ng Kongresista...',
              pag: 'I-type so probinsya o syudad (hal. Pangasinan, Cebu, Davao, Manila) o ngaran na Kongresista...',
              ceb: 'I-type ang probinsya o siyudad (pananglitan Pangasinan, Cebu, Davao, Manila) o ngalan sa Kongresista...',
              ilo: 'I-type ti probinsia wenno siudad (kas. Pangasinan, Cebu, Davao, Manila) wenno nagan ti Kongresista...',
              en: 'Type your city or province (e.g. Pangasinan, Cebu, Davao, Manila) or Representative name...',
            })}
            aria-label={t(language, {
              fil: 'Maghanap ng lugar o Kongresista',
              pag: 'Mananap na lugar o Kongresista',
              ceb: 'Pangita og lugar o Kongresista',
              ilo: 'Agbirok ti lugar wenno Kongresista',
              en: 'Search area or Representative',
            })}
            className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 pr-11 pl-12 text-base text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setVisibleCount(INITIAL_CARD_COUNT);
              }}
              aria-label={t(language, {
                fil: 'Burahin',
                pag: 'Buraen',
                ceb: 'Papasa',
                ilo: 'Ikkaten',
                en: 'Clear search',
              })}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Optional Vote Filter Strip + Overall Tally Context (desktop only) */}
        <div className="mt-4 hidden flex-col gap-3 border-t border-slate-100 pt-4 lg:flex lg:flex-row lg:items-center lg:justify-between">
          <div className="text-xs text-slate-600">
            {t(language, {
              fil: 'Salain ayon sa boto noong Mayo 11, 2026 (257 OO · 25 HINDI · 9 Abstain · 27 Wala):',
              pag: 'Salien base ed botos nen Mayo 11, 2026 (257 ON · 25 ANDI · 9 Abstain · 27 Anggapo):',
              ceb: 'Salain sumala sa boto niadtong Mayo 11, 2026 (257 OO · 25 DILI · 9 Abstain · 27 Wala):',
              ilo: 'Pilien babaen ti butos idi Mayo 11, 2026 (257 WEN · 25 SAAN · 9 Abstain · 27 Awan):',
              en: 'Filter by May 11, 2026 impeachment vote (257 Yes · 25 No · 9 Abstain · 27 Absent/DNV):',
            })}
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
            {t(language, {
              fil: 'Ulat sa bawat lugar',
              pag: 'Ulat ed balang lugar',
              ceb: 'Taho sa matag lugar',
              ilo: 'Report iti tunggal lugar',
              en: 'Local area report cards',
            })}
          </h2>
          <p className="text-xs text-slate-500">
            {t(language, {
              fil: `Ipinapakita ang ${shownRecords.length} sa ${filtered.length} na nahanap`,
              pag: `Ipanengneng so ${shownRecords.length} ed ${filtered.length} ya naanap`,
              ceb: `Gipakita ang ${shownRecords.length} sa ${filtered.length} nga nakit-an`,
              ilo: `Maipakpakita ti ${shownRecords.length} iti ${filtered.length} a nasarakan`,
              en: `Showing ${shownRecords.length} of ${filtered.length} matching areas`,
            })}
          </p>
        </div>

        {shownRecords.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-medium text-slate-900">
              {t(language, {
                fil: 'Walang nahanap na lugar o Kongresista. Subukang ibalik sa "Lahat ng lugar".',
                pag: 'Anggapoy naanap ya lugar o Kongresista. Salien ya ipawil ed "Amin a lugar".',
                ceb: 'Walay nakit-an nga lugar o Kongresista. Sulayi pagbalik sa "Tanang lugar".',
                ilo: 'Awan ti nasarakan a lugar wenno Kongresista. Padasen nga isubli iti "Amin a lugar".',
                en: 'No matching area or Representative found. Try resetting the filters.',
              })}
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
              {t(language, {
                fil: 'Ipakita ang lahat ng lugar',
                pag: 'Ipanengneng amin a lugar',
                ceb: 'Ipakita ang tanang lugar',
                ilo: 'Ipakita amin a lugar',
                en: 'Show all areas',
              })}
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
                          {t(language, {
                            fil: 'Sino ang Kongresista mo?',
                            pag: 'Siopa so Kongresista mo?',
                            ceb: 'Kinsa ang imong Kongresista?',
                            ilo: 'Asino ti Kongresistam?',
                            en: 'Who represents this area?',
                          })}
                        </div>
                        <div className="mt-0.5 text-base font-semibold text-slate-950">
                          {row.representative}
                        </div>
                        <div className="text-xs text-slate-500">
                          {t(language, {
                            fil: 'Partido:',
                            pag: 'Partido:',
                            ceb: 'Partido:',
                            ilo: 'Partido:',
                            en: 'Party:',
                          })}{' '}
                          {row.party}
                        </div>
                      </div>

                      {/* Question 2: How much road/bridge budget goes to your DPWH office? */}
                      <div className="rounded-xl bg-slate-50 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-xs font-semibold text-slate-800">
                            {t(language, {
                              fil: 'Pondo ng DPWH sa kalsada at tulay',
                              pag: 'Pondo na DPWH ed dalan tan taytay',
                              ceb: 'Pondo sa DPWH sa dalan ug taytayan',
                              ilo: 'Pondo ti DPWH iti kalsada ken rangtay',
                              en: 'Local DPWH road & bridge budget',
                            })}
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
                                ? t(language, {
                                    fil: 'Mas malaki kaysa 2026',
                                    pag: 'Mas baleg nen say 2026',
                                    ceb: 'Mas dako kaysa 2026',
                                    ilo: 'Dakdakkel ngem idi 2026',
                                    en: 'Higher than 2026',
                                  })
                                : t(language, {
                                    fil: 'Mas maliit kaysa 2026',
                                    pag: 'Mas melag nen say 2026',
                                    ceb: 'Mas gamay kaysa 2026',
                                    ilo: 'Basbassit ngem idi 2026',
                                    en: 'Lower than 2026',
                                  })}
                            </span>
                          )}
                        </div>

                        {row.deoTier === 'partylist' ? (
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            {t(language, {
                              fil: 'Walang sariling distrito — kinakatawan ng party-list ang isang sektor sa buong bansa kaya wala itong opisina ng DPWH.',
                              pag: 'Anggapoy bukor a distrito — ibabagi na party-list so sakey ya sektor ed intiron bansa kanian anggapoy opisina to ed DPWH.',
                              ceb: 'Walay kaugalingong distrito — girepresentahan sa party-list ang usa ka sektor sa tibuok nasud busa wala kiniy opisina sa DPWH.',
                              ilo: 'Awan ti bukodna a distrito — ibagian ti party-list ti maysa a sektor iti pagilian isunga awan ti opisinana iti DPWH.',
                              en: 'No single geographic district — party-list seats represent national sectors and do not have a local DPWH office.',
                            })}
                          </p>
                        ) : row.deoTier === 'none' ? (
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            {t(language, {
                              fil: 'Walang hiwalay na opisina ng DPWH sa datos dahil sakop ito ng sariling tanggapan ng pagawaing-bayan ng BARMM.',
                              pag: 'Anggapoy biig ya opisina na DPWH ed datos ta sakop iya na bukor a opisina na public works ed BARMM.',
                              ceb: 'Walay lahing opisina sa DPWH sa datos tungod kay sakop kini sa kaugalingong buhatan sa public works sa BARMM.',
                              ilo: 'Awan ti sabali nga opisina ti DPWH iti datos gapu ta sakup daytoy ti bukod nga opisina ti public works ti BARMM.',
                              en: 'No separate national DPWH office is listed because public works here are managed under BARMM.',
                            })}
                          </p>
                        ) : (
                          <>
                            <div className="mt-3 space-y-2">
                              {[
                                {
                                  label: t(language, {
                                    fil: 'Noong 2026 (GAA)',
                                    pag: 'Nen 2026 (GAA)',
                                    ceb: 'Niadtong 2026 (GAA)',
                                    ilo: 'Idi 2026 (GAA)',
                                    en: 'In 2026 (GAA)',
                                  }),
                                  val: row.fy2026Gaa,
                                  bar: 'bg-slate-400',
                                },
                                {
                                  label: t(language, {
                                    fil: 'Plano (NEP)',
                                    pag: 'Plano (NEP)',
                                    ceb: 'Plano (NEP)',
                                    ilo: 'Plano (NEP)',
                                    en: 'Proposed (NEP)',
                                  }),
                                  val: row.fy2027Nep,
                                  bar: 'bg-sky-500',
                                },
                                {
                                  label: t(language, {
                                    fil: 'Kongreso (HB 10858)',
                                    pag: 'Kongreso (HB 10858)',
                                    ceb: 'Kongreso (HB 10858)',
                                    ilo: 'Kongreso (HB 10858)',
                                    en: 'House Bill',
                                  }),
                                  val: row.fy2027House,
                                  bar: 'bg-blue-600',
                                },
                                {
                                  label: t(language, {
                                    fil: 'Senado (CR)',
                                    pag: 'Senado (CR)',
                                    ceb: 'Senado (CR)',
                                    ilo: 'Senado (CR)',
                                    en: 'Senate CR',
                                  }),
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
                                  ? t(language, {
                                      fil: `Binawasan ng Senado ng ${formatPhpSpoken(Math.abs(row.senateVsHbDelta), 'fil')} kumpara sa Kongreso.`,
                                      pag: `Inbawasan na Senado na ${formatPhpSpoken(Math.abs(row.senateVsHbDelta), 'pag')} kumpara ed Kongreso.`,
                                      ceb: `Gikunhoran sa Senado og ${formatPhpSpoken(Math.abs(row.senateVsHbDelta), 'ceb')} kumpara sa Kongreso.`,
                                      ilo: `Kinissayan ti Senado iti ${formatPhpSpoken(Math.abs(row.senateVsHbDelta), 'ilo')} no idilig iti Kongreso.`,
                                      en: `Senate cut ${formatPhpSpoken(Math.abs(row.senateVsHbDelta), 'en')} compared with the House version.`,
                                    })
                                  : t(language, {
                                      fil: `Dinagdagan ng Senado ng ${formatPhpSpoken(row.senateVsHbDelta, 'fil')} kumpara sa Kongreso.`,
                                      pag: `Inaruman na Senado na ${formatPhpSpoken(row.senateVsHbDelta, 'pag')} kumpara ed Kongreso.`,
                                      ceb: `Gidugangan sa Senado og ${formatPhpSpoken(row.senateVsHbDelta, 'ceb')} kumpara sa Kongreso.`,
                                      ilo: `Nainayonan ti Senado iti ${formatPhpSpoken(row.senateVsHbDelta, 'ilo')} no idilig iti Kongreso.`,
                                      en: `Senate added ${formatPhpSpoken(row.senateVsHbDelta, 'en')} compared with the House version.`,
                                    })}
                              </p>
                            )}

                            {row.deoTier === 'B' && (
                              <p className="mt-2 text-[11px] leading-snug text-amber-800">
                                {t(language, {
                                  fil: `Paalala: Magkahati ang ${row.coServedCount + 1} distrito sa iisang opisina ng DPWH — buong pondo ng opisina ito at hindi pa hinahati bawat distrito.`,
                                  pag: `Panonot: Mankabingay so ${row.coServedCount + 1} distrito ed saksakey ya opisina na DPWH — intiron pondo na opisina iya tan agni naapag ed balang distrito.`,
                                  ceb: `Pahinumdom: Nagbahin ang ${row.coServedCount + 1} ka distrito sa usa ka opisina sa DPWH — tibuok pondo kini sa opisina ug wala pa mabahin matag distrito.`,
                                  ilo: `Palagip: Agbinningay ti ${row.coServedCount + 1} a distrito iti maymaysa nga opisina ti DPWH — dagup a pondo daytoy ti opisina ket saan pay a nabingay iti tunggal distrito.`,
                                  en: `Note: Shared office serving ${row.coServedCount + 1} districts — this total is undivided across them.`,
                                })}
                              </p>
                            )}
                          </>
                        )}
                      </div>

                      {/* Question 3: How did they vote? */}
                      <div>
                        <div className="text-xs font-medium text-slate-500">
                          {t(language, {
                            fil: 'Paano siya bumoto sa impeachment ni VP Sara?',
                            pag: 'Panon a bimmoto ed impeachment nen VP Sara?',
                            ceb: 'Giunsa niya pagbotar sa impeachment ni VP Sara?',
                            ilo: 'Kasano a bimmotos iti impeachment ni VP Sara?',
                            en: 'How did they vote on VP Sara’s impeachment?',
                          })}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${voteInfo.badgeClass}`}
                          >
                            {voteInfo.label}
                          </span>
                          <span className="text-xs text-slate-600">
                            {voteInfo.sub}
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
                            pag: 'Nengnengen iray proyekto ed distritom',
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
                  {t(language, {
                    fil: `Magpakita pa (${filtered.length - visibleCount} pang natitira)`,
                    pag: `Ipanengneng ni (${filtered.length - visibleCount} ni nakekera)`,
                    ceb: `Ipakita pa (${filtered.length - visibleCount} pa ang nahibilin)`,
                    ilo: `Ipakita pay (${filtered.length - visibleCount} pay ti nabati)`,
                    en: `Show more (${filtered.length - visibleCount} remaining)`,
                  })}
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
            {t(language, {
              fil: 'Gusto mo ng buong talahanayan at tsart ng 318 Kongresista?',
              pag: 'Labay mo so intiron listaan tan tsart na 318 Kongresista?',
              ceb: 'Gusto ka sa tibuok talaan ug tsart sa 318 ka Kongresista?',
              ilo: 'Kayatmo ti pakabuklan a tabla ken tsart ti 318 a Kongresista?',
              en: 'Want the 318-member comparison table and charts?',
            })}
          </h2>
          <p className="mt-1.5 text-sm text-[#e3ecf8] sm:text-base">
            {t(language, {
              fil: 'Buksan ang detalyadong view para ihambing ang average na pondo bawat grupo ng boto at suriin ang 318 distrito at upuan.',
              pag: 'Lukatan so detalyadon view pian ikompara so average a pondo ed balang grupo na botos tan nengnengen iray 318 distrito tan yurongan.',
              ceb: 'Ablihi ang detalyadong view aron ikompara ang average nga pondo matag grupo sa boto ug tan-awon ang 318 ka distrito ug puwesto.',
              ilo: 'Lukatan ti detalyado a view tapno maidilig ti average a pondo iti tunggal grupo ti butos ken kitaen ti 318 a distrito ken puwesto.',
              en: 'Open the detailed view to compare vote-group averages, Tier A vs. District charts, and sort 318 seats.',
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenDetailed}
          className="bp-btn-gold inline-flex min-h-11 items-center gap-2 rounded-full px-6 py-2.5 text-sm whitespace-nowrap shrink-0"
        >
          <span>
            {t(language, {
              fil: 'Detalyadong view',
              pag: 'Detalyadon view',
              ceb: 'Detalyadong view',
              ilo: 'Detalyado a view',
              en: 'Detailed view',
            })}
          </span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
