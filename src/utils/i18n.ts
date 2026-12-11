import type { Language } from '../types/ui';

const TRILLION = 1_000_000_000_000;
const BILLION = 1_000_000_000;
const MILLION = 1_000_000;

export interface LocalizedText {
  fil: string;
  pag?: string;
  ceb: string;
  ilo: string;
  en: string;
}

export const LANGUAGE_OPTIONS: Array<{
  code: Language;
  label: string;
  htmlLang: string;
}> = [
  { code: 'fil', label: 'Filipino', htmlLang: 'tl' },
  { code: 'pag', label: 'Pangasinan', htmlLang: 'pag' },
  { code: 'ceb', label: 'Bisaya', htmlLang: 'ceb' },
  { code: 'ilo', label: 'Ilocano', htmlLang: 'ilo' },
  { code: 'en', label: 'English', htmlLang: 'en' },
];

export function t(lang: Language, text: LocalizedText): string {
  return text[lang] ?? text.fil;
}

export function getHtmlLang(lang: Language): string {
  return LANGUAGE_OPTIONS.find((item) => item.code === lang)?.htmlLang ?? 'tl';
}

/**
 * Formats Philippine pesos in full plain words ("₱52 bilyon" / "₱52 billion")
 * so readers unfamiliar with "B", "M", or "T" abbreviations understand immediately.
 */
export function formatPhpSpoken(
  value: number | null | undefined,
  lang: Language,
  options?: { signed?: boolean; decimals?: number }
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return t(lang, {
      fil: 'Walang datos',
      pag: 'Anggapoy datos',
      ceb: 'Walay datos',
      ilo: 'Awan ti datos',
      en: 'No data',
    });
  }
  if (value === 0) return '₱0';

  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : options?.signed ? '+' : '';

  const formatNum = (n: number, maxDec: number) => {
    const fixed = n.toFixed(maxDec);
    return fixed.replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
  };

  if (abs >= TRILLION) {
    const dec = options?.decimals ?? 1;
    const unit = t(lang, {
      fil: 'trilyon',
      pag: 'trilyon',
      ceb: 'trilyon',
      ilo: 'trilion',
      en: 'trillion',
    });
    return `${sign}₱${formatNum(abs / TRILLION, dec)} ${unit}`;
  }
  if (abs >= BILLION) {
    const num = abs / BILLION;
    const dec = options?.decimals ?? (num >= 100 ? 0 : 1);
    const unit = t(lang, {
      fil: 'bilyon',
      pag: 'bilyon',
      ceb: 'bilyon',
      ilo: 'bilion',
      en: 'billion',
    });
    return `${sign}₱${formatNum(num, dec)} ${unit}`;
  }
  if (abs >= MILLION) {
    const num = abs / MILLION;
    const dec = options?.decimals ?? (num >= 100 ? 0 : 1);
    const unit = t(lang, {
      fil: 'milyon',
      pag: 'milyon',
      ceb: 'milyon',
      ilo: 'milion',
      en: 'million',
    });
    return `${sign}₱${formatNum(num, dec)} ${unit}`;
  }
  return `${sign}₱${Math.round(abs).toLocaleString('en-PH')}`;
}

/**
 * Formats a budget change using plain words instead of bare + / - symbols
 * (e.g., "Dinagdagan ng ₱35.5 bilyon" / "Inaruman na ₱35.5 bilyon").
 */
export function formatChangePhrase(
  delta: number,
  lang: Language,
  options?: { decimals?: number }
): string {
  if (Math.abs(delta) < 1) {
    return t(lang, {
      fil: 'Walang nagbago',
      pag: 'Anggapoy nauman',
      ceb: 'Walay nausab',
      ilo: 'Awan ti nagbaliw',
      en: 'No change',
    });
  }

  const amount = formatPhpSpoken(Math.abs(delta), lang, {
    decimals: options?.decimals,
  });

  if (delta > 0) {
    return t(lang, {
      fil: `Dinagdagan ng ${amount}`,
      pag: `Inaruman na ${amount}`,
      ceb: `Gidugangan og ${amount}`,
      ilo: `Nainayonan ti ${amount}`,
      en: `Increased by ${amount}`,
    });
  }

  return t(lang, {
    fil: `Binawasan ng ${amount}`,
    pag: `Inbawasan na ${amount}`,
    ceb: `Gikunhoran og ${amount}`,
    ilo: `Nakissayan ti ${amount}`,
    en: `Cut by ${amount}`,
  });
}

export type IslandGroup = 'all' | 'ncr' | 'luzon' | 'visayas' | 'mindanao' | 'partylist';

