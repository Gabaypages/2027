import type {
  BudgetBundle,
  DeoTierCode,
  HgabDistrictEntry,
  ImpeachmentDataset,
  ImpeachmentVoteValue,
  JoinedMemberRecord,
  SenateDepartmentEntry,
  SenateProgramSummary,
  VoteGroupKey,
} from '../types/budget';

export interface GrandTotalCardModel {
  id: string;
  title: string;
  subtitle: string;
  nep: number;
  house: number;
  senate: number;
  net: number;
  note: string;
}

export interface AccountingRowModel {
  id: string;
  label: string;
  category: 'program' | 'other_programmed' | 'automatic' | 'builtin' | 'total';
  nep: number;
  house: number;
  senate: number;
  houseVsNep: number;
  senateVsHouse: number;
  netSenateVsNep: number;
  note?: string;
}

export interface NationalReconciliation {
  cards: GrandTotalCardModel[];
  programs: SenateProgramSummary[];
  accountingRows: AccountingRowModel[];
  obligationTotal: number;
  automaticTotal: number;
  programmedTotal: number;
  unprogrammedHouse: number;
  unprogrammedSenate: number;
  reallocatedProgrammed: number;
  fy2026GaaBase: number;
}

export function buildNationalReconciliation(bundle: BudgetBundle): NationalReconciliation {
  const { nep, overview } = bundle;
  const obligationTotal = nep.data.national.amount;
  const fy2026GaaBase = nep.data.national.base_amount;

  const autoDept = nep.data.departments.find(
    (d) => d.id === 'AUTO' || d.source_description?.toLowerCase().includes('automatic')
  );
  const automaticTotal = autoDept?.amount ?? 2_581_483_002_000;

  const programmed = overview.totals['PROGRAMMED APPROPRIATIONS'];
  const unprogrammed = overview.totals['UNPROGRAMMED APPROPRIATIONS'];
  const totalNew = overview.totals['TOTAL NEW APPROPRIATIONS'];

  const programmedTotal = programmed.house;
  const programmedSenate = programmed.senate;
  const reallocatedProgrammed = programmed.increase;

  const unprogrammedHouse = unprogrammed.house;
  const unprogrammedSenate = unprogrammed.senate;
  const unprogrammedNet = unprogrammed.net;

  const totalGabHouse = totalNew.house;
  const totalGabSenate = totalNew.senate;
  const totalGabNet = totalNew.net;

  // Grand Total National Budget: Original NEP -> House HB 10858 -> Senate CR (reflecting net Unprogrammed reduction)
  const grandTotalNep = obligationTotal;
  const grandTotalHouse = obligationTotal;
  const grandTotalSenate = obligationTotal + totalGabNet;

  const cards: GrandTotalCardModel[] = [
    {
      id: 'national-budget',
      title: 'Grand Total National Budget',
      subtitle: `Includes ₱${(automaticTotal / 1e12).toFixed(2)}T Automatic Appropriations`,
      nep: grandTotalNep,
      house: grandTotalHouse,
      senate: grandTotalSenate,
      net: grandTotalSenate - grandTotalNep,
      note: 'FY2026 GAA baseline: ₱6.79T (+6.0% YoY)',
    },
    {
      id: 'grand-gab',
      title: 'Grand Total GAB (New Appropriations)',
      subtitle: 'Programmed + Unprogrammed Appropriations',
      nep: totalGabHouse,
      house: totalGabHouse,
      senate: totalGabSenate,
      net: totalGabNet,
      note: 'Net reduction stems from Unprogrammed cuts',
    },
    {
      id: 'programmed',
      title: 'Programmed Appropriations',
      subtitle: 'Departments + Special Purpose Funds',
      nep: programmedTotal,
      house: programmedTotal,
      senate: programmedSenate,
      net: programmed.net,
      note: `₱${(reallocatedProgrammed / 1e9).toFixed(2)}B reallocated within ceiling`,
    },
    {
      id: 'unprogrammed',
      title: 'Unprogrammed Appropriations',
      subtitle: 'Standby spending authority',
      nep: unprogrammedHouse,
      house: unprogrammedHouse,
      senate: unprogrammedSenate,
      net: unprogrammedNet,
      note: 'Requires excess revenue or new loans to release',
    },
  ];

  // Order the 4 project-level programs cleanly
  const programOrder = ['dpwh', 'fmr', 'hfep', 'nia'];
  const programs = [...overview.programs].sort((a, b) => {
    const ai = programOrder.indexOf(a.key);
    const bi = programOrder.indexOf(b.key);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  const programSumNep = programs.reduce((sum, p) => sum + p.nep_php, 0);
  const programSumHouse = programs.reduce((sum, p) => sum + p.house_php, 0);
  const programSumSenate = programs.reduce((sum, p) => sum + p.senate_php, 0);

  const otherProgrammedNep = programmedTotal - programSumNep;
  const otherProgrammedHouse = programmedTotal - programSumHouse;
  const otherProgrammedSenate = programmedSenate - programSumSenate;

  const builtInRlip = obligationTotal - (programmedTotal + automaticTotal);

  const programDisplayLabels: Record<string, string> = {
    dpwh: 'DPWH Projects (Annex A-4)',
    fmr: 'Farm-to-Market Roads (DA / Annex A-1)',
    hfep: 'Health Facilities Enhancement Program (DOH / HFEP)',
    nia: 'Irrigation Projects (NIA / Annex A-3)',
  };

  const accountingRows: AccountingRowModel[] = [
    ...programs.map((p) => ({
      id: `prog-${p.key}`,
      label: programDisplayLabels[p.key] ?? p.label,
      category: 'program' as const,
      nep: p.nep_php,
      house: p.house_php,
      senate: p.senate_php,
      houseVsNep: p.house_php - p.nep_php,
      senateVsHouse: p.senate_php - p.house_php,
      netSenateVsNep: p.senate_php - p.nep_php,
    })),
    {
      id: 'other-programmed',
      label: 'All Other Programmed New Appropriations',
      category: 'other_programmed',
      nep: otherProgrammedNep,
      house: otherProgrammedHouse,
      senate: otherProgrammedSenate,
      houseVsNep: otherProgrammedHouse - otherProgrammedNep,
      senateVsHouse: otherProgrammedSenate - otherProgrammedHouse,
      netSenateVsNep: otherProgrammedSenate - otherProgrammedNep,
      note: 'Programmed total minus the 4 project-level programs above',
    },
    {
      id: 'automatic',
      label: 'Automatic Appropriations (AUTO)',
      category: 'automatic',
      nep: automaticTotal,
      house: automaticTotal,
      senate: automaticTotal,
      houseVsNep: 0,
      senateVsHouse: 0,
      netSenateVsNep: 0,
      note: 'NTA, Debt Service Interest, RLIP & statutory items — unchanged across stages',
    },
    {
      id: 'builtin-rlip',
      label: 'Other Built-in / RLIP NEP Obligation Items',
      category: 'builtin',
      nep: builtInRlip,
      house: builtInRlip,
      senate: builtInRlip,
      houseVsNep: 0,
      senateVsHouse: 0,
      netSenateVsNep: 0,
      note: 'National Obligation Program residual (₱7.20T minus Programmed & Automatic)',
    },
    {
      id: 'total-obligation',
      label: 'Total National Budget (Obligation Program)',
      category: 'total',
      nep: obligationTotal,
      house: obligationTotal,
      senate: obligationTotal,
      houseVsNep: 0,
      senateVsHouse: 0,
      netSenateVsNep: 0,
      note: 'Every stage reconciles to the ₱7.20T FY2027 National Obligation Program ceiling',
    },
  ];

  return {
    cards,
    programs,
    accountingRows,
    obligationTotal,
    automaticTotal,
    programmedTotal,
    unprogrammedHouse,
    unprogrammedSenate,
    reallocatedProgrammed,
    fy2026GaaBase,
  };
}

export function getDepartmentNepValue(dept: SenateDepartmentEntry): number {
  return dept.nep ?? dept.house;
}

export function mapVoteToGroup(vote: ImpeachmentVoteValue): VoteGroupKey {
  if (vote === 'Yes') return 'Yes';
  if (vote === 'No') return 'No';
  if (vote === 'Abstain') return 'Abstain';
  return 'AbsentDNV';
}

export function buildJoinedImpeachmentRecords(
  dataset: ImpeachmentDataset,
  bundle: BudgetBundle
): JoinedMemberRecord[] {
  const districtById = new Map<string, HgabDistrictEntry>();
  for (const d of bundle.hgabDistricts.data.districts) {
    districtById.set(d.id, d);
  }

  const senateOffices = bundle.senateDistricts.offices;

  return dataset.members.map((member) => {
    const voteGroup = mapVoteToGroup(member.vote);

    if (member.is_partylist || !member.district_id) {
      return {
        representative: member.representative,
        seatLabel: member.seat_label,
        constituency: member.constituency,
        party: member.party,
        bloc: member.bloc,
        vote: member.vote,
        voteGroup,
        isPartyList: true,
        districtId: null,
        region: 'National (Party-list)',
        deoTier: 'partylist',
        deoTierLabel: 'Party-list',
        officeNames: [],
        coServedCount: 0,
        fy2026Gaa: null,
        fy2027Nep: null,
        fy2027NepNamed: null,
        fy2027House: null,
        hbVsNepDelta: null,
        fy2027Senate: null,
        senateVsHbDelta: null,
        senateDistrictUrl: null,
      };
    }

    const district = districtById.get(member.district_id);
    if (!district) {
      return {
        representative: member.representative,
        seatLabel: member.seat_label,
        constituency: member.constituency,
        party: member.party,
        bloc: member.bloc,
        vote: member.vote,
        voteGroup,
        isPartyList: false,
        districtId: member.district_id,
        region: 'Unknown',
        deoTier: 'none',
        deoTierLabel: 'No DPWH DEO',
        officeNames: [],
        coServedCount: 0,
        fy2026Gaa: null,
        fy2027Nep: null,
        fy2027NepNamed: null,
        fy2027House: null,
        hbVsNepDelta: null,
        fy2027Senate: null,
        senateVsHbDelta: null,
        senateDistrictUrl: `https://budget.bettergov.ph/senate/2027/districts/${encodeURIComponent(member.district_id)}`,
      };
    }

    const rawCode = district.attribution.code;
    const deoTier: DeoTierCode =
      rawCode === 'A' ? 'A' : rawCode === 'B' ? 'B' : 'none';

    const deoTierLabel =
      deoTier === 'A'
        ? 'Lone (Tier A)'
        : deoTier === 'B'
          ? 'Shared (Tier B)'
          : 'No DPWH DEO';

    const officeNames = district.offices.map((o) => o.name);
    const coServedCount = district.headline.co_served_district_ids?.length ?? 0;

    let senateSum = 0;
    let senateHouseSum = 0;
    let matchedSenateOffices = 0;

    for (const office of district.offices) {
      const senOffice = senateOffices[office.id];
      if (senOffice) {
        matchedSenateOffices += 1;
        senateSum += senOffice.senate_php ?? 0;
        senateHouseSum += senOffice.house_php ?? 0;
      }
    }

    const fy2026Gaa = district.headline.fy2026_gaa_php;
    const fy2027Nep = district.headline.fy2027_nep_php;
    const fy2027NepNamed = district.fy2027_vs_proposal.nep_php;
    const fy2027House = district.headline.fy2027_hgab3_php;
    const hbVsNepDelta = district.fy2027_vs_proposal.delta_php;

    const fy2027Senate = matchedSenateOffices > 0 ? senateSum : null;
    const houseBaselineForSenate =
      matchedSenateOffices > 0 ? senateHouseSum : fy2027House;
    const senateVsHbDelta =
      fy2027Senate !== null && houseBaselineForSenate !== null
        ? fy2027Senate - houseBaselineForSenate
        : null;

    return {
      representative: member.representative,
      seatLabel: district.label,
      constituency: district.label,
      party: member.party,
      bloc: member.bloc,
      vote: member.vote,
      voteGroup,
      isPartyList: false,
      districtId: district.id,
      region: district.region,
      deoTier,
      deoTierLabel,
      officeNames,
      coServedCount,
      fy2026Gaa,
      fy2027Nep,
      fy2027NepNamed,
      fy2027House,
      hbVsNepDelta,
      fy2027Senate,
      senateVsHbDelta,
      senateDistrictUrl: `https://budget.bettergov.ph/senate/2027/districts/${encodeURIComponent(district.id)}`,
    };
  });
}

export interface VoteGroupStats {
  key: VoteGroupKey;
  label: string;
  totalMembers: number;
  includedDistricts: number;
  avgFy26Gaa: number | null;
  avgFy27Nep: number | null;
  avgFy27House: number | null;
  avgFy27Senate: number | null;
  avgHbVsNepDelta: number | null;
  avgSenateVsHbDelta: number | null;
}

function meanOf(values: Array<number | null>): number | null {
  const valid = values.filter((v): v is number => v !== null && !Number.isNaN(v));
  if (valid.length === 0) return null;
  return valid.reduce((acc, v) => acc + v, 0) / valid.length;
}

export function computeVoteGroupStats(
  records: JoinedMemberRecord[],
  scope: 'tierA' | 'allDistricts'
): VoteGroupStats[] {
  const groups: Array<{ key: VoteGroupKey; label: string }> = [
    { key: 'Yes', label: 'Yes' },
    { key: 'No', label: 'No' },
    { key: 'Abstain', label: 'Abstain' },
    { key: 'AbsentDNV', label: 'Absent / DNV' },
  ];

  return groups.map(({ key, label }) => {
    const groupMembers = records.filter((r) => r.voteGroup === key);
    const eligible = groupMembers.filter((r) => {
      if (scope === 'tierA') return r.deoTier === 'A';
      return (r.deoTier === 'A' || r.deoTier === 'B') && r.fy2027House !== null;
    });

    return {
      key,
      label,
      totalMembers: groupMembers.length,
      includedDistricts: eligible.length,
      avgFy26Gaa: meanOf(eligible.map((r) => r.fy2026Gaa)),
      avgFy27Nep: meanOf(eligible.map((r) => r.fy2027Nep)),
      avgFy27House: meanOf(eligible.map((r) => r.fy2027House)),
      avgFy27Senate: meanOf(eligible.map((r) => r.fy2027Senate)),
      avgHbVsNepDelta: meanOf(eligible.map((r) => r.hbVsNepDelta)),
      avgSenateVsHbDelta: meanOf(eligible.map((r) => r.senateVsHbDelta)),
    };
  });
}
