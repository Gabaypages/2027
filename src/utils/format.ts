const TRILLION = 1_000_000_000_000;
const BILLION = 1_000_000_000;
const MILLION = 1_000_000;
const THOUSAND = 1_000;

export function formatPhpCompact(
  value: number | null | undefined,
  options?: { signed?: boolean; zeroLabel?: string }
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }

  const signed = options?.signed ?? false;
  if (value === 0) {
    return options?.zeroLabel ?? '₱0';
  }

  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : signed ? '+' : '';

  if (abs >= TRILLION) {
    return `${sign}₱${(abs / TRILLION).toFixed(2)}T`;
  }
  if (abs >= BILLION) {
    return `${sign}₱${(abs / BILLION).toFixed(2)}B`;
  }
  if (abs >= MILLION) {
    return `${sign}₱${(abs / MILLION).toFixed(1)}M`;
  }
  if (abs >= THOUSAND) {
    return `${sign}₱${(abs / THOUSAND).toFixed(1)}K`;
  }
  return `${sign}₱${Math.round(abs).toLocaleString('en-PH')}`;
}

export function formatPhpExact(
  value: number | null | undefined,
  options?: { signed?: boolean }
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'No DPWH DEO data';
  }
  const signed = options?.signed ?? false;
  if (value === 0) return '₱0';
  const sign = value < 0 ? '-' : signed ? '+' : '';
  return `${sign}₱${Math.round(Math.abs(value)).toLocaleString('en-PH')}`;
}

export function formatPctDelta(
  delta: number | null | undefined,
  base: number | null | undefined
): string {
  if (delta === null || delta === undefined || !base || base === 0) {
    return '—';
  }
  const pct = (delta / base) * 100;
  if (Math.abs(pct) < 0.05) return '0.0%';
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

const SMALL_WORDS = new Set([
  'of',
  'and',
  'to',
  'for',
  'the',
  'in',
  'on',
  'by',
  'with',
  'a',
  'an',
  'at',
]);

const PRESERVED_ACRONYMS = new Set([
  'DPWH',
  'DOH',
  'NIA',
  'FMR',
  'HFEP',
  'LGU',
  'LGUs',
  'SUC',
  'SUCs',
  'BSGC',
  'GOCC',
  'GOCCs',
  'DICT',
  'DILG',
  'DSWD',
  'DND',
  'DOF',
  'DOJ',
  'DOLE',
  'DOST',
  'DOT',
  'DOTr',
  'DTI',
  'DENR',
  'DAR',
  'DA',
  'DFA',
  'DOE',
  'DMW',
  'DHSUD',
  'DBM',
  'NEDA',
  'MMDA',
  'COA',
  'CSC',
  'CHR',
  'COMELEC',
  'BARMM',
  'NCR',
  'CAR',
  'OEO',
  'RLIP',
  'NEP',
  'GAA',
  'GAB',
  'DEO',
  'PH',
  'UP',
  'MSU',
  'PNR',
  'TIEZA',
  'TPB',
]);

export function formatDepartmentName(raw: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  const isAllCaps = trimmed === trimmed.toUpperCase() && /[A-Z]/.test(trimmed);
  if (!isAllCaps) return trimmed;

  return trimmed
    .split(/\s+/)
    .map((word, index) => {
      const cleanUpper = word.replace(/[^A-Z]/g, '');
      if (PRESERVED_ACRONYMS.has(cleanUpper)) {
        return word;
      }
      const lower = word.toLowerCase();
      if (index > 0 && SMALL_WORDS.has(lower)) {
        return lower;
      }
      return lower
        .split('-')
        .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
        .join('-');
    })
    .join(' ');
}

export function getShortDepartmentLabel(name: string): string {
  const formatted = formatDepartmentName(name);
  const replacements: Array<[RegExp, string]> = [
    [/^Department of Public Works and Highways$/i, 'DPWH'],
    [/^Department of Transportation$/i, 'DOTr'],
    [/^Budgetary Support to Government Corporations$/i, 'BSGC (GOCCs)'],
    [/^Department of Social Welfare and Development$/i, 'DSWD'],
    [/^Department of Agriculture$/i, 'Agriculture (DA)'],
    [/^Department of Education$/i, 'Education (DepEd)'],
    [/^Department of the Interior and Local Government$/i, 'DILG'],
    [/^State Universities and Colleges$/i, 'SUCs'],
    [/^Department of Health$/i, 'Health (DOH)'],
    [/^Other Executive Offices$/i, 'Other Exec. Offices'],
    [/^Department of National Defense$/i, 'Defense (DND)'],
    [/^Department of Agrarian Reform$/i, 'Agrarian Reform'],
    [/^Congress of the Philippines$/i, 'Congress'],
    [/^Office of the Ombudsman$/i, 'Ombudsman'],
    [/^Department of Migrant Workers$/i, 'Migrant Workers'],
    [/^Department of Justice$/i, 'Justice (DOJ)'],
    [/^Unprogrammed Appropriations$/i, 'Unprogrammed'],
    [/^Department of Labor and Employment$/i, 'Labor (DOLE)'],
    [/^Department of Finance$/i, 'Finance (DOF)'],
    [/^Allocations to Local Government Units$/i, 'ALGU'],
    [/^The Judiciary$/i, 'Judiciary'],
    [/^Miscellaneous Personnel Benefits Fund$/i, 'MPBF'],
    [/^Pension and Gratuity Fund$/i, 'Pension & Gratuity'],
    [/^National Disaster Risk Reduction and Management Fund$/i, 'NDRRMF'],
    [/^Contingent Fund$/i, 'Contingent Fund'],
    [/^Department of Science and Technology$/i, 'DOST'],
    [/^Department of Environment and Natural Resources$/i, 'DENR'],
    [/^Department of Foreign Affairs$/i, 'DFA'],
    [/^Commission on Elections$/i, 'COMELEC'],
  ];

  for (const [pattern, short] of replacements) {
    if (pattern.test(formatted)) {
      return short;
    }
  }
  return formatted.length > 26 ? `${formatted.slice(0, 24)}…` : formatted;
}

export function formatIsoDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