export function getIslandGroup(region: string, isPartyList: boolean): IslandGroup {
  if (isPartyList) return 'partylist';
  const r = region.toLowerCase();
  if (r.includes('ncr') || r.includes('metro manila')) return 'ncr';
  if (
    r.includes('region vi') &&
    !r.includes('region vii') &&
    !r.includes('region viii')
  ) {
    return 'visayas';
  }
  if (
    r.includes('region vii') ||
    r.includes('region viii') ||
    r.includes('nir') ||
    r.includes('negros island') ||
    r.includes('visayas')
  ) {
    return 'visayas';
  }
  if (
    r.includes('region ix') ||
    r.includes('region x') ||
    r.includes('region xi') ||
    r.includes('region xii') ||
    r.includes('region xiii') ||
    r.includes('caraga') ||
    r.includes('barmm') ||
    r.includes('mindanao') ||
    r.includes('davao') ||
    r.includes('soccsksargen') ||
    r.includes('zamboanga')
  ) {
    return 'mindanao';
  }
  return 'luzon';
}

export const PLAIN_AGENCY_LABELS: Record<
  string,
  LocalizedText & { shortCode: string }
> = {
  'department-of-education': {
    fil: 'Eskwelahan',
    pag: 'Eskuelaan',
    ceb: 'Mga eskwelahan',
    ilo: 'Pagadalan',
    en: 'Public schools',
    shortCode: 'DepEd',
  },
  'department-of-public-works-and-highways': {
    fil: 'Kalsada at tulay',
    pag: 'Dalan tan taytay',
    ceb: 'Mga dalan ug taytayan',
    ilo: 'Kalsada ken rangtay',
    en: 'Roads, bridges & flood control',
    shortCode: 'DPWH',
  },
  'department-of-the-interior-and-local-government': {
    fil: 'Lokal na gobyerno at pulis',
    pag: 'Lokal ya gobyerno tan pulis',
    ceb: 'Lokal nga gobyerno ug pulis',
    ilo: 'Lokal a gobierno ken pulis',
    en: 'Local governments & police',
    shortCode: 'DILG',
  },
  'department-of-national-defense': {
    fil: 'Sundalo at seguridad',
    pag: 'Sundalo tan seguridad',
    ceb: 'Sundalo ug seguridad',
    ilo: 'Soldado ken seguridad',
    en: 'Defense & military',
    shortCode: 'DND',
  },
  'department-of-transportation': {
    fil: 'Transportasyon',
    pag: 'Transportasyon',
    ceb: 'Transportasyon',
    ilo: 'Transportasion',
    en: 'Public transport & trains',
    shortCode: 'DOTr',
  },
  'department-of-health': {
    fil: 'Ospital at kalusugan',
    pag: 'Ospital tan abig na laman',
    ceb: 'Ospital ug panglawas',
    ilo: 'Ospital ken salun-at',
    en: 'Hospitals & health',
    shortCode: 'DOH',
  },
  'department-of-social-welfare-and-development': {
    fil: 'Ayuda at tulong',
    pag: 'Ayuda tan tulong',
    ceb: 'Ayuda ug tabang',
    ilo: 'Ayuda ken tulong',
    en: 'Social aid & welfare',
    shortCode: 'DSWD',
  },
  'budgetary-support-to-government-corporations': {
    fil: 'Pera para sa mga kumpanya ng gobyerno (PhilHealth, NIA, atbp.)',
    pag: 'Kuarta parad saray kompanya na gobyerno (PhilHealth, NIA, tan arum)',
    ceb: 'Kwarta para sa mga kompanya sa gobyerno (PhilHealth, NIA, ug uban pa)',
    ilo: 'Pondo para kadagiti kompania ti gobierno (PhilHealth, NIA, kdp.)',
    en: 'Money for government corporations (PhilHealth, NIA, etc.)',
    shortCode: 'BSGC',
  },
  'department-of-agriculture': {
    fil: 'Magsasaka at pagkain',
    pag: 'Dumaralos tan panagtanem',
    ceb: 'Mag-uuma ug pagkaon',
    ilo: 'Mannalon ken taraon',
    en: 'Farmers & food',
    shortCode: 'DA',
  },
  'state-universities-and-colleges': {
    fil: 'State universities',
    pag: 'Saray state university',
    ceb: 'Mga state university',
    ilo: 'State universities',
    en: 'State universities',
    shortCode: 'SUCs',
  },
  'congress-of-the-philippines': {
    fil: 'Kongreso at Senado',
    pag: 'Kongreso tan Senado',
    ceb: 'Kongreso ug Senado',
    ilo: 'Kongreso ken Senado',
    en: 'Congress & Senate',
    shortCode: 'Congress',
  },
  'other-executive-offices': {
    fil: 'Ibang opisina ng Pangulo',
    pag: 'Arum ya opisina na Presidente',
    ceb: 'Ubang opisina sa Presidente',
    ilo: 'Sabali nga opisina ti Presidente',
    en: 'Other executive offices',
    shortCode: 'OEOs',
  },
  'department-of-agrarian-reform': {
    fil: 'Reporma sa lupa',
    pag: 'Reporma ed dalin',
    ceb: 'Reporma sa yuta',
    ilo: 'Reporma iti daga',
    en: 'Agrarian reform',
    shortCode: 'DAR',
  },
  'office-of-the-ombudsman': {
    fil: 'Ombudsman',
    pag: 'Ombudsman',
    ceb: 'Ombudsman',
    ilo: 'Ombudsman',
    en: 'Ombudsman',
    shortCode: 'Ombudsman',
  },
  'department-of-migrant-workers': {
    fil: 'OFW at migranteng manggagawa',
    pag: 'OFW tan saray mankikimey ed arum a bansa',
    ceb: 'OFW ug mga trabahante sa gawas',
    ilo: 'OFW ken trabahador iti ballasiw-taaw',
    en: 'Migrant workers (OFWs)',
    shortCode: 'DMW',
  },
  'department-of-justice': {
    fil: 'Katarungan at korte',
    pag: 'Hustisya tan korte',
    ceb: 'Hustisya ug korte',
    ilo: 'Hustisia ken korte',
    en: 'Justice system',
    shortCode: 'DOJ',
  },
  'department-of-labor-and-employment': {
    fil: 'Manggagawa at trabaho',
    pag: 'Saray mankikimey tan trabaho',
    ceb: 'Mga trabahante ug panginabuhian',
    ilo: 'Mangmangged ken trabaho',
    en: 'Labor & jobs',
    shortCode: 'DOLE',
  },
};

