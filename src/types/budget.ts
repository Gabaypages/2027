export interface NepDepartmentSummary {
  id: string;
  slug: string;
  description: string;
  source_description: string;
  source_department_code: string;
  section: string;
  line_items: number;
  amount: number;
  base_amount: number;
  delta: number;
  pct: number;
}

export interface NepOverviewResponse {
  meta?: Record<string, unknown>;
  data: {
    national: {
      line_items: number;
      amount: number;
      base_amount: number;
      delta: number;
      pct: number;
    };
    departments: NepDepartmentSummary[];
  };
}

export interface AppropriationTotalsEntry {
  house: number;
  increase: number;
  decrease: number;
  net: number;
  senate: number;
}

export interface ProgramStatusBucket {
  count: number;
  nep_php: number;
  house_php: number;
  senate_php: number;
}

export interface SenateProgramSummary {
  key: 'dpwh' | 'fmr' | 'hfep' | 'nia' | string;
  label: string;
  agency: string;
  nep_php: number;
  house_php: number;
  senate_php: number;
  change_php: number;
  status: Record<string, ProgramStatusBucket>;
}

export interface SenateOverviewResponse {
  fiscal_year: number;
  built_at: string;
  report?: {
    number?: string;
    bill?: string;
    date?: string;
    title?: string;
  };
  totals: Record<string, AppropriationTotalsEntry>;
  programs: SenateProgramSummary[];
  departments_changed?: number;
  biggest?: Array<{
    id: string;
    name: string;
    net: number;
    nep: number | null;
    house: number;
    senate: number;
  }>;
}

export interface SenateAgencyEntry {
  no: string;
  name: string;
  nep?: number | null;
  house: number;
  increase: number;
  decrease: number;
  net: number;
  senate: number;
}

export interface SenateDepartmentEntry {
  roman: string | null;
  name: string;
  id: string;
  nep: number | null;
  house: number;
  increase: number;
  decrease: number;
  net: number;
  senate: number;
  agencies: SenateAgencyEntry[];
}

export interface SenateDepartmentsResponse {
  built_at: string;
  totals: Record<string, AppropriationTotalsEntry>;
  departments: SenateDepartmentEntry[];
}

export interface SenateDistrictOfficeEntry {
  rows: number;
  house_php: number;
  senate_php: number;
  status?: Record<string, { rows: number; house_php: number; senate_php: number }>;
  inserted?: {
    rows: number;
    house_php: number;
    cut_rows: number;
    cut_php: number;
    kept_rows: number;
    kept_php: number;
  };
  top_cut?: Array<[string, string, number]>;
}

export interface SenateDistrictsResponse {
  schema?: string;
  built_at: string;
  offices: Record<string, SenateDistrictOfficeEntry>;
}

export interface HgabOfficeRef {
  id: string;
  name: string;
  kind: string;
  kind_label: string;
  tier: 'A' | 'B' | string;
  tier_text: string;
  co_served_district_ids: string[];
}

export interface HgabDistrictEntry {
  id: string;
  label: string;
  jurisdiction: string;
  district_label: string;
  region: string;
  region_key: string;
  attribution: {
    code: 'A' | 'B' | 'none' | string;
    label: string;
    meaning: string;
  };
  representative: {
    name: string;
    seat: string;
    status: string;
    member_code?: string;
    profile_url?: string;
  };
  offices: HgabOfficeRef[];
  headline: {
    fy2026_gaa_php: number | null;
    fy2027_nep_php: number | null;
    fy2027_hgab3_php: number | null;
    shared_office_total: boolean;
    co_served_district_ids: string[];
    note: string;
  };
  fy2027_vs_proposal: {
    nep_php: number | null;
    hgab3_php: number | null;
    delta_php: number | null;
    offices: number;
    note: string;
  };
  url: string;
}

export interface HgabDistrictsResponse {
  meta?: Record<string, unknown>;
  disclaimers?: Record<string, string>;
  data: {
    total: number;
    districts: HgabDistrictEntry[];
  };
}

export type ImpeachmentVoteValue =
  | 'Yes'
  | 'No'
  | 'Abstain'
  | 'Absent'
  | 'Did not vote'
  | 'Presiding';

export type VoteGroupKey = 'Yes' | 'No' | 'Abstain' | 'AbsentDNV';

export interface ImpeachmentMember {
  representative: string;
  constituency: string;
  seat_label: string;
  party: string;
  bloc: string;
  vote: ImpeachmentVoteValue;
  is_partylist: boolean;
  district_id: string | null;
}

export interface ImpeachmentDataset {
  meta: {
    event: string;
    measure: string;
    date: string;
    congress: string;
    total_members: number;
    tallies: {
      yes: number;
      no: number;
      abstain: number;
      absent: number;
      did_not_vote: number;
      presiding: number;
    };
    geographic_seats: number;
    partylist_seats: number;
  };
  members: ImpeachmentMember[];
}

export type DeoTierCode = 'A' | 'B' | 'none' | 'partylist';

export interface JoinedMemberRecord {
  representative: string;
  seatLabel: string;
  constituency: string;
  party: string;
  bloc: string;
  vote: ImpeachmentVoteValue;
  voteGroup: VoteGroupKey;
  isPartyList: boolean;
  districtId: string | null;
  region: string;
  deoTier: DeoTierCode;
  deoTierLabel: string;
  officeNames: string[];
  coServedCount: number;
  fy2026Gaa: number | null;
  fy2027Nep: number | null;
  fy2027NepNamed: number | null;
  fy2027House: number | null;
  hbVsNepDelta: number | null;
  fy2027Senate: number | null;
  senateVsHbDelta: number | null;
  senateDistrictUrl: string | null;
}

export interface BudgetBundle {
  nep: NepOverviewResponse;
  overview: SenateOverviewResponse;
  departments: SenateDepartmentsResponse;
  senateDistricts: SenateDistrictsResponse;
  hgabDistricts: HgabDistrictsResponse;
  fetchedAt: string;
}
