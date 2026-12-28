#!/usr/bin/env python3
"""Collect public statistics for both channels + every uploaded video -> stats.json (read by the analysis)."""
import datetime, json, os, sys
import requests
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from upload import access_token, load_state, CFG, HERE

API = "https://www.googleapis.com/youtube/v3"
st = load_state(); out = {"at": datetime.datetime.now(datetime.timezone.utc).isoformat(), "channels": {}}
for key, ch in CFG["channels"].items():
    res = {"name": ch["name"]}
    try:
        tok = access_token(ch["token_env"]); h = {"Authorization": f"Bearer {tok}"}
        r = requests.get("https://oauth2.googleapis.com/tokeninfo", params={"access_token": tok}, timeout=30)
        res["scopes"] = r.json().get("scope", "")
        r = requests.get(f"{API}/channels", params={"part": "statistics,snippet,contentDetails", "mine": "true"}, headers=h, timeout=30)
        res["channel_status"] = r.status_code
        if r.ok and r.json().get("items"):
            it = r.json()["items"][0]; res["channel"] = {"title": it["snippet"]["title"], "id": it["id"], "handle": it["snippet"].get("customUrl", ""), **it["statistics"]}
        else:
            res["channel_error"] = r.text[:300]
        ids = [v["video"] for v in st.get("uploaded", {}).get(key, {}).values()]
        auto = set(ids)
        try:
            pl = r.json()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]; tok_ = None
            while True:
                q = {"part": "contentDetails", "playlistId": pl, "maxResults": 50}
                if tok_: q["pageToken"] = tok_
                rr = requests.get(f"{API}/playlistItems", params=q, headers=h, timeout=30).json()
                ids += [x["contentDetails"]["videoId"] for x in rr.get("items", []) if x["contentDetails"]["videoId"] not in ids]
                tok_ = rr.get("nextPageToken")
                if not tok_: break
        except Exception as e:
            res["playlist_error"] = str(e)[:200]
        vids = []
        for i in range(0, len(ids), 50):
            r = requests.get(f"{API}/videos", params={"part": "statistics,snippet,contentDetails,status", "id": ",".join(ids[i:i + 50])}, headers=h, timeout=30)
            res["videos_status"] = r.status_code
            if not r.ok:
                res["videos_error"] = r.text[:300]; break
            for it in r.json().get("items", []):
                vids.append({"id": it["id"], "title": it["snippet"]["title"], "published": it["snippet"]["publishedAt"],
                             "duration": it["contentDetails"]["duration"], "privacy": it["status"].get("privacyStatus"), "auto": it["id"] in auto,
                             **{k: int(v) for k, v in it["statistics"].items() if v.isdigit()}})
        res["videos"] = vids
    except Exception as e:
        res["error"] = str(e)[:300]
    out["channels"][key] = res
    print(key, {k: v for k, v in res.items() if k != "videos"}, len(res.get("videos", [])), "videos")
json.dump(out, open(os.path.join(HERE, "stats.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
