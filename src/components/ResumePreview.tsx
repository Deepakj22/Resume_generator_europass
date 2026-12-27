import React, { useState } from 'react';
import { User } from 'lucide-react';
import { ACCENT_PALETTES, formatDateRange, formatMonthYear } from '../data/europeanGuides';
import { AccentPalette, ResumeData } from '../types/resume';

interface ResumePreviewProps {
  data: ResumeData;
  id?: string;
  className?: string;
}

function EuStarsMark({ color }: { color: string }) {
  const stars = Array.from({ length: 12 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 12 - Math.PI / 2;
    const cx = 22 + Math.cos(angle) * 16;
    const cy = 22 + Math.sin(angle) * 16;
    return <circle key={i} cx={cx} cy={cy} r={1.85} fill={color} />;
  });
  return (
    <div className="flex flex-col items-center shrink-0 select-none">
      <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
        {stars}
      </svg>
      <span
        className="text-[11px] font-bold tracking-tight leading-none -mt-0.5"
        style={{ color, fontFamily: 'var(--font-display)' }}
      >
        europass
      </span>
    </div>
  );
}

function Portrait({
  url,
  name,
  className,
  borderColor,
}: {
  url: string;
  name: string;
  className: string;
  borderColor?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-slate-100 text-slate-400 shrink-0`}
        style={borderColor ? { border: `1px solid ${borderColor}` } : undefined}
        aria-label={name || 'Profile portrait placeholder'}
      >
        <User className="w-8 h-8 stroke-[1.5]" />
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={`${name || 'Candidate'} portrait`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover object-top shrink-0`}
      style={borderColor ? { border: `1px solid ${borderColor}` } : undefined}
    />
  );
}

function fullName(data: ResumeData): string {
  return [data.personal.firstName, data.personal.lastName].filter(Boolean).join(' ') || 'Your Name';
}

function fullAddress(data: ResumeData): string {
  const postalCity = [data.personal.postalCode, data.personal.city].filter(Boolean).join(' ');
  return [data.personal.streetAddress, postalCity, data.personal.country].filter(Boolean).join(', ');
}

