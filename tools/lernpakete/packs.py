#!/usr/bin/env python3
"""Lernpakete: Register, Links und Index-Seiten (GitHub Pages: docs/).

Register: tools/lernpakete/registry.json
    {"packs": [{"slug", "channel", "lang", "playlist", "title", "file", "date"}]}
PDFs liegen in docs/lernpakete/<slug>.pdf, öffentlich unter
    https://brainrotstudios366-cloud.github.io/whatiflab/lernpakete/<slug>.pdf
Index-Seiten: docs/lernpakete/index.html (DE) und docs/study-packs/index.html (EN).

    python3 tools/lernpakete/packs.py index      # Index-Seiten neu bauen
    python3 tools/lernpakete/packs.py link kanal1 "Kopfrechen-Tricks"
"""
import datetime, html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
REG = os.path.join(HERE, "registry.json")
DOCS = os.path.join(ROOT, "docs")
BASE = "https://brainrotstudios366-cloud.github.io/whatiflab/"
INDEX = {"de": "lernpakete/", "en": "study-packs/"}
LANG_OF = {"kanal1": "de", "kanal2": "en"}
MARK = "📘"


def load():
    try:
        return json.load(open(REG, encoding="utf-8"))
    except Exception:
        return {"packs": []}


def save(reg):
    reg["packs"].sort(key=lambda p: (p["channel"], p["date"]), reverse=False)
    json.dump(reg, open(REG, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def pack_for(channel, playlist, reg=None):
    """Newest pack of this channel for this playlist, or None."""
    reg = reg or load()
    c = [p for p in reg["packs"] if p["channel"] == channel and playlist and p["playlist"] == playlist]
    return sorted(c, key=lambda p: p["date"])[-1] if c else None


def link_url(channel, playlist, reg=None):
    p = pack_for(channel, playlist, reg)
    return BASE + "lernpakete/" + p["file"] if p else BASE + INDEX[LANG_OF.get(channel, "en")]


def link_line(channel, playlist, reg=None):
    lang = LANG_OF.get(channel, "en")
    url = link_url(channel, playlist, reg)
    if not pack_for(channel, playlist, reg):
        return (f"{MARK} Gratis-Lernpakete mit Übungen + Lösungen: {url}" if lang == "de"
                else f"{MARK} Free study packs with exercises + solutions: {url}")
    if lang == "de":
        return f"{MARK} Gratis-Lernpaket mit Übungen + Lösungen (PDF): {url}"
    return f"{MARK} Free study pack with exercises + solutions (PDF): {url}"


def put_line(desc, line):
    """Put the study-pack line into a description: replace an existing 📘 line, else insert it
    after a leading '▶ …' video link line (if any), otherwise at the very top."""
    lines = desc.split("\n")
    for i, l in enumerate(lines):
        if l.startswith(MARK):
            lines[i] = line
            return "\n".join(lines)
    at = 1 if lines and lines[0].startswith("▶") else 0
    if at:
        return "\n".join(lines[:1] + [line] + lines[1:])
    return line + "\n\n" + desc


PAGE = """<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<style>body{{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:720px;margin:40px auto;padding:0 16px;
line-height:1.6;color:#1f2933;background:#fbfaf4}}h1{{color:#1f6b45;margin-bottom:4px}}.sub{{color:#6b7280;margin-top:0}}
a.card{{display:block;border:1.5px solid #1f6b45;border-radius:10px;padding:14px 16px;margin:12px 0;text-decoration:none;color:#1f2933;background:#fff}}
a.card:hover{{background:#e9f3ec}}.t{{font-weight:700;color:#1f6b45;font-size:1.1em}}.m{{color:#6b7280;font-size:.9em}}
footer{{margin-top:40px;color:#6b7280;font-size:.85em}}</style></head>
<body><h1>{title}</h1><p class="sub">{sub}</p>
{cards}
<footer>{foot}</footer></body></html>
"""
TXT = {
    "de": {"title": "Gratis-Lernpakete – Wurzelwerk", "sub": "Erklärungen, Musterbeispiele, Übungen und alle Lösungen als PDF. "
           "Kostenlos, ohne Anmeldung. Jede Woche kommt ein neues dazu.", "pl": "Passt zur Playlist",
           "foot": "Wurzelwerk.Mathe auf YouTube · Darf frei geteilt werden.", "none": "Bald gibt es hier das erste Lernpaket."},
    "en": {"title": "Free Study Packs – RootWork Math", "sub": "Explanations, worked examples, exercises and all solutions as PDF. "
           "Free, no sign-up. A new one every week.", "pl": "Goes with the playlist",
           "foot": "RootWork Math on YouTube · Feel free to share.", "none": "The first study pack is coming soon."},
}


def build_index(reg=None):
    reg = reg or load()
    for lang, sub in INDEX.items():
        t = TXT[lang]
        ps = sorted([p for p in reg["packs"] if p["lang"] == lang], key=lambda p: p["date"], reverse=True)
        cards = "\n".join(
            f'<a class="card" href="{BASE}lernpakete/{html.escape(p["file"])}"><div class="t">{html.escape(p["title"])}</div>'
            f'<div class="m">PDF · {html.escape(p["date"])} · {t["pl"]}: {html.escape(p["playlist"])}</div></a>' for p in ps) \
            or f"<p>{t['none']}</p>"
        d = os.path.join(DOCS, sub)
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(
            PAGE.format(lang=lang, title=t["title"], sub=t["sub"], cards=cards, foot=t["foot"]))


def add(meta, pdf_bytes, reg=None):
    """Register one pack (meta: slug, channel, lang, playlist, title) and write its PDF. Returns the registry."""
    reg = reg or load()
    slug = re.sub(r"[^a-z0-9-]", "", meta["slug"].lower())[:60]
    if not slug or not pdf_bytes.startswith(b"%PDF") or len(pdf_bytes) > 15_000_000:
        raise ValueError(f"ungueltiges Lernpaket {meta.get('slug')!r}")
    if meta["channel"] not in LANG_OF or meta["lang"] != LANG_OF[meta["channel"]]:
        raise ValueError(f"Kanal/Sprache passen nicht: {meta['channel']} {meta['lang']}")
    os.makedirs(os.path.join(DOCS, "lernpakete"), exist_ok=True)
    open(os.path.join(DOCS, "lernpakete", slug + ".pdf"), "wb").write(pdf_bytes)
    reg["packs"] = [p for p in reg["packs"] if p["slug"] != slug]
    reg["packs"].append({"slug": slug, "channel": meta["channel"], "lang": meta["lang"], "playlist": meta["playlist"],
                         "title": meta["title"], "file": slug + ".pdf",
                         "date": meta.get("date") or datetime.date.today().isoformat()})
    save(reg)
    build_index(reg)
    return reg


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["index"]:
        build_index(); print("Index-Seiten gebaut")
    elif a[:1] == ["link"] and len(a) == 3:
        print(link_line(a[1], a[2]))
    elif a[:1] == ["add"] and len(a) == 3:   # add <meta.json> <pack.pdf>  (lokal, ohne Drive)
        add(json.load(open(a[1], encoding="utf-8")), open(a[2], "rb").read()); print("hinzugefuegt")
    else:
        sys.exit(__doc__)
