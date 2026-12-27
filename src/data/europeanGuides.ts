import { AccentPalette, AccentPaletteId, CefrLevel, CountryGuide, TemplateId } from '../types/resume';

export const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const CEFR_LABELS: Record<CefrLevel, string> = {
  A1: 'Basic user',
  A2: 'Basic user',
  B1: 'Independent user',
  B2: 'Independent user',
  C1: 'Proficient user',
  C2: 'Proficient user',
};

export const EQF_LEVELS = [
  { value: '', label: 'Not specified' },
  { value: 'EQF 4', label: 'EQF Level 4 — Upper secondary' },
  { value: 'EQF 5', label: 'EQF Level 5 — Short-cycle tertiary' },
  { value: 'EQF 6', label: 'EQF Level 6 — Bachelor’s degree' },
  { value: 'EQF 7', label: 'EQF Level 7 — Master’s degree' },
  { value: 'EQF 8', label: 'EQF Level 8 — Doctoral degree' },
];

export const ACCENT_PALETTES: Record<AccentPaletteId, AccentPalette> = {
  'eu-cobalt': {
    id: 'eu-cobalt',
    name: 'EU Cobalt',
    primary: '#0E4194',
    primaryDark: '#0A2E6A',
    tint: '#EEF3FB',
    border: '#C9D8F0',
    railText: '#E2ECFF',
  },
  'prussian-slate': {
    id: 'prussian-slate',
    name: 'Prussian Slate',
    primary: '#1E3A5F',
    primaryDark: '#142842',
    tint: '#F0F4F8',
    border: '#CBD6E2',
    railText: '#DCE6F1',
  },
  'alpine-pine': {
    id: 'alpine-pine',
    name: 'Alpine Pine',
    primary: '#1F4D3F',
    primaryDark: '#15362C',
    tint: '#EFF5F2',
    border: '#C6DBD2',
    railText: '#DCEAE4',
  },
  bordeaux: {
    id: 'bordeaux',
    name: 'Bordeaux',
    primary: '#6E2434',
    primaryDark: '#4F1824',
    tint: '#F8F0F2',
    border: '#E3CBD0',
    railText: '#F3DDE2',
  },
  graphite: {
    id: 'graphite',
    name: 'Graphite',
    primary: '#1F2937',
    primaryDark: '#111827',
    tint: '#F3F4F6',
    border: '#D1D5DB',
    railText: '#E5E7EB',
  },
};

export const TEMPLATE_META: Array<{
  id: TemplateId;
  name: string;
  subtitle: string;
  bestFor: string;
  supportsPhoto: boolean;
}> = [
  {
    id: 'europass',
    name: 'Europass Official',
    subtitle: 'Standardised EU layout with CEFR matrix & EQF levels',
    bestFor: 'EU institutions, academia, Erasmus+ & cross-border roles',
    supportsPhoto: true,
  },
  {
    id: 'lebenslauf',
    name: 'German Lebenslauf',
    subtitle: 'Tabular date-left grid with signature block & photo',
    bestFor: 'Germany, Austria & German-speaking Switzerland',
    supportsPhoto: true,
  },
  {
    id: 'swiss',
    name: 'Swiss Modern',
    subtitle: 'Precision hairline grid with crisp typographic hierarchy',
    bestFor: 'Switzerland, consulting, finance & engineering',
    supportsPhoto: true,
  },
  {
    id: 'nordic',
    name: 'Nordic Clean',
    subtitle: 'Airy single-column layout focused on impact & clarity',
    bestFor: 'Sweden, Denmark, Norway, Netherlands & UK',
    supportsPhoto: false,
  },
  {
    id: 'executive',
    name: 'Executive Two-Column',
    subtitle: 'Structured accent sidebar with wide experience canvas',
    bestFor: 'Senior product, leadership, France & Benelux tech',
    supportsPhoto: true,
  },
];

