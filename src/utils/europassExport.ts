import { ResumeData } from '../types/resume';

function escapeXml(input: string): string {
  return (input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates a clean Europass-inspired XML document containing personal details,
 * work experience, education (EQF), CEFR language matrix, and digital skills.
 */
export function buildEuropassXml(cv: ResumeData): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<SkillsPassport xmlns="http://europass.cedefop.europa.eu/Europass" locale="en">',
    '  <DocumentInfo>',
    '    <DocumentType>ECV</DocumentType>',
    `    <CreationDate>${escapeXml(cv.updatedAt || new Date().toISOString())}</CreationDate>`,
    '    <Generator>EuroFolio</Generator>',
    '  </DocumentInfo>',
    '  <LearnerInfo>',
    '    <Identification>',
    '      <PersonName>',
    `        <FirstName>${escapeXml(cv.personal.firstName)}</FirstName>`,
    `        <Surname>${escapeXml(cv.personal.lastName)}</Surname>`,
    '      </PersonName>',
    '      <ContactInfo>',
    '        <Address>',
    '          <Contact>',
    `            <AddressLine>${escapeXml(cv.personal.streetAddress)}</AddressLine>`,
    `            <PostalCode>${escapeXml(cv.personal.postalCode)}</PostalCode>`,
    `            <Municipality>${escapeXml(cv.personal.city)}</Municipality>`,
    `            <Country><Label>${escapeXml(cv.personal.country)}</Label></Country>`,
    '          </Contact>',
    '        </Address>',
    `        <Email><Contact>${escapeXml(cv.personal.email)}</Contact></Email>`,
    `        <TelephoneList><Telephone><Contact>${escapeXml(cv.personal.phone)}</Contact></Telephone></TelephoneList>`,
  ];

  if (cv.personal.website) {
    lines.push(`        <WebsiteList><Website><Contact>${escapeXml(cv.personal.website)}</Contact></Website></WebsiteList>`);
  }
  lines.push('      </ContactInfo>');

  if (cv.visibility.dateOfBirth && cv.personal.dateOfBirth) {
    lines.push(`      <Demographics><Birthdate>${escapeXml(cv.personal.dateOfBirth)}</Birthdate></Demographics>`);
  }
  if (cv.visibility.nationality && cv.personal.nationality) {
    lines.push(`      <NationalityList><Nationality><Label>${escapeXml(cv.personal.nationality)}</Label></Nationality></NationalityList>`);
  }
  lines.push('    </Identification>');

  if (cv.personal.jobTitle) {
    lines.push(`    <Headline><Type><Label>${escapeXml(cv.personal.jobTitle)}</Label></Type></Headline>`);
  }

  if (cv.experience.length > 0) {
    lines.push('    <WorkExperienceList>');
    for (const exp of cv.experience) {
      lines.push('      <WorkExperience>');
      lines.push('        <Period>');
      lines.push(`          <From>${escapeXml(exp.startDate)}</From>`);
      if (!exp.current && exp.endDate) {
        lines.push(`          <To>${escapeXml(exp.endDate)}</To>`);
      }
      lines.push(`          <Current>${exp.current ? 'true' : 'false'}</Current>`);
      lines.push('        </Period>');
      lines.push(`        <Position><Label>${escapeXml(exp.role)}</Label></Position>`);
      const acts = [exp.description, ...exp.highlights].filter(Boolean).join('\n• ');
      lines.push(`        <Activities>${escapeXml(acts)}</Activities>`);
      lines.push('        <Employer>');
      lines.push(`          <Name>${escapeXml(exp.employer)}</Name>`);
      lines.push(`          <ContactInfo><Address><Contact><Municipality>${escapeXml(exp.city)}</Municipality><Country><Label>${escapeXml(exp.country)}</Label></Country></Contact></Address></ContactInfo>`);
      lines.push('        </Employer>');
      lines.push('      </WorkExperience>');
    }
    lines.push('    </WorkExperienceList>');
  }

  if (cv.education.length > 0) {
    lines.push('    <EducationList>');
    for (const edu of cv.education) {
      lines.push('      <Education>');
      lines.push('        <Period>');
      lines.push(`          <From>${escapeXml(edu.startDate)}</From>`);
      if (!edu.current && edu.endDate) {
        lines.push(`          <To>${escapeXml(edu.endDate)}</To>`);
      }
      lines.push(`          <Current>${edu.current ? 'true' : 'false'}</Current>`);
      lines.push('        </Period>');
      lines.push(`        <Title>${escapeXml(edu.qualification)}</Title>`);
      if (edu.eqfLevel) {
        lines.push(`        <Level><Label>${escapeXml(edu.eqfLevel)}</Label></Level>`);
      }
      lines.push('        <Organisation>');
      lines.push(`          <Name>${escapeXml(edu.institution)}</Name>`);
      lines.push(`          <ContactInfo><Address><Contact><Municipality>${escapeXml(edu.city)}</Municipality><Country><Label>${escapeXml(edu.country)}</Label></Country></Contact></Address></ContactInfo>`);
      lines.push('        </Organisation>');
      if (edu.fieldOfStudy) {
        lines.push(`        <Field><Label>${escapeXml(edu.fieldOfStudy)}</Label></Field>`);
      }
      lines.push('      </Education>');
    }
    lines.push('    </EducationList>');
  }

  lines.push('    <Skills>');
  lines.push('      <Linguistic>');
  if (cv.motherTongues.length > 0) {
    lines.push('        <MotherTongueList>');
    for (const mt of cv.motherTongues) {
      lines.push(`          <MotherTongue><Description><Label>${escapeXml(mt)}</Label></Description></MotherTongue>`);
    }
    lines.push('        </MotherTongueList>');
  }
  if (cv.languages.length > 0) {
    lines.push('        <ForeignLanguageList>');
    for (const lang of cv.languages) {
      lines.push('          <ForeignLanguage>');
      lines.push(`            <Description><Label>${escapeXml(lang.language)}</Label></Description>`);
      lines.push('            <ProficiencyLevel>');
      lines.push(`              <Listening>${lang.listening}</Listening>`);
      lines.push(`              <Reading>${lang.reading}</Reading>`);
      lines.push(`              <SpokenInteraction>${lang.spokenInteraction}</SpokenInteraction>`);
      lines.push(`              <SpokenProduction>${lang.spokenProduction}</SpokenProduction>`);
      lines.push(`              <Writing>${lang.writing}</Writing>`);
      lines.push('            </ProficiencyLevel>');
      lines.push('          </ForeignLanguage>');
    }
    lines.push('        </ForeignLanguageList>');
  }
  lines.push('      </Linguistic>');

  if (cv.skillGroups.length > 0) {
    const flat = cv.skillGroups
      .map((g) => `${g.category}: ${g.skills.join(', ')}`)
      .join(' | ');
    lines.push(`      <Computer><Description>${escapeXml(flat)}</Description></Computer>`);
  }
  lines.push('    </Skills>');
  lines.push('  </LearnerInfo>');
  lines.push('</SkillsPassport>');
  return lines.join('\n');
}

export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function makeSafeFilename(cv: ResumeData, ext: string): string {
  const parts = [cv.personal.firstName, cv.personal.lastName, cv.template, 'CV']
    .map((p) => (p || '').trim().replace(/[^a-zA-Z0-9_-]+/g, '_'))
    .filter(Boolean);
  return `${parts.join('_') || 'EuroFolio_CV'}.${ext}`;
}
