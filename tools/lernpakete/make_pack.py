#!/usr/bin/env python3
"""Lernpaket-/Study-Pack-Generator (Wurzelwerk DE / RootWork EN).

    python3 tools/lernpakete/make_pack.py spec.json out.pdf

spec.json (Beispiel: tools/lernpakete/example_spec.json):
{
  "lang": "de" | "en", "channel": "kanal1" | "kanal2", "playlist": "<exakter Playlist-Name aus config.json>",
  "slug": "brueche-de", "title": "Brüche", "subtitle": "Das komplette Lernpaket",
  "tagline": "Erklärungen • Musterbeispiele • 20 Übungen • alle Lösungen", "audience": "Für die 5. bis 8. Schulstufe",
  "sections": [ {"heading": "Was ist ein Bruch?", "blocks": [
        {"p": "Text, <b>fett</b> erlaubt"}, {"formula": "a/b"}, {"bullets": ["…", "…"]},
        {"box": "example" | "warn" | "tip", "title": "Musterbeispiel", "lines": ["…", "…"]} ]} ],
  "exercises": [ {"group": "A) Kürzen", "items": [ {"q": "Kürze 12/18", "a": "2/3", "check": "F(12,18) == F(2,3)"} ]} ],
  "cheatsheet": [["Kürzen", "Zähler und Nenner durch dieselbe Zahl teilen"]],
  "outro": "Mehr Mathe-Tipps findest du auf Wurzelwerk. Viel Erfolg!"
}

SICHERHEIT: Jede Übung braucht "check" = Python-Ausdruck, der True ergeben muss (F = Fraction, sqrt, isclose, pi …).
Ein falscher oder fehlender Check bricht ab -> kein PDF mit falschen Lösungen. Auch Musterbeispiele dürfen
"checks": ["…"] haben. Keine Namen/Adressen von echten Personen ins PDF; Autor ist nur die Marke.
"""
import json, math, sys
from fractions import Fraction as F
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, Frame, KeepTogether, PageBreak, PageTemplate, Paragraph,
                                Spacer, Table, TableStyle)

