import type { SenateDpwhProjectRow } from '../types/budget';

export interface PangasinanTownEntry {
  id: string;
  name: string;
  isCity?: boolean;
  isCapital?: boolean;
  districtId:
    | 'leg:pangasinan:1st'
    | 'leg:pangasinan:2nd'
    | 'leg:pangasinan:3rd'
    | 'leg:pangasinan:4th'
    | 'leg:pangasinan:5th'
    | 'leg:pangasinan:6th';
  deoOfficeKey: string;
  matchPatterns: RegExp[];
}

export interface PangasinanDistrictMeta {
  id:
    | 'leg:pangasinan:1st'
    | 'leg:pangasinan:2nd'
    | 'leg:pangasinan:3rd'
    | 'leg:pangasinan:4th'
    | 'leg:pangasinan:5th'
    | 'leg:pangasinan:6th';
  shortLabel: string;
  deoName: string;
  deoOfficeKey: string;
  sharedWithDistrictId?: string;
}

export const PANGASINAN_DISTRICT_IDS = [
  'leg:pangasinan:1st',
  'leg:pangasinan:2nd',
  'leg:pangasinan:3rd',
  'leg:pangasinan:4th',
  'leg:pangasinan:5th',
  'leg:pangasinan:6th',
] as const;

export const PANGASINAN_DISTRICTS_META: PangasinanDistrictMeta[] = [
  {
    id: 'leg:pangasinan:1st',
    shortLabel: '1st District',
    deoName: 'Pangasinan 1st DEO',
    deoOfficeKey: 'pangasinan 1st deo',
  },
  {
    id: 'leg:pangasinan:2nd',
    shortLabel: '2nd District',
    deoName: 'Pangasinan 2nd DEO',
    deoOfficeKey: 'pangasinan 2nd deo',
    sharedWithDistrictId: 'leg:pangasinan:4th',
  },
  {
    id: 'leg:pangasinan:3rd',
    shortLabel: '3rd District',
    deoName: 'Pangasinan 4th DEO',
    deoOfficeKey: 'pangasinan 4th deo',
  },
  {
    id: 'leg:pangasinan:4th',
    shortLabel: '4th District',
    deoName: 'Pangasinan 2nd DEO',
    deoOfficeKey: 'pangasinan 2nd deo',
    sharedWithDistrictId: 'leg:pangasinan:2nd',
  },
  {
    id: 'leg:pangasinan:5th',
    shortLabel: '5th District',
    deoName: 'Pangasinan 3rd DEO',
    deoOfficeKey: 'pangasinan 3rd deo',
    sharedWithDistrictId: 'leg:pangasinan:6th',
  },
  {
    id: 'leg:pangasinan:6th',
    shortLabel: '6th District',
    deoName: 'Pangasinan 3rd DEO',
    deoOfficeKey: 'pangasinan 3rd deo',
    sharedWithDistrictId: 'leg:pangasinan:5th',
  },
];

export const PANGASINAN_DEO_KEYS = [
  'pangasinan 1st deo',
  'pangasinan 2nd deo',
  'pangasinan 3rd deo',
  'pangasinan 4th deo',
] as const;

