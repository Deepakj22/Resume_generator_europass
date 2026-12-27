export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type TemplateId =
  | 'europass'
  | 'lebenslauf'
  | 'swiss'
  | 'nordic'
  | 'executive';

export type AccentPaletteId =
  | 'eu-cobalt'
  | 'prussian-slate'
  | 'alpine-pine'
  | 'bordeaux'
  | 'graphite';

export type CountryCode =
  | 'EU'
  | 'DE'
  | 'FR'
  | 'GB'
  | 'NL'
  | 'CH'
  | 'ES'
  | 'IT'
  | 'PL'
  | 'SE';

export type FontChoice = 'sans' | 'serif';

export type SectionVisibility = {
  photo: boolean;
  dateOfBirth: boolean;
  nationality: boolean;
  gender: boolean;
  drivingLicense: boolean;
  summary: boolean;
  experience: boolean;
  education: boolean;
  languages: boolean;
  skills: boolean;
  projects: boolean;
  certifications: boolean;
  volunteering: boolean;
  publications: boolean;
  awards: boolean;
  references: boolean;
  signature: boolean;
  gdprConsent: boolean;
};

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  phone: string;
  streetAddress: string;
  postalCode: string;
  city: string;
  country: string;
  dateOfBirth: string;
  nationality: string;
  gender: string;
  drivingLicense: string;
  linkedin: string;
  github: string;
  website: string;
  photoUrl: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  employer: string;
  city: string;
  country: string;
  department: string;
  startDate: string; // YYYY-MM
  endDate: string; // YYYY-MM
  current: boolean;
  description: string;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  qualification: string;
  institution: string;
  city: string;
  country: string;
  fieldOfStudy: string;
  eqfLevel: string; // e.g., EQF 7
  grade: string;
  startDate: string;
  endDate: string;
  current: boolean;
  thesis: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  listening: CefrLevel;
  reading: CefrLevel;
  spokenInteraction: CefrLevel;
  spokenProduction: CefrLevel;
  writing: CefrLevel;
  certificate: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  skills: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  date: string;
  url: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId: string;
}

export interface VolunteeringItem {
  id: string;
  role: string;
  organisation: string;
  city: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface PublicationItem {
  id: string;
  title: string;
  publisher: string;
  date: string;
  url: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  role: string;
  organisation: string;
  email: string;
  phone: string;
}

export interface ResumeData {
  id: string;
  title: string;
  targetCountry: CountryCode;
  template: TemplateId;
  accent: AccentPaletteId;
  font: FontChoice;
  updatedAt: string;
  visibility: SectionVisibility;
  personal: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  motherTongues: string[];
  languages: LanguageItem[];
  skillGroups: SkillGroup[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  volunteering: VolunteeringItem[];
  publications: PublicationItem[];
  awards: AwardItem[];
  references: ReferenceItem[];
  signatureCity: string;
  signatureDate: string;
  gdprClause: string;
  showEuropassMark: boolean;
}

export interface AccentPalette {
  id: AccentPaletteId;
  name: string;
  primary: string;
  primaryDark: string;
  tint: string;
  border: string;
  railText: string;
}

export interface CountryGuide {
  code: CountryCode;
  name: string;
  localCvName: string;
  recommendedTemplate: TemplateId;
  photo: 'Common' | 'Expected' | 'Optional' | 'Avoid';
  dateOfBirth: 'Common' | 'Optional' | 'Avoid';
  nationality: 'Common' | 'Optional' | 'Avoid';
  signature: 'Recommended' | 'Optional' | 'Not used';
  gdpr: 'Required' | 'Recommended' | 'Optional';
  idealLength: string;
  dateFormat: string;
  summary: string;
  tips: string[];
  defaults: Partial<SectionVisibility> & {
    showEuropassMark: boolean;
    gdprClause?: string;
  };
}
