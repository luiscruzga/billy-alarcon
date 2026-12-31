#!/usr/bin/env python3
"""Genera el CV en Word (.docx) desde data/cv.json, con foto y diseño a color.

Uso:  python3 scripts/build_docx.py            -> cv/Billy_Alarcon_CV_ES.docx y _EN.docx
Requiere: pip install python-docx
"""
import json
from pathlib import Path

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "data" / "cv.json").read_text(encoding="utf-8"))

NAVY = RGBColor(0x0C, 0x1A, 0x22)  # tinta
INDIGO = RGBColor(0x00, 0x7F, 0x95)  # cian
CYAN = RGBColor(0x1B, 0x7A, 0x3D)  # verde
VIOLET = RGBColor(0x9A, 0x58, 0x00)  # ámbar oscuro
INK = RGBColor(0x0C, 0x1A, 0x22)
MUTED = RGBColor(0x4C, 0x62, 0x6C)
FONT = "Calibri"
SERIF = "Trebuchet MS"
PAGE_W = 21.0
SEC = 0
MARGIN = 1.6

LABELS = {
    "es": dict(profile="Perfil profesional", skills="Competencias técnicas", exp="Experiencia profesional",
               edu="Formación", com="Logros y comunidad", areas="Áreas",
               present="Presente",
               more="Versión interactiva con buscador en",
               hl="Qué aporto",
               months="Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic".split()),
    "en": dict(profile="Professional profile", skills="Technical skills", exp="Professional experience",
               edu="Education", com="Achievements & community", areas="Areas",
               present="Present",
               more="Interactive, searchable version at",
               hl="What I bring",
               months="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()),
}


# ---------- low-level helpers ----------
def fmt(ym, L):
    if not ym:
        return L["present"]
    y, *m = ym.split("-")
    return f'{L["months"][int(m[0]) - 1]} {y}' if m else y


def run(p, text, bold=False, italic=False, color=INK, size=10, font=FONT):
    r = p.add_run(text)
    r.bold, r.italic = bold, italic
    r.font.size, r.font.color.rgb, r.font.name = Pt(size), color, font
    r._element.rPr.rFonts.set(qn("w:eastAsia"), font)
    return r


def link(p, text, url, color=INDIGO, size=8.5, font=FONT):
    """Hipervínculo real (clicable en Word y reconocible por los ATS)."""
    r_id = p.part.relate_to(url, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink", is_external=True)
    h = OxmlElement("w:hyperlink")
    h.set(qn("r:id"), r_id)
    r = run(p, text, color=color, size=size, font=font)
    h.append(r._element)
    p._p.append(h)
    return r


def spacing(p, before=0, after=2, line=1.1):
    pf = p.paragraph_format
    pf.space_before, pf.space_after, pf.line_spacing = Pt(before), Pt(after), line


def shade(cell, hex_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), hex_color)
    tcPr.append(shd)


def cell_margins(cell, top=0, bottom=0, left=0, right=0):
    tcPr = cell._tc.get_or_add_tcPr()
    mar = OxmlElement("w:tcMar")
    for k, v in (("top", top), ("bottom", bottom), ("start", left), ("end", right)):
        e = OxmlElement(f"w:{k}"); e.set(qn("w:w"), str(int(v * 567))); e.set(qn("w:type"), "dxa"); mar.append(e)
    tcPr.append(mar)


def table_borders(table, color=None, size=4):
    tblPr = table._tbl.tblPr
    b = OxmlElement("w:tblBorders")
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        e = OxmlElement(f"w:{edge}")
        if color:
            e.set(qn("w:val"), "single"); e.set(qn("w:sz"), str(size)); e.set(qn("w:color"), color)
        else:
            e.set(qn("w:val"), "nil")
        b.append(e)
    tblPr.append(b)


def para_border(p, side="bottom", color="C7D2FE", size=6, space=1):
    pPr = p._p.get_or_add_pPr()
    bdr = OxmlElement("w:pBdr")
    e = OxmlElement(f"w:{side}")
    e.set(qn("w:val"), "single"); e.set(qn("w:sz"), str(size)); e.set(qn("w:space"), str(space)); e.set(qn("w:color"), color)
    bdr.append(e); pPr.append(bdr)


def keep_next(p):
    p.paragraph_format.keep_with_next = True


# ---------- building blocks ----------
def header(doc, m, d):
    t = doc.add_table(rows=1, cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    table_borders(t)
    inner = PAGE_W - 2 * MARGIN
    widths = (Cm(4.3), Cm(inner - 4.3))
    for col, w in zip(t.columns, widths):
        col.width = w
    for c, w in zip(t.rows[0].cells, widths):
        c.width = w
        shade(c, "E8F3F6")
        c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    a, b = t.rows[0].cells
    cell_margins(a, top=0.5, bottom=0.5, left=0.5, right=0.2)
    cell_margins(b, top=0.5, bottom=0.5, left=0.3, right=0.5)

    p = a.paragraphs[0]
    p.add_run().add_picture(str(ROOT / "assets/img/badge.png"), width=Cm(3.3))

    p = b.paragraphs[0]; spacing(p, after=0)
    parts = m["name"].split(" ")
    run(p, " ".join(parts[:2]) + " ", bold=True, color=INK, size=20, font=SERIF)
    run(p, " ".join(parts[2:]), bold=True, color=INDIGO, size=20, font=SERIF)
    p = b.add_paragraph(); spacing(p, after=1)
    run(p, "> ", bold=True, color=INDIGO, size=11)
    run(p, d["title"], bold=True, color=INK, size=11, font="Consolas")
    p = b.add_paragraph(); spacing(p, after=5)
    tech = d["headline"]
    run(p, tech, color=MUTED, size=8.5)
    p = b.add_paragraph(); spacing(p, after=1)
    run(p, f'{m["location"]}   ·   {m["phone"]}   ·   ', color=INK, size=8.5)
    link(p, m["email"], f'mailto:{m["email"]}', color=INK)
    p = b.add_paragraph(); spacing(p, after=0)
    link(p, f'linkedin.com/in/{m["linkedinLabel"]}', m["linkedin"])
    run(p, "   ·   ", color=MUTED, size=8.5)
    link(p, m["website"].replace("https://", ""), m["website"])

    # gradient-like accent strip
    s = doc.add_table(rows=1, cols=3)
    s.alignment = WD_TABLE_ALIGNMENT.CENTER
    table_borders(s)
    for c, col in zip(s.rows[0].cells, ("007F95", "0C1A22", "0C1A22")):
        c.width = Cm(inner / 3); shade(c, col)
        cp = c.paragraphs[0]; spacing(cp, after=0, line=0.5); run(cp, " ", size=2)
    tr = s.rows[0]._tr
    trPr = tr.get_or_add_trPr(); h = OxmlElement("w:trHeight"); h.set(qn("w:val"), "70"); h.set(qn("w:hRule"), "exact"); trPr.append(h)


def heading(doc, text):
    p = doc.add_paragraph(); spacing(p, before=8, after=3)
    global SEC
    SEC += 1
    run(p, f"{SEC:02d}. ", italic=True, color=INDIGO, size=11, font=SERIF)
    run(p, text, bold=True, color=NAVY, size=15, font=SERIF)
    para_border(p, color="0C1A22", size=6, space=2)
    keep_next(p)


def bullet(container, parts, size=10, after=1.5):
    p = container.add_paragraph(style="List Bullet")
    spacing(p, after=after, line=1.03)
    for text, kw in parts:
        kw = {"size": size, **kw}
        run(p, text, **kw)
    return p


def skills_table(doc, skills):
    inner = PAGE_W - 2 * MARGIN
    first, rest = skills[0], skills[1:]
    rows = [[first]] + [rest[i:i + 2] for i in range(0, len(rest), 2)]
    t = doc.add_table(rows=len(rows), cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    table_borders(t, color="FFFFFF", size=12)
    colors = ["E0F1F5", "E4F2E8", "FBF0DF"]
    titles = [INDIGO, CYAN, VIOLET]
    k = 0
    for r, group in zip(t.rows, rows):
        cells = r.cells
        if len(group) == 1:
            cells = [cells[0].merge(cells[1])]
        for c, s in zip(cells, group):
            c.width = Cm(inner if len(group) == 1 else inner / 2)
            shade(c, colors[k % 3]); cell_margins(c, top=0.15, bottom=0.15, left=0.25, right=0.25)
            p = c.paragraphs[0]; spacing(p, after=1)
            run(p, s["group"], bold=True, color=titles[k % 3], size=10, font=SERIF)
            p = c.add_paragraph(); spacing(p, after=0)
            run(p, "  ·  ".join(s["items"]), color=INK, size=8.8)
            k += 1


def build(lang):
    global SEC
    SEC = 0
    d, m, L = DATA[lang], DATA["meta"], LABELS[lang]
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(PAGE_W), Cm(29.7)
    sec.left_margin = sec.right_margin = Cm(MARGIN)
    sec.top_margin, sec.bottom_margin = Cm(1.2), Cm(1.3)
    st = doc.styles["Normal"]
    st.font.name, st.font.size = FONT, Pt(10)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), FONT)

    header(doc, m, d)

    heading(doc, L["profile"])
    for para in d["summary"]:
        p = doc.add_paragraph(); spacing(p, after=3, line=1.05)
        run(p, para, size=9.5)

    heading(doc, L["hl"])
    for h in d["highlights"]:
        bullet(doc, [(h["title"] + ". ", dict(bold=True)), (h["text"], {}), (f'  ({h["where"]})', dict(color=MUTED, italic=True, size=8.8))], size=9.3)

    heading(doc, L["exp"])
    tab = Cm(PAGE_W - 2 * MARGIN)
    for j in d["experience"]:
        p = doc.add_paragraph(); spacing(p, before=5, after=0)
        keep_next(p)
        p.paragraph_format.tab_stops.add_tab_stop(tab, WD_TAB_ALIGNMENT.RIGHT)
        run(p, "● ", color=INK, size=10)
        run(p, j["role"], bold=True, color=NAVY, size=11.5, font=SERIF)
        run(p, f'\t{fmt(j["start"], L)} – {fmt(j["end"], L)}', color=INDIGO, size=9, font="Consolas")
        p = doc.add_paragraph(); spacing(p, after=2)
        keep_next(p)
        p.paragraph_format.left_indent = Cm(0.45)
        run(p, j["company"], bold=True, color=INDIGO, size=9.5)
        run(p, f' · {j["area"]}', color=MUTED, size=9.5)
        for b in j["bullets"]:
            bullet(doc, [(b, {})], size=9.3)
        if j["stack"]:
            p = doc.add_paragraph(); spacing(p, after=2)
            p.paragraph_format.left_indent = Cm(0.63)
            run(p, L["areas"] + ": ", bold=True, color=VIOLET, size=8.8)
            run(p, " · ".join(j["stack"]), italic=True, color=MUTED, size=8.8)

    heading(doc, L["skills"])
    skills_table(doc, d["skills"])

    heading(doc, L["edu"])
    for e in d["education"]:
        bullet(doc, [(e["degree"], dict(bold=True)), (f' – {e["school"]} · {e["when"]}', dict(color=MUTED))])

    heading(doc, L["com"])
    for c in d["community"]:
        bullet(doc, [(f'{c["name"]} · {c["org"]}', dict(bold=True)), (" — " + c["desc"], dict(color=MUTED))])

    p = doc.add_paragraph(); spacing(p, before=10, after=0)
    para_border(p, side="top", color="CFDDE2", size=6, space=4)
    run(p, f'{L["more"]} ', color=MUTED, size=8.5)
    link(p, m["website"].replace("https://", ""), m["website"])
    p.alignment = 1

    out = ROOT / "cv" / f"{m['pdf']}_{lang.upper()}.docx"
    doc.save(out)
    print("✔", out.relative_to(ROOT))


if __name__ == "__main__":
    for lg in ("es", "en"):
        build(lg)
