from __future__ import annotations

import base64
import io
import re
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    Image,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from schemas import ResumePayload

PALETTES = {
    "eu-cobalt": ("#0E4194", "#0A2E6A", "#EEF3FB", "#C9D8F0"),
    "prussian-slate": ("#1E3A5F", "#142842", "#F0F4F8", "#CBD6E2"),
    "alpine-pine": ("#1F4D3F", "#15362C", "#EFF5F2", "#C6DBD2"),
    "bordeaux": ("#6E2434", "#4F1824", "#F8F0F2", "#E3CBD0"),
    "graphite": ("#1F2937", "#111827", "#F3F4F6", "#D1D5DB"),
}


def _fmt_month(val: str, country: str) -> str:
    m = re.match(r"^(\d{4})-(\d{2})$", val or "")
    if not m:
        return val or ""
    year, month = m.groups()
    if country == "SE":
        return f"{year}-{month}"
    if country == "GB":
        names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        return f"{names[int(month) - 1]} {year}"
    return f"{month}/{year}"


def _fmt_range(start: str, end: str, current: bool, country: str) -> str:
    s = _fmt_month(start, country)
    e = "Present" if current else _fmt_month(end, country)
    if s and e:
        return f"{s} – {e}"
    return s or e


def _decode_photo(data_url: str) -> io.BytesIO | None:
    if not data_url:
        return None
    m = re.match(r"^data:image/(png|jpe?g);base64,([A-Za-z0-9+/=]+)$", data_url)
    if not m:
        return None
    try:
        raw = base64.b64decode(m.group(2))
        return io.BytesIO(raw)
    except Exception:
        return None