export const COUNTRY_GUIDES: CountryGuide[] = [
  {
    code: 'EU',
    name: 'European Union (Europass)',
    localCvName: 'Europass CV',
    recommendedTemplate: 'europass',
    photo: 'Optional',
    dateOfBirth: 'Optional',
    nationality: 'Common',
    signature: 'Optional',
    gdpr: 'Optional',
    idealLength: '2 pages (max 3)',
    dateFormat: 'MM/YYYY – MM/YYYY',
    summary:
      'Recognised across 31 European countries and EU institutions. Emphasises standardised CEFR language tables and EQF qualification levels.',
    tips: [
      'Always list language proficiency using the five CEFR dimensions (A1–C2).',
      'Add the EQF level (e.g., EQF 7 for a Master’s) so foreign recruiters immediately understand degrees.',
      'Specify work permit or EU citizenship status clearly when relocating.',
    ],
    defaults: {
      photo: true,
      dateOfBirth: false,
      nationality: true,
      gender: false,
      drivingLicense: true,
      signature: false,
      gdprConsent: false,
      showEuropassMark: true,
    },
  },
  {
    code: 'DE',
    name: 'Germany',
    localCvName: 'Tabellarischer Lebenslauf',
    recommendedTemplate: 'lebenslauf',
    photo: 'Expected',
    dateOfBirth: 'Common',
    nationality: 'Optional',
    signature: 'Recommended',
    gdpr: 'Optional',
    idealLength: '2 pages',
    dateFormat: 'MM/YYYY – MM/YYYY',
    summary:
      'German employers value precision, reverse-chronological completeness, zero unexplained gaps, and a formal city/date signature block.',
    tips: [
      'Include a recent, professional studio headshot in the top right corner.',
      'Close with location, date, and name/signature line for traditional firms.',
      'List month and year for every role and degree without leaving gaps.',
    ],
    defaults: {
      photo: true,
      dateOfBirth: true,
      nationality: true,
      gender: false,
      drivingLicense: false,
      signature: true,
      gdprConsent: false,
      showEuropassMark: false,
    },
  },
  {
    code: 'FR',
    name: 'France',
    localCvName: 'Curriculum Vitae',
    recommendedTemplate: 'executive',
    photo: 'Common',
    dateOfBirth: 'Optional',
    nationality: 'Optional',
    signature: 'Not used',
    gdpr: 'Optional',
    idealLength: '1–2 pages',
    dateFormat: 'MM/YYYY – MM/YYYY',
    summary:
      'French CVs favour crisp structure, a clear headline target role, concise bulleted impact, and highlighted Grandes Écoles or university degrees.',
    tips: [
      'Keep junior profiles to 1 tight page; experienced candidates may use 2 pages.',
      'Mention French/English proficiency explicitly with CEFR levels.',
      'Include a brief 2–3 line professional headline summary at the top.',
    ],
    defaults: {
      photo: true,
      dateOfBirth: false,
      nationality: false,
      gender: false,
      drivingLicense: false,
      signature: false,
      gdprConsent: false,
      showEuropassMark: false,
    },
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    localCvName: 'Curriculum Vitae (CV)',
    recommendedTemplate: 'nordic',
    photo: 'Avoid',
    dateOfBirth: 'Avoid',
    nationality: 'Avoid',
    signature: 'Not used',
    gdpr: 'Optional',
    idealLength: '2 pages max',
    dateFormat: 'MMM YYYY – MMM YYYY',
    summary:
      'Under UK Equality Act norms, avoid photos, age, date of birth, marital status, or gender. Focus sharply on quantified business outcomes.',
    tips: [
      'Never include a headshot, date of birth, or full street address — city and country suffice.',
      'State “References available on request” or omit them entirely until asked.',
      'Lead experience bullets with measurable outcomes and strong action verbs.',
    ],
    defaults: {
      photo: false,
      dateOfBirth: false,
      nationality: false,
      gender: false,
      drivingLicense: false,
      signature: false,
      gdprConsent: false,
      showEuropassMark: false,
    },
  },
  {
    code: 'NL',
    name: 'Netherlands',
    localCvName: 'Curriculum Vitae',
    recommendedTemplate: 'nordic',
    photo: 'Optional',
    dateOfBirth: 'Optional',
    nationality: 'Optional',
    signature: 'Not used',
    gdpr: 'Optional',
    idealLength: '1–2 pages',
    dateFormat: 'MM/YYYY – MM/YYYY',
    summary:
      'Dutch hiring managers prize directness, clear facts, and understated modesty. Highlight international collaboration and practical results.',
    tips: [
      'A clean headshot is fine for Dutch firms but optional for international tech.',
      'Note your EU work authorisation or 30% ruling eligibility if relevant.',
      'Use crisp, direct prose free of superlatives.',
    ],
    defaults: {
      photo: false,
      dateOfBirth: false,
      nationality: true,
      gender: false,
      drivingLicense: false,
      signature: false,
      gdprConsent: false,
      showEuropassMark: false,
    },
  },
  {
    code: 'CH',
    name: 'Switzerland',
    localCvName: 'Lebenslauf / CV',
    recommendedTemplate: 'swiss',
    photo: 'Expected',
    dateOfBirth: 'Common',
    nationality: 'Common',
    signature: 'Optional',
    gdpr: 'Optional',
    idealLength: '2 pages',
    dateFormat: 'MM/YYYY – MM/YYYY',
    summary:
      'Swiss resumes blend German thoroughness with crisp visual order. Work permit type (e.g., Permit B/C/EU-EFTA) and languages carry high weight.',
    tips: [
      'Include your nationality and Swiss residence permit status when applicable.',
      'Clearly separate German, French, Italian, and English proficiency levels.',
      'Stick to restrained typography and structured alignment.',
    ],
    defaults: {
      photo: true,
      dateOfBirth: true,
      nationality: true,
      gender: false,
      drivingLicense: false,
      signature: false,
      gdprConsent: false,
      showEuropassMark: false,
    },
  },
  {
    code: 'ES',
    name: 'Spain',
    localCvName: 'Currículum Vítae',
    recommendedTemplate: 'executive',
    photo: 'Common',
    dateOfBirth: 'Optional',
    nationality: 'Optional',
    signature: 'Not used',
    gdpr: 'Optional',
    idealLength: '1–2 pages',
    dateFormat: 'MM/YYYY – MM/YYYY',
    summary:
      'Spanish CVs frequently include a clean professional photograph and emphasise communication skills, languages, and team collaboration.',
    tips: [
      'Keep layout clean and easy to scan in under 15 seconds.',
      'List Spanish, English, and any regional languages (Catalan, Basque, Galician) with CEFR levels.',
      'Public-sector roles may explicitly request Europass format.',
    ],
    defaults: {
      photo: true,
      dateOfBirth: false,
      nationality: true,
      gender: false,
      drivingLicense: false,
      signature: false,
      gdprConsent: false,
      showEuropassMark: false,
    },
  },
  {
    code: 'IT',
    name: 'Italy',
    localCvName: 'Curriculum Vitae',
    recommendedTemplate: 'europass',
    photo: 'Common',
    dateOfBirth: 'Common',
    nationality: 'Optional',
    signature: 'Optional',
    gdpr: 'Required',
    idealLength: '2 pages',
    dateFormat: 'MM/YYYY – MM/YYYY',
    summary:
      'Europass is widely accepted across Italy, especially in universities and public institutions. Most employers expect an explicit GDPR data-processing clause.',
    tips: [
      'Always include the GDPR / D.Lgs. 196/2003 consent line in the footer.',
      'Highlight university grades (e.g., 110/110 cum laude) when recent.',
      'A clean business headshot is customary in Italy.',
    ],
    defaults: {
      photo: true,
      dateOfBirth: true,
      nationality: true,
      gender: false,
      drivingLicense: false,
      signature: true,
      gdprConsent: true,
      showEuropassMark: true,
      gdprClause:
        'I authorise the processing of my personal data pursuant to Regulation (EU) 2016/679 (GDPR) and Legislative Decree 196/2003 for recruitment purposes.',
    },
  },
  {
    code: 'PL',
    name: 'Poland',
    localCvName: 'Życiorys / CV',
    recommendedTemplate: 'executive',
    photo: 'Common',
    dateOfBirth: 'Avoid',
    nationality: 'Optional',
    signature: 'Not used',
    gdpr: 'Required',
    idealLength: '1–2 pages',
    dateFormat: 'MM/YYYY – MM/YYYY',
    summary:
      'Polish recruitment strictly requires a GDPR (RODO) consent clause at the bottom of the CV so recruiters are legally allowed to process your application.',
    tips: [
      'Enable the RODO / GDPR consent footer for every Polish job application.',
      'Omit date of birth and PESEL numbers.',
      'Keep engineering stacks and project impact concise and structured.',
    ],
    defaults: {
      photo: true,
      dateOfBirth: false,
      nationality: false,
      gender: false,
      drivingLicense: false,
      signature: false,
      gdprConsent: true,
      showEuropassMark: false,
      gdprClause:
        'I agree to the processing of personal data provided in this document for realising the recruitment process pursuant to the Personal Data Protection Act of 10 May 2018 and Regulation (EU) 2016/679 (GDPR).',
    },
  },
  {
    code: 'SE',
    name: 'Sweden',
    localCvName: 'Meritförteckning / CV',
    recommendedTemplate: 'nordic',
    photo: 'Optional',
    dateOfBirth: 'Avoid',
    nationality: 'Avoid',
    signature: 'Not used',
    gdpr: 'Optional',
    idealLength: '1–2 pages',
    dateFormat: 'YYYY-MM – YYYY-MM',
    summary:
      'Swedish CVs prioritise clarity, teamwork, personal accountability, and flat-hierarchy impact. Avoid personal IDs (personnummer) and keep design restrained.',
    tips: [
      'Never include a Swedish personnummer or marital status.',
      'Highlight cross-functional collaboration and ownership.',
      'Keep typography airy with generous whitespace.',
    ],
    defaults: {
      photo: false,
      dateOfBirth: false,
      nationality: false,
      gender: false,
      drivingLicense: false,
      signature: false,
      gdprConsent: false,
      showEuropassMark: false,
    },
  },
];

