#!/usr/bin/env python3
"""Post ONE waiting short of a channel to Instagram right now (test). The Drive file stays in place, so
the normal YouTube upload happens later; upload.py then skips Instagram for it (state['ig_posted'])."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upload as U
import insta

key = sys.argv[1] if len(sys.argv) > 1 else "kanal1"
ch = U.CFG["channels"][key]
st = U.load_state()
posted = st.setdefault("ig_posted", {})
drive_tok = U.access_token("DRIVE_REFRESH" if os.environ.get("DRIVE_REFRESH", "").strip() else "YT_REFRESH_KANAL1")
files = U.list_folder(drive_tok, ch["drive_folder"])
if not [f for f in files if f["name"].lower().endswith(".mp4") and f["id"] not in posted]:
    # nothing waiting -> re-use the newest short that is already on YouTube (Drive trash keeps it 30 days)
    r = U.requests.get(U.DRIVE, params={"q": f"'{ch['drive_folder']}' in parents and trashed=true",
                                        "fields": "files(id,name,mimeType,createdTime,size)", "orderBy": "createdTime desc",
                                        "pageSize": 40}, headers={"Authorization": f"Bearer {drive_tok}"}, timeout=60)
    r.raise_for_status()
    files = list(reversed(r.json().get("files", [])))
    print("Drive-Ordner leer - nehme den neuesten bereits hochgeladenen Short aus dem Papierkorb")
names = {f["name"]: f for f in files}
cands = sorted([f for f in files if f["name"].lower().endswith(".mp4") and f["id"] not in posted
                and int(f.get("size", 0)) < 300e6 and os.path.splitext(f["name"])[0] + ".txt" in names],
               key=lambda f: f.get("createdTime", ""), reverse=True)
for x in files:
    if x["name"].lower().endswith(".mp4"):
        print(" -", x.get("createdTime", "")[:16], x["name"][:60], "gepostet" if x["id"] in posted else "", int(x.get("size", 0)) // 1000000, "MB",
              "" if os.path.splitext(x["name"])[0] + ".txt" in names else "(ohne .txt)")
if not cands:
    print("Kein wartender Short im Drive-Ordner"); sys.exit(1)
f = cands[0]
tmp = os.path.join(U.HERE, "_tmp"); os.makedirs(tmp, exist_ok=True)
vpath = U.download(drive_tok, f["id"], os.path.join(tmp, "ig.mp4"))
desc = open(U.download(drive_tok, names[os.path.splitext(f["name"])[0] + ".txt"]["id"], os.path.join(tmp, "ig.txt")),
            encoding="utf-8-sig").read()
m = re.search(r"^TITLE:(.*)$", desc, flags=re.M)
title = m.group(1).strip() if m else U.clean_title(f["name"])
mc = re.search(r"^COMMENT:(.*)$", desc, flags=re.M)
question = mc.group(1).strip() if mc else ""
desc = re.sub(r"(?m)^(TITLE|TAGS|KIND|FORMAT|PLAYLIST|COMMENT|SERIES):.*$\n?", "", desc).strip()
cap = insta.caption(title, desc, ch["language"])
print("Video:", f["name"], "\n--- Caption ---\n" + cap + "\n---")
mid = insta.post_reel(key, vpath, cap)
print("Instagram-Reel veroeffentlicht, Media-ID:", mid)
ctext = insta.comment_text(question, ch["language"], ch.get("instagram_handle", ""))
print("Kommentar:\n" + ctext)
print("Kommentar-ID:", insta.comment(key, mid, ctext))
posted[f["id"]] = mid
U.save_state(st)
