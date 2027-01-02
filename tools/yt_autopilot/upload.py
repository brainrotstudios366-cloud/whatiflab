#!/usr/bin/env python3
"""YT-Autopilot uploader.

Runs on GitHub Actions. For every channel it takes the OLDEST video in the
channel's Google Drive folder and uploads it to YouTube (public, not made for
kids, AI/synthetic content flag set). Optional sidecar files with the same base
name are used if present:
    <name>.txt  -> full description (long videos: chapters etc.); optional lines
                   "TITLE: ..." (real YouTube title, may contain = ? etc.) and "TAGS: a, b, c"
    <name>.jpg / .png -> custom thumbnail
    <name>.srt  -> captions
Afterwards the Drive files are moved to the trash. Uploaded file ids are also
recorded in state.json so nothing is ever uploaded twice.
"""
import datetime, json, os, re, sys, time, uuid
from zoneinfo import ZoneInfo
import requests
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "lernpakete"))
try:
    import tiktok   # TikTok drafts (skipped until tt_tokens.json exists)
except Exception:
    tiktok = None
try:
    import fb   # Facebook Page Reels (skipped until fb_tokens.json exists)
except Exception:
    fb = None
try:
    import insta   # Instagram Reels cross-posting (skipped without IG_TOKEN_* secret)
except Exception:
    insta = None
try:
    import packs   # free study packs (GitHub Pages) -> link in every description
except Exception:  # never block uploads because of the study packs
    packs = None

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, "config.json"), encoding="utf-8"))
STATE_PATH = os.path.join(HERE, "state.json")
TOKEN_URL = "https://oauth2.googleapis.com/token"
DRIVE = "https://www.googleapis.com/drive/v3/files"
YT_UPLOAD = "https://www.googleapis.com/upload/youtube/v3"
VIDEO_EXT = (".mp4", ".mov", ".m4v", ".webm")
PART_RE = re.compile(r"^(.*\.mp4)\.part(\d+)of(\d+)$", re.I)


def log(*a):
    print(*a, flush=True)


def access_token(refresh_env):
    rt = os.environ.get(refresh_env, "").strip()
    if not rt and refresh_env.startswith("YT_REFRESH_"):   # channels connected via yt-setup (encrypted store)
        try:
            import yt_setup
            rt = yt_setup.refresh_token(refresh_env[len("YT_REFRESH_"):].lower())
        except Exception as e:
            log("  (Token-Speicher:", e, ")")
    if not rt:
        raise RuntimeError(f"Secret {refresh_env} fehlt")
    r = requests.post(TOKEN_URL, data={
        "client_id": os.environ["YT_CLIENT_ID"].strip(),
        "client_secret": os.environ["YT_CLIENT_SECRET"].strip(),
        "refresh_token": rt, "grant_type": "refresh_token"}, timeout=30)
    if r.status_code != 200:
        raise RuntimeError(f"Token-Fehler fuer {refresh_env}: {r.status_code} {r.text[:300]}")
    return r.json()["access_token"]


def load_state():
    try:
        return json.load(open(STATE_PATH, encoding="utf-8"))
    except Exception:
        return {"uploaded": {}}


