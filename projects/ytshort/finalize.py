#!/usr/bin/env python3
"""Check short.mp4 and write the upload files into an out dir:
  short: <File Title #Shorts>.mp4 + .txt      long (spec.mode='long'): <File Title>.mp4 + .txt (with chapters) + .jpg thumbnail + .srt subtitles
usage: python3 finalize.py <workdir> <outdir>
.txt sidecar = description + hashtags, plus 'TITLE:' (real YouTube title, may contain = ² etc.) and 'TAGS:' lines (read by tools/yt_autopilot/upload.py).
Prints sha256 + absolute paths for the Google Drive upload (create_file with base64Content 'sha256:<hex>:<path>')."""
import hashlib, json, os, re, shutil, subprocess, sys

wd, out = sys.argv[1], sys.argv[2]
spec = json.load(open(os.path.join(wd, "spec.json"), encoding="utf-8"))
lang = spec.get("lang", "de")
src = os.path.join(wd, "short.mp4")
pr = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", src]))
v = [s for s in pr["streams"] if s["codec_type"] == "video"][0]
a = [s for s in pr["streams"] if s["codec_type"] == "audio"]
dur = float(pr["format"]["duration"]); size = int(pr["format"]["size"])
LONG = spec.get("mode") == "long"
errs = []
want = (1920, 1080) if LONG else (1080, 1920)
if v["codec_name"] != "h264" or (v["width"], v["height"]) != want: errs.append(f"video {v['codec_name']} {v['width']}x{v['height']}")
if not a or a[0]["codec_name"] != "aac": errs.append("audio not AAC")
if not LONG and dur >= 59.5: errs.append(f"duration {dur:.1f}s >= 59.5")
if LONG and dur < 480 and not os.environ.get("ALLOW_SHORT"): errs.append(f"duration {dur:.1f}s < 8:00")
if not LONG and dur > 40: print(f"WARNING: short is {dur:.1f}s - data: shorts <= 35 s get ~2.5x more views; shorten the script")
if errs: sys.exit("ERROR: " + "; ".join(errs))
tim = json.load(open(os.path.join(wd, "vo", "timing.json")))
VO = [(l["t0"], l["t1"]) for l in tim["lines"]]
lines = spec["lines"]
CAP = [l.get("cap", l["say"]) if isinstance(l, dict) else l for l in lines]
def at_time(at):
    if isinstance(at, int): return VO[at][0]
    if isinstance(at, list): return VO[at[0]][0]
    return 0.0
def mmss(x):
    x = int(max(0, x)); return f"{x // 3600}:{x % 3600 // 60:02d}:{x % 60:02d}" if x >= 3600 else f"{x // 60}:{x % 60:02d}"
chapters = ""
if LONG:
    ch = [(0.0 if i == 0 else max(0.0, at_time(sec["at"]) - 0.7), sec["chapter"]) for i, sec in enumerate(spec.get("sections", [])) if sec.get("chapter")]
    if ch: ch[0] = (0.0, ch[0][1])
    ok = len(ch) >= 3 and all(ch[i + 1][0] - ch[i][0] >= 10 for i in range(len(ch) - 1))
    if not ok: print("WARNING: YouTube chapters need >= 3 chapters, first at 0:00, each >= 10 s")
    chapters = ("Kapitel:" if spec.get("lang", "de") == "de" else "Chapters:") + "\n" + "\n".join(f"{mmss(t)} {n}" for t, n in ch)
    cta = [sec for sec in spec.get("sections", []) if sec.get("type") == "cta"]
    if not cta: print("WARNING: no mid-video CTA section")
    else:
        f = at_time(cta[0]["at"]) / dur
        print(f"mid CTA at {f * 100:.0f} % of the video", "(WARNING: should be 45-55 %)" if not 0.42 <= f <= 0.58 else "OK")
    # subtitles (same sentence split as the on-screen captions)
    def srt_t(x):
        ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms % 3600000 // 60000:02d}:{ms % 60000 // 1000:02d},{ms % 1000:03d}"
    cues = []
    for l, s in enumerate(CAP):
        parts = [p.strip() for p in re.split(r"(?<=[.!?])\s+", s) if p.strip()]; c = 0; n = len(s)
        for p in parts:
            i = s.find(p, c); a0 = VO[l][0] + i / n * (VO[l][1] - VO[l][0]); b0 = VO[l][0] + (i + len(p)) / n * (VO[l][1] - VO[l][0]); cues.append((a0, b0 + 0.25, p)); c = i + len(p)
    srt = "\n".join(f"{k + 1}\n{srt_t(a0)} --> {srt_t(min(b0, cues[k + 1][0] - 0.02) if k + 1 < len(cues) else b0)}\n{p}\n" for k, (a0, b0, p) in enumerate(cues))

def file_title(t):
    t = t.replace("#Shorts", "").replace("#shorts", "")
    t = re.sub(r"[^\w\s?!\-]", " ", t, flags=re.U).replace("_", " ")
    t = re.sub(r"\s+", " ", t).strip()
    return t[:90].rstrip(" -") if LONG else t[:90 - len(" #Shorts")].rstrip(" -") + " #Shorts"

yt_title = re.sub(r"\s*#shorts\b", "", spec["title"].strip(), flags=re.I).replace("<", "").replace(">", "")
yt_title = re.sub(r"\s*#\d+\b", "", yt_title).strip()  # no series number '#4' in the title (would be a hashtag) - it is in the description
fname = file_title(spec.get("file_title") or spec["title"])

