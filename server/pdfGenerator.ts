import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import type { ResumeData, AccentPaletteId } from '../src/types/resume.ts';

interface Palette {
  primary: string;
  primaryDark: string;
  tint: string;
  border: string;
  railText: string;
}

const PALETTES: Record<AccentPaletteId, Palette> = {
  'eu-cobalt': {
    primary: '#0E4194',
    primaryDark: '#0A2E6A',
    tint: '#EEF3FB',
    border: '#C9D8F0',
    railText: '#E2ECFF',
  },
  'prussian-slate': {
    primary: '#1E3A5F',
    primaryDark: '#142842',
    tint: '#F0F4F8',
    border: '#CBD6E2',
    railText: '#DCE6F1',
  },
  'alpine-pine': {
    primary: '#1F4D3F',
    primaryDark: '#15362C',
    tint: '#EFF5F2',
    border: '#C6DBD2',
    railText: '#DCEAE4',
  },
  bordeaux: {
    primary: '#6E2434',
    primaryDark: '#4F1824',
    tint: '#F8F0F2',
    border: '#E3CBD0',
    railText: '#F3DDE2',
  },
  graphite: {
    primary: '#1F2937',
    primaryDark: '#111827',
    tint: '#F3F4F6',
    border: '#D1D5DB',
    railText: '#E5E7EB',
  },
};

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const INK = '#0F172A';
const MUTED = '#475569';
const SUBTLE = '#64748B';
const RULE = '#CBD5E1';

function registerUnicodeFonts(doc: PDFKit.PDFDocument, useSerif: boolean) {
  const candidates = useSerif
    ? {
        regular: '/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf',
        bold: '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf',
        italic: '/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf',
      }
    : {
        regular: '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
        bold: '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
        italic: '/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf',
      };

  const fallback = {
    regular: '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    bold: '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    italic: '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
  };

  const regular = fs.existsSync(candidates.regular)
    ? candidates.regular
    : fs.existsSync(fallback.regular)
      ? fallback.regular
      : null;
  const bold = fs.existsSync(candidates.bold)
    ? candidates.bold
    : fs.existsSync(fallback.bold)
      ? fallback.bold
      : regular;
  const italic = fs.existsSync(candidates.italic)
    ? candidates.italic
    : regular;

  if (regular && bold && italic) {
    doc.registerFont('Body', regular);
    doc.registerFont('BodyBold', bold);
    doc.registerFont('BodyItalic', italic);
    return { body: 'Body', bold: 'BodyBold', italic: 'BodyItalic' };
  }

  return useSerif
    ? { body: 'Times-Roman', bold: 'Times-Bold', italic: 'Times-Italic' }
    : { body: 'Helvetica', bold: 'Helvetica-Bold', italic: 'Helvetica-Oblique' };
}

