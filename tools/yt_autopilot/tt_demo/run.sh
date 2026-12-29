#!/bin/bash
# GitHub Actions: build caption + video, start the uploader UI, record the demo, upload the mp4 to Drive.
set -e
cd "$(dirname "$0")/.."
python - <<'PY'
import os, re, sys
sys.path.insert(0, "."); import upload as U, insta
ch = U.CFG["channels"]["kanal2"]
tok = U.access_token("DRIVE_REFRESH")
r = U.requests.get(U.DRIVE, params={"q": f"'{ch['drive_folder']}' in parents", "fields": "files(id,name,createdTime)", "orderBy": "createdTime desc", "pageSize": 40}, headers={"Authorization": f"Bearer {tok}"}, timeout=60)
fs = r.json()["files"]; names = {f["name"]: f for f in fs}
f = [f for f in fs if f["name"].endswith(".mp4") and os.path.splitext(f["name"])[0] + ".txt" in names][1]
os.makedirs("_demo", exist_ok=True)
U.download(tok, f["id"], "_demo/v.mp4")
d = open(U.download(tok, names[os.path.splitext(f["name"])[0] + ".txt"]["id"], "_demo/v.txt"), encoding="utf-8-sig").read()
m = re.search(r"^TITLE:(.*)$", d, flags=re.M); t = m.group(1).strip() if m else f["name"]
d = re.sub(r"(?m)^(TITLE|TAGS|KIND|FORMAT|PLAYLIST|COMMENT|SERIES):.*$\n?", "", d).strip()
open("_demo/cap.txt", "w").write(insta.caption(t, d, "en").replace("link in bio", "link in profile")[:1500]); print("Video:", f["name"])
PY
python tt_demo/app.py _demo/v.mp4 _demo/cap.txt & sleep 3
python tt_demo/record.py _demo/rec
ffmpeg -y -loglevel error -i _demo/rec/*.webm -c:v libx264 -pix_fmt yuv420p -crf 22 _demo/tiktok_demo.mp4
python - <<'PY'
import sys, json, uuid; sys.path.insert(0, "."); import upload as U
tok = U.access_token("DRIVE_REFRESH"); bnd = "d" + uuid.uuid4().hex
meta = json.dumps({"name": "TikTok-Demo RootWork Uploader.mp4", "parents": [U.TT_NOTE_FOLDER]})
body = (f"--{bnd}\r\nContent-Type: application/json\r\n\r\n{meta}\r\n--{bnd}\r\nContent-Type: video/mp4\r\n\r\n").encode() + open("_demo/tiktok_demo.mp4", "rb").read() + f"\r\n--{bnd}--".encode()
r = U.requests.post("https://www.googleapis.com/upload/drive/v3/files", params={"uploadType": "multipart"}, data=body, headers={"Authorization": f"Bearer {tok}", "Content-Type": f"multipart/related; boundary={bnd}"}, timeout=300)
print("Drive:", r.status_code, r.json().get("id"))
PY
