#!/usr/bin/env python3
"""Comment replies with real answers instead of canned bot text:
1) every ~2 h: unanswered YouTube comments of both channels -> Drive "Kommentare (offen).json" (YT-Autopilot folder)
2) the daily Claude routine reads that file and writes "Kommentar-Antworten.json" ([{id, kanal, reply}]) into the same folder
3) every pass: replies from that file are posted (max REPLIES_PER_DAY because comments.insert costs 50 quota units each)."""
import datetime, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upload as U

OPEN, ANSW = "Kommentare (offen).json", "Kommentar-Antworten.json"
REPLIES_PER_DAY = int(U.CFG.get("comment_replies_per_day", 15))
CHANNEL_IDS = {"kanal1": "UC2qJe1O2xqoLGXR1M8enW9w", "kanal2": "UC5cGUJ4z6w43hsXXjJQ1uhA"}
now = datetime.datetime.now(datetime.timezone.utc)


def drive_find(tok, name):
    q = f"'{U.TT_NOTE_FOLDER}' in parents and name='{name}' and trashed=false"
    r = U.requests.get(U.DRIVE, params={"q": q, "fields": "files(id)"}, headers={"Authorization": f"Bearer {tok}"}, timeout=60).json()
    return (r.get("files") or [{}])[0].get("id")


def drive_read(tok, fid):
    return U.requests.get(f"{U.DRIVE}/{fid}", params={"alt": "media"}, headers={"Authorization": f"Bearer {tok}"}, timeout=60).text


def drive_write(tok, name, text):
    fid = drive_find(tok, name)
    up = "https://www.googleapis.com/upload/drive/v3/files"
    H = {"Authorization": f"Bearer {tok}"}
    if fid:
        U.requests.patch(f"{up}/{fid}", params={"uploadType": "media"}, data=text.encode("utf-8"),
                         headers={**H, "Content-Type": "application/json; charset=utf-8"}, timeout=60).raise_for_status()
        return
    meta = json.dumps({"name": name, "parents": [U.TT_NOTE_FOLDER], "mimeType": "application/json"})
    bnd = "cm" + os.urandom(8).hex()
    body = (f"--{bnd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{meta}\r\n--{bnd}\r\n"
            f"Content-Type: application/json; charset=UTF-8\r\n\r\n{text}\r\n--{bnd}--").encode("utf-8")
    U.requests.post(up, params={"uploadType": "multipart"}, data=body,
                    headers={**H, "Content-Type": f"multipart/related; boundary={bnd}"}, timeout=60).raise_for_status()


def collect(st, dtok):
    cm = st.setdefault("comments", {})
    if now.timestamp() - cm.get("last_fetch", 0) < 2 * 3600:
        return
    out = []
    for key, ch in U.CFG["channels"].items():
        tok = U.access_token(ch["token_env"])
        j = U.yt_call(tok, "GET", "commentThreads", {"part": "snippet,replies", "allThreadsRelatedToChannelId": CHANNEL_IDS[key],
                                                     "maxResults": 50, "order": "time", "textFormat": "plainText"})
        vids = {}
        for t in j.get("items", []):
            top = t["snippet"]["topLevelComment"]["snippet"]
            if top.get("authorChannelId", {}).get("value") == CHANNEL_IDS[key] or t["id"] in cm.get("answered", {}):
                continue
            reps = (t.get("replies") or {}).get("comments", [])
            if any(r["snippet"].get("authorChannelId", {}).get("value") == CHANNEL_IDS[key] for r in reps):
                continue
            age = now - datetime.datetime.fromisoformat(top["publishedAt"].replace("Z", "+00:00"))
            if age.days > 14:
                continue
            vids.setdefault(top["videoId"], []).append({"id": t["id"], "kanal": key, "lang": ch["language"], "video_id": top["videoId"],
                                                       "author": top.get("authorDisplayName", ""), "text": top.get("textDisplay", "")[:600],
                                                       "likes": top.get("likeCount", 0), "at": top["publishedAt"]})
        if vids:
            info = U.yt_call(tok, "GET", "videos", {"part": "snippet", "id": ",".join(list(vids)[:50])})
            titles = {v["id"]: (v["snippet"]["title"], v["snippet"]["description"][:700]) for v in info.get("items", [])}
            for vid, lst in vids.items():
                for c in lst:
                    c["video_title"], c["video_desc"] = titles.get(vid, ("", ""))
                    out.append(c)
    drive_write(dtok, OPEN, json.dumps({"updated": now.isoformat(), "comments": out}, ensure_ascii=False, indent=1))
    cm["last_fetch"] = now.timestamp()
    U.log(f"Kommentare: {len(out)} offene in Drive geschrieben")


def post(st, dtok):
    fid = drive_find(dtok, ANSW)
    if not fid:
        return
    try:
        items = json.loads(drive_read(dtok, fid))
    except Exception as e:
        U.log("Kommentar-Antworten unlesbar:", e); return
    cm = st.setdefault("comments", {}); ans = cm.setdefault("answered", {})
    day = now.strftime("%Y-%m-%d"); cnt = cm.setdefault("per_day", {})
    left = []
    toks = {}
    for it in items if isinstance(items, list) else items.get("replies", []):
        if it["id"] in ans or not str(it.get("reply", "")).strip():
            continue
        if cnt.get(day, 0) >= REPLIES_PER_DAY:
            left.append(it); continue
        k = it["kanal"]
        toks.setdefault(k, U.access_token(U.CFG["channels"][k]["token_env"]))
        try:
            U.yt_call(toks[k], "POST", "comments", {"part": "snippet"}, {"snippet": {"parentId": it["id"], "textOriginal": it["reply"][:1000]}})
            ans[it["id"]] = now.isoformat(); cnt[day] = cnt.get(day, 0) + 1
            U.log("Kommentar beantwortet:", it["id"])
        except Exception as e:
            U.log("Antwort fehlgeschlagen:", str(e)[:200])
            if "403" not in str(e) and "404" not in str(e):
                left.append(it)
    if left:
        drive_write(dtok, ANSW, json.dumps(left, ensure_ascii=False, indent=1))
    else:
        U.trash(dtok, fid)
    for d in list(cnt):
        if d < (now - datetime.timedelta(days=7)).strftime("%Y-%m-%d"):
            cnt.pop(d)


if __name__ == "__main__":
    st = U.load_state()
    dtok = U.access_token("DRIVE_REFRESH" if os.environ.get("DRIVE_REFRESH", "").strip() else "YT_REFRESH_KANAL1")
    for f in (post, collect):
        try:
            f(st, dtok)
        except Exception as e:
            U.log(f"Kommentare ({f.__name__}) Fehler:", str(e)[:300])
    U.save_state(st)
