#!/usr/bin/env python3
"""One-off: put the already-published RootWork shorts (still in the Drive trash, <30 days) into the TikTok queue.
Best-performing first (YouTube views from stats.json). Name prefix 1-NNN sorts before the daily queue (2027...)."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upload as U, insta
KEY = "kanal2"
SKIP = ("Percent the RIGHT way", "Shoes and socks")   # already on TikTok
ch = U.CFG["channels"][KEY]; q = U.CFG["tiktok_queue"][KEY]
tok = U.access_token("DRIVE_REFRESH" if os.environ.get("DRIVE_REFRESH", "").strip() else "YT_REFRESH_KANAL1")
files, page = [], None
while True:
    p = {"q": f"'{ch['drive_folder']}' in parents and trashed=true", "fields": "nextPageToken,files(id,name,createdTime,size)", "pageSize": 200}
    if page: p["pageToken"] = page
    j = U.requests.get(U.DRIVE, params=p, headers={"Authorization": f"Bearer {tok}"}, timeout=60).json()
    files += j.get("files", []); page = j.get("nextPageToken")
    if not page: break
by = {f["name"]: f for f in files}
views = {}
try:
    for v in json.load(open(os.path.join(U.HERE, "stats.json")))["channels"][KEY]["videos"]:
        views[re.sub(r"\W+", "", v["title"].lower())[:40]] = int(v.get("viewCount", 0))
except Exception as e:
    print("stats:", e)
shorts = [f for f in files if f["name"].endswith("#Shorts.mp4") and not any(s in f["name"] for s in SKIP)
          and f["name"][:-4] + ".txt" in by]
def score(f):
    k = re.sub(r"\W+", "", U.clean_title(f["name"]).lower())[:40]
    return max([v for t, v in views.items() if t[:25] == k[:25]] or [0])
shorts.sort(key=score, reverse=True)
ONLY = [x.strip() for x in os.environ.get("ONLY", "").split("|") if x.strip()]
if ONLY:
    shorts = [f for f in shorts if any(o in f["name"] for o in ONLY)]
tmp = os.path.join(U.HERE, "_tmp"); os.makedirs(tmp, exist_ok=True)
for i, f in enumerate(shorts, 1):
    try:
        vp = U.download(tok, f["id"], os.path.join(tmp, "b.mp4"))
        desc = open(U.download(tok, by[f["name"][:-4] + ".txt"]["id"], os.path.join(tmp, "b.txt")), encoding="utf-8-sig").read()
        m = re.search(r"^TITLE:(.*)$", desc, flags=re.M); title = m.group(1).strip() if m else U.clean_title(f["name"])
        desc = re.sub(r"(?m)^(TITLE|TAGS|KIND|FORMAT|PLAYLIST|COMMENT|SERIES):.*$\n?", "", desc).strip()
        cap = insta.caption(title, desc, "en").replace("link in bio", "link in profile")
        base = f"1-{(60 + i) if ONLY else i:03d}_" + re.sub(r"[^A-Za-z0-9]+", "-", title)[:60].strip("-")
        src = vp
        if os.path.getsize(vp) > 3_500_000:   # reuse the size fix of the daily queue
            import subprocess
            src = vp + ".tt.mp4"
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", vp, "-c:v", "libx264", "-b:v", "700k", "-maxrate", "700k",
                            "-bufsize", "1400k", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", src], check=True)
        U.drive_put(tok, q, base + ".mp4", open(src, "rb").read(), "video/mp4")
        U.drive_put(tok, q, base + ".txt", cap.encode("utf-8"), "text/plain")
        print(f"{i:3d} queued ({score(f)} views): {title}")
    except Exception as e:
        print("FEHLER", f["name"], e)
print("fertig:", len(shorts))
