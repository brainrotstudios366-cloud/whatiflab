"""Upload one big video (too large for the Drive connector) from a GitHub release to a channel.
Release assets: video.mp4, meta.json {title, description, tags, playlist, comment, privacy}, thumb.jpg (optional).
Usage (workflow yt-release-upload.yml): python release_upload.py <tag> <channel-key>"""
import os, sys, json, requests, subprocess
sys.path.insert(0, os.path.dirname(__file__))
import upload as U

def main():
    tag, key = sys.argv[1], sys.argv[2]
    repo = os.environ.get("GITHUB_REPOSITORY", "brainrotstudios366-cloud/whatiflab")
    cfg = json.load(open(os.path.join(os.path.dirname(__file__), "config.json")))
    ch = cfg["channels"][key]
    rel = requests.get(f"https://api.github.com/repos/{repo}/releases/tags/{tag}", timeout=30,
                       headers={"Authorization": f"Bearer {os.environ['GH_TOKEN']}"}).json()
    os.makedirs("rel", exist_ok=True); files = {}
    for a in rel.get("assets", []):
        p = os.path.join("rel", a["name"])
        subprocess.run(["curl", "-sSL", "-H", f"Authorization: Bearer {os.environ['GH_TOKEN']}", "-H", "Accept: application/octet-stream", "-o", p, a["url"]], check=True)
        files[a["name"]] = p; U.log("geladen:", a["name"], os.path.getsize(p))
    meta = json.load(open(files["meta.json"]))
    tok = U.access_token(ch["token_env"])
    body = {"snippet": {"title": meta["title"][:100], "description": meta["description"][:4900], "tags": U.fit_tags(meta.get("tags", []))[:30],
                        "categoryId": "28", "defaultLanguage": ch["language"], "defaultAudioLanguage": ch["language"]},
            "status": {"privacyStatus": meta.get("privacy", "public"), "selfDeclaredMadeForKids": False,
                       "containsSyntheticMedia": True, "embeddable": True}}
    res = U.upload_video(tok, files["video.mp4"], body); vid = res["id"]
    U.log(f"-> https://youtu.be/{vid}  {res.get('status', {})}")
    if "thumb.jpg" in files:
        U.set_thumbnail(tok, vid, files["thumb.jpg"])
    st = U.load_state()
    if meta.get("playlist"):
        try:
            pl = U.get_playlist(tok, st, key, meta["playlist"], ch["language"]); U.add_to_playlist(tok, pl, vid); U.log("Playlist:", meta["playlist"])
        except Exception as e: U.log("(Playlist fehlgeschlagen:", e, ")")
    if meta.get("comment"):
        try: U.post_comment(tok, vid, meta["comment"]); U.log("Kommentar gepostet")
        except Exception as e: U.log("(Kommentar fehlgeschlagen:", e, ")")
    st.setdefault("uploaded", {}).setdefault(key, {})[f"release:{tag}"] = {"video": vid, "title": meta["title"], "kind": "long", "playlist": meta.get("playlist", "")}
    U.save_state(st)
    # release no longer needed -> delete it (and its tag)
    requests.delete(f"https://api.github.com/repos/{repo}/releases/{rel['id']}", headers={"Authorization": f"Bearer {os.environ['GH_TOKEN']}"}, timeout=30)
    requests.delete(f"https://api.github.com/repos/{repo}/git/refs/tags/{tag}", headers={"Authorization": f"Bearer {os.environ['GH_TOKEN']}"}, timeout=30)
    print(f"VIDEO_ID={vid}")

if __name__ == "__main__":
    main()