def save_state(st):
    json.dump(st, open(STATE_PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def list_folder(tok, folder):
    files, page = [], None
    while True:
        p = {"q": f"'{folder}' in parents and trashed=false",
             "fields": "nextPageToken,files(id,name,mimeType,createdTime,size)",
             "orderBy": "createdTime", "pageSize": 200,
             "supportsAllDrives": "true", "includeItemsFromAllDrives": "true"}
        if page:
            p["pageToken"] = page
        r = requests.get(DRIVE, params=p, headers={"Authorization": f"Bearer {tok}"}, timeout=60)
        r.raise_for_status()
        j = r.json()
        files += j.get("files", [])
        page = j.get("nextPageToken")
        if not page:
            return files


def download(tok, fid, path):
    with requests.get(f"{DRIVE}/{fid}", params={"alt": "media", "supportsAllDrives": "true"},
                      headers={"Authorization": f"Bearer {tok}"}, stream=True, timeout=600) as r:
        r.raise_for_status()
        with open(path, "wb") as f:
            for chunk in r.iter_content(1 << 20):
                f.write(chunk)
    return path


TT_NOTE_FOLDER = "13JH_35N-_bhym9UHJGsfad7rEtAZ42PN"   # YT-Autopilot folder in Drive


def tiktok_note(tok, name, text):
    """Put the TikTok caption on top of a copy-paste text file in Drive (drafts can't carry a caption)."""
    q = f"'{TT_NOTE_FOLDER}' in parents and name='{name}' and trashed=false"
    r = requests.get(DRIVE, params={"q": q, "fields": "files(id)"}, headers={"Authorization": f"Bearer {tok}"}, timeout=60).json()
    old, fid = "", (r.get("files") or [{}])[0].get("id")
    if fid:
        old = requests.get(f"{DRIVE}/{fid}", params={"alt": "media"}, headers={"Authorization": f"Bearer {tok}"}, timeout=60).text
    body = (text + "\n\n" + "=" * 30 + "\n\n" + old)[:60000]
    up = "https://www.googleapis.com/upload/drive/v3/files"
    if fid:
        requests.patch(f"{up}/{fid}", params={"uploadType": "media"}, data=body.encode("utf-8"),
                       headers={"Authorization": f"Bearer {tok}", "Content-Type": "text/plain; charset=utf-8"}, timeout=60).raise_for_status()
    else:
        meta = json.dumps({"name": name, "parents": [TT_NOTE_FOLDER], "mimeType": "text/plain"})
        bnd = "ttnote" + uuid.uuid4().hex
        payload = (f"--{bnd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{meta}\r\n--{bnd}\r\n"
                   f"Content-Type: text/plain; charset=UTF-8\r\n\r\n{body}\r\n--{bnd}--").encode("utf-8")
        requests.post(up, params={"uploadType": "multipart"}, data=payload,
                      headers={"Authorization": f"Bearer {tok}", "Content-Type": f"multipart/related; boundary={bnd}"}, timeout=60).raise_for_status()


def drive_put(tok, folder, name, data, mime):
    """Upload bytes as a new file into a Drive folder (multipart). Returns the file id."""
    meta = json.dumps({"name": name, "parents": [folder]})
    bnd = "put" + uuid.uuid4().hex
    payload = (f"--{bnd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{meta}\r\n--{bnd}\r\n"
               f"Content-Type: {mime}\r\n\r\n").encode("utf-8") + data + f"\r\n--{bnd}--".encode()
    r = requests.post("https://www.googleapis.com/upload/drive/v3/files", params={"uploadType": "multipart"}, data=payload,
                      headers={"Authorization": f"Bearer {tok}", "Content-Type": f"multipart/related; boundary={bnd}"}, timeout=300)
    r.raise_for_status()
    return r.json()["id"]


def tiktok_queue(tok, folder, vpath, title, caption):
    """Put a short + its caption into the TikTok queue folder; a scheduled Claude task posts it via the owner's Chrome.
    The browser upload takes at most ~3.8 MB, so bigger files are re-encoded smaller first."""
    import subprocess
    src = vpath
    if os.path.getsize(src) > 3_500_000:
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src],
                                   capture_output=True, text=True).stdout.strip() or 60)
        kbps = max(300, int(3_300_000 * 8 / dur / 1000) - 96)
        src = vpath + ".tt.mp4"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", vpath, "-c:v", "libx264", "-preset", "medium", "-b:v", f"{kbps}k",
                        "-maxrate", f"{kbps}k", "-bufsize", f"{2 * kbps}k", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", src], check=True)
    base = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%d-%H%M") + "_" + re.sub(r"[^A-Za-z0-9]+", "-", title)[:60].strip("-")
    drive_put(tok, folder, base + ".mp4", open(src, "rb").read(), "video/mp4")
    drive_put(tok, folder, base + ".txt", caption.encode("utf-8"), "text/plain")
    return base


def trash(tok, fid):
    r = requests.patch(f"{DRIVE}/{fid}", params={"supportsAllDrives": "true"},
                       json={"trashed": True}, headers={"Authorization": f"Bearer {tok}"}, timeout=60)
    return r.status_code == 200