export const EUROPEAN_COUNTRIES = [
  'Austria',
  'Belgium',
  'Bulgaria',
  'Croatia',
  'Cyprus',
  'Czechia',
  'Denmark',
  'Estonia',
  'Finland',
  'France',
  'Germany',
  'Greece',
  'Hungary',
  'Iceland',
  'Ireland',
  'Italy',
  'Latvia',
  'Lithuania',
  'Luxembourg',
  'Malta',
  'Netherlands',
  'Norway',
  'Poland',
  'Portugal',
  'Romania',
  'Slovakia',
  'Slovenia',
  'Spain',
  'Sweden',
  'Switzerland',
  'United Kingdom',
];

export function formatMonthYear(value: string, countryCode: string = 'EU'): string {
  if (!value) return '';
  const match = value.match(/^(\d{4})-(\d{2})$/);
  if (!match) return value;
  const [, year, month] = match;
  if (countryCode === 'SE') {
    return `${year}-${month}`;
  }
  if (countryCode === 'GB') {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const idx = parseInt(month, 10) - 1;
    return `${months[idx] ?? month} ${year}`;
  }
  return `${month}/${year}`;
}

export function formatDateRange(
  start: string,
  end: string,
  current: boolean,
  countryCode: string = 'EU'
): string {
  const s = formatMonthYear(start, countryCode);
  const e = current ? 'Present' : formatMonthYear(end, countryCode);
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

export function getCountryGuide(code: string): CountryGuide {
  return COUNTRY_GUIDES.find((g) => g.code === code) ?? COUNTRY_GUIDES[0];
}