export const PANGASINAN_TOWNS: PangasinanTownEntry[] = [
  // 1st District — Pangasinan 1st DEO
  {
    id: 'alaminos',
    name: 'Alaminos City',
    isCity: true,
    districtId: 'leg:pangasinan:1st',
    deoOfficeKey: 'pangasinan 1st deo',
    matchPatterns: [/\balaminos\b/i],
  },
  {
    id: 'agno',
    name: 'Agno',
    districtId: 'leg:pangasinan:1st',
    deoOfficeKey: 'pangasinan 1st deo',
    matchPatterns: [/\bagno\b/i],
  },
  {
    id: 'anda',
    name: 'Anda',
    districtId: 'leg:pangasinan:1st',
    deoOfficeKey: 'pangasinan 1st deo',
    matchPatterns: [/\banda\b/i],
  },
  {
    id: 'bani',
    name: 'Bani',
    districtId: 'leg:pangasinan:1st',
    deoOfficeKey: 'pangasinan 1st deo',
    matchPatterns: [/\bbani\b/i],
  },
  {
    id: 'bolinao',
    name: 'Bolinao',
    districtId: 'leg:pangasinan:1st',
    deoOfficeKey: 'pangasinan 1st deo',
    matchPatterns: [/\bbolinao\b/i],
  },
  {
    id: 'burgos',
    name: 'Burgos',
    districtId: 'leg:pangasinan:1st',
    deoOfficeKey: 'pangasinan 1st deo',
    matchPatterns: [/\bburgos\b/i],
  },
  {
    id: 'dasol',
    name: 'Dasol',
    districtId: 'leg:pangasinan:1st',
    deoOfficeKey: 'pangasinan 1st deo',
    matchPatterns: [/\bdasol\b/i],
  },
  {
    id: 'infanta',
    name: 'Infanta',
    districtId: 'leg:pangasinan:1st',
    deoOfficeKey: 'pangasinan 1st deo',
    matchPatterns: [/\binfanta\b/i],
  },
  {
    id: 'mabini',
    name: 'Mabini',
    districtId: 'leg:pangasinan:1st',
    deoOfficeKey: 'pangasinan 1st deo',
    matchPatterns: [/\bmabini\b/i],
  },
  {
    id: 'sual',
    name: 'Sual',
    districtId: 'leg:pangasinan:1st',
    deoOfficeKey: 'pangasinan 1st deo',
    matchPatterns: [/\bsual\b/i],
  },

  // 2nd District — Pangasinan 2nd DEO
  {
    id: 'lingayen',
    name: 'Lingayen',
    isCapital: true,
    districtId: 'leg:pangasinan:2nd',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\blingayen\b/i],
  },
  {
    id: 'aguilar',
    name: 'Aguilar',
    districtId: 'leg:pangasinan:2nd',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\baguilar\b/i],
  },
  {
    id: 'basista',
    name: 'Basista',
    districtId: 'leg:pangasinan:2nd',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\bbasista\b/i],
  },
  {
    id: 'binmaley',
    name: 'Binmaley',
    districtId: 'leg:pangasinan:2nd',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\bbinmaley\b/i],
  },
  {
    id: 'bugallon',
    name: 'Bugallon',
    districtId: 'leg:pangasinan:2nd',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\bbugallon\b/i],
  },
  {
    id: 'labrador',
    name: 'Labrador',
    districtId: 'leg:pangasinan:2nd',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\blabrador\b/i],
  },
  {
    id: 'mangatarem',
    name: 'Mangatarem',
    districtId: 'leg:pangasinan:2nd',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\bmangatarem\b/i],
  },
  {
    id: 'urbiztondo',
    name: 'Urbiztondo',
    districtId: 'leg:pangasinan:2nd',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\burbiztondo\b/i],
  },

  // 3rd District — Pangasinan 4th DEO
  {
    id: 'san-carlos',
    name: 'San Carlos City',
    isCity: true,
    districtId: 'leg:pangasinan:3rd',
    deoOfficeKey: 'pangasinan 4th deo',
    matchPatterns: [/\bsan carlos\b/i, /\bsn\.?\s*carlos\b/i],
  },
  {
    id: 'bayambang',
    name: 'Bayambang',
    districtId: 'leg:pangasinan:3rd',
    deoOfficeKey: 'pangasinan 4th deo',
    matchPatterns: [/\bbayambang\b/i],
  },
  {
    id: 'calasiao',
    name: 'Calasiao',
    districtId: 'leg:pangasinan:3rd',
    deoOfficeKey: 'pangasinan 4th deo',
    matchPatterns: [/\bcalasiao\b/i],
  },
  {
    id: 'malasiqui',
    name: 'Malasiqui',
    districtId: 'leg:pangasinan:3rd',
    deoOfficeKey: 'pangasinan 4th deo',
    matchPatterns: [/\bmalasiqui\b/i],
  },
  {
    id: 'mapandan',
    name: 'Mapandan',
    districtId: 'leg:pangasinan:3rd',
    deoOfficeKey: 'pangasinan 4th deo',
    matchPatterns: [/\bmapandan\b/i],
  },
  {
    id: 'santa-barbara',
    name: 'Santa Barbara',
    districtId: 'leg:pangasinan:3rd',
    deoOfficeKey: 'pangasinan 4th deo',
    matchPatterns: [/\bsta\.?\s*barbara\b/i, /\bsanta\s+barbara\b/i],
  },

  // 4th District — Pangasinan 2nd DEO
  {
    id: 'dagupan',
    name: 'Dagupan City',
    isCity: true,
    districtId: 'leg:pangasinan:4th',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\bdagupan\b/i],
  },
  {
    id: 'manaoag',
    name: 'Manaoag',
    districtId: 'leg:pangasinan:4th',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\bmanaoag\b/i],
  },
  {
    id: 'mangaldan',
    name: 'Mangaldan',
    districtId: 'leg:pangasinan:4th',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\bmangaldan\b/i],
  },
  {
    id: 'san-fabian',
    name: 'San Fabian',
    districtId: 'leg:pangasinan:4th',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\bsan fabian\b/i, /\bsn\.?\s*fabian\b/i],
  },
  {
    id: 'san-jacinto',
    name: 'San Jacinto',
    districtId: 'leg:pangasinan:4th',
    deoOfficeKey: 'pangasinan 2nd deo',
    matchPatterns: [/\bsan jacinto\b/i, /\bsn\.?\s*jacinto\b/i],
  },

  // 5th District — Pangasinan 3rd DEO
  {
    id: 'urdaneta',
    name: 'Urdaneta City',
    isCity: true,
    districtId: 'leg:pangasinan:5th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\burdaneta\b/i],
  },
  {
    id: 'alcala',
    name: 'Alcala',
    districtId: 'leg:pangasinan:5th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\balcala\b/i],
  },
  {
    id: 'bautista',
    name: 'Bautista',
    districtId: 'leg:pangasinan:5th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bbautista\b/i],
  },
  {
    id: 'binalonan',
    name: 'Binalonan',
    districtId: 'leg:pangasinan:5th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bbinalonan\b/i],
  },
  {
    id: 'laoac',
    name: 'Laoac',
    districtId: 'leg:pangasinan:5th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\blaoac\b/i],
  },
  {
    id: 'pozorrubio',
    name: 'Pozorrubio',
    districtId: 'leg:pangasinan:5th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bpozorrubio\b/i],
  },
  {
    id: 'santo-tomas',
    name: 'Santo Tomas',
    districtId: 'leg:pangasinan:5th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bsto\.?\s*tomas\b/i, /\bsanto\s+tomas\b/i],
  },
  {
    id: 'sison',
    name: 'Sison',
    districtId: 'leg:pangasinan:5th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bsison\b/i],
  },
  {
    id: 'villasis',
    name: 'Villasis',
    districtId: 'leg:pangasinan:5th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bvillasis\b/i],
  },

  // 6th District — Pangasinan 3rd DEO
  {
    id: 'asingan',
    name: 'Asingan',
    districtId: 'leg:pangasinan:6th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\basingan\b/i],
  },
  {
    id: 'balungao',
    name: 'Balungao',
    districtId: 'leg:pangasinan:6th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bbalungao\b/i],
  },
  {
    id: 'natividad',
    name: 'Natividad',
    districtId: 'leg:pangasinan:6th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bnatividad\b/i],
  },
  {
    id: 'rosales',
    name: 'Rosales',
    districtId: 'leg:pangasinan:6th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\brosales\b/i],
  },
  {
    id: 'san-manuel',
    name: 'San Manuel',
    districtId: 'leg:pangasinan:6th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bsan manuel\b/i, /\bsn\.?\s*manuel\b/i],
  },
  {
    id: 'san-nicolas',
    name: 'San Nicolas',
    districtId: 'leg:pangasinan:6th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bsan nicolas\b/i, /\bsn\.?\s*nicolas\b/i],
  },
  {
    id: 'san-quintin',
    name: 'San Quintin',
    districtId: 'leg:pangasinan:6th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bsan quintin\b/i, /\bsn\.?\s*quintin\b/i],
  },
  {
    id: 'santa-maria',
    name: 'Santa Maria',
    districtId: 'leg:pangasinan:6th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bsta\.?\s*maria\b/i, /\bsanta\s+maria\b/i],
  },
  {
    id: 'tayug',
    name: 'Tayug',
    districtId: 'leg:pangasinan:6th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\btayug\b/i],
  },
  {
    id: 'umingan',
    name: 'Umingan',
    districtId: 'leg:pangasinan:6th',
    deoOfficeKey: 'pangasinan 3rd deo',
    matchPatterns: [/\bumingan\b/i],
  },
];

