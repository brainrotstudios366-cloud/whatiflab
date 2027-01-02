"""Upload one big long-form video that was pushed to a temporary branch (Drive connector only takes ~7 MB).
The branch holds upload/video.mp4.partNN (each < 95 MB), upload/meta.json {title, description, tags, playlist, comment, privacy},
upload/thumb.jpg (optional). Workflow yt-branch-upload.yml checks it out into ./incoming and runs:
python branch_upload.py incoming/upload <channel-key> <branch>"""
import os, sys, json, glob, requests
sys.path.insert(0, os.path.dirname(__file__))
import upload as U

def main():
    root, key, branch = sys.argv[1], sys.argv[2], sys.argv[3]
    ch = json.load(open(os.path.join(os.path.dirname(__file__), "config.json")))["channels"][key]
    dirs = [root] if os.path.exists(os.path.join(root, "meta.json")) else sorted(p for p in glob.glob(os.path.join(root, "*")) if os.path.exists(os.path.join(p, "meta.json")))
    for d in dirs:
        one(d, key, branch, ch)

def one(d, key, branch, ch):
    parts = sorted(glob.glob(os.path.join(d, "video.mp4.part*")))
    vpath = os.path.join(d, "video.mp4")
    with open(vpath, "wb") as out:
        for p in parts:
            out.write(open(p, "rb").read())
    U.log("Video:", os.path.getsize(vpath), "bytes aus", len(parts), "Teilen")
    meta = json.load(open(os.path.join(d, "meta.json"), encoding="utf-8"))
    tok = U.access_token(ch["token_env"])
    body = {"snippet": {"title": meta["title"][:100], "description": meta["description"][:4900], "tags": U.fit_tags(meta.get("tags", []))[:30],
                        "categoryId": "28", "defaultLanguage": ch["language"], "defaultAudioLanguage": ch["language"]},
            "status": {"privacyStatus": meta.get("privacy", "public"), "selfDeclaredMadeForKids": False,
                       "containsSyntheticMedia": True, "embeddable": True}}
    if meta.get("publishAt"):   # scheduled release: must be uploaded as private with publishAt (RFC3339 UTC)
        body["status"]["privacyStatus"] = "private"; body["status"]["publishAt"] = meta["publishAt"]
    res = U.upload_video(tok, vpath, body); vid = res["id"]
    U.log(f"-> https://youtu.be/{vid}  {res.get('status', {})}")
    th = os.path.join(d, "thumb.jpg")
    if os.path.exists(th):
        U.set_thumbnail(tok, vid, th)
    st = U.load_state()
    if meta.get("playlist"):
        try:
            pl = U.get_playlist(tok, st, key, meta["playlist"], ch["language"]); U.add_to_playlist(tok, pl, vid); U.log("Playlist:", meta["playlist"])
        except Exception as e: U.log("(Playlist fehlgeschlagen:", e, ")")
    if meta.get("comment"):
        try: U.post_comment(tok, vid, meta["comment"]); U.log("Kommentar gepostet")
        except Exception as e: U.log("(Kommentar fehlgeschlagen:", e, ")")
    st.setdefault("uploaded", {}).setdefault(key, {})[f"branch:{branch}:{os.path.basename(d)}"] = {"video": vid, "title": meta["title"], "kind": "long", "playlist": meta.get("playlist", "")}
    U.save_state(st)
    print(f"VIDEO_ID={vid}")

if __name__ == "__main__":
    main()
