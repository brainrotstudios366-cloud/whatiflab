#!/usr/bin/env python3
"""Send the newest already-uploaded short of a channel to the TikTok drafts now (test) + caption note in Drive."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upload as U, insta, tiktok
key = sys.argv[1] if len(sys.argv) > 1 else "kanal2"
ch = U.CFG["channels"][key]
tok = U.access_token("DRIVE_REFRESH" if os.environ.get("DRIVE_REFRESH", "").strip() else "YT_REFRESH_KANAL1")
r = U.requests.get(U.DRIVE, params={"q": f"'{ch['drive_folder']}' in parents", "fields": "files(id,name,createdTime,trashed)",
                                    "orderBy": "createdTime desc", "pageSize": 40}, headers={"Authorization": f"Bearer {tok}"}, timeout=60)
files = r.json().get("files", []); names = {f["name"]: f for f in files}
f = next(f for f in files if f["name"].lower().endswith(".mp4") and os.path.splitext(f["name"])[0] + ".txt" in names)
tmp = os.path.join(U.HERE, "_tmp"); os.makedirs(tmp, exist_ok=True)
vp = U.download(tok, f["id"], os.path.join(tmp, "tt.mp4"))
desc = open(U.download(tok, names[os.path.splitext(f["name"])[0] + ".txt"]["id"], os.path.join(tmp, "tt.txt")), encoding="utf-8-sig").read()
m = re.search(r"^TITLE:(.*)$", desc, flags=re.M); title = m.group(1).strip() if m else U.clean_title(f["name"])
desc = re.sub(r"(?m)^(TITLE|TAGS|KIND|FORMAT|PLAYLIST|COMMENT|SERIES):.*$\n?", "", desc).strip()
print("Video:", f["name"])
cap = insta.caption(title, desc, ch["language"]).replace("link in bio", "link in profile")
mode = os.environ.get("TT_MODE", "direct")
print("Ergebnis:", tiktok.post_direct(key, vp, cap) if mode == "direct" else tiktok.upload_draft(key, vp))
U.tiktok_note(tok, f"TikTok-Texte {ch['name']} (zum Kopieren).txt", f"[Test] {title}\n\n" + insta.caption(title, desc, ch["language"]).replace("link in bio", "link in profile"))
print("Text-Datei in Drive aktualisiert")