const PANGASINAN_CENTRAL_TITLE_REGEX =
  /\b(pangasinan|dagupan|alaminos|urdaneta|san carlos|sn\.?\s*carlos|lingayen|bolinao|bayambang|calasiao|malasiqui|mangaldan|manaoag|binmaley|bugallon|rosales|tayug|umingan|villasis|binalonan|asingan|pozorrubio|bani[\s-]+agno|carmen jct|sta\.?\s*maria[\s-]+sn\.?\s*quintin|agno river|dasol|infanta|mangatarem|urbiztondo|basista|labrador|mapandan|san fabian|san jacinto|alcala|bautista|laoac|balungao|natividad|san quintin|don teofilo sison|narciso ramos br)\b/i;

const EXCLUDE_OTHER_REGION_1_PROVINCES_REGEX =
  /\b(ilocos norte|ilocos sur|la union|vigan|laoag|batac|candon|san fernando,?\s*la union)\b/i;

export function isPangasinanCentralOfficeProject(row: SenateDpwhProjectRow): boolean {
  if (row.office !== 'Central Office') return false;
  if (row.region !== 'Region I') return false;
  const hay = `${row.title} ${row.hbTitle ?? ''}`;
  if (EXCLUDE_OTHER_REGION_1_PROVINCES_REGEX.test(hay)) return false;
  return PANGASINAN_CENTRAL_TITLE_REGEX.test(hay);
}

