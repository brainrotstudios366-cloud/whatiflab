#!/usr/bin/env python3
"""One-time/backlog: put existing channel videos into the topic playlists (config.json 'playlists', first regex match wins).
Runs from the nightly stats workflow, max LIMIT videos per channel per run (YouTube quota). Progress in state.json 'sorted'."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from upload import access_token, load_state, get_playlist, add_to_playlist, yt_call, short_title, CFG, HERE, log, packs

LIMIT = int(os.environ.get("BACKFILL_LIMIT", "15"))
PACK_LIMIT = int(os.environ.get("PACK_LIMIT", "6"))   # descriptions per channel per night that get the study-pack link
BF = os.path.join(HERE, "backfill.json")   # own file: the upload loop commits state.json at the same time
try:
    st = json.load(open(BF, encoding="utf-8"))
except Exception:
    st = {}
up_state = load_state()
for key, ch in CFG["channels"].items():
    rules = ch.get("playlists", [])
    if not rules:
        continue
    tok = access_token(ch["token_env"])
    sorted_ = st.setdefault("sorted", {}).setdefault(key, [])
    up = yt_call(tok, "GET", "channels", {"part": "contentDetails", "mine": "true"})["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
    vids, page = [], None
    while True:
        q = {"part": "snippet", "playlistId": up, "maxResults": 50}
        if page: q["pageToken"] = page
        j = yt_call(tok, "GET", "playlistItems", q)
        vids += [(it["snippet"]["resourceId"]["videoId"], it["snippet"]["title"]) for it in j.get("items", [])]
        page = j.get("nextPageToken")
        if not page: break
    in_state = {it["video"]: it for it in up_state.get("uploaded", {}).get(key, {}).values()}
    n = 0
    for vid, title in vids:
        if vid in sorted_ or (in_state.get(vid, {}).get("playlist")):
            continue
        if n >= LIMIT:
            break
        name = next((nm for nm, rx in rules if re.search(rx, title, re.I)), None)
        if not name:
            sorted_.append(vid); continue
        try:
            add_to_playlist(tok, get_playlist(tok, st, key, name, ch["language"]), vid)
            sorted_.append(vid); n += 1
            log(f"[{ch['name']}] {title[:60]} -> {name}")
        except Exception as e:
            log("FEHLER", title[:50], str(e)[:160])
            if "quota" in str(e).lower(): break
    json.dump(st, open(BF, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    # Shorts uploaded with a bare '#Shorts' title -> title gets the 3 topic hashtags from the description (max 10 per night)
    done_rt = st.setdefault("retitled", {}).setdefault(key, [])
    todo = [v for v, t in vids if ("#shorts" in t.lower() and v not in done_rt) or re.search(r"#\d+\b", t)][:10]
    for vid in todo:
        try:
            sn = yt_call(tok, "GET", "videos", {"part": "snippet", "id": vid})["items"][0]["snippet"]
            nt = short_title(sn["title"], sn.get("description", ""))
            if nt != sn["title"]:
                body = {"id": vid, "snippet": {k: sn[k] for k in ("title", "description", "categoryId", "tags",
                        "defaultLanguage", "defaultAudioLanguage") if k in sn}}
                body["snippet"]["title"] = nt
                yt_call(tok, "PUT", "videos", {"part": "snippet"}, body)
                log(f"[{ch['name']}] neuer Titel: {nt}")
            if vid not in done_rt: done_rt.append(vid)
        except Exception as e:
            log("FEHLER Titel", vid, str(e)[:160])
            if "quota" in str(e).lower(): break
    # study-pack link (📘 line) into older descriptions: long videos first, then newest shorts; max PACK_LIMIT per night
    if packs and ch.get("study_packs", True):
        linked = st.setdefault("packlinked", {}).setdefault(key, {})
        order = [v for v, _ in vids if in_state.get(v, {}).get("kind") == "long"] + [v for v, _ in vids]
        m, seen = 0, set()
        for vid in order:
            if vid in seen or m >= PACK_LIMIT:
                continue
            seen.add(vid)
            title = dict(vids).get(vid, "")
            pl = in_state.get(vid, {}).get("playlist") or next((nm for nm, rx in rules if re.search(rx, title, re.I)), "")
            line = packs.link_line(key, pl)
            if linked.get(vid) == line:
                continue
            try:
                sn = yt_call(tok, "GET", "videos", {"part": "snippet", "id": vid})["items"][0]["snippet"]
                nd = packs.put_line(sn.get("description", ""), line)[:4900]
                if nd != sn.get("description", ""):
                    body = {"id": vid, "snippet": {k: sn[k] for k in ("title", "description", "categoryId", "tags",
                            "defaultLanguage", "defaultAudioLanguage") if k in sn}}
                    body["snippet"]["description"] = nd
                    yt_call(tok, "PUT", "videos", {"part": "snippet"}, body)
                    m += 1
                linked[vid] = line
            except Exception as e:
                log("FEHLER Lernpaket-Link", vid, str(e)[:160])
                if "quota" in str(e).lower(): break
        log(f"[{ch['name']}] Lernpaket-Link in {m} Beschreibung(en) ergaenzt, offen: {sum(1 for v, _ in vids if v not in linked)}")
        json.dump(st, open(BF, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    log(f"[{ch['name']}] {n} einsortiert, noch offen: {sum(1 for v, _ in vids if v not in sorted_)}")