def clean_title(name):
    t = re.sub(r"\.(mp4|mov|m4v|webm)$", "", name, flags=re.I).strip()
    t = re.sub(r"\s+", " ", t)
    return t[:100]


def fit_tags(tags, limit=480):
    """YouTube allows max 500 characters for all tags together (tags with spaces count +2 for quotes)."""
    out, total = [], 0
    for t in tags:
        t = t.replace("<", "").replace(">", "").strip()
        if not t or t.lower() in (x.lower() for x in out):
            continue
        cost = len(t) + (2 if " " in t else 0) + 1
        if total + cost > limit:
            break
        out.append(t)
        total += cost
    return out


def upload_video(tok, path, meta):
    size = os.path.getsize(path)
    h = {"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8",
         "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)}
    r = requests.post(f"{YT_UPLOAD}/videos", params={"uploadType": "resumable", "part": "snippet,status"},
                      headers=h, data=json.dumps(meta), timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f"Upload-Start fehlgeschlagen: {r.status_code} {r.text[:500]}")
    loc = r.headers["Location"]
    for attempt in range(5):
        with open(path, "rb") as f:
            r = requests.put(loc, data=f, headers={"Authorization": f"Bearer {tok}",
                                                   "Content-Type": "video/mp4"}, timeout=1800)
        if r.status_code in (200, 201):
            return r.json()
        if r.status_code in (500, 502, 503, 504):
            time.sleep(10 * (attempt + 1))
            continue
        raise RuntimeError(f"Upload fehlgeschlagen: {r.status_code} {r.text[:500]}")
    raise RuntimeError("Upload nach 5 Versuchen fehlgeschlagen")


def set_thumbnail(tok, vid, path):
    ct = "image/png" if path.lower().endswith(".png") else "image/jpeg"
    with open(path, "rb") as f:
        r = requests.post(f"{YT_UPLOAD}/thumbnails/set", params={"videoId": vid, "uploadType": "media"},
                          headers={"Authorization": f"Bearer {tok}", "Content-Type": ct}, data=f, timeout=120)
    log("  Thumbnail:", r.status_code, "" if r.ok else r.text[:300])


def add_captions(tok, vid, path, lang):
    meta = json.dumps({"snippet": {"videoId": vid, "language": lang, "name": "", "isDraft": False}})
    b = "yt" + uuid.uuid4().hex
    body = (f"--{b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{meta}\r\n"
            f"--{b}\r\nContent-Type: application/octet-stream\r\n\r\n").encode() + open(path, "rb").read() + f"\r\n--{b}--".encode()
    r = requests.post(f"{YT_UPLOAD}/captions", params={"uploadType": "multipart", "part": "snippet"},
                      headers={"Authorization": f"Bearer {tok}", "Content-Type": f"multipart/related; boundary={b}"},
                      data=body, timeout=120)
    log("  Untertitel:", r.status_code, "" if r.ok else r.text[:300])


YT = "https://www.googleapis.com/youtube/v3"


def yt_call(tok, method, path, params=None, body=None):
    # 409 "operation aborted / SERVICE_UNAVAILABLE" happens e.g. right after creating a playlist -> retry with backoff
    for wait in (4, 10, 25, 0):
        r = requests.request(method, f"{YT}/{path}", params=params, json=body,
                             headers={"Authorization": f"Bearer {tok}"}, timeout=60)
        if r.ok or r.status_code not in (409, 500, 502, 503, 504) or not wait:
            break
        time.sleep(wait)
    if not r.ok:
        raise RuntimeError(f"{path} {r.status_code} {r.text[:300]}")
    return r.json()


def get_playlist(tok, st, key, name, lang):
    """Find or create a public playlist with this title; ids are cached in state.json."""
    cache = st.setdefault("playlists", {}).setdefault(key, {})
    if name in cache:
        return cache[name]
    page = None
    while True:
        q = {"part": "snippet", "mine": "true", "maxResults": 50}
        if page:
            q["pageToken"] = page
        j = yt_call(tok, "GET", "playlists", q)
        for it in j.get("items", []):
            cache.setdefault(it["snippet"]["title"], it["id"])
        page = j.get("nextPageToken")
        if not page:
            break
    if name not in cache:
        desc = {"de": f"{name} – kurz und einfach erklärt. Jeden Tag neue Mathe-Tricks, Fehler-Checks und Rätsel.",
                "en": f"{name} – explained short and simple. New math tricks, mistake checks and riddles every day."}[lang if lang in ("de", "en") else "en"]
        j = yt_call(tok, "POST", "playlists", {"part": "snippet,status"},
                    {"snippet": {"title": name[:150], "description": desc, "defaultLanguage": lang},
                     "status": {"privacyStatus": "public"}})
        cache[name] = j["id"]
        log("  Playlist neu angelegt:", name)
    return cache[name]


def add_to_playlist(tok, pl, vid):
    yt_call(tok, "POST", "playlistItems", {"part": "snippet"},
            {"snippet": {"playlistId": pl, "resourceId": {"kind": "youtube#video", "videoId": vid}}})


def post_comment(tok, vid, text):
    yt_call(tok, "POST", "commentThreads", {"part": "snippet"},
            {"snippet": {"videoId": vid, "topLevelComment": {"snippet": {"textOriginal": text[:1000]}}}})


def short_title(title, desc):
    """Shorts player shows the hashtags of the TITLE, not the description -> replace '#Shorts' by the 3 most specific
    topic hashtags from the description (e.g. '... #kopfrechnen #mathetricks #mathe'), within YouTube's 100 chars."""
    base = re.sub(r"\s*#shorts\b", "", title, flags=re.I).strip()
    base = re.sub(r"\s*#\d+\b", "", base).strip()   # series numbers like '#4' would become a useless hashtag
    if len(re.findall(r"#\w+", base)) >= 2:
        return base[:100]
    tags = [h for h in re.findall(r"#\w+", desc) if h.lower() != "#shorts" and h.lower() not in base.lower()]
    out = base
    for h in tags[:3]:
        if len(out) + 1 + len(h) <= 100:
            out += " " + h
    return out[:100]


def link_line(lang, long_vid):
    return {"de": f"▶ Ganzes Video dazu: https://youtu.be/{long_vid}",
            "en": f"▶ Full video: https://youtu.be/{long_vid}"}[lang if lang in ("de", "en") else "en"]


def add_link_to_old_shorts(tok, st, key, playlist, long_vid, lang, limit=3):
    """After a long video went up: put a link to it into the newest shorts of the same playlist (max 3, quota)."""
    done = st["uploaded"].get(key, {})
    shorts = [it for it in done.values() if it.get("kind") == "short" and it.get("playlist") == playlist and not it.get("linked")]
    shorts.sort(key=lambda it: it.get("at", ""), reverse=True)
    for it in shorts[:limit]:
        try:
            j = yt_call(tok, "GET", "videos", {"part": "snippet", "id": it["video"]})
            if not j.get("items"):
                continue
            sn = j["items"][0]["snippet"]
            if "youtu.be/" + long_vid not in sn.get("description", ""):
                sn["description"] = (link_line(lang, long_vid) + "\n\n" + sn.get("description", ""))[:4900]
                body = {"id": it["video"], "snippet": {k: sn[k] for k in ("title", "description", "categoryId", "tags",
                        "defaultLanguage", "defaultAudioLanguage") if k in sn}}
                yt_call(tok, "PUT", "videos", {"part": "snippet"}, body)
            it["linked"] = long_vid
            log("  Short verknuepft:", it["title"][:60], "->", long_vid)
        except Exception as e:
            log("  (Verknuepfen fehlgeschlagen:", str(e)[:200], ")")


def process_channel(key, ch, drive_tok, st, tmp):
    files = list_folder(drive_tok, ch["drive_folder"])
    done = st["uploaded"].setdefault(key, {})
    by_base = {}
    for f in files:
        base, ext = os.path.splitext(f["name"])
        by_base.setdefault(base, {})[ext.lower()] = f
    # normal videos + videos split into parts "<name>.mp4.partNNofMM" (Drive connector limit ~7 MB per file)
    cands = [(f.get("createdTime", ""), f["name"], [f]) for f in files
             if f["name"].lower().endswith(VIDEO_EXT) and f["id"] not in done]
    groups = {}
    for f in files:
        m = PART_RE.match(f["name"])
        if m:
            groups.setdefault(m.group(1), {"total": int(m.group(3)), "parts": {}})["parts"][int(m.group(2))] = f
    for name, g in groups.items():
        parts = [g["parts"].get(i) for i in range(1, g["total"] + 1)]
        if all(parts) and parts[0]["id"] not in done:
            cands.append((max(x.get("createdTime", "") for x in parts), name, parts))
        elif not all(parts):
            log(f"[{ch['name']}] {name}: erst {len(g['parts'])}/{g['total']} Teile da - warte")
    if not cands:
        log(f"[{ch['name']}] kein neues Video im Ordner")
        return None
    cands.sort(key=lambda c: c[0])
    _, vname, vparts = cands[0]
    v = {"id": vparts[0]["id"], "name": vname, "size": sum(int(x.get("size", 0)) for x in vparts)}
    base = os.path.splitext(vname)[0]
    side = by_base.get(base, {})
    title = clean_title(v["name"])
    log(f"[{ch['name']}] lade hoch: {title} ({int(v.get('size', 0)) / 1e6:.1f} MB)")
    yt_tok = access_token(ch["token_env"])
    vpath = os.path.join(tmp, "video.mp4")
    with open(vpath, "wb") as out:
        for i, part in enumerate(vparts):
            out.write(open(download(drive_tok, part["id"], os.path.join(tmp, f"part{i}")), "rb").read())
    if ".txt" in side:
        desc = open(download(drive_tok, side[".txt"]["id"], os.path.join(tmp, "desc.txt")), encoding="utf-8-sig").read()
    else:
        tpl = open(os.path.join(HERE, ch["description_template"]), encoding="utf-8").read()
        desc = tpl.replace("{title_clean}", title.replace("#Shorts", "").strip())
    tags = list(ch.get("tags", []))
    m = re.search(r"^TAGS:(.*)$", desc, flags=re.M)
    if m:
        tags = [t.strip() for t in m.group(1).split(",") if t.strip()]
        desc = desc.replace(m.group(0), "").strip()
    m = re.search(r"^TITLE:(.*)$", desc, flags=re.M)
    if m:
        if m.group(1).strip():
            title = m.group(1).strip().replace("<", "").replace(">", "")[:100]
        desc = desc.replace(m.group(0), "").strip()
    side_meta = {}
    for fld in ("KIND", "FORMAT", "PLAYLIST", "COMMENT", "SERIES"):
        m = re.search(rf"^{fld}:(.*)$", desc, flags=re.M)
        if m:
            side_meta[fld.lower()] = m.group(1).strip()
            desc = desc.replace(m.group(0), "").strip()
    kind = side_meta.get("kind") or ("long" if (len(vparts) > 1 or any(e in side for e in (".jpg", ".jpeg", ".png"))) else "short")
    lang = ch["language"]
    playlist = side_meta.get("playlist", "")
    pl_id = None
    if playlist:
        try:
            pl_id = get_playlist(yt_tok, st, key, playlist, lang)
        except Exception as e:
            log("  (Playlist nicht moeglich:", str(e)[:200], ")")
    if kind == "short" and playlist:
        longs = [it for it in done.values() if it.get("kind") == "long" and it.get("playlist") == playlist]
        if longs:
            longs.sort(key=lambda it: it.get("at", ""))
            desc = link_line(lang, longs[-1]["video"]) + "\n\n" + desc
        elif pl_id:
            desc = desc + "\n\n" + {"de": "▶ Mehr dazu: ", "en": "▶ More like this: "}[lang if lang in ("de", "en") else "en"] + \
                f"https://www.youtube.com/playlist?list={pl_id}"
    if packs and ch.get("study_packs", True):
        try:
            desc = packs.put_line(desc, packs.link_line(key, playlist))
        except Exception as e:
            log("  (Lernpaket-Link nicht moeglich:", str(e)[:200], ")")
    if kind == "short":
        title = short_title(title, desc)
    # no visible AI note in the description (owner's wish) - the official containsSyntheticMedia flag stays set
    desc = re.sub(r"(?im)^.*(KI-Unterst|mit KI|AI assistance|made with AI|AI-generated|KI-generiert).*\n?", "", desc).strip()
    tags = fit_tags(tags)
    meta = {"snippet": {"title": title, "description": desc[:4900], "tags": tags[:30], "categoryId": "27",
                        "defaultLanguage": ch["language"], "defaultAudioLanguage": ch["language"]},
            "status": {"privacyStatus": "public", "selfDeclaredMadeForKids": False,
                       "containsSyntheticMedia": True, "embeddable": True}}
    res = upload_video(yt_tok, vpath, meta)
    vid = res["id"]
    priv = res.get("status", {}).get("privacyStatus")
    log(f"  -> https://youtu.be/{vid}  Sichtbarkeit: {priv}  uploadStatus: {res.get('status', {}).get('uploadStatus')}")
    done[v["id"]] = {"video": vid, "title": title, "at": datetime.datetime.now(datetime.timezone.utc).isoformat().replace("+00:00", "Z"),
                     "kind": kind, "format": side_meta.get("format", ""), "playlist": playlist, "series": side_meta.get("series", "")}
    save_state(st)
    if pl_id:
        try:
            add_to_playlist(yt_tok, pl_id, vid); log("  Playlist:", playlist)
        except Exception as e:
            log("  (Playlist-Eintrag fehlgeschlagen:", str(e)[:200], ")")
    comment = side_meta.get("comment", "")
    if packs and ch.get("study_packs", True):
        try:
            line = packs.link_line(key, playlist)
            comment = (comment + "\n\n" + line).strip() if (comment or kind == "long") else comment
        except Exception:
            pass
    if comment:
        try:
            post_comment(yt_tok, vid, comment); log("  Kommentar gepostet")
        except Exception as e:
            log("  (Kommentar fehlgeschlagen:", str(e)[:200], ")")
    if kind == "long" and playlist:
        add_link_to_old_shorts(yt_tok, st, key, playlist, vid, lang)
    save_state(st)
    for ext in (".jpg", ".jpeg", ".png"):
        if ext in side:
            set_thumbnail(yt_tok, vid, download(drive_tok, side[ext]["id"], os.path.join(tmp, "thumb" + ext)))
            break
    if kind == "short" and insta and v["id"] not in st.get("ig_posted", {}):
        try:
            mid = insta.post_reel(key, vpath, insta.caption(title, desc, lang))
            if mid:
                done[v["id"]]["ig"] = mid; save_state(st); log("  Instagram-Reel gepostet:", mid)
                try:
                    insta.comment(key, mid, insta.comment_text(side_meta.get("comment", ""), lang, ch.get("instagram_handle", "")))
                    log("  Instagram-Kommentar gepostet")
                except Exception as e:
                    log("  (Instagram-Kommentar fehlgeschlagen:", str(e)[:200], ")")
        except Exception as e:
            log("  (Instagram fehlgeschlagen:", str(e)[:300], ")")
    if kind == "short" and fb and not done[v["id"]].get("fb"):
        try:
            fcap = insta.caption(title, desc, lang) if insta else title
            fvid = fb.post_reel(key, vpath, fcap)
            if fvid:
                done[v["id"]]["fb"] = fvid; save_state(st); log("  Facebook-Reel gepostet:", fvid)
                if insta:
                    try:
                        fb.comment(key, fvid, insta.comment_text(side_meta.get("comment", ""), lang, ch.get("instagram_handle", "")))
                    except Exception as e:
                        log("  (Facebook-Kommentar fehlgeschlagen:", str(e)[:200], ")")
        except Exception as e:
            log("  (Facebook fehlgeschlagen:", str(e)[:300], ")")
    ttq = (CFG.get("tiktok_queue") or {}).get(key)
    if kind == "short" and ttq and not done[v["id"]].get("tt"):
        try:
            tcap = insta.caption(title, desc, lang).replace("Link in der Bio", "Link im Profil").replace("link in bio", "link in profile") if insta else title
            done[v["id"]]["tt"] = "queue:" + tiktok_queue(drive_tok, ttq, vpath, title, tcap); save_state(st)
            log("  TikTok-Warteschlange:", done[v["id"]]["tt"])
        except Exception as e:
            log("  (TikTok-Warteschlange fehlgeschlagen:", str(e)[:300], ")")
    elif kind == "short" and tiktok and CFG.get("tiktok_enabled") and not done[v["id"]].get("tt"):
        try:
            pid = tiktok.upload_draft(key, vpath)
            if pid:
                done[v["id"]]["tt"] = pid; save_state(st); log("  TikTok-Entwurf hochgeladen:", pid)
                tcap = insta.caption(title, desc, lang).replace("Link in der Bio", "Link im Profil").replace("link in bio", "link in profile") if insta else title
                stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%d.%m. %H:%M UTC")
                tiktok_note(drive_tok, f"TikTok-Texte {ch['name']} (zum Kopieren).txt", f"[{stamp}] {title}\n\n{tcap}")
        except Exception as e:
            log("  (TikTok fehlgeschlagen:", str(e)[:300], ")")
    if ".srt" in side:
        add_captions(yt_tok, vid, download(drive_tok, side[".srt"]["id"], os.path.join(tmp, "subs.srt")), ch["language"])
    for f in vparts + [side[e] for e in side if e not in VIDEO_EXT]:
        if not trash(drive_tok, f["id"]):
            log("  (Hinweis: konnte", f["name"], "nicht in den Papierkorb legen)")
    if priv != "public":
        raise RuntimeError(f"Video {vid} ist nicht oeffentlich, sondern '{priv}'")
    return vid


def uploads_on(st, day, tz):
    """Number of uploads per channel (and total) on a local day, from state.json."""
    per = {}
    for key, items in st.get("uploaded", {}).items():
        for it in items.values():
            try:
                t = datetime.datetime.fromisoformat(it["at"].replace("Z", "+00:00")).astimezone(tz)
            except Exception:
                continue
            if t.date() == day:
                per[key] = per.get(key, 0) + 1
    return per


def main():
    """GitHub delays/drops scheduled runs by hours, so we do NOT require an exact hour.
    Rule: between first slot and 23:59 local time, a channel gets one upload per run as long as
    its uploads today < number of slots already reached today (catch-up), max MAX_PER_DAY in total (API quota)."""
    force = os.environ.get("FORCE", "").lower() in ("1", "true", "yes", "ja")
    only = os.environ.get("CHANNEL", "beide").strip().lower()
    tz = ZoneInfo(CFG["timezone"])
    now = datetime.datetime.now(tz)
    reached = sum(1 for h in CFG["slots"] if now.hour >= h)
    st = load_state()
    today = uploads_on(st, now.date(), tz)
    max_day = int(CFG.get("max_per_day", 5))
    if not force and reached == 0:
        log(f"Lokale Zeit {now:%H:%M}: vor dem ersten Upload-Zeitpunkt {CFG['slots']} - nichts zu tun.")
        return 0
    drive_tok = access_token("DRIVE_REFRESH" if os.environ.get("DRIVE_REFRESH", "").strip() else "YT_REFRESH_KANAL1")
    tmp = os.path.join(HERE, "_tmp")
    os.makedirs(tmp, exist_ok=True)
    errors = []
    for key, ch in CFG["channels"].items():
        if only not in ("beide", "both", "", key):
            continue
        n = today.get(key, 0)
        if not force and n >= reached:
            log(f"[{ch['name']}] heute schon {n} Upload(s), fällig {reached} - nichts zu tun.")
            continue
        if not force and sum(today.values()) >= max_day:
            log(f"Tageslimit {max_day} Uploads erreicht (API-Kontingent) - Rest morgen.")
            break
        try:
            if process_channel(key, ch, drive_tok, st, tmp):
                today[key] = n + 1
        except Exception as e:
            log(f"FEHLER [{ch['name']}]: {e}")
            errors.append(f"{ch['name']}: {e}")
    save_state(st)
    if errors:
        log("\n".join(errors))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