export function isPangasinanDeoProject(row: SenateDpwhProjectRow): boolean {
  return /^pangasinan\s+(1st|2nd|3rd|4th)\s+district engineering office$/i.test(
    row.office.trim()
  );
}

export function doesProjectMatchTown(
  row: SenateDpwhProjectRow,
  town: PangasinanTownEntry
): boolean {
  const hay = `${row.title} ${row.hbTitle ?? ''}`;
  if (EXCLUDE_OTHER_REGION_1_PROVINCES_REGEX.test(hay)) return false;

  const isDeoRow = isPangasinanDeoProject(row);
  if (isDeoRow) {
    // When filed under a DEO, verify it's either the town's own DEO or mentions the town + Pangasinan
    const normalizedOffice = row.office
      .toLowerCase()
      .replace(/\bdistrict engineering office\b/g, 'deo')
      .trim();
    if (normalizedOffice !== town.deoOfficeKey) {
      return false;
    }
    // Disambiguate "Barangay Sta. Maria, Alaminos" (already excluded by DEO check above!)
    return town.matchPatterns.some((re) => re.test(hay));
  }

  // Central Office (Region I) project: avoid false barangay match like "Barangay Laoac, Alcala" or "Barangay Sta. Maria, Alaminos"
  if (town.id === 'laoac' && /\bbarangay\s+laoac,\s*alcala\b/i.test(hay)) {
    return false;
  }
  if (town.id === 'santa-maria' && /\bbarangay\s+sta\.?\s*maria,\s*alaminos\b/i.test(hay)) {
    return false;
  }
  if (town.id === 'san-nicolas' && /\bsan nicolas\b/i.test(hay) && /\bvillasis\b/i.test(hay)) {
    return false;
  }

  return town.matchPatterns.some((re) => re.test(hay));
}

export function isPangasinanDistrictId(id: string | null | undefined): boolean {
  return Boolean(id && id.toLowerCase().startsWith('leg:pangasinan:'));
}
