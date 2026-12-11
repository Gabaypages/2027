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

export type DistrictBridgeGroupKey =
  | 'house_only'
  | 'nep_only'
  | 'unchanged'
  | 'increased'
  | 'decreased'
  | 'scope_review';

export interface DistrictDetailYear {
  fy: number;
  stage: string;
  stage_label: string;
  scope?: string;
  php: number | null;
  matched_label?: string;
}

export interface DistrictDetailBridgeGroup {
  group: string;
  label: string;
  sub?: string;
  rows: number;
  php: number;
  nep_php: number;
  house_php: number;
}

export interface DistrictDetailOffice {
  id: string;
  name: string;
  kind: string;
  kind_label: string;
  region: string;
  tier: 'A' | 'B' | string;
  tier_text: string;
  district_ids: string[];
  co_served_districts?: Array<{ id: string; label: string }>;
  years: DistrictDetailYear[];
  fy2027?: {
    nep_php: number | null;
    hgab2_php: number | null;
    hgab3_php: number | null;
    nep_records?: number;
    hgab3_records?: number;
    bridge?: {
      house_stage?: string;
      net_php?: number | null;
      groups?: Partial<Record<DistrictBridgeGroupKey, DistrictDetailBridgeGroup>>;
    };
  };
  projects_url?: string;
  projects_api?: string;
}

export interface DistrictDetailResponse {
  meta?: Record<string, unknown>;
  disclaimers?: Record<string, string>;
  data: {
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
    representative?: {
      name: string;
      seat: string;
      member_code?: string;
      profile_url?: string;
      bills_url?: string;
      bill_count?: number;
      leadership_roles?: string[];
    };
    offices: DistrictDetailOffice[];
    headline?: {
      fy2026_gaa_php: number | null;
      fy2027_nep_php: number | null;
      fy2027_hgab3_php: number | null;
      shared_office_total?: boolean;
      co_served_district_ids?: string[];
      note?: string;
    };
    fy2027_vs_proposal?: {
      nep_php: number | null;
      hgab3_php: number | null;
      delta_php: number | null;
      offices?: number;
      note?: string;
    };
    co_served_districts?: Array<{ id: string; label: string }>;
  };
}

export interface DistrictProjectRow {
  id: string;
  dataset?: string;
  title: string;
  program?: string;
  pap?: string;
  region?: string;
  region_key?: string;
  office?: string;
  office_kind?: string;
  zone?: string;
  trace?: string;
  status_label?: string;
  bridge_group?: DistrictBridgeGroupKey | string;
  group_label?: string;
  held?: boolean;
  reading_status?: string;
  nep_php: number | null;
  hgab2_php: number | null;
  hgab3_php: number | null;
  house_php: number | null;
  delta_php: number | null;
  nep_page?: number | null;
  hgab3_page?: number | null;
  pdf_url?: {
    nep?: string | null;
    hgab2?: string | null;
    hgab3?: string | null;
  };
  flags?: string[];
  lon?: number | null;
  lat?: number | null;
  url?: string;
}

export interface DistrictProjectsResponse {
  meta?: Record<string, unknown>;
  disclaimers?: Record<string, string>;
  data: {
    total: number;
    sums?: {
      nep_php: number | null;
      hgab2_php: number | null;
      hgab3_php: number | null;
      api_php?: number | null;
      rows_with_amount?: number;
      unconfirmed_rows?: number;
    };
    office_lens?: Record<string, unknown> | null;
    rows: DistrictProjectRow[];
    next_offset: number | null;
  };
}

export type DistrictProjectsSortKey = 'house' | 'nep' | 'delta' | 'abs_delta' | 'title';

export interface DistrictProjectsQuery {
  q?: string;
  group?: DistrictBridgeGroupKey | 'all';
  sort?: DistrictProjectsSortKey;
  order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export type SenateProjectStatus =
  | 'cut'
  | 'reduced'
  | 'raised'
  | 'added'
  | 'restored'
  | 'renamed'
  | 'unchanged'
  | 'nep_only';

export interface SenateDpwhProjectRow {
  id: string;
  status: SenateProjectStatus;
  listed: boolean;
  title: string;
  hbTitle: string | null;
  renamed: boolean;
  region: string;
  office: string;
  program: string;
  pap: string;
  nepPhp: number | null;
  housePhp: number | null;
  senatePhp: number | null;
  changePhp: number | null;
  isHouseInsertion: boolean;
  senateDoc: string | null;
  senatePage: number | null;
  housePage: number | null;
  nepPage: number | null;
}