def generate_pdf_bytes(cv: ResumePayload) -> bytes:
    """Render an A4 Europass/European CV PDF using ReportLab."""
    primary_hex, dark_hex, tint_hex, border_hex = PALETTES.get(cv.accent, PALETTES["eu-cobalt"])
    primary = colors.HexColor(primary_hex)
    dark = colors.HexColor(dark_hex)
    tint = colors.HexColor(tint_hex)
    border = colors.HexColor(border_hex)
    ink = colors.HexColor("#0F172A")
    muted = colors.HexColor("#475569")

    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=14 * mm,
        rightMargin=14 * mm,
        topMargin=14 * mm,
        bottomMargin=16 * mm,
        title=f"{cv.personal.firstName} {cv.personal.lastName} — Curriculum Vitae".strip(),
    )

    styles = getSampleStyleSheet()
    base_font = "Times-Roman" if cv.font == "serif" else "Helvetica"
    bold_font = "Times-Bold" if cv.font == "serif" else "Helvetica-Bold"

    s_name = ParagraphStyle("name", parent=styles["Heading1"], fontName=bold_font, fontSize=20, leading=24, textColor=dark, spaceAfter=2)
    s_role = ParagraphStyle("role", parent=styles["Normal"], fontName=bold_font, fontSize=10, leading=13, textColor=primary, spaceAfter=4)
    s_meta = ParagraphStyle("meta", parent=styles["Normal"], fontName=base_font, fontSize=8.5, leading=11.5, textColor=muted)
    s_sec = ParagraphStyle("sec", parent=styles["Normal"], fontName=bold_font, fontSize=8.8, leading=11, textColor=primary, spaceBefore=10, spaceAfter=3)
    s_body = ParagraphStyle("body", parent=styles["Normal"], fontName=base_font, fontSize=8.8, leading=12.5, textColor=ink)
    s_item_title = ParagraphStyle("item_title", parent=styles["Normal"], fontName=bold_font, fontSize=9.6, leading=12.5, textColor=ink)
    s_item_org = ParagraphStyle("item_org", parent=styles["Normal"], fontName=bold_font, fontSize=8.4, leading=11, textColor=primary)

    story: list = []

    full_name = f"{cv.personal.firstName} {cv.personal.lastName}".strip() or "Your Name"
    contact = " · ".join(
        [
            p
            for p in [
                cv.personal.email,
                cv.personal.phone,
                ", ".join([x for x in [cv.personal.city, cv.personal.country] if x]),
                cv.personal.linkedin,
                cv.personal.website,
            ]
            if p
        ]
    )

    header_lines = [Paragraph(escape(full_name), s_name)]
    if cv.personal.jobTitle:
        header_lines.append(Paragraph(escape(cv.personal.jobTitle), s_role))
    if contact:
        header_lines.append(Paragraph(escape(contact), s_meta))

    photo_stream = _decode_photo(cv.personal.photoUrl) if cv.visibility.photo else None
    if photo_stream:
        img = Image(photo_stream, width=26 * mm, height=26 * mm)
        hdr = Table([[img, header_lines]], colWidths=[30 * mm, 152 * mm])
        hdr.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), tint),
                    ("BOX", (0, 0), (-1, -1), 0.75, border),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ("LEFTPADDING", (0, 0), (-1, -1), 10),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                    ("TOPPADDING", (0, 0), (-1, -1), 10),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                ]
            )
        )
        story.append(hdr)
    else:
        hdr = Table([[header_lines]], colWidths=[182 * mm])
        hdr.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), tint),
                    ("LINEABOVE", (0, 0), (-1, 0), 3, primary),
                    ("LEFTPADDING", (0, 0), (-1, -1), 10),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                    ("TOPPADDING", (0, 0), (-1, -1), 10),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                ]
            )
        )
        story.append(hdr)

    story.append(Spacer(1, 8))

    def add_section(title: str) -> None:
        story.append(Paragraph(escape(title.upper()), s_sec))
        story.append(HRFlowable(width="100%", thickness=0.6, color=border, spaceAfter=5))

    if cv.visibility.summary and cv.summary.strip():
        add_section("About Me" if cv.template == "europass" else "Professional Profile")
        story.append(Paragraph(escape(cv.summary), s_body))

    if cv.visibility.experience and cv.experience:
        add_section("Work Experience")
        for exp in cv.experience:
            dates = _fmt_range(exp.startDate, exp.endDate, exp.current, cv.targetCountry)
            loc = ", ".join([x for x in [exp.city, exp.country] if x])
            right = [Paragraph(escape(exp.role), s_item_title)]
            org_meta = " · ".join([x for x in [exp.employer, exp.department] if x])
            if org_meta:
                right.append(Paragraph(escape(org_meta), s_item_org))
            if exp.description:
                right.append(Paragraph(escape(exp.description), s_meta))
            for h in exp.highlights:
                if h.strip():
                    right.append(Paragraph(f"• {escape(h)}", s_body))
            left = [Paragraph(escape(dates), s_meta)]
            if loc:
                left.append(Paragraph(escape(loc), s_meta))
            t = Table([[left, right]], colWidths=[38 * mm, 144 * mm])
            t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
            story.append(t)

    if cv.visibility.education and cv.education:
        add_section("Education & Training")
        for edu in cv.education:
            dates = _fmt_range(edu.startDate, edu.endDate, edu.current, cv.targetCountry)
            left = [Paragraph(escape(dates), s_meta)]
            if edu.eqfLevel:
                left.append(Paragraph(escape(edu.eqfLevel), s_item_org))
            right = [Paragraph(escape(edu.qualification), s_item_title)]
            inst = " · ".join([x for x in [edu.institution, edu.city, edu.country] if x])
            if inst:
                right.append(Paragraph(escape(inst), s_item_org))
            extra = " · ".join([x for x in [edu.fieldOfStudy, edu.grade] if x])
            if extra:
                right.append(Paragraph(escape(extra), s_meta))
            t = Table([[left, right]], colWidths=[38 * mm, 144 * mm])
            t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
            story.append(t)

    if cv.visibility.languages and (cv.motherTongues or cv.languages):
        add_section("Language Skills (CEFR)")
        if cv.motherTongues:
            story.append(Paragraph(f"<b>Mother tongue(s):</b> {escape(', '.join(cv.motherTongues))}", s_body))
            story.append(Spacer(1, 4))
        if cv.languages:
            data = [["Language", "Listening", "Reading", "Spoken inter.", "Spoken prod.", "Writing"]]
            for lang in cv.languages:
                data.append([lang.language, lang.listening, lang.reading, lang.spokenInteraction, lang.spokenProduction, lang.writing])
            tbl = Table(data, colWidths=[46 * mm, 26 * mm, 26 * mm, 29 * mm, 29 * mm, 26 * mm])
            tbl.setStyle(
                TableStyle(
                    [
                        ("BACKGROUND", (0, 0), (-1, 0), tint),
                        ("TEXTCOLOR", (0, 0), (-1, 0), primary),
                        ("FONTNAME", (0, 0), (-1, 0), bold_font),
                        ("FONTSIZE", (0, 0), (-1, -1), 8),
                        ("ALIGN", (1, 0), (-1, -1), "CENTER"),
                        ("LINEBELOW", (0, 0), (-1, -1), 0.5, border),
                        ("TOPPADDING", (0, 0), (-1, -1), 5),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                    ]
                )
            )
            story.append(tbl)

    if cv.visibility.skills and cv.skillGroups:
        add_section("Digital & Technical Skills")
        for g in cv.skillGroups:
            story.append(Paragraph(f"<b>{escape(g.category)}:</b> {escape(' · '.join(g.skills))}", s_body))
            story.append(Spacer(1, 2))

    if cv.visibility.gdprConsent and cv.gdprClause:
        story.append(Spacer(1, 10))
        story.append(HRFlowable(width="100%", thickness=0.4, color=border, spaceAfter=4))
        story.append(Paragraph(f"<i>{escape(cv.gdprClause)}</i>", s_meta))

    doc.build(story)
    return buf.getvalue()