tags, total = [], 0
for tg in spec.get("tags", []):
    tg = tg.replace("<", "").replace(">", "").replace(",", " ").strip()
    if not tg or tg.lower() in [x.lower() for x in tags]: continue
    cost = len(tg) + (2 if " " in tg else 0) + 1
    if total + cost > 480: break
    tags.append(tg); total += cost
hs = []
for h in spec.get("hashtags", []) + ([] if LONG else ["#shorts"]):
    h = "#" + re.sub(r"[^\w]", "", h.lstrip("#"), flags=re.U)
    if len(h) > 1 and h.lower() not in [x.lower() for x in hs]: hs.append(h)
# YouTube: >15 hashtags => ALL ignored; the first 3 appear above the title -> keep the spec order (most specific first), max 12
if not LONG and "#shorts" in [x.lower() for x in hs]:
    hs = [x for x in hs if x.lower() != "#shorts"]; hs.insert(min(2, len(hs)), "#shorts")
hs = hs[:12]
# Shorts player shows the TITLE hashtags (not the description) -> title = hook + the 3 most specific topic hashtags, no '#Shorts'
if not LONG:
    for h in [x for x in hs if x.lower() != "#shorts"][:3]:
        if h.lower() not in yt_title.lower() and len(yt_title) + 1 + len(h) <= 100: yt_title += " " + h
yt_title = yt_title[:100]
# (KI-Kennzeichnung erfolgt NUR ueber das offizielle YouTube-Flag containsSyntheticMedia im Uploader – nicht im Text, Wunsch des Besitzers)
foot = {"de": "👍 Like + 🔔 Abo für jeden Tag neue Mathe-Tricks.",
        "en": "👍 Like + 🔔 Subscribe for new math tricks every day."}[lang]
foot_long = {"de": "👍 Like + 🔔 Abo – jeden Tag neue Mathe-Themen und hilfreiche Tipps.",
             "en": "👍 Like + 🔔 Subscribe – new math topics and helpful tips every day."}[lang]
series = spec.get("series", "").strip()
first = spec.get("description", "").strip()
if series: first += "\n" + ("Serie: " if lang == "de" else "Series: ") + series
comment = spec.get("comment", "").strip() or {"de": "Was hast du zuerst gedacht? Schreib deine Antwort hier rein 👇",
                                               "en": "What was your first answer? Drop it below 👇"}[lang]
meta = {"KIND": "long" if LONG else "short", "FORMAT": spec.get("format", spec.get("long_type", "")), "PLAYLIST": spec.get("playlist", ""),
        "COMMENT": comment.replace("\n", " "), "SERIES": series}
if not meta["PLAYLIST"]: print("WARNING: no 'playlist' in spec (use one of config.json playlists)")
desc = first + ("\n\n" + chapters if chapters else "") + "\n\n" + (foot_long if LONG else foot) + "\n\n" + " ".join(hs) + "\n\nTITLE: " + yt_title + "\nTAGS: " + ", ".join(tags) + "\n" + \
    "".join(f"{k}: {v}\n" for k, v in meta.items() if v)
os.makedirs(out, exist_ok=True)
mp4 = os.path.abspath(os.path.join(out, fname + ".mp4")); txt = os.path.abspath(os.path.join(out, fname + ".txt"))
shutil.copy(src, mp4); open(txt, "w", encoding="utf-8").write(desc)
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
res = {"title": yt_title, "file": fname, "duration": round(dur, 1), "mb": round(size / 1e6, 1), "tags": len(tags), "hashtags": len(hs),
       "mp4": mp4, "mp4_sha256": sha(mp4), "txt": txt, "txt_sha256": sha(txt)}
if LONG:
    jpg = os.path.abspath(os.path.join(out, fname + ".jpg")); srtp = os.path.abspath(os.path.join(out, fname + ".srt"))
    th = os.path.join(wd, "thumbnail.jpg")
    if os.path.exists(th):
        from PIL import Image
        im = Image.open(th).convert("RGB"); q = 90
        while True:
            im.save(jpg, quality=q)
            if os.path.getsize(jpg) < 1.9e6 or q < 50: break
            q -= 10
        res.update(jpg=jpg, jpg_sha256=sha(jpg))
    else:
        print("WARNING: no thumbnail.jpg (run node thumb.js)")
    open(srtp, "w", encoding="utf-8").write(srt); res.update(srt=srtp, srt_sha256=sha(srtp))
# The Drive connector accepts only ~7 MB per file -> bigger videos are uploaded as parts "<name>.mp4.partNNofMM"
# (the GitHub uploader joins them again). Upload ALL parts in order, part 1 first; then delete nothing locally.
PART = 6_500_000
if size > PART:
    data = open(mp4, "rb").read(); n = (len(data) + PART - 1) // PART; parts = []
    for i in range(n):
        pp = f"{mp4}.part{i + 1:02d}of{n:02d}"; open(pp, "wb").write(data[i * PART:(i + 1) * PART])
        parts.append({"path": pp, "name": os.path.basename(pp), "sha256": sha(pp)})
    os.remove(mp4); res.pop("mp4"); res.pop("mp4_sha256"); res["mp4_parts"] = parts
    res["NOTE"] = "Drive: zuerst .txt/.jpg, dann ALLE mp4_parts der Reihe nach hochladen (contentMimeType application/octet-stream)"
print(json.dumps(res, ensure_ascii=False, indent=1))