FD = "/usr/share/fonts/truetype/dejavu/"
pdfmetrics.registerFont(TTFont("DV", FD + "DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("DVB", FD + "DejaVuSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("DVI", FD + "DejaVuSans-Oblique.ttf"))
pdfmetrics.registerFont(TTFont("DVBI", FD + "DejaVuSans-BoldOblique.ttf"))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily("DV", normal="DV", bold="DVB", italic="DVI", boldItalic="DVBI")

GREEN = colors.HexColor("#1f6b45")
LIGHT = colors.HexColor("#e9f3ec")
WARN = colors.HexColor("#fdf3cf")
WARN_B = colors.HexColor("#d9b43a")
GREY = colors.HexColor("#6b7280")
TXT = colors.HexColor("#1f2933")

BRAND = {"de": "WURZELWERK", "en": "ROOTWORK"}
BRAND_NAME = {"de": "Wurzelwerk", "en": "RootWork"}
L = {
    "de": {"toc": "Inhalt", "ex": "Übungen", "sol": "Lösungen", "cheat": "Spickzettel", "page": "Seite",
           "how_t": "So lernst du mit diesem Paket",
           "how": "Lies zuerst die Erklärung, rechne dann das Musterbeispiel selbst nach (Lösung abdecken!) "
                  "und mach erst danach die Übungen. Kontrolliere am Ende mit den Lösungen.",
           "foot": "Gratis-Lernpaket · darf frei geteilt werden", "print": "zum Ausdrucken"},
    "en": {"toc": "Contents", "ex": "Exercises", "sol": "Solutions", "cheat": "Cheat sheet", "page": "Page",
           "how_t": "How to use this pack",
           "how": "Read the explanation first, then redo the worked example yourself (cover the answer!) "
                  "and only then try the exercises. Check yourself with the solutions at the end.",
           "foot": "Free study pack · feel free to share", "print": "to print"},
}

SAFE = {"F": F, "Fraction": F, "sqrt": math.sqrt, "isclose": math.isclose, "pi": math.pi, "abs": abs,
        "round": round, "math": math, "min": min, "max": max, "sum": sum, "all": all, "any": any, "range": range}


def run_checks(spec):
    n, bad = 0, []
    for g in spec["exercises"]:
        for it in g["items"]:
            c = it.get("check")
            if not c:
                bad.append(f"KEIN check: {it['q']}")
                continue
            try:
                ok = eval(c, {"__builtins__": {}}, dict(SAFE)) is True
            except Exception as e:
                ok = False
                c += f"  ({e})"
            n += 1
            if not ok:
                bad.append(f"FALSCH: {it['q']} -> {it['a']}   check: {c}")
    for s in spec["sections"]:
        for b in s["blocks"]:
            for c in b.get("checks", []):
                n += 1
                try:
                    if eval(c, {"__builtins__": {}}, dict(SAFE)) is not True:
                        bad.append(f"Beispiel FALSCH: {c}")
                except Exception as e:
                    bad.append(f"Beispiel-Check Fehler: {c} ({e})")
    if bad:
        sys.exit("Mathe-Pruefung fehlgeschlagen:\n  " + "\n  ".join(bad))
    return n


def build(spec, out):
    lang = spec["lang"]
    t = L[lang]
    brand = BRAND[lang]
    n_checks = run_checks(spec)
    def ss(name, **kw):
        base = dict(fontName="DV", fontSize=10.5, leading=15, textColor=TXT)
        base.update(kw)
        return ParagraphStyle(name, **base)
    S = {
        "p": ss("p", spaceAfter=5), "h1": ss("h1", fontName="DVB", fontSize=17, leading=22, textColor=GREEN,
                                             spaceBefore=6, spaceAfter=8),
        "h2": ss("h2", fontName="DVB", fontSize=12.5, leading=17, textColor=GREEN, spaceBefore=8, spaceAfter=5, keepWithNext=1),
        "f": ss("f", fontName="DVB", fontSize=15, leading=20, alignment=TA_CENTER),
        "b": ss("b", leftIndent=12, bulletIndent=2, spaceAfter=2), "box": ss("box", leading=14),
        "boxt": ss("boxt", fontName="DVB"), "q": ss("q"), "num": ss("num", fontName="DVB", textColor=GREEN),
        "small": ss("small", fontSize=9, textColor=GREY, alignment=TA_CENTER),
        "cell": ss("cell", fontSize=9.5, leading=13), "cellb": ss("cellb", fontName="DVB", fontSize=9.5, leading=13),
    }
    W = A4[0] - 40 * mm

    def box(kind, title, lines):
        bg, br = {"example": (LIGHT, GREEN), "tip": (LIGHT, GREEN), "warn": (WARN, WARN_B)}[kind]
        body = [Paragraph(title, S["boxt"])] + [Paragraph(x, S["box"]) for x in lines]
        tb = Table([[body]], colWidths=[W])
        tb.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), bg), ("BOX", (0, 0), (-1, -1), 1.2, br),
                                ("LEFTPADDING", (0, 0), (-1, -1), 9), ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                                ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
        return KeepTogether([Spacer(1, 4), tb, Spacer(1, 6)])

    story = [Spacer(1, 70 * mm), Paragraph(spec["title"], ss("ct", fontName="DVB", fontSize=30, leading=36,
                                                              textColor=GREEN, alignment=TA_CENTER)),
             Paragraph(spec.get("subtitle", ""), ss("cs", fontSize=14, leading=20, textColor=GREY, alignment=TA_CENTER)),
             Spacer(1, 14 * mm), Paragraph(spec.get("tagline", ""), ss("cg", alignment=TA_CENTER)),
             Spacer(1, 3 * mm), Paragraph(spec.get("audience", ""), ss("ca", alignment=TA_CENTER, textColor=GREY)),
             PageBreak(), Paragraph(t["toc"], S["h1"])]
    for i, s in enumerate(spec["sections"], 1):
        story.append(Paragraph(f"{i}. {s['heading']}", S["p"]))
    k = len(spec["sections"])
    story += [Paragraph(f"{k + 1}. {t['ex']}", S["p"]), Paragraph(f"{k + 2}. {t['sol']}", S["p"]),
              Paragraph(f"{t['cheat']} {t['print']}", S["p"]), Spacer(1, 8), box("warn", t["how_t"], [t["how"]]),
              PageBreak()]
    for i, s in enumerate(spec["sections"], 1):
        story.append(Paragraph(f"{i}. {s['heading']}", S["h1"]))
        for b in s["blocks"]:
            if "p" in b:
                story.append(Paragraph(b["p"], S["p"]))
            elif "formula" in b:
                tb = Table([[Paragraph(b["formula"], S["f"])]], colWidths=[W * 0.7])
                tb.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 1.4, GREEN), ("TOPPADDING", (0, 0), (-1, -1), 6),
                                        ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
                story += [Spacer(1, 3), tb, Spacer(1, 7)]
            elif "bullets" in b:
                story += [Paragraph(x, S["b"], bulletText="•") for x in b["bullets"]]
                story.append(Spacer(1, 4))
            elif "box" in b:
                story.append(box(b["box"], b.get("title", ""), b.get("lines", [])))
    story += [PageBreak(), Paragraph(f"{k + 1}. {t['ex']}", S["h1"])]
    num, sols = 0, []
    for g in spec["exercises"]:
        story.append(Paragraph(g["group"], S["h2"]))
        rows = []
        for it in g["items"]:
            num += 1
            rows.append([Paragraph(str(num), S["num"]), Paragraph(it["q"], S["q"])])
            sols.append([Paragraph(str(num), S["num"]), Paragraph(it["a"], S["q"])])
        tb = Table(rows, colWidths=[12 * mm, W - 12 * mm])
        tb.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.4,
                                colors.HexColor("#d1d5db")), ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
                                ("TOPPADDING", (0, 0), (-1, -1), 6)]))
        story.append(tb)
    story += [PageBreak(), Paragraph(f"{k + 2}. {t['sol']}", S["h1"])]
    tb = Table(sols, colWidths=[12 * mm, W - 12 * mm])
    tb.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.3,
                            colors.HexColor("#e5e7eb"))]))
    story += [tb, PageBreak(), Paragraph(f"{t['cheat']}: {spec['title']}", S["h1"])]
    if spec.get("cheatsheet"):
        rows = [[Paragraph(a, S["cellb"]), Paragraph(b, S["cell"])] for a, b in spec["cheatsheet"]]
        tb = Table(rows, colWidths=[W * 0.3, W * 0.7])
        tb.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.6, GREEN), ("BACKGROUND", (0, 0), (0, -1), LIGHT),
                                ("VALIGN", (0, 0), (-1, -1), "TOP"), ("TOPPADDING", (0, 0), (-1, -1), 5),
                                ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
        story.append(tb)
    if spec.get("outro"):
        story += [Spacer(1, 12), Paragraph(spec["outro"], ss("o", alignment=TA_CENTER, textColor=GREEN))]

    def cover(c, d):
        c.saveState()
        c.setFillColor(GREEN)
        c.rect(0, 0, A4[0], 32 * mm, stroke=0, fill=1)
        c.setFillColor(colors.white)
        c.setFont("DVB", 15)
        c.drawCentredString(A4[0] / 2, 14 * mm, brand)
        c.restoreState()

    def page(c, d):
        c.saveState()
        c.setFont("DV", 8)
        c.setFillColor(GREY)
        c.drawString(20 * mm, 12 * mm, f"{BRAND_NAME[lang]} | {spec['title']} | {t['foot']}")
        c.drawRightString(A4[0] - 20 * mm, 12 * mm, f"{t['page']} {d.page}")
        c.setStrokeColor(GREEN)
        c.setLineWidth(2)
        c.line(20 * mm, A4[1] - 14 * mm, A4[0] - 20 * mm, A4[1] - 14 * mm)
        c.restoreState()

    doc = BaseDocTemplate(out, pagesize=A4, title=f"{spec['title']} - {spec.get('subtitle', '')}",
                          author=BRAND_NAME[lang], subject=spec.get("playlist", ""), creator=BRAND_NAME[lang],
                          leftMargin=20 * mm, rightMargin=20 * mm, topMargin=22 * mm, bottomMargin=22 * mm)
    fr = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="f")
    doc.addPageTemplates([PageTemplate("cover", [fr], onPage=cover, autoNextPageTemplate="page"),
                          PageTemplate("page", [fr], onPage=page)])
    doc.build(story)
    print(f"OK {out}: {num} Übungen, {n_checks} Mathe-Checks bestanden")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    build(json.load(open(sys.argv[1], encoding="utf-8")), sys.argv[2])