export function getPlainAgencyLabel(
  id: string,
  fallbackName: string,
  lang: Language
): {
  title: string;
  code: string;
} {
  const entry = PLAIN_AGENCY_LABELS[id];
  if (entry) {
    return { title: t(lang, entry), code: entry.shortCode };
  }
  return { title: fallbackName, code: '' };
}

export const PLAIN_GLOSSARY: Array<{
  term: LocalizedText;
  meaning: LocalizedText;
}> = [
  {
    term: {
      fil: 'Pambansang Badyet',
      pag: 'Nasyonal ya Badyet',
      ceb: 'Nasudnong Badyet',
      ilo: 'Nasional a Badyet',
      en: 'National Budget',
    },
    meaning: {
      fil: 'Ang kabuuang listahan ng gagastusin ng gobyerno sa isang taon — galing sa ating mga buwis (tulad ng VAT sa binibili natin sa tindahan).',
      pag: 'Say intiron listaan na gagastusen na gobyerno ed sakey a taon — manlalapud saray buis tayo (singa VAT ed saray sasalien tayod tindaan).',
      ceb: 'Ang tibuok listahan sa gasto sa gobyerno sulod sa usa ka tuig — gikan sa atong mga buhis (sama sa VAT sa atong palitonon sa tindahan).',
      ilo: 'Ti dagup a listaan ti gastuen ti gobierno iti makatawen — aggapu kadagiti buistayo (kas iti VAT kadagiti gatgatangentayo).',
      en: 'The complete spending plan of the government for one year, paid for by our taxes (such as VAT on everyday groceries).',
    },
  },
  {
    term: {
      fil: 'Plano ng Pangulo (NEP)',
      pag: 'Plano na Presidente (NEP)',
      ceb: 'Plano sa Presidente (NEP)',
      ilo: 'Plano ti Presidente (NEP)',
      en: "President's Plan (NEP)",
    },
    meaning: {
      fil: 'Ang unang draft o mungkahi ng Malacañang kung magkano ang dapat ibigay sa bawat kagawaran.',
      pag: 'Say unonan draft o singasing na Malacañang no piga so nepeg ya iter ed balang departamento.',
      ceb: 'Ang unang draft o sugyot sa Malacañang kung pila ang angay ihatag sa matag ahensya.',
      ilo: 'Ti umuna a plano wenno singasing ti Malacañang no mano ti maited iti tunggal departamento.',
      en: 'The first draft budget proposed by the President and cabinet agencies to Congress.',
    },
  },
  {
    term: {
      fil: 'Kongreso at Senado',
      pag: 'Kongreso tan Senado',
      ceb: 'Kongreso ug Senado',
      ilo: 'Kongreso ken Senado',
      en: 'House & Senate',
    },
    meaning: {
      fil: 'Ang dalawang kapulungan ng mga mambabatas na nag-aaral, nagdadagdag, o nagbabawas sa badyet bago ito maging batas.',
      pag: 'Saray duwaran kamara na saray managgaway-ganggan ya man-aaral, mangiyararum, o mambabawas ed badyet antis ya magmaliw a ganggan.',
      ceb: 'Ang duha ka kapulongan sa mga magbabalaod nga nagtuon, nagdugang, o nagkunhod sa badyet sa dili pa kini mahimong balaod.',
      ilo: 'Dagiti dua a kamara dagiti agpampanday-linteg a mangad-adal, aginayon, wenno agkissay iti badyet sakbay nga agbalin a linteg.',
      en: 'The two chambers of elected lawmakers who review, add to, or cut items in the budget before it becomes law.',
    },
  },
  {
    term: {
      fil: 'Bicam (Bicameral Conference)',
      pag: 'Bicam (Bicameral Conference)',
      ceb: 'Bicam (Bicameral Conference)',
      ilo: 'Bicam (Bicameral Conference)',
      en: 'Bicam (Bicameral Conference)',
    },
    meaning: {
      fil: 'Pulong ng mga kinatawan ng Kongreso at Senado para pagkasunduan ang isang pinal na bersyon ng badyet.',
      pag: 'Pantitipon na saray pannakabagi na Kongreso tan Senado pian pantunosan so sakey ya pinal a bersion na badyet.',
      ceb: 'Tigom sa mga representante sa Kongreso ug Senado aron magkasabot sa usa ka pinal nga bersyon sa badyet.',
      ilo: 'Timpuyog dagiti pannakabagi ti Kongreso ken Senado tapno agtutunosda iti maysa a pinal a bersion ti badyet.',
      en: 'A joint meeting between House and Senate lawmakers to merge their two different versions into one final bill.',
    },
  },
  {
    term: {
      fil: 'Awtomatikong Gastos',
      pag: 'Awtomatikon Gastos',
      ceb: 'Awtomatikong Gasto',
      ilo: 'Awtomatiko a Gastos',
      en: 'Automatic Spending',
    },
    meaning: {
      fil: 'Mga gastusing naka-batas na taon-taon — tulad ng pambayad ng interes sa utang ng bansa at ang hati ng buwis para sa mga lungsod, bayan, at barangay.',
      pag: 'Saray gastos ya akalista la ed ganggan tinaon — singa pambayar ed interes na utang na bansa tan say parte na buis parad saray syudad, baley, tan barangay.',
      ceb: 'Mga gasto nga nakabutang na sa balaod matag tuig — sama sa bayad sa utang sa nasud ug bahin sa buhis sa mga siyudad, lungsod, ug barangay.',
      ilo: 'Dagiti gastos a naituding iti linteg iti tinawen — kas iti bayad ti utang ti pagilian ken bingay ti buis kadagiti siudad, ili, ken barangay.',
      en: 'Mandatory spending already set by law every year, such as interest on national debt and automatic tax shares for cities, towns, and barangays.',
    },
  },
  {
    term: {
      fil: 'Opisina ng DPWH sa Distrito',
      pag: 'Opisina na DPWH ed Distrito',
      ceb: 'Opisina sa DPWH sa Distrito',
      ilo: 'Opisina ti DPWH iti Distrito',
      en: 'DPWH District Office (DEO)',
    },
    meaning: {
      fil: 'Ang lokal na sangay ng DPWH na nagpapagawa ng mga kalsada, tulay, at flood control sa isang lugar. Hindi ito personal na pera ng Kongresista.',
      pag: 'Say lokal a sanga na DPWH ya mangipapagawa na dalan, taytay, tan flood control ed sakey a lugar. Aliwan personal a kuarta na Kongresista iya.',
      ceb: 'Ang lokal nga sanga sa DPWH nga nagpahimo og dalan, taytayan, ug flood control sa usa ka lugar. Dili kini personal nga kwarta sa Kongresista.',
      ilo: 'Ti lokal a sanga ti DPWH a mangipapaaramid kadagiti kalsada, rangtay, ken flood control. Saan a personal a kuarta daytoy ti Kongresista.',
      en: 'The local DPWH engineering office that builds public roads, bridges, and flood control in an area. It is not a personal fund controlled by a Representative.',
    },
  },
  {
    term: {
      fil: 'Impeachment',
      pag: 'Impeachment',
      ceb: 'Impeachment',
      ilo: 'Impeachment',
      en: 'Impeachment',
    },
    meaning: {
      fil: 'Pormal na proseso sa Konstitusyon kung saan nagpapasya ang Kongreso kung lilitisin ng Senado ang isang mataas na opisyal ng gobyerno.',
      pag: 'Pormal a proseso ed Konstitusyon no iner mandedesisyon so Kongreso no usisaen na Senado so sakey ya atagey a opisial na gobyerno.',
      ceb: 'Pormal nga proseso sa Konstitusyon diin mohukom ang Kongreso kung taralon ba sa Senado ang usa ka taas nga opisyal sa gobyerno.',
      ilo: 'Pormal a proseso iti Konstitusion no sadino a kedngan ti Kongreso no usigen ti Senado ti maysa a nangato nga opisial ti gobierno.',
      en: 'A formal constitutional process where the House votes on whether a high public official should face trial in the Senate.',
    },
  },
];
