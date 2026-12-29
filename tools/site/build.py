#!/usr/bin/env python3
"""Builds the public topic pages (SEO) from the uploader state:
docs/mathe/ (Wurzelwerk.Mathe, Deutsch) and docs/math/ (RootWork Math, English):
one page per playlist with all videos (thumbnail -> YouTube), the free study pack, plus index + sitemap.xml."""
import html, json, os, re, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ST = json.load(open(os.path.join(ROOT, "tools/yt_autopilot/state.json"), encoding="utf-8"))
REG = json.load(open(os.path.join(ROOT, "tools/lernpakete/registry.json"), encoding="utf-8")).get("packs", [])
BASE = "https://brainrotstudios366-cloud.github.io/whatiflab"
CH = {"kanal1": dict(dir="mathe", lang="de", name="Wurzelwerk.Mathe", yt="https://www.youtube.com/channel/UC2qJe1O2xqoLGXR1M8enW9w",
                     ig="https://www.instagram.com/wurzelwerk.mathe/", h1="Mathe einfach erklärt – Videos nach Thema",
                     intro="Kurze Mathe-Tricks, typische Fehler und ausführliche Erklärvideos für Klasse 5–13 – sortiert nach Thema, mit kostenlosen Übungsblättern zum Ausdrucken.",
                     pack="📘 Gratis-Übungsheft mit Lösungen (PDF)", watch="Ansehen", more="Alle Themen", long="Ausführliches Video", short="Kurzvideo",
                     about="Jede Woche neue Videos auf YouTube und Instagram. Kostenlos, ohne Anmeldung.", follow="Kanal abonnieren"),
      "kanal2": dict(dir="math", lang="en", name="RootWork Math", yt="https://www.youtube.com/@rootworkmath",
                     ig="https://www.instagram.com/rootworkmath/", h1="Math made simple – videos by topic",
                     intro="Short math tricks, common mistakes, riddles and full lessons for grades 5–12, SAT and GCSE – sorted by topic, with free printable worksheets.",
                     pack="📘 Free worksheet with answers (PDF)", watch="Watch", more="All topics", long="Full lesson", short="Short",
                     about="New videos every week on YouTube and Instagram. Free, no sign-up.", follow="Subscribe")}
CSS = """body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1d3b6e;background:#fbfaf4;
background-image:linear-gradient(#e3e9f3 1px,transparent 1px),linear-gradient(90deg,#e3e9f3 1px,transparent 1px);background-size:22px 22px}
.w{max-width:980px;margin:0 auto;padding:24px 16px}h1{color:#d63a3a;margin:.2em 0}a{color:#1d6fe0}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}.c{background:#fff;border-radius:12px;box-shadow:0 2px 8px #0001;overflow:hidden}
.c img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}.c p{margin:8px 10px 12px;font-size:14px;line-height:1.35}.t{font-size:11px;color:#888}
.pk{display:inline-block;background:#ffe36e;padding:8px 14px;border-radius:8px;font-weight:700;text-decoration:none;color:#1d3b6e;margin:8px 0}
nav a{margin-right:14px}.b{background:#fff;padding:14px 18px;border-radius:12px;margin:18px 0}footer{font-size:13px;color:#667;margin-top:30px}"""


def slug(s):
    s = s.lower().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def clean(t):
    return re.sub(r"\s*#\S+", "", t).strip()


def page(c, title, desc, body, path):
    return f"""<!doctype html><html lang="{c['lang']}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title><meta name="description" content="{html.escape(desc[:155])}"><link rel="canonical" href="{BASE}/{path}">
<style>{CSS}</style></head><body><div class="w">{body}
<footer>{html.escape(c['name'])} · <a href="{c['yt']}">YouTube</a> · <a href="{c['ig']}">Instagram</a> · <a href="../privacy.html">Privacy</a></footer></div></body></html>"""


def build():
    urls = []
    for key, c in CH.items():
        out = os.path.join(ROOT, "docs", c["dir"]); os.makedirs(out, exist_ok=True)
        vids = sorted(ST.get("uploaded", {}).get(key, {}).values(), key=lambda v: v["at"], reverse=True)
        topics = {}
        for v in vids:
            topics.setdefault(v.get("playlist") or ("Weitere Videos" if c["lang"] == "de" else "More videos"), []).append(v)
        packs = {p["playlist"]: p for p in REG if p.get("channel") == key}
        cards = []
        for t, lst in sorted(topics.items(), key=lambda x: (x[0] in ("Weitere Videos", "More videos"), -len(x[1]))):
            s = slug(t)
            items = "".join(f'<div class="c"><a href="https://youtu.be/{v["video"]}"><img loading="lazy" alt="{html.escape(clean(v["title"]))}" '
                            f'src="https://i.ytimg.com/vi/{v["video"]}/hqdefault.jpg"></a><p><span class="t">{c["long"] if v.get("kind") == "long" else c["short"]}</span><br>'
                            f'<a href="https://youtu.be/{v["video"]}">{html.escape(clean(v["title"]))}</a></p></div>' for v in lst)
            pk = packs.get(t)
            pkh = f'<a class="pk" href="../lernpakete/{pk["file"]}">{c["pack"]}: {html.escape(pk["title"])}</a>' if pk else ""
            desc = f'{t}: {len(lst)} ' + ("Mathe-Videos – Tricks, typische Fehler und Erklärungen, kostenlos." if c["lang"] == "de" else "math videos – tricks, common mistakes and lessons, free.")
            body = (f'<nav><a href="index.html">← {c["more"]}</a></nav><h1>{html.escape(t)}</h1><p>{html.escape(desc)}</p>{pkh}'
                    f'<div class="g">{items}</div><div class="b">{c["about"]} <a href="{c["yt"]}">{c["follow"]}</a></div>')
            open(os.path.join(out, s + ".html"), "w", encoding="utf-8").write(page(c, f"{t} – {c['name']}", desc, body, f"{c['dir']}/{s}.html"))
            urls.append(f"{BASE}/{c['dir']}/{s}.html")
            first = lst[0]["video"]
            cards.append(f'<div class="c"><a href="{s}.html"><img loading="lazy" alt="{html.escape(t)}" src="https://i.ytimg.com/vi/{first}/hqdefault.jpg"></a>'
                         f'<p><a href="{s}.html"><b>{html.escape(t)}</b></a><br><span class="t">{len(lst)} Videos</span></p></div>')
        body = (f'<h1>{c["h1"]}</h1><p>{c["intro"]}</p><p><a class="pk" href="{c["yt"]}">▶ {c["name"]} – {c["follow"]}</a></p>'
                f'<div class="g">{"".join(cards)}</div>')
        open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(page(c, f"{c['h1']} | {c['name']}", c["intro"], body, f"{c['dir']}/"))
        urls.append(f"{BASE}/{c['dir']}/")
    today = datetime.date.today().isoformat()
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
        f"<url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n" for u in urls) + "</urlset>\n"
    open(os.path.join(ROOT, "docs", "sitemap.xml"), "w").write(sm)
    open(os.path.join(ROOT, "docs", "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
    print(f"Website: {len(urls)} Seiten")


if __name__ == "__main__":
    build()
