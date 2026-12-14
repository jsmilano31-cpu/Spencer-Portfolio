"""ATS-friendly editorial PDF resume generator powered by ReportLab.

Generates the PDF entirely in memory (BytesIO) from `data/portfolio.json`
so it runs cleanly on Vercel's read-only Python serverless filesystem.
"""

from __future__ import annotations

from io import BytesIO
from typing import Any

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

INK = colors.HexColor("#141414")
MUTED = colors.HexColor("#524D47")
CRIMSON = colors.HexColor("#9A1C16")
RULE = colors.HexColor("#D4CEC3")


def _esc(text: str) -> str:
    return (
        str(text)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def generate_resume_pdf(data: dict[str, Any]) -> bytes:
    """Build a crisp, ATS-readable PDF resume from portfolio JSON."""
    buf = BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=letter,
        leftMargin=0.62 * inch,
        rightMargin=0.62 * inch,
        topMargin=0.55 * inch,
        bottomMargin=0.52 * inch,
        title=f"{data['identity']['fullName']} — Resume / CV",
        author=data["identity"]["fullName"],
        subject=f"{data['identity']['role']} Curriculum Vitae",
    )

    base = getSampleStyleSheet()

    styles = {
        "name": ParagraphStyle(
            "Name",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=20,
            leading=23,
            textColor=INK,
            spaceAfter=2,
        ),
        "role": ParagraphStyle(
            "Role",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=9.5,
            leading=12,
            textColor=CRIMSON,
            spaceAfter=4,
        ),
        "contact": ParagraphStyle(
            "Contact",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8.5,
            leading=11.5,
            textColor=MUTED,
        ),
        "section": ParagraphStyle(
            "Section",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=9.5,
            leading=12,
            textColor=CRIMSON,
            spaceBefore=10,
            spaceAfter=4,
        ),
        "item_title": ParagraphStyle(
            "ItemTitle",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=9.5,
            leading=12.5,
            textColor=INK,
        ),
        "item_period": ParagraphStyle(
            "ItemPeriod",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=8.2,
            leading=12,
            textColor=MUTED,
            alignment=TA_RIGHT,
        ),
        "item_sub": ParagraphStyle(
            "ItemSub",
            parent=base["Normal"],
            fontName="Helvetica-Oblique",
            fontSize=8.5,
            leading=11,
            textColor=MUTED,
            spaceAfter=2,
        ),
        "body": ParagraphStyle(
            "Body",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8.8,
            leading=12.5,
            textColor=INK,
            spaceAfter=3,
        ),
        "bullet": ParagraphStyle(
            "Bullet",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8.6,
            leading=12,
            textColor=INK,
            leftIndent=12,
            firstLineIndent=-8,
            spaceAfter=2,
        ),
        "skill_row": ParagraphStyle(
            "SkillRow",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8.6,
            leading=12,
            textColor=INK,
            spaceAfter=2.5,
        ),
    }

    identity = data.get("identity", {})
    about = data.get("about", {})
    story: list[Any] = []

    # Header Block
    story.append(Paragraph(_esc(identity.get("fullName", "").upper()), styles["name"]))
    story.append(
        Paragraph(
            _esc(f"{identity.get('role', 'Developer').upper()}  //  {identity.get('location', '')}"),
            styles["role"],
        )
    )

    socials_text = "  |  ".join(
        f"{s['label']}: {s['handle']}" for s in identity.get("socials", [])[:2]
    )
    contact_parts = [
        identity.get("email", ""),
        identity.get("phone", ""),
        identity.get("website", "").replace("https://", ""),
        socials_text,
    ]
    contact_line = "  •  ".join(p for p in contact_parts if p)
    story.append(Paragraph(_esc(contact_line), styles["contact"]))
    story.append(Spacer(1, 6))
    story.append(HRFlowable(width="100%", thickness=1.5, color=INK, spaceAfter=2))
    story.append(HRFlowable(width="24%", thickness=2.0, color=CRIMSON, hAlign="LEFT", spaceAfter=6))

    def add_section_heading(title: str) -> None:
        story.append(Paragraph(_esc(title.upper()), styles["section"]))
        story.append(HRFlowable(width="100%", thickness=0.6, color=RULE, spaceAfter=5))

    def add_split_row(left_text: str, right_text: str) -> None:
        tbl = Table(
            [[Paragraph(_esc(left_text), styles["item_title"]), Paragraph(_esc(right_text), styles["item_period"])]],
            colWidths=[5.15 * inch, 2.11 * inch],
        )
        tbl.setStyle(
            TableStyle(
                [
                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                    ("TOPPADDING", (0, 0), (-1, -1), 0),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ]
            )
        )
        story.append(tbl)

    # 01 PROFILE
    add_section_heading("01 / Professional Summary")
    story.append(Paragraph(_esc(about.get("summary", identity.get("heroBio", ""))), styles["body"]))

    # 02 TECHNICAL SKILLS
    add_section_heading("02 / Technical Skills")
    for group in data.get("skills", []):
        items_str = ", ".join(group.get("items", []))
        story.append(
            Paragraph(
                f"<b>{_esc(group.get('group', ''))}:</b> {_esc(items_str)}",
                styles["skill_row"],
            )
        )

    # 03 EXPERIENCE
    add_section_heading("03 / Experience")
    for exp in data.get("experience", []):
        add_split_row(exp.get("role", ""), exp.get("period", ""))
        sub = f"{exp.get('organization', '')} — {exp.get('location', '')}"
        story.append(Paragraph(_esc(sub), styles["item_sub"]))
        for bullet in exp.get("bullets", []):
            story.append(Paragraph(f"▪  {_esc(bullet)}", styles["bullet"]))
        story.append(Spacer(1, 4))

    # 04 SELECTED PROJECTS (Top 3 featured live projects)
    add_section_heading("04 / Selected Projects")
    featured_projects = [p for p in data.get("projects", []) if p.get("featured")] or data.get("projects", [])
    for proj in featured_projects[:3]:
        stack_str = ", ".join(proj.get("stack", []))
        host_tag = proj.get("host") or proj.get("categoryLabel", "")
        add_split_row(proj.get("title", ""), f"{proj.get('year', '')}  |  {host_tag}")
        live_part = f"  •  {proj['liveUrl'].replace('https://', '')}" if proj.get("liveUrl") else ""
        story.append(
            Paragraph(
                f"<i>{_esc(proj.get('tagline', ''))}</i> — Tech: {_esc(stack_str)}{_esc(live_part)}",
                styles["item_sub"],
            )
        )
        impact_str = f" <b>Impact:</b> {_esc(proj['impact'])}" if proj.get("impact") else ""
        story.append(Paragraph(f"▪  {_esc(proj.get('summary', ''))}{impact_str}", styles["bullet"]))
        story.append(Spacer(1, 3))

    # 05 EDUCATION & CERTIFICATIONS
    add_section_heading("05 / Education & Certifications")
    for edu in data.get("education", []):
        add_split_row(edu.get("degree", ""), edu.get("period", ""))
        story.append(Paragraph(_esc(f"{edu.get('institution', '')} — {edu.get('location', '')}"), styles["item_sub"]))
        if edu.get("details"):
            story.append(Paragraph(_esc(edu["details"]), styles["body"]))

    certs = data.get("certifications", [])
    if certs:
        cert_str = "  •  ".join(f"{c['title']} ({c['year']})" for c in certs)
        story.append(Paragraph(f"<b>Certifications:</b> {_esc(cert_str)}", styles["skill_row"]))

    doc.build(story)
    return buf.getvalue()