function fmtMonth(value: string, countryCode: string): string {
  if (!value) return '';
  const m = value.match(/^(\d{4})-(\d{2})$/);
  if (!m) return value;
  const [, year, month] = m;
  if (countryCode === 'SE') return `${year}-${month}`;
  if (countryCode === 'GB') {
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${names[parseInt(month, 10) - 1] ?? month} ${year}`;
  }
  return `${month}/${year}`;
}

function fmtRange(start: string, end: string, current: boolean, code: string): string {
  const s = fmtMonth(start, code);
  const e = current ? 'Present' : fmtMonth(end, code);
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

function resolvePhotoBuffer(photoUrl: string): Buffer | null {
  if (!photoUrl || typeof photoUrl !== 'string') return null;

  // Accept validated base64 image data URIs (JPEG / PNG)
  const dataUriMatch = photoUrl.match(/^data:image\/(png|jpe?g);base64,([A-Za-z0-9+/=]+)$/);
  if (dataUriMatch) {
    try {
      const buf = Buffer.from(dataUriMatch[2], 'base64');
      if (buf.length > 0 && buf.length < 6 * 1024 * 1024) return buf;
    } catch {
      return null;
    }
  }

  // Safely resolve local generated assets under /src/assets/images/
  if (photoUrl.startsWith('/src/assets/images/')) {
    const imagesRoot = path.resolve(process.cwd(), 'src', 'assets', 'images');
    const rel = photoUrl.slice('/src/assets/images/'.length);
    const resolved = path.resolve(imagesRoot, rel);
    if (resolved.startsWith(imagesRoot + path.sep) && fs.existsSync(resolved)) {
      try {
        return fs.readFileSync(resolved);
      } catch {
        return null;
      }
    }
  }

  return null;
}

function safeText(v: unknown, maxLen = 4000): string {
  if (typeof v !== 'string') return '';
  return v.slice(0, maxLen).trim();
}

function fullName(cv: ResumeData): string {
  return [safeText(cv.personal.firstName, 120), safeText(cv.personal.lastName, 120)]
    .filter(Boolean)
    .join(' ') || 'Your Name';
}

function locationLine(cv: ResumeData): string {
  const addr = [safeText(cv.personal.streetAddress, 200), [safeText(cv.personal.postalCode, 40), safeText(cv.personal.city, 120)].filter(Boolean).join(' '), safeText(cv.personal.country, 120)]
    .filter(Boolean)
    .join(', ');
  return addr;
}

function shortLocation(city?: string, country?: string): string {
  return [safeText(city, 120), safeText(country, 120)].filter(Boolean).join(', ');
}

function drawRoundedPhoto(
  doc: PDFKit.PDFDocument,
  buf: Buffer | null,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  borderColor?: string
) {
  if (!buf) return;
  try {
    doc.save();
    doc.roundedRect(x, y, w, h, radius).clip();
    doc.image(buf, x, y, { cover: [w, h], align: 'center', valign: 'center' });
    doc.restore();
    if (borderColor) {
      doc.save();
      doc.roundedRect(x, y, w, h, radius).lineWidth(0.75).strokeColor(borderColor).stroke();
      doc.restore();
    }
  } catch {
    // Skip unreadable images gracefully
  }
}

function ensureSpace(doc: PDFKit.PDFDocument, needed: number, marginBottom = 46, onNewPage?: () => void): void {
  if (doc.y + needed > A4_HEIGHT - marginBottom) {
    doc.addPage({ size: 'A4', margin: 0 });
    doc.y = 44;
    if (onNewPage) onNewPage();
  }
}

function drawEuCircleMark(doc: PDFKit.PDFDocument, cx: number, cy: number, r: number, color: string) {
  doc.save();
  doc.fillColor(color);
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * 2 * i) / 12 - Math.PI / 2;
    const sx = cx + Math.cos(angle) * r;
    const sy = cy + Math.sin(angle) * r;
    doc.circle(sx, sy, 1.35).fill();
  }
  doc.restore();
}

function renderCefrTable(
  doc: PDFKit.PDFDocument,
  cv: ResumeData,
  fonts: { body: string; bold: string; italic: string },
  palette: Palette,
  x: number,
  width: number
) {
  const cols = [
    width * 0.24,
    width * 0.145,
    width * 0.145,
    width * 0.165,
    width * 0.165,
    width * 0.14,
  ];
  const headers = ['Language', 'Listening', 'Reading', 'Spoken inter.', 'Spoken prod.', 'Writing'];

  ensureSpace(doc, 46);
  let cy = doc.y;

  // Group header bar (Understanding / Speaking / Writing)
  doc.save();
  doc.rect(x, cy, width, 16).fill(palette.tint);
  doc.restore();

  doc.font(fonts.bold).fontSize(7).fillColor(palette.primary);
  doc.text('UNDERSTANDING', x + cols[0], cy + 4.5, { width: cols[1] + cols[2], align: 'center' });
  doc.text('SPEAKING', x + cols[0] + cols[1] + cols[2], cy + 4.5, { width: cols[3] + cols[4], align: 'center' });
  doc.text('WRITING', x + cols[0] + cols[1] + cols[2] + cols[3] + cols[4], cy + 4.5, { width: cols[5], align: 'center' });
  cy += 16;

  // Subheaders
  doc.save();
  doc.rect(x, cy, width, 17).fill('#F8FAFC');
  doc.moveTo(x, cy).lineTo(x + width, cy).lineWidth(0.5).strokeColor(palette.border).stroke();
  doc.moveTo(x, cy + 17).lineTo(x + width, cy + 17).lineWidth(0.75).strokeColor(palette.border).stroke();
  doc.restore();

  let cx = x;
  doc.font(fonts.bold).fontSize(7.2).fillColor(MUTED);
  headers.forEach((h, i) => {
    doc.text(h, cx + 4, cy + 5, { width: cols[i] - 8, align: i === 0 ? 'left' : 'center' });
    cx += cols[i];
  });
  cy += 17;

  // Rows
  for (const lang of cv.languages) {
    if (cy + 22 > A4_HEIGHT - 46) {
      doc.addPage({ size: 'A4', margin: 0 });
      cy = 44;
    }
    doc.save();
    doc.moveTo(x, cy + 20).lineTo(x + width, cy + 20).lineWidth(0.5).strokeColor('#E2E8F0').stroke();
    doc.restore();

    const vals = [
      lang.language,
      lang.listening,
      lang.reading,
      lang.spokenInteraction,
      lang.spokenProduction,
      lang.writing,
    ];
    cx = x;
    vals.forEach((val, i) => {
      if (i === 0) {
        doc.font(fonts.bold).fontSize(8.5).fillColor(INK);
        doc.text(safeText(val, 60), cx + 4, cy + 5.5, { width: cols[i] - 8, ellipsis: true });
      } else {
        doc.font(fonts.bold).fontSize(8.5).fillColor(palette.primary);
        doc.text(safeText(val, 10), cx + 2, cy + 5.5, { width: cols[i] - 4, align: 'center' });
      }
      cx += cols[i];
    });
    cy += 20;

    if (lang.certificate) {
      doc.font(fonts.italic).fontSize(7.2).fillColor(SUBTLE);
      doc.text(`Certificate: ${safeText(lang.certificate, 120)}`, x + 4, cy + 1, { width: width - 8 });
      cy += 12;
    }
  }

  doc.font(fonts.body).fontSize(6.6).fillColor(SUBTLE);
  doc.text('Levels: A1/A2 Basic user · B1/B2 Independent user · C1/C2 Proficient user (Common European Framework of Reference for Languages)', x, cy + 4, { width });
  doc.y = cy + 18;
}

function renderSignatureAndGdpr(
  doc: PDFKit.PDFDocument,
  cv: ResumeData,
  fonts: { body: string; bold: string; italic: string },
  x: number,
  width: number
) {
  if (cv.visibility.signature && (cv.signatureCity || cv.signatureDate)) {
    ensureSpace(doc, 46);
    doc.y += 14;
    const placeDate = [safeText(cv.signatureCity, 100), safeText(cv.signatureDate, 40)].filter(Boolean).join(', ');
    doc.font(fonts.body).fontSize(8.5).fillColor(MUTED);
    doc.text(placeDate, x, doc.y);
    doc.moveTo(x, doc.y + 20).lineTo(x + 150, doc.y + 20).lineWidth(0.6).strokeColor(RULE).stroke();
    doc.font(fonts.italic).fontSize(7.8).fillColor(SUBTLE);
    doc.text(fullName(cv), x, doc.y + 24);
    doc.y += 38;
  }

  if (cv.visibility.gdprConsent && cv.gdprClause) {
    ensureSpace(doc, 34);
    doc.y += 8;
    doc.moveTo(x, doc.y).lineTo(x + width, doc.y).lineWidth(0.4).strokeColor('#E2E8F0').stroke();
    doc.y += 6;
    doc.font(fonts.italic).fontSize(7).fillColor(SUBTLE);
    doc.text(safeText(cv.gdprClause, 600), x, doc.y, { width, lineGap: 1.5 });
  }
}

function renderEuropass(
  doc: PDFKit.PDFDocument,
  cv: ResumeData,
  fonts: { body: string; bold: string; italic: string },
  palette: Palette,
  photo: Buffer | null
) {
  const marginX = 38;
  const contentW = A4_WIDTH - marginX * 2;
  const leftW = 112;
  const gap = 16;
  const rightX = marginX + leftW + gap;
  const rightW = contentW - leftW - gap;

  // Top EU accent bar
  doc.save();
  doc.rect(0, 0, A4_WIDTH, 8).fill(palette.primary);
  doc.restore();

  // Header band
  doc.save();
  doc.rect(0, 8, A4_WIDTH, 114).fill(palette.tint);
  doc.moveTo(0, 122).lineTo(A4_WIDTH, 122).lineWidth(0.75).strokeColor(palette.border).stroke();
  doc.restore();

  let headerTextX = marginX;
  const showPhoto = cv.visibility.photo && photo;
  if (showPhoto) {
    drawRoundedPhoto(doc, photo, marginX, 24, 78, 78, 4, palette.border);
    headerTextX = marginX + 94;
  }

  const headerTextW = A4_WIDTH - headerTextX - marginX - (cv.showEuropassMark ? 80 : 0);

  doc.font(fonts.bold).fontSize(20).fillColor(palette.primaryDark);
  doc.text(fullName(cv), headerTextX, 28, { width: headerTextW });

  if (cv.personal.jobTitle) {
    doc.font(fonts.bold).fontSize(10).fillColor(palette.primary);
    doc.text(safeText(cv.personal.jobTitle, 160), headerTextX, doc.y + 2, { width: headerTextW });
  }

  const contactBits = [
    safeText(cv.personal.email, 120),
    safeText(cv.personal.phone, 60),
    locationLine(cv),
  ].filter(Boolean);
  if (contactBits.length > 0) {
    doc.font(fonts.body).fontSize(8.2).fillColor(MUTED);
    doc.text(contactBits.join('  ·  '), headerTextX, doc.y + 6, { width: headerTextW, lineGap: 2 });
  }

  const extraBits: string[] = [];
  if (cv.visibility.dateOfBirth && cv.personal.dateOfBirth) extraBits.push(`DOB: ${safeText(cv.personal.dateOfBirth, 30)}`);
  if (cv.visibility.nationality && cv.personal.nationality) extraBits.push(`Nationality: ${safeText(cv.personal.nationality, 80)}`);
  if (cv.visibility.gender && cv.personal.gender) extraBits.push(`Gender: ${safeText(cv.personal.gender, 40)}`);
  if (cv.visibility.drivingLicense && cv.personal.drivingLicense) extraBits.push(`Driving licence: ${safeText(cv.personal.drivingLicense, 30)}`);
  if (extraBits.length > 0) {
    doc.font(fonts.body).fontSize(7.6).fillColor(SUBTLE);
    doc.text(extraBits.join('  ·  '), headerTextX, doc.y + 3, { width: headerTextW });
  }

  const links = [cv.personal.linkedin, cv.personal.github, cv.personal.website]
    .map((s) => safeText(s, 140))
    .filter(Boolean);
  if (links.length > 0) {
    doc.font(fonts.body).fontSize(7.6).fillColor(palette.primary);
    doc.text(links.join('  ·  '), headerTextX, doc.y + 3, { width: headerTextW });
  }

  if (cv.showEuropassMark) {
    drawEuCircleMark(doc, A4_WIDTH - marginX - 30, 52, 16, palette.primary);
    doc.font(fonts.bold).fontSize(8.5).fillColor(palette.primary);
    doc.text('europass', A4_WIDTH - marginX - 64, 75, { width: 68, align: 'center' });
  }

  doc.y = 138;

  const drawSectionHeading = (label: string) => {
    ensureSpace(doc, 38);
    const y = doc.y;
    doc.font(fonts.bold).fontSize(8.2).fillColor(palette.primary);
    doc.text(label.toUpperCase(), marginX, y, { width: leftW, align: 'right' });
    doc.save();
    doc.moveTo(rightX, y + 10).lineTo(marginX + contentW, y + 10).lineWidth(0.75).strokeColor(palette.border).stroke();
    doc.restore();
    doc.y = y + 15;
  };

  // About me
  if (cv.visibility.summary && cv.summary.trim()) {
    drawSectionHeading('About me');
    doc.font(fonts.body).fontSize(8.8).fillColor(INK);
    doc.text(safeText(cv.summary, 2000), rightX, doc.y, { width: rightW, lineGap: 2.2 });
    doc.y += 14;
  }

  // Work Experience
  if (cv.visibility.experience && cv.experience.length > 0) {
    drawSectionHeading('Work experience');
    for (const exp of cv.experience) {
      ensureSpace(doc, 54);
      const rowY = doc.y;
      const dates = fmtRange(exp.startDate, exp.endDate, exp.current, cv.targetCountry);
      doc.font(fonts.body).fontSize(8).fillColor(SUBTLE);
      doc.text(dates, marginX, rowY + 1, { width: leftW, align: 'right' });

      const loc = shortLocation(exp.city, exp.country);
      if (loc) {
        doc.font(fonts.body).fontSize(7.5).fillColor(SUBTLE);
        doc.text(loc, marginX, rowY + 12, { width: leftW, align: 'right' });
      }

      doc.font(fonts.bold).fontSize(9.6).fillColor(INK);
      doc.text(safeText(exp.role, 140), rightX, rowY, { width: rightW });

      const empMeta = [safeText(exp.employer, 140), safeText(exp.department, 140)].filter(Boolean).join(' · ');
      if (empMeta) {
        doc.font(fonts.bold).fontSize(8.4).fillColor(palette.primary);
        doc.text(empMeta, rightX, doc.y + 1, { width: rightW });
      }

      if (exp.description) {
        doc.font(fonts.body).fontSize(8.4).fillColor(MUTED);
        doc.text(safeText(exp.description, 1000), rightX, doc.y + 3, { width: rightW, lineGap: 1.8 });
      }

      for (const bullet of exp.highlights || []) {
        const clean = safeText(bullet, 500);
        if (!clean) continue;
        ensureSpace(doc, 18);
        doc.font(fonts.body).fontSize(8.3).fillColor(INK);
        doc.text(`•  ${clean}`, rightX + 4, doc.y + 2, { width: rightW - 4, lineGap: 1.5 });
      }
      doc.y += 12;
    }
  }

  // Education & Training
  if (cv.visibility.education && cv.education.length > 0) {
    drawSectionHeading('Education & training');
    for (const edu of cv.education) {
      ensureSpace(doc, 46);
      const rowY = doc.y;
      const dates = fmtRange(edu.startDate, edu.endDate, edu.current, cv.targetCountry);
      doc.font(fonts.body).fontSize(8).fillColor(SUBTLE);
      doc.text(dates, marginX, rowY + 1, { width: leftW, align: 'right' });
      if (edu.eqfLevel) {
        doc.font(fonts.bold).fontSize(7.4).fillColor(palette.primary);
        doc.text(safeText(edu.eqfLevel, 20), marginX, rowY + 12, { width: leftW, align: 'right' });
      }

      doc.font(fonts.bold).fontSize(9.4).fillColor(INK);
      doc.text(safeText(edu.qualification, 180), rightX, rowY, { width: rightW });

      const instLine = [safeText(edu.institution, 160), shortLocation(edu.city, edu.country)].filter(Boolean).join(' · ');
      doc.font(fonts.bold).fontSize(8.3).fillColor(palette.primary);
      doc.text(instLine, rightX, doc.y + 1, { width: rightW });

      const details = [
        edu.fieldOfStudy ? `Field of study: ${safeText(edu.fieldOfStudy, 160)}` : '',
        edu.grade ? `Final grade: ${safeText(edu.grade, 80)}` : '',
      ].filter(Boolean).join('  ·  ');
      if (details) {
        doc.font(fonts.body).fontSize(8).fillColor(MUTED);
        doc.text(details, rightX, doc.y + 2, { width: rightW });
      }
      if (edu.thesis) {
        doc.font(fonts.italic).fontSize(7.9).fillColor(SUBTLE);
        doc.text(`Thesis: ${safeText(edu.thesis, 240)}`, rightX, doc.y + 1.5, { width: rightW });
      }
      doc.y += 11;
    }
  }

  // Language skills (CEFR matrix)
  if (cv.visibility.languages && (cv.motherTongues.length > 0 || cv.languages.length > 0)) {
    drawSectionHeading('Language skills');
    if (cv.motherTongues.length > 0) {
      doc.font(fonts.bold).fontSize(8.2).fillColor(MUTED);
      doc.text('Mother tongue(s): ', rightX, doc.y, { continued: true });
      doc.font(fonts.body).fillColor(INK).text(cv.motherTongues.join(', '));
      doc.y += 6;
    }
    if (cv.languages.length > 0) {
      renderCefrTable(doc, cv, fonts, palette, rightX, rightW);
    }
    doc.y += 6;
  }

  // Digital & Technical Skills
  if (cv.visibility.skills && cv.skillGroups.length > 0) {
    drawSectionHeading('Digital skills');
    for (const grp of cv.skillGroups) {
      ensureSpace(doc, 22);
      doc.font(fonts.bold).fontSize(8.3).fillColor(INK);
      doc.text(`${safeText(grp.category, 80)}: `, rightX, doc.y, { width: rightW, continued: true });
      doc.font(fonts.body).fillColor(MUTED).text(grp.skills.join(' · '));
      doc.y += 5;
    }
    doc.y += 6;
  }

  // Projects
  if (cv.visibility.projects && cv.projects.length > 0) {
    drawSectionHeading('Projects');
    for (const p of cv.projects) {
      ensureSpace(doc, 32);
      const y = doc.y;
      if (p.date) {
        doc.font(fonts.body).fontSize(8).fillColor(SUBTLE);
        doc.text(safeText(p.date, 30), marginX, y + 1, { width: leftW, align: 'right' });
      }
      doc.font(fonts.bold).fontSize(8.8).fillColor(INK);
      doc.text([safeText(p.name, 140), safeText(p.role, 80)].filter(Boolean).join(' · '), rightX, y, { width: rightW });
      if (p.description) {
        doc.font(fonts.body).fontSize(8.2).fillColor(MUTED);
        doc.text(safeText(p.description, 400), rightX, doc.y + 1, { width: rightW, lineGap: 1.4 });
      }
      if (p.url) {
        doc.font(fonts.body).fontSize(7.6).fillColor(palette.primary);
        doc.text(safeText(p.url, 160), rightX, doc.y + 1, { width: rightW });
      }
      doc.y += 8;
    }
  }

  // Certifications
  if (cv.visibility.certifications && cv.certifications.length > 0) {
    drawSectionHeading('Certifications');
    for (const c of cv.certifications) {
      ensureSpace(doc, 22);
      const y = doc.y;
      doc.font(fonts.body).fontSize(8).fillColor(SUBTLE);
      doc.text(fmtMonth(c.date, cv.targetCountry), marginX, y, { width: leftW, align: 'right' });
      doc.font(fonts.bold).fontSize(8.6).fillColor(INK);
      doc.text(safeText(c.name, 140), rightX, y, { width: rightW });
      const meta = [safeText(c.issuer, 120), c.credentialId ? `ID: ${safeText(c.credentialId, 60)}` : ''].filter(Boolean).join(' · ');
      if (meta) {
        doc.font(fonts.body).fontSize(7.8).fillColor(MUTED);
        doc.text(meta, rightX, doc.y + 1, { width: rightW });
      }
      doc.y += 6;
    }
  }

  // Awards
  if (cv.visibility.awards && cv.awards.length > 0) {
    drawSectionHeading('Honours & awards');
    for (const a of cv.awards) {
      ensureSpace(doc, 24);
      const y = doc.y;
      doc.font(fonts.body).fontSize(8).fillColor(SUBTLE);
      doc.text(safeText(a.date, 30), marginX, y, { width: leftW, align: 'right' });
      doc.font(fonts.bold).fontSize(8.6).fillColor(INK);
      doc.text([safeText(a.title, 140), safeText(a.issuer, 120)].filter(Boolean).join(' · '), rightX, y, { width: rightW });
      if (a.description) {
        doc.font(fonts.body).fontSize(8).fillColor(MUTED);
        doc.text(safeText(a.description, 300), rightX, doc.y + 1, { width: rightW });
      }
      doc.y += 6;
    }
  }

  // Volunteering
  if (cv.visibility.volunteering && cv.volunteering.length > 0) {
    drawSectionHeading('Volunteering');
    for (const v of cv.volunteering) {
      ensureSpace(doc, 28);
      const y = doc.y;
      doc.font(fonts.body).fontSize(8).fillColor(SUBTLE);
      doc.text(fmtRange(v.startDate, v.endDate, v.current, cv.targetCountry), marginX, y, { width: leftW, align: 'right' });
      doc.font(fonts.bold).fontSize(8.6).fillColor(INK);
      doc.text([safeText(v.role, 120), safeText(v.organisation, 120)].filter(Boolean).join(' · '), rightX, y, { width: rightW });
      if (v.description) {
        doc.font(fonts.body).fontSize(8).fillColor(MUTED);
        doc.text(safeText(v.description, 350), rightX, doc.y + 1, { width: rightW });
      }
      doc.y += 6;
    }
  }

  // Publications
  if (cv.visibility.publications && cv.publications.length > 0) {
    drawSectionHeading('Publications');
    for (const pub of cv.publications) {
      ensureSpace(doc, 22);
      const y = doc.y;
      doc.font(fonts.body).fontSize(8).fillColor(SUBTLE);
      doc.text(safeText(pub.date, 30), marginX, y, { width: leftW, align: 'right' });
      doc.font(fonts.bold).fontSize(8.5).fillColor(INK);
      doc.text(safeText(pub.title, 200), rightX, y, { width: rightW });
      if (pub.publisher) {
        doc.font(fonts.italic).fontSize(7.9).fillColor(MUTED);
        doc.text(safeText(pub.publisher, 160), rightX, doc.y + 1, { width: rightW });
      }
      doc.y += 6;
    }
  }

  // References
  if (cv.visibility.references && cv.references.length > 0) {
    drawSectionHeading('References');
    for (const r of cv.references) {
      ensureSpace(doc, 24);
      doc.font(fonts.bold).fontSize(8.6).fillColor(INK);
      doc.text(`${safeText(r.name, 100)} — ${safeText(r.role, 100)}, ${safeText(r.organisation, 120)}`, rightX, doc.y, { width: rightW });
      const info = [safeText(r.email, 120), safeText(r.phone, 50)].filter(Boolean).join(' · ');
      if (info) {
        doc.font(fonts.body).fontSize(7.9).fillColor(MUTED);
        doc.text(info, rightX, doc.y + 1, { width: rightW });
      }
      doc.y += 6;
    }
  }

  renderSignatureAndGdpr(doc, cv, fonts, rightX, rightW);
}

function renderExecutiveTwoColumn(
  doc: PDFKit.PDFDocument,
  cv: ResumeData,
  fonts: { body: string; bold: string; italic: string },
  palette: Palette,
  photo: Buffer | null
) {
  const railW = 186;
  const paintRail = () => {
    doc.save();
    doc.rect(0, 0, railW, A4_HEIGHT).fill(palette.primaryDark);
    doc.restore();
  };
  paintRail();

  const mainX = railW + 28;
  const mainW = A4_WIDTH - mainX - 34;

  // Sidebar content
  let ry = 34;
  if (cv.visibility.photo && photo) {
    drawRoundedPhoto(doc, photo, 34, ry, 86, 86, 43, 'rgba(255,255,255,0.28)');
    ry += 102;
  }

  doc.font(fonts.bold).fontSize(15).fillColor('#FFFFFF');
  doc.text(fullName(cv), 22, ry, { width: railW - 44 });
  ry = doc.y + 4;
  if (cv.personal.jobTitle) {
    doc.font(fonts.body).fontSize(8.3).fillColor(palette.railText);
    doc.text(safeText(cv.personal.jobTitle, 140), 22, ry, { width: railW - 44, lineGap: 1.5 });
    ry = doc.y + 14;
  }

  const railSection = (title: string) => {
    doc.font(fonts.bold).fontSize(7.6).fillColor('#FFFFFF');
    doc.text(title.toUpperCase(), 22, ry, { width: railW - 44 });
    doc.save();
    doc.moveTo(22, ry + 11).lineTo(railW - 22, ry + 11).lineWidth(0.5).strokeColor('rgba(255,255,255,0.25)').stroke();
    doc.restore();
    ry += 17;
  };

  railSection('Contact');
  const contactLines = [
    cv.personal.email,
    cv.personal.phone,
    locationLine(cv),
    cv.personal.linkedin,
    cv.personal.github,
    cv.personal.website,
    cv.visibility.dateOfBirth && cv.personal.dateOfBirth ? `DOB: ${cv.personal.dateOfBirth}` : '',
    cv.visibility.nationality && cv.personal.nationality ? cv.personal.nationality : '',
    cv.visibility.drivingLicense && cv.personal.drivingLicense ? `Driving licence: ${cv.personal.drivingLicense}` : '',
  ]
    .map((s) => safeText(s, 140))
    .filter(Boolean);

  for (const line of contactLines) {
    doc.font(fonts.body).fontSize(7.8).fillColor(palette.railText);
    doc.text(line, 22, ry, { width: railW - 44, lineGap: 1.4 });
    ry = doc.y + 4;
  }
  ry += 8;

  if (cv.visibility.languages && (cv.motherTongues.length > 0 || cv.languages.length > 0)) {
    railSection('Languages');
    if (cv.motherTongues.length > 0) {
      doc.font(fonts.bold).fontSize(7.8).fillColor('#FFFFFF').text('Mother tongue(s)', 22, ry, { width: railW - 44 });
      ry = doc.y + 1;
      doc.font(fonts.body).fontSize(7.7).fillColor(palette.railText).text(cv.motherTongues.join(', '), 22, ry, { width: railW - 44 });
      ry = doc.y + 6;
    }
    for (const lang of cv.languages) {
      doc.font(fonts.bold).fontSize(8).fillColor('#FFFFFF').text(safeText(lang.language, 60), 22, ry, { width: railW - 86 });
      doc.font(fonts.body).fontSize(7.5).fillColor(palette.railText).text(`${lang.listening}/${lang.writing}`, railW - 64, ry, { width: 42, align: 'right' });
      ry = doc.y + 2;
      if (lang.certificate) {
        doc.font(fonts.italic).fontSize(6.9).fillColor(palette.railText).text(safeText(lang.certificate, 80), 22, ry, { width: railW - 44 });
        ry = doc.y + 3;
      } else {
        ry += 2;
      }
    }
    ry += 8;
  }

  if (cv.visibility.skills && cv.skillGroups.length > 0) {
    railSection('Core skills');
    for (const g of cv.skillGroups) {
      doc.font(fonts.bold).fontSize(7.8).fillColor('#FFFFFF').text(safeText(g.category, 80), 22, ry, { width: railW - 44 });
      ry = doc.y + 2;
      doc.font(fonts.body).fontSize(7.5).fillColor(palette.railText).text(g.skills.join(', '), 22, ry, { width: railW - 44, lineGap: 1.5 });
      ry = doc.y + 8;
    }
  }

  // Main column
  doc.y = 36;
  const mainHeading = (label: string) => {
    ensureSpace(doc, 38, 44, paintRail);
    doc.font(fonts.bold).fontSize(9.2).fillColor(palette.primary);
    doc.text(label.toUpperCase(), mainX, doc.y, { width: mainW });
    const ly = doc.y + 2;
    doc.save();
    doc.moveTo(mainX, ly).lineTo(mainX + mainW, ly).lineWidth(0.9).strokeColor(palette.border).stroke();
    doc.restore();
    doc.y = ly + 9;
  };

  if (cv.visibility.summary && cv.summary.trim()) {
    mainHeading('Profile');
    doc.font(fonts.body).fontSize(8.8).fillColor(INK).text(safeText(cv.summary, 2000), mainX, doc.y, { width: mainW, lineGap: 2 });
    doc.y += 14;
  }

  if (cv.visibility.experience && cv.experience.length > 0) {
    mainHeading('Experience');
    for (const exp of cv.experience) {
      ensureSpace(doc, 54, 44, paintRail);
      const y = doc.y;
      doc.font(fonts.bold).fontSize(9.6).fillColor(INK).text(safeText(exp.role, 140), mainX, y, { width: mainW - 95 });
      doc.font(fonts.body).fontSize(7.6).fillColor(SUBTLE).text(fmtRange(exp.startDate, exp.endDate, exp.current, cv.targetCountry), mainX + mainW - 95, y + 1, { width: 95, align: 'right' });
      doc.font(fonts.bold).fontSize(8.3).fillColor(palette.primary).text([safeText(exp.employer, 140), shortLocation(exp.city, exp.country)].filter(Boolean).join(' · '), mainX, doc.y + 1, { width: mainW });
      if (exp.description) {
        doc.font(fonts.body).fontSize(8.3).fillColor(MUTED).text(safeText(exp.description, 1000), mainX, doc.y + 3, { width: mainW, lineGap: 1.6 });
      }
      for (const b of exp.highlights || []) {
        const clean = safeText(b, 500);
        if (!clean) continue;
        ensureSpace(doc, 18, 44, paintRail);
        doc.font(fonts.body).fontSize(8.2).fillColor(INK).text(`•  ${clean}`, mainX + 3, doc.y + 2, { width: mainW - 3, lineGap: 1.4 });
      }
      doc.y += 12;
    }
  }

  if (cv.visibility.education && cv.education.length > 0) {
    mainHeading('Education');
    for (const edu of cv.education) {
      ensureSpace(doc, 42, 44, paintRail);
      const y = doc.y;
      doc.font(fonts.bold).fontSize(9.2).fillColor(INK).text(safeText(edu.qualification, 180), mainX, y, { width: mainW - 95 });
      doc.font(fonts.body).fontSize(7.6).fillColor(SUBTLE).text(fmtRange(edu.startDate, edu.endDate, edu.current, cv.targetCountry), mainX + mainW - 95, y + 1, { width: 95, align: 'right' });
      doc.font(fonts.bold).fontSize(8.2).fillColor(palette.primary).text([safeText(edu.institution, 160), shortLocation(edu.city, edu.country), edu.eqfLevel].filter(Boolean).join(' · '), mainX, doc.y + 1, { width: mainW });
      if (edu.fieldOfStudy || edu.grade) {
        doc.font(fonts.body).fontSize(8).fillColor(MUTED).text([edu.fieldOfStudy, edu.grade].filter(Boolean).join(' · '), mainX, doc.y + 2, { width: mainW });
      }
      doc.y += 10;
    }
  }

  if (cv.visibility.projects && cv.projects.length > 0) {
    mainHeading('Projects');
    for (const p of cv.projects) {
      ensureSpace(doc, 28, 44, paintRail);
      doc.font(fonts.bold).fontSize(8.6).fillColor(INK).text([safeText(p.name, 140), safeText(p.date, 30)].filter(Boolean).join(' · '), mainX, doc.y, { width: mainW });
      if (p.description) {
        doc.font(fonts.body).fontSize(8.1).fillColor(MUTED).text(safeText(p.description, 350), mainX, doc.y + 1, { width: mainW });
      }
      doc.y += 7;
    }
  }

  if (cv.visibility.certifications && cv.certifications.length > 0) {
    mainHeading('Certifications');
    for (const c of cv.certifications) {
      ensureSpace(doc, 20, 44, paintRail);
      doc.font(fonts.bold).fontSize(8.4).fillColor(INK).text(`${safeText(c.name, 140)}`, mainX, doc.y, { width: mainW });
      doc.font(fonts.body).fontSize(7.8).fillColor(MUTED).text([safeText(c.issuer, 120), fmtMonth(c.date, cv.targetCountry)].filter(Boolean).join(' · '), mainX, doc.y + 1, { width: mainW });
      doc.y += 6;
    }
  }

  renderSignatureAndGdpr(doc, cv, fonts, mainX, mainW);
}

function renderSingleColumnOrTabular(
  doc: PDFKit.PDFDocument,
  cv: ResumeData,
  fonts: { body: string; bold: string; italic: string },
  palette: Palette,
  photo: Buffer | null
) {
  const isLebenslauf = cv.template === 'lebenslauf';
  const isSwiss = cv.template === 'swiss';
  const marginX = 42;
  const contentW = A4_WIDTH - marginX * 2;
  const leftColW = isLebenslauf ? 116 : 0;
  const bodyX = isLebenslauf ? marginX + leftColW + 16 : marginX;
  const bodyW = isLebenslauf ? contentW - leftColW - 16 : contentW;

  // Top hairline rule for Swiss
  if (isSwiss) {
    doc.save();
    doc.rect(0, 0, A4_WIDTH, 5).fill(palette.primary);
    doc.restore();
  }

  const showPhoto = cv.visibility.photo && photo && cv.template !== 'nordic';
  const headerW = showPhoto ? contentW - 92 : contentW;

  let hy = 38;
  if (isLebenslauf) {
    doc.font(fonts.bold).fontSize(8).fillColor(palette.primary).text('CURRICULUM VITAE / LEBENSLAUF', marginX, hy, { width: headerW });
    hy = doc.y + 4;
  }

  doc.font(fonts.bold).fontSize(22).fillColor(INK).text(fullName(cv), marginX, hy, { width: headerW });
  if (cv.personal.jobTitle) {
    doc.font(fonts.bold).fontSize(10).fillColor(palette.primary).text(safeText(cv.personal.jobTitle, 160), marginX, doc.y + 2, { width: headerW });
  }

  const contact = [
    safeText(cv.personal.email, 120),
    safeText(cv.personal.phone, 60),
    locationLine(cv),
    safeText(cv.personal.linkedin, 120),
    safeText(cv.personal.website, 120),
  ].filter(Boolean);
  if (contact.length > 0) {
    doc.font(fonts.body).fontSize(8.2).fillColor(MUTED).text(contact.join('  ·  '), marginX, doc.y + 6, { width: headerW, lineGap: 2 });
  }

  const personalMeta = [
    cv.visibility.dateOfBirth && cv.personal.dateOfBirth ? `Born: ${cv.personal.dateOfBirth}` : '',
    cv.visibility.nationality && cv.personal.nationality ? `Nationality: ${cv.personal.nationality}` : '',
    cv.visibility.drivingLicense && cv.personal.drivingLicense ? `Driving licence: ${cv.personal.drivingLicense}` : '',
  ].filter(Boolean);
  if (personalMeta.length > 0) {
    doc.font(fonts.body).fontSize(7.8).fillColor(SUBTLE).text(personalMeta.join('  ·  '), marginX, doc.y + 3, { width: headerW });
  }

  if (showPhoto) {
    drawRoundedPhoto(doc, photo, A4_WIDTH - marginX - 74, 38, 74, 86, isSwiss ? 2 : 4, RULE);
  }

  const dividerY = Math.max(doc.y + 12, showPhoto ? 136 : doc.y + 12);
  doc.save();
  doc.moveTo(marginX, dividerY).lineTo(A4_WIDTH - marginX, dividerY).lineWidth(isSwiss ? 1.2 : 0.75).strokeColor(isSwiss ? palette.primary : RULE).stroke();
  doc.restore();
  doc.y = dividerY + 14;

  const heading = (title: string) => {
    ensureSpace(doc, 38);
    const y = doc.y;
    doc.font(fonts.bold).fontSize(9).fillColor(palette.primary).text(title.toUpperCase(), marginX, y, { width: contentW });
    doc.save();
    doc.moveTo(marginX, y + 12).lineTo(A4_WIDTH - marginX, y + 12).lineWidth(0.5).strokeColor(RULE).stroke();
    doc.restore();
    doc.y = y + 18;
  };

  if (cv.visibility.summary && cv.summary.trim()) {
    heading('Professional Profile');
    doc.font(fonts.body).fontSize(8.9).fillColor(INK).text(safeText(cv.summary, 2000), marginX, doc.y, { width: contentW, lineGap: 2.2 });
    doc.y += 14;
  }

  if (cv.visibility.experience && cv.experience.length > 0) {
    heading('Work Experience');
    for (const exp of cv.experience) {
      ensureSpace(doc, 54);
      const y = doc.y;
      const dates = fmtRange(exp.startDate, exp.endDate, exp.current, cv.targetCountry);
      if (isLebenslauf) {
        doc.font(fonts.body).fontSize(8.1).fillColor(SUBTLE).text(dates, marginX, y + 1, { width: leftColW });
        if (exp.city || exp.country) {
          doc.font(fonts.body).fontSize(7.6).fillColor(SUBTLE).text(shortLocation(exp.city, exp.country), marginX, y + 12, { width: leftColW });
        }
        doc.font(fonts.bold).fontSize(9.5).fillColor(INK).text(safeText(exp.role, 140), bodyX, y, { width: bodyW });
        doc.font(fonts.bold).fontSize(8.3).fillColor(palette.primary).text(safeText(exp.employer, 140), bodyX, doc.y + 1, { width: bodyW });
      } else {
        doc.font(fonts.bold).fontSize(9.8).fillColor(INK).text(safeText(exp.role, 140), marginX, y, { width: contentW - 110 });
        doc.font(fonts.body).fontSize(8).fillColor(SUBTLE).text(dates, marginX + contentW - 110, y + 1, { width: 110, align: 'right' });
        doc.font(fonts.bold).fontSize(8.4).fillColor(palette.primary).text([safeText(exp.employer, 140), shortLocation(exp.city, exp.country)].filter(Boolean).join(' · '), marginX, doc.y + 1, { width: contentW });
      }

      if (exp.description) {
        doc.font(fonts.body).fontSize(8.4).fillColor(MUTED).text(safeText(exp.description, 1000), bodyX, doc.y + 3, { width: bodyW, lineGap: 1.7 });
      }
      for (const b of exp.highlights || []) {
        const clean = safeText(b, 500);
        if (!clean) continue;
        ensureSpace(doc, 18);
        doc.font(fonts.body).fontSize(8.3).fillColor(INK).text(`•  ${clean}`, bodyX + 3, doc.y + 2, { width: bodyW - 3, lineGap: 1.5 });
      }
      doc.y += 12;
    }
  }

  if (cv.visibility.education && cv.education.length > 0) {
    heading('Education & Qualifications');
    for (const edu of cv.education) {
      ensureSpace(doc, 42);
      const y = doc.y;
      const dates = fmtRange(edu.startDate, edu.endDate, edu.current, cv.targetCountry);
      if (isLebenslauf) {
        doc.font(fonts.body).fontSize(8.1).fillColor(SUBTLE).text(dates, marginX, y + 1, { width: leftColW });
        if (edu.eqfLevel) {
          doc.font(fonts.bold).fontSize(7.5).fillColor(palette.primary).text(edu.eqfLevel, marginX, y + 12, { width: leftColW });
        }
        doc.font(fonts.bold).fontSize(9.4).fillColor(INK).text(safeText(edu.qualification, 180), bodyX, y, { width: bodyW });
        doc.font(fonts.bold).fontSize(8.3).fillColor(palette.primary).text([edu.institution, shortLocation(edu.city, edu.country)].filter(Boolean).join(' · '), bodyX, doc.y + 1, { width: bodyW });
      } else {
        doc.font(fonts.bold).fontSize(9.6).fillColor(INK).text(safeText(edu.qualification, 180), marginX, y, { width: contentW - 110 });
        doc.font(fonts.body).fontSize(8).fillColor(SUBTLE).text(dates, marginX + contentW - 110, y + 1, { width: 110, align: 'right' });
        doc.font(fonts.bold).fontSize(8.3).fillColor(palette.primary).text([edu.institution, shortLocation(edu.city, edu.country), edu.eqfLevel].filter(Boolean).join(' · '), marginX, doc.y + 1, { width: contentW });
      }
      if (edu.fieldOfStudy || edu.grade) {
        doc.font(fonts.body).fontSize(8).fillColor(MUTED).text([edu.fieldOfStudy, edu.grade].filter(Boolean).join(' · '), bodyX, doc.y + 2, { width: bodyW });
      }
      doc.y += 10;
    }
  }

  if (cv.visibility.languages && (cv.motherTongues.length > 0 || cv.languages.length > 0)) {
    heading('Languages (CEFR)');
    if (cv.motherTongues.length > 0) {
      doc.font(fonts.bold).fontSize(8.3).fillColor(MUTED).text('Mother tongue(s): ', marginX, doc.y, { continued: true });
      doc.font(fonts.body).fillColor(INK).text(cv.motherTongues.join(', '));
      doc.y += 6;
    }
    if (cv.languages.length > 0) {
      renderCefrTable(doc, cv, fonts, palette, marginX, contentW);
    }
    doc.y += 6;
  }

  if (cv.visibility.skills && cv.skillGroups.length > 0) {
    heading('Skills & Competencies');
    for (const g of cv.skillGroups) {
      ensureSpace(doc, 22);
      doc.font(fonts.bold).fontSize(8.4).fillColor(INK).text(`${safeText(g.category, 80)}: `, marginX, doc.y, { width: contentW, continued: true });
      doc.font(fonts.body).fillColor(MUTED).text(g.skills.join(' · '));
      doc.y += 5;
    }
    doc.y += 6;
  }

  if (cv.visibility.projects && cv.projects.length > 0) {
    heading('Selected Projects');
    for (const p of cv.projects) {
      ensureSpace(doc, 28);
      doc.font(fonts.bold).fontSize(8.8).fillColor(INK).text([safeText(p.name, 140), safeText(p.role, 80), safeText(p.date, 30)].filter(Boolean).join(' · '), marginX, doc.y, { width: contentW });
      if (p.description) {
        doc.font(fonts.body).fontSize(8.2).fillColor(MUTED).text(safeText(p.description, 400), marginX, doc.y + 1, { width: contentW });
      }
      doc.y += 7;
    }
  }

  if (cv.visibility.certifications && cv.certifications.length > 0) {
    heading('Certifications');
    for (const c of cv.certifications) {
      ensureSpace(doc, 20);
      doc.font(fonts.bold).fontSize(8.6).fillColor(INK).text([safeText(c.name, 140), fmtMonth(c.date, cv.targetCountry)].filter(Boolean).join(' · '), marginX, doc.y, { width: contentW });
      if (c.issuer) {
        doc.font(fonts.body).fontSize(7.9).fillColor(MUTED).text([safeText(c.issuer, 120), c.credentialId ? `ID: ${c.credentialId}` : ''].filter(Boolean).join(' · '), marginX, doc.y + 1, { width: contentW });
      }
      doc.y += 6;
    }
  }

  if (cv.visibility.awards && cv.awards.length > 0) {
    heading('Honours & Awards');
    for (const a of cv.awards) {
      ensureSpace(doc, 22);
      doc.font(fonts.bold).fontSize(8.6).fillColor(INK).text([safeText(a.title, 140), safeText(a.issuer, 120), safeText(a.date, 30)].filter(Boolean).join(' · '), marginX, doc.y, { width: contentW });
      if (a.description) {
        doc.font(fonts.body).fontSize(8).fillColor(MUTED).text(safeText(a.description, 300), marginX, doc.y + 1, { width: contentW });
      }
      doc.y += 6;
    }
  }

  renderSignatureAndGdpr(doc, cv, fonts, marginX, contentW);
}

export async function generateResumePdfBuffer(cv: ResumeData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 0,
        bufferPages: true,
        info: {
          Title: `${fullName(cv)} — Curriculum Vitae`,
          Author: fullName(cv),
          Creator: 'EuroFolio European Resume Builder',
          Subject: `${cv.template.toUpperCase()} CV (${cv.targetCountry})`,
        },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      const palette = PALETTES[cv.accent] ?? PALETTES['eu-cobalt'];
      const fonts = registerUnicodeFonts(doc, cv.font === 'serif');
      const photo = resolvePhotoBuffer(cv.personal.photoUrl);

      if (cv.template === 'europass') {
        renderEuropass(doc, cv, fonts, palette, photo);
      } else if (cv.template === 'executive') {
        renderExecutiveTwoColumn(doc, cv, fonts, palette, photo);
      } else {
        renderSingleColumnOrTabular(doc, cv, fonts, palette, photo);
      }

      // Subtle footer page numbers
      const range = doc.bufferedPageRange();
      for (let i = 0; i < range.count; i++) {
        doc.switchToPage(range.start + i);
        const footerX = cv.template === 'executive' ? 214 : 38;
        const footerW = A4_WIDTH - footerX - 38;
        doc.font(fonts.body).fontSize(7).fillColor('#94A3B8');
        if (cv.template === 'europass' && cv.showEuropassMark) {
          doc.text('© European Union, 2002–2026  ·  europass.europa.eu', footerX, A4_HEIGHT - 24, { width: footerW - 60 });
        } else {
          doc.text(fullName(cv), footerX, A4_HEIGHT - 24, { width: footerW - 60 });
        }
        doc.text(`Page ${i + 1} / ${range.count}`, footerX, A4_HEIGHT - 24, { width: footerW, align: 'right' });
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