function CefrMatrix({ data, palette }: { data: ResumeData; palette: AccentPalette }) {
  if (!data.languages.length) return null;
  return (
    <div className="mt-2">
      <div className="overflow-hidden border" style={{ borderColor: palette.border }}>
        <table className="w-full border-collapse text-[10px]">
          <thead>
            <tr style={{ backgroundColor: palette.tint, color: palette.primary }}>
              <th className="py-1 px-2 text-left font-semibold border-b" style={{ borderColor: palette.border }} rowSpan={2}>
                Language
              </th>
              <th
                className="py-1 px-1 text-center font-semibold border-b border-l text-[9px] tracking-wide"
                style={{ borderColor: palette.border }}
                colSpan={2}
              >
                Understanding
              </th>
              <th
                className="py-1 px-1 text-center font-semibold border-b border-l text-[9px] tracking-wide"
                style={{ borderColor: palette.border }}
                colSpan={2}
              >
                Speaking
              </th>
              <th
                className="py-1 px-1 text-center font-semibold border-b border-l text-[9px] tracking-wide"
                style={{ borderColor: palette.border }}
              >
                Writing
              </th>
            </tr>
            <tr className="bg-slate-50 text-slate-600 text-[9px]">
              <th className="py-1 px-1 text-center font-medium border-b border-l" style={{ borderColor: palette.border }}>
                Listening
              </th>
              <th className="py-1 px-1 text-center font-medium border-b border-l" style={{ borderColor: palette.border }}>
                Reading
              </th>
              <th className="py-1 px-1 text-center font-medium border-b border-l" style={{ borderColor: palette.border }}>
                Spoken inter.
              </th>
              <th className="py-1 px-1 text-center font-medium border-b border-l" style={{ borderColor: palette.border }}>
                Spoken prod.
              </th>
              <th className="py-1 px-1 text-center font-medium border-b border-l" style={{ borderColor: palette.border }}>
                Writing
              </th>
            </tr>
          </thead>
          <tbody>
            {data.languages.map((lang) => (
              <React.Fragment key={lang.id}>
                <tr className="border-t border-slate-200">
                  <td className="py-1.5 px-2 font-semibold text-slate-900">{lang.language || 'Language'}</td>
                  <td className="py-1.5 px-1 text-center font-semibold tabular-nums border-l border-slate-200" style={{ color: palette.primary }}>
                    {lang.listening}
                  </td>
                  <td className="py-1.5 px-1 text-center font-semibold tabular-nums border-l border-slate-200" style={{ color: palette.primary }}>
                    {lang.reading}
                  </td>
                  <td className="py-1.5 px-1 text-center font-semibold tabular-nums border-l border-slate-200" style={{ color: palette.primary }}>
                    {lang.spokenInteraction}
                  </td>
                  <td className="py-1.5 px-1 text-center font-semibold tabular-nums border-l border-slate-200" style={{ color: palette.primary }}>
                    {lang.spokenProduction}
                  </td>
                  <td className="py-1.5 px-1 text-center font-semibold tabular-nums border-l border-slate-200" style={{ color: palette.primary }}>
                    {lang.writing}
                  </td>
                </tr>
                {lang.certificate && (
                  <tr className="bg-slate-50/70">
                    <td colSpan={6} className="py-1 px-2 text-[9px] text-slate-500 italic">
                      Certificate: {lang.certificate}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1.5 text-[8.5px] text-slate-500 leading-snug">
        Levels: A1/A2 Basic user · B1/B2 Independent user · C1/C2 Proficient user (Common European Framework of Reference for Languages)
      </p>
    </div>
  );
}

function SignatureGdprFooter({ data }: { data: ResumeData }) {
  const showSig = data.visibility.signature && (data.signatureCity || data.signatureDate);
  const showGdpr = data.visibility.gdprConsent && data.gdprClause;
  if (!showSig && !showGdpr) return null;

  return (
    <div className="mt-6 space-y-3">
      {showSig && (
        <div className="pt-2">
          <p className="text-[10.5px] text-slate-700">
            {[data.signatureCity, data.signatureDate].filter(Boolean).join(', ')}
          </p>
          <div className="mt-7 w-44 border-b border-slate-400" />
          <p className="mt-1 text-[9.5px] italic text-slate-500">{fullName(data)}</p>
        </div>
      )}
      {showGdpr && (
        <p className="pt-2 border-t border-slate-200 text-[9px] italic text-slate-500 leading-relaxed">
          {data.gdprClause}
        </p>
      )}
    </div>
  );
}

function EuropassTemplate({ data, palette }: { data: ResumeData; palette: AccentPalette }) {
  const name = fullName(data);
  const address = fullAddress(data);
  const contactItems = [data.personal.email, data.personal.phone, address].filter(Boolean);
  const links = [data.personal.linkedin, data.personal.github, data.personal.website].filter(Boolean);
  const metaBits = [
    data.visibility.dateOfBirth && data.personal.dateOfBirth ? `Date of birth: ${data.personal.dateOfBirth}` : '',
    data.visibility.nationality && data.personal.nationality ? `Nationality: ${data.personal.nationality}` : '',
    data.visibility.gender && data.personal.gender ? `Gender: ${data.personal.gender}` : '',
    data.visibility.drivingLicense && data.personal.drivingLicense ? `Driving licence: ${data.personal.drivingLicense}` : '',
  ].filter(Boolean);

  const SectionRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <section className="grid grid-cols-[148px_1fr] gap-5 mt-5">
      <div className="text-right pt-[2px]">
        <h2
          className="text-[10px] font-bold tracking-[0.06em] uppercase leading-tight"
          style={{ color: palette.primary }}
        >
          {label}
        </h2>
      </div>
      <div className="min-w-0">
        <div className="border-t pt-2.5" style={{ borderColor: palette.border }}>
          {children}
        </div>
      </div>
    </section>
  );

  return (
    <div className="flex flex-col min-h-[1123px] bg-white text-slate-900">
      {/* Official EU top bar */}
      <div className="h-2.5 w-full" style={{ backgroundColor: palette.primary }} />

      {/* Header band */}
      <header
        className="px-11 py-7 border-b flex items-start justify-between gap-6"
        style={{ backgroundColor: palette.tint, borderColor: palette.border }}
      >
        <div className="flex items-start gap-5 min-w-0 flex-1">
          {data.visibility.photo && (
            <Portrait
              url={data.personal.photoUrl}
              name={name}
              className="w-[88px] h-[88px] rounded-[4px]"
              borderColor={palette.border}
            />
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-[26px] font-bold leading-tight tracking-tight" style={{ color: palette.primaryDark }}>
              {name}
            </h1>
            {data.personal.jobTitle && (
              <p className="text-[12.5px] font-semibold mt-0.5" style={{ color: palette.primary }}>
                {data.personal.jobTitle}
              </p>
            )}
            {contactItems.length > 0 && (
              <p className="mt-2.5 text-[10.5px] text-slate-600 leading-relaxed">
                {contactItems.join('  ·  ')}
              </p>
            )}
            {metaBits.length > 0 && (
              <p className="mt-1 text-[9.5px] text-slate-500 leading-relaxed">
                {metaBits.join('  ·  ')}
              </p>
            )}
            {links.length > 0 && (
              <p className="mt-1 text-[9.5px] font-medium leading-relaxed" style={{ color: palette.primary }}>
                {links.join('  ·  ')}
              </p>
            )}
          </div>
        </div>
        {data.showEuropassMark && <EuStarsMark color={palette.primary} />}
      </header>

      {/* Body */}
      <div className="px-11 pt-2 pb-10 flex-1">
        {data.visibility.summary && data.summary.trim() && (
          <SectionRow label="About me">
            <p className="text-[11px] text-slate-700 leading-[1.6]">{data.summary}</p>
          </SectionRow>
        )}

        {data.visibility.experience && data.experience.length > 0 && (
          <section className="mt-5">
            <div className="grid grid-cols-[148px_1fr] gap-5">
              <div className="text-right pt-[2px]">
                <h2 className="text-[10px] font-bold tracking-[0.06em] uppercase" style={{ color: palette.primary }}>
                  Work experience
                </h2>
              </div>
              <div className="border-t pt-1" style={{ borderColor: palette.border }} />
            </div>
            <div className="space-y-4 mt-1">
              {data.experience.map((exp) => (
                <div key={exp.id} className="grid grid-cols-[148px_1fr] gap-5">
                  <div className="text-right text-[10px] text-slate-500 leading-snug pt-0.5 tabular-nums">
                    <div>{formatDateRange(exp.startDate, exp.endDate, exp.current, data.targetCountry)}</div>
                    <div className="text-[9.5px] text-slate-400">
                      {[exp.city, exp.country].filter(Boolean).join(', ')}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[12px] font-bold text-slate-900 leading-snug">{exp.role || 'Role Title'}</h3>
                    <p className="text-[10.5px] font-semibold mt-0.5" style={{ color: palette.primary }}>
                      {[exp.employer, exp.department].filter(Boolean).join(' · ')}
                    </p>
                    {exp.description && (
                      <p className="text-[10.5px] text-slate-600 mt-1.5 leading-[1.55]">{exp.description}</p>
                    )}
                    {exp.highlights.filter((h) => h.trim()).length > 0 && (
                      <ul className="mt-1.5 space-y-1 text-[10.5px] text-slate-800 leading-[1.5] list-disc pl-4">
                        {exp.highlights
                          .filter((h) => h.trim())
                          .map((bullet, idx) => (
                            <li key={idx}>{bullet}</li>
                          ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.visibility.education && data.education.length > 0 && (
          <section className="mt-5">
            <div className="grid grid-cols-[148px_1fr] gap-5">
              <div className="text-right pt-[2px]">
                <h2 className="text-[10px] font-bold tracking-[0.06em] uppercase" style={{ color: palette.primary }}>
                  Education &amp; training
                </h2>
              </div>
              <div className="border-t pt-1" style={{ borderColor: palette.border }} />
            </div>
            <div className="space-y-3.5 mt-1">
              {data.education.map((edu) => (
                <div key={edu.id} className="grid grid-cols-[148px_1fr] gap-5">
                  <div className="text-right text-[10px] text-slate-500 leading-snug pt-0.5 tabular-nums">
                    <div>{formatDateRange(edu.startDate, edu.endDate, edu.current, data.targetCountry)}</div>
                    {edu.eqfLevel && (
                      <div className="text-[9.5px] font-semibold mt-0.5" style={{ color: palette.primary }}>
                        {edu.eqfLevel}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[11.5px] font-bold text-slate-900 leading-snug">{edu.qualification || 'Qualification'}</h3>
                    <p className="text-[10.5px] font-semibold mt-0.5" style={{ color: palette.primary }}>
                      {[edu.institution, [edu.city, edu.country].filter(Boolean).join(', ')].filter(Boolean).join(' · ')}
                    </p>
                    {(edu.fieldOfStudy || edu.grade) && (
                      <p className="text-[10px] text-slate-600 mt-0.5">
                        {[edu.fieldOfStudy ? `Field of study: ${edu.fieldOfStudy}` : '', edu.grade ? `Final grade: ${edu.grade}` : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                    {edu.thesis && <p className="text-[9.5px] text-slate-500 italic mt-0.5">Thesis: {edu.thesis}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.visibility.languages && (data.motherTongues.length > 0 || data.languages.length > 0) && (
          <SectionRow label="Language skills">
            {data.motherTongues.length > 0 && (
              <p className="text-[10.5px] text-slate-800 mb-2">
                <span className="font-semibold text-slate-600">Mother tongue(s): </span>
                {data.motherTongues.join(', ')}
              </p>
            )}
            <CefrMatrix data={data} palette={palette} />
          </SectionRow>
        )}

        {data.visibility.skills && data.skillGroups.length > 0 && (
          <SectionRow label="Digital skills">
            <div className="space-y-1.5">
              {data.skillGroups.map((g) => (
                <p key={g.id} className="text-[10.5px] text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">{g.category}: </span>
                  {g.skills.join(' · ')}
                </p>
              ))}
            </div>
          </SectionRow>
        )}

        {data.visibility.projects && data.projects.length > 0 && (
          <SectionRow label="Projects">
            <div className="space-y-2.5">
              {data.projects.map((p) => (
                <div key={p.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11px] font-bold text-slate-900">
                      {[p.name, p.role].filter(Boolean).join(' · ')}
                    </h3>
                    {p.date && <span className="text-[9.5px] text-slate-500 tabular-nums shrink-0">{p.date}</span>}
                  </div>
                  {p.description && <p className="text-[10px] text-slate-600 mt-0.5 leading-relaxed">{p.description}</p>}
                  {p.url && <p className="text-[9.5px] mt-0.5" style={{ color: palette.primary }}>{p.url}</p>}
                </div>
              ))}
            </div>
          </SectionRow>
        )}

        {data.visibility.certifications && data.certifications.length > 0 && (
          <SectionRow label="Certifications">
            <div className="space-y-1.5">
              {data.certifications.map((c) => (
                <div key={c.id} className="flex items-baseline justify-between gap-3 text-[10.5px]">
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-900">{c.name}</span>
                    <span className="text-slate-600">
                      {[c.issuer, c.credentialId ? `ID: ${c.credentialId}` : ''].filter(Boolean).length > 0
                        ? ` — ${[c.issuer, c.credentialId ? `ID: ${c.credentialId}` : ''].filter(Boolean).join(' · ')}`
                        : ''}
                    </span>
                  </div>
                  <span className="text-[9.5px] text-slate-500 tabular-nums shrink-0">
                    {formatMonthYear(c.date, data.targetCountry)}
                  </span>
                </div>
              ))}
            </div>
          </SectionRow>
        )}

        {data.visibility.awards && data.awards.length > 0 && (
          <SectionRow label="Honours & awards">
            <div className="space-y-1.5">
              {data.awards.map((a) => (
                <div key={a.id} className="text-[10.5px]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {[a.title, a.issuer].filter(Boolean).join(' · ')}
                    </span>
                    <span className="text-[9.5px] text-slate-500 tabular-nums shrink-0">{a.date}</span>
                  </div>
                  {a.description && <p className="text-[10px] text-slate-600">{a.description}</p>}
                </div>
              ))}
            </div>
          </SectionRow>
        )}

        {data.visibility.volunteering && data.volunteering.length > 0 && (
          <SectionRow label="Volunteering">
            <div className="space-y-2">
              {data.volunteering.map((v) => (
                <div key={v.id} className="text-[10.5px]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {[v.role, v.organisation].filter(Boolean).join(' · ')}
                    </span>
                    <span className="text-[9.5px] text-slate-500 tabular-nums shrink-0">
                      {formatDateRange(v.startDate, v.endDate, v.current, data.targetCountry)}
                    </span>
                  </div>
                  {v.description && <p className="text-[10px] text-slate-600 mt-0.5">{v.description}</p>}
                </div>
              ))}
            </div>
          </SectionRow>
        )}

        {data.visibility.publications && data.publications.length > 0 && (
          <SectionRow label="Publications">
            <div className="space-y-1.5">
              {data.publications.map((pub) => (
                <div key={pub.id} className="text-[10.5px]">
                  <span className="font-semibold text-slate-900">{pub.title}</span>
                  {pub.publisher && <span className="text-slate-600 italic"> — {pub.publisher}</span>}
                  {pub.date && <span className="text-slate-500 text-[9.5px] tabular-nums"> ({pub.date})</span>}
                </div>
              ))}
            </div>
          </SectionRow>
        )}

        {data.visibility.references && data.references.length > 0 && (
          <SectionRow label="References">
            <div className="grid grid-cols-2 gap-3 text-[10px]">
              {data.references.map((r) => (
                <div key={r.id}>
                  <p className="font-semibold text-slate-900">{r.name}</p>
                  <p className="text-slate-600">{[r.role, r.organisation].filter(Boolean).join(', ')}</p>
                  <p className="text-slate-500">{[r.email, r.phone].filter(Boolean).join(' · ')}</p>
                </div>
              ))}
            </div>
          </SectionRow>
        )}

        <div className="grid grid-cols-[148px_1fr] gap-5">
          <div />
          <div>
            <SignatureGdprFooter data={data} />
          </div>
        </div>
      </div>

      {/* Subtle EU footer */}
      <footer className="px-11 py-3 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400">
        <span>{data.showEuropassMark ? 'Europass format · europass.europa.eu' : name}</span>
        <span>A4</span>
      </footer>
    </div>
  );
}

function ExecutiveTemplate({ data, palette }: { data: ResumeData; palette: AccentPalette }) {
  const name = fullName(data);
  const address = fullAddress(data);
  const contactLines = [
    data.personal.email,
    data.personal.phone,
    address,
    data.personal.linkedin,
    data.personal.github,
    data.personal.website,
    data.visibility.dateOfBirth && data.personal.dateOfBirth ? `DOB: ${data.personal.dateOfBirth}` : '',
    data.visibility.nationality && data.personal.nationality ? data.personal.nationality : '',
    data.visibility.drivingLicense && data.personal.drivingLicense ? `Driving licence: ${data.personal.drivingLicense}` : '',
  ].filter(Boolean);

  return (
    <div className="grid grid-cols-[248px_1fr] min-h-[1123px] bg-white text-slate-900">
      {/* Left accent rail */}
      <aside className="px-7 py-9 text-white flex flex-col gap-6" style={{ backgroundColor: palette.primaryDark }}>
        {data.visibility.photo && (
          <Portrait
            url={data.personal.photoUrl}
            name={name}
            className="w-28 h-28 rounded-full self-center border-2 border-white/25"
          />
        )}
        <div>
          <h1 className="text-[22px] font-bold leading-tight tracking-tight">{name}</h1>
          {data.personal.jobTitle && (
            <p className="text-[11px] mt-1.5 leading-snug" style={{ color: palette.railText }}>
              {data.personal.jobTitle}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <h2 className="text-[9.5px] font-bold tracking-[0.08em] uppercase pb-1.5 border-b border-white/20">
            Contact
          </h2>
          <div className="space-y-1.5 text-[10px] leading-snug break-words" style={{ color: palette.railText }}>
            {contactLines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </div>

        {data.visibility.languages && (data.motherTongues.length > 0 || data.languages.length > 0) && (
          <div className="space-y-2">
            <h2 className="text-[9.5px] font-bold tracking-[0.08em] uppercase pb-1.5 border-b border-white/20">
              Languages
            </h2>
            {data.motherTongues.length > 0 && (
              <div className="text-[10px]">
                <p className="font-semibold text-white">Mother tongue(s)</p>
                <p style={{ color: palette.railText }}>{data.motherTongues.join(', ')}</p>
              </div>
            )}
            <div className="space-y-1.5">
              {data.languages.map((lang) => (
                <div key={lang.id} className="text-[10px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">{lang.language}</span>
                    <span className="text-[9.5px] tabular-nums" style={{ color: palette.railText }}>
                      {lang.spokenInteraction}/{lang.writing}
                    </span>
                  </div>
                  {lang.certificate && (
                    <p className="text-[9px] italic opacity-80" style={{ color: palette.railText }}>
                      {lang.certificate}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {data.visibility.skills && data.skillGroups.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-[9.5px] font-bold tracking-[0.08em] uppercase pb-1.5 border-b border-white/20">
              Core skills
            </h2>
            {data.skillGroups.map((g) => (
              <div key={g.id} className="text-[10px]">
                <p className="font-semibold text-white">{g.category}</p>
                <p className="leading-relaxed mt-0.5" style={{ color: palette.railText }}>
                  {g.skills.join(', ')}
                </p>
              </div>
            ))}
          </div>
        )}
      </aside>

      {/* Main canvas */}
      <main className="px-10 py-9 flex flex-col gap-6">
        {data.visibility.summary && data.summary.trim() && (
          <section>
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1.5 border-b" style={{ color: palette.primary, borderColor: palette.border }}>
              Profile
            </h2>
            <p className="mt-2.5 text-[11px] text-slate-700 leading-[1.6]">{data.summary}</p>
          </section>
        )}

        {data.visibility.experience && data.experience.length > 0 && (
          <section>
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1.5 border-b" style={{ color: palette.primary, borderColor: palette.border }}>
              Experience
            </h2>
            <div className="mt-3 space-y-4">
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[12px] font-bold text-slate-900">{exp.role}</h3>
                    <span className="text-[9.5px] text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                      {formatDateRange(exp.startDate, exp.endDate, exp.current, data.targetCountry)}
                    </span>
                  </div>
                  <p className="text-[10.5px] font-semibold mt-0.5" style={{ color: palette.primary }}>
                    {[exp.employer, [exp.city, exp.country].filter(Boolean).join(', ')].filter(Boolean).join(' · ')}
                  </p>
                  {exp.description && <p className="text-[10.5px] text-slate-600 mt-1 leading-relaxed">{exp.description}</p>}
                  {exp.highlights.filter((h) => h.trim()).length > 0 && (
                    <ul className="mt-1.5 space-y-1 text-[10.5px] text-slate-800 list-disc pl-4 leading-[1.5]">
                      {exp.highlights
                        .filter((h) => h.trim())
                        .map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.visibility.education && data.education.length > 0 && (
          <section>
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1.5 border-b" style={{ color: palette.primary, borderColor: palette.border }}>
              Education
            </h2>
            <div className="mt-3 space-y-3">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[11.5px] font-bold text-slate-900">{edu.qualification}</h3>
                    <span className="text-[9.5px] text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                      {formatDateRange(edu.startDate, edu.endDate, edu.current, data.targetCountry)}
                    </span>
                  </div>
                  <p className="text-[10.5px] font-semibold" style={{ color: palette.primary }}>
                    {[edu.institution, [edu.city, edu.country].filter(Boolean).join(', '), edu.eqfLevel].filter(Boolean).join(' · ')}
                  </p>
                  {(edu.fieldOfStudy || edu.grade) && (
                    <p className="text-[10px] text-slate-600 mt-0.5">
                      {[edu.fieldOfStudy, edu.grade].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.visibility.projects && data.projects.length > 0 && (
          <section>
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1.5 border-b" style={{ color: palette.primary, borderColor: palette.border }}>
              Selected Projects
            </h2>
            <div className="mt-2.5 space-y-2">
              {data.projects.map((p) => (
                <div key={p.id}>
                  <p className="text-[10.5px] font-semibold text-slate-900">
                    {[p.name, p.date].filter(Boolean).join(' · ')}
                  </p>
                  {p.description && <p className="text-[10px] text-slate-600">{p.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.visibility.certifications && data.certifications.length > 0 && (
          <section>
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1.5 border-b" style={{ color: palette.primary, borderColor: palette.border }}>
              Certifications
            </h2>
            <div className="mt-2.5 space-y-1.5 text-[10.5px]">
              {data.certifications.map((c) => (
                <div key={c.id} className="flex justify-between gap-2">
                  <span className="text-slate-900 font-medium">{c.name}</span>
                  <span className="text-slate-500 text-[9.5px] tabular-nums shrink-0">{formatMonthYear(c.date, data.targetCountry)}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <SignatureGdprFooter data={data} />
      </main>
    </div>
  );
}

function SingleOrTabularTemplate({ data, palette }: { data: ResumeData; palette: AccentPalette }) {
  const isLebenslauf = data.template === 'lebenslauf';
  const isSwiss = data.template === 'swiss';
  const showPhoto = data.visibility.photo && data.template !== 'nordic';
  const name = fullName(data);
  const contact = [
    data.personal.email,
    data.personal.phone,
    fullAddress(data),
    data.personal.linkedin,
    data.personal.website,
  ].filter(Boolean);
  const personalMeta = [
    data.visibility.dateOfBirth && data.personal.dateOfBirth ? `Born: ${data.personal.dateOfBirth}` : '',
    data.visibility.nationality && data.personal.nationality ? `Nationality: ${data.personal.nationality}` : '',
    data.visibility.drivingLicense && data.personal.drivingLicense ? `Driving licence: ${data.personal.drivingLicense}` : '',
  ].filter(Boolean);

  return (
    <div className="flex flex-col min-h-[1123px] bg-white text-slate-900">
      {isSwiss && <div className="h-1.5 w-full" style={{ backgroundColor: palette.primary }} />}
      <div className="px-12 py-10 flex-1">
        <header
          className="flex items-start justify-between gap-6 pb-6 border-b"
          style={{ borderColor: isSwiss ? palette.primary : '#CBD5E1', borderBottomWidth: isSwiss ? 2 : 1 }}
        >
          <div className="min-w-0 flex-1">
            {isLebenslauf && (
              <p className="text-[9.5px] font-bold tracking-[0.12em] uppercase mb-1" style={{ color: palette.primary }}>
                Lebenslauf
              </p>
            )}
            <h1 className="text-[28px] font-bold tracking-tight leading-tight text-slate-950">{name}</h1>
            {data.personal.jobTitle && (
              <p className="text-[13px] font-semibold mt-1" style={{ color: palette.primary }}>
                {data.personal.jobTitle}
              </p>
            )}
            {contact.length > 0 && (
              <p className="text-[10.5px] text-slate-600 mt-3 leading-relaxed">{contact.join('  ·  ')}</p>
            )}
            {personalMeta.length > 0 && (
              <p className="text-[9.5px] text-slate-500 mt-1">{personalMeta.join('  ·  ')}</p>
            )}
          </div>
          {showPhoto && (
            <Portrait
              url={data.personal.photoUrl}
              name={name}
              className={`w-[88px] h-[104px] ${isSwiss ? 'rounded-[2px]' : 'rounded-[4px]'}`}
              borderColor="#CBD5E1"
            />
          )}
        </header>

        <div className="space-y-6 mt-6">
          {data.visibility.summary && data.summary.trim() && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1 border-b border-slate-200" style={{ color: palette.primary }}>
                Profile
              </h2>
              <p className="mt-2.5 text-[11px] text-slate-700 leading-[1.65]">{data.summary}</p>
            </section>
          )}

          {data.visibility.experience && data.experience.length > 0 && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1 border-b border-slate-200" style={{ color: palette.primary }}>
                Work Experience
              </h2>
              <div className="mt-3 space-y-4">
                {data.experience.map((exp) => (
                  <div
                    key={exp.id}
                    className={isLebenslauf ? 'grid grid-cols-[140px_1fr] gap-5' : ''}
                  >
                    {isLebenslauf && (
                      <div className="text-[10px] text-slate-500 tabular-nums pt-0.5 leading-snug">
                        <div>{formatDateRange(exp.startDate, exp.endDate, exp.current, data.targetCountry)}</div>
                        <div className="text-[9.5px] text-slate-400">{[exp.city, exp.country].filter(Boolean).join(', ')}</div>
                      </div>
                    )}
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[12px] font-bold text-slate-900">{exp.role}</h3>
                        {!isLebenslauf && (
                          <span className="text-[10px] text-slate-500 tabular-nums shrink-0">
                            {formatDateRange(exp.startDate, exp.endDate, exp.current, data.targetCountry)}
                          </span>
                        )}
                      </div>
                      <p className="text-[10.5px] font-semibold mt-0.5" style={{ color: palette.primary }}>
                        {[exp.employer, !isLebenslauf ? [exp.city, exp.country].filter(Boolean).join(', ') : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      {exp.description && <p className="text-[10.5px] text-slate-600 mt-1 leading-relaxed">{exp.description}</p>}
                      {exp.highlights.filter((h) => h.trim()).length > 0 && (
                        <ul className="mt-1.5 space-y-1 text-[10.5px] text-slate-800 list-disc pl-4 leading-[1.5]">
                          {exp.highlights
                            .filter((h) => h.trim())
                            .map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.visibility.education && data.education.length > 0 && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1 border-b border-slate-200" style={{ color: palette.primary }}>
                Education
              </h2>
              <div className="mt-3 space-y-3">
                {data.education.map((edu) => (
                  <div
                    key={edu.id}
                    className={isLebenslauf ? 'grid grid-cols-[140px_1fr] gap-5' : ''}
                  >
                    {isLebenslauf && (
                      <div className="text-[10px] text-slate-500 tabular-nums pt-0.5 leading-snug">
                        <div>{formatDateRange(edu.startDate, edu.endDate, edu.current, data.targetCountry)}</div>
                        {edu.eqfLevel && <div className="font-semibold" style={{ color: palette.primary }}>{edu.eqfLevel}</div>}
                      </div>
                    )}
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[11.5px] font-bold text-slate-900">{edu.qualification}</h3>
                        {!isLebenslauf && (
                          <span className="text-[10px] text-slate-500 tabular-nums shrink-0">
                            {formatDateRange(edu.startDate, edu.endDate, edu.current, data.targetCountry)}
                          </span>
                        )}
                      </div>
                      <p className="text-[10.5px] font-semibold" style={{ color: palette.primary }}>
                        {[edu.institution, [edu.city, edu.country].filter(Boolean).join(', '), !isLebenslauf ? edu.eqfLevel : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      {(edu.fieldOfStudy || edu.grade) && (
                        <p className="text-[10px] text-slate-600 mt-0.5">
                          {[edu.fieldOfStudy, edu.grade].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.visibility.languages && (data.motherTongues.length > 0 || data.languages.length > 0) && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1 border-b border-slate-200" style={{ color: palette.primary }}>
                Languages (CEFR)
              </h2>
              {data.motherTongues.length > 0 && (
                <p className="mt-2.5 text-[10.5px] text-slate-800">
                  <span className="font-semibold text-slate-600">Mother tongue(s): </span>
                  {data.motherTongues.join(', ')}
                </p>
              )}
              <CefrMatrix data={data} palette={palette} />
            </section>
          )}

          {data.visibility.skills && data.skillGroups.length > 0 && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1 border-b border-slate-200" style={{ color: palette.primary }}>
                Skills &amp; Competencies
              </h2>
              <div className={`mt-2.5 gap-3 ${isSwiss ? 'grid grid-cols-2' : 'space-y-1.5'}`}>
                {data.skillGroups.map((g) => (
                  <p key={g.id} className="text-[10.5px] text-slate-700 leading-relaxed">
                    <span className="font-semibold text-slate-900">{g.category}: </span>
                    {g.skills.join(' · ')}
                  </p>
                ))}
              </div>
            </section>
          )}

          {data.visibility.projects && data.projects.length > 0 && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1 border-b border-slate-200" style={{ color: palette.primary }}>
                Selected Projects
              </h2>
              <div className="mt-2.5 space-y-2">
                {data.projects.map((p) => (
                  <div key={p.id} className="text-[10.5px]">
                    <span className="font-semibold text-slate-900">{[p.name, p.role, p.date].filter(Boolean).join(' · ')}</span>
                    {p.description && <p className="text-[10px] text-slate-600">{p.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.visibility.certifications && data.certifications.length > 0 && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1 border-b border-slate-200" style={{ color: palette.primary }}>
                Certifications
              </h2>
              <div className="mt-2.5 space-y-1.5 text-[10.5px]">
                {data.certifications.map((c) => (
                  <div key={c.id} className="flex justify-between gap-2">
                    <span>
                      <strong className="text-slate-900">{c.name}</strong>
                      {c.issuer && <span className="text-slate-600"> — {c.issuer}</span>}
                    </span>
                    <span className="text-slate-500 text-[9.5px] tabular-nums shrink-0">{formatMonthYear(c.date, data.targetCountry)}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.visibility.awards && data.awards.length > 0 && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.08em] pb-1 border-b border-slate-200" style={{ color: palette.primary }}>
                Honours &amp; Awards
              </h2>
              <div className="mt-2.5 space-y-1.5 text-[10.5px]">
                {data.awards.map((a) => (
                  <div key={a.id}>
                    <span className="font-semibold text-slate-900">{[a.title, a.issuer, a.date].filter(Boolean).join(' · ')}</span>
                    {a.description && <p className="text-[10px] text-slate-600">{a.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <SignatureGdprFooter data={data} />
        </div>
      </div>
    </div>
  );
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ data, id, className = '' }) => {
  const palette = ACCENT_PALETTES[data.accent] ?? ACCENT_PALETTES['eu-cobalt'];
  const fontFamily = data.font === 'serif' ? 'var(--font-serif)' : 'var(--font-sans)';

  return (
    <div
      id={id}
      className={`w-[794px] min-h-[1123px] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.08)] border border-slate-200/80 overflow-hidden ${className}`}
      style={{ fontFamily }}
    >
      {data.template === 'europass' && <EuropassTemplate data={data} palette={palette} />}
      {data.template === 'executive' && <ExecutiveTemplate data={data} palette={palette} />}
      {(data.template === 'lebenslauf' || data.template === 'swiss' || data.template === 'nordic') && (
        <SingleOrTabularTemplate data={data} palette={palette} />
      )}
    </div>
  );
};
