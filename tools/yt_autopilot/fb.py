"""Facebook Page Reels cross-posting for the YT autopilot.
Setup (once, `python fb.py setup`): FB_USER_TOKEN (short user token from the Graph API Explorer with pages_show_list,
pages_read_engagement, pages_manage_posts, pages_manage_engagement, publish_video) + FB_APP_SECRET are exchanged for
never-expiring Page tokens, which are stored encrypted in fb_tokens.json (pages mapped to kanal1/kanal2 by name)."""
import base64, hashlib, json, os, sys, time
import requests

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, "config.json"), encoding="utf-8"))
STORE = os.path.join(HERE, "fb_tokens.json")
G = "https://graph.facebook.com/v23.0"
APP_ID = str(CFG.get("facebook_app_id", "4729488517321239"))


def _fernet():
    from cryptography.fernet import Fernet
    k = hashlib.sha256(("fb-token-store:" + os.environ["YT_CLIENT_SECRET"]).encode()).digest()
    return Fernet(base64.urlsafe_b64encode(k))


def _load():
    try:
        return json.load(open(STORE, encoding="utf-8"))
    except Exception:
        return {}


def page(key):
    """(page_id, page_token) for kanal1/kanal2 or (None, None)."""
    e = _load().get(key)
    if not e or not os.environ.get("YT_CLIENT_SECRET"):
        return None, None
    return e["page_id"], _fernet().decrypt(e["enc"].encode()).decode()


def setup():
    ut, sec = os.environ.get("FB_USER_TOKEN", "").strip(), os.environ.get("FB_APP_SECRET", "").strip()
    if not ut or not sec:
        print("FB_USER_TOKEN oder FB_APP_SECRET fehlt"); return 1
    r = requests.get(f"{G}/oauth/access_token", params={"grant_type": "fb_exchange_token", "client_id": APP_ID,
                                                        "client_secret": sec, "fb_exchange_token": ut}, timeout=60)
    if not r.ok:
        print("Token-Tausch fehlgeschlagen:", r.status_code, r.text[:300]); return 1
    lt = r.json()["access_token"]
    pg = requests.get(f"{G}/me/accounts", params={"fields": "id,name,access_token", "access_token": lt}, timeout=60).json()
    pages = pg.get("data", [])
    print("Seiten:", [(p["name"], p["id"]) for p in pages] or pg)
    d, f = _load(), _fernet()
    for p in pages:
        n = p["name"].lower()
        key = "kanal2" if "root" in n else "kanal1" if "wurzel" in n else None
        if key:
            d[key] = {"page_id": p["id"], "name": p["name"], "enc": f.encrypt(p["access_token"].encode()).decode()}
            print(f"  {key} -> {p['name']} ({p['id']})")
    json.dump(d, open(STORE, "w", encoding="utf-8"), indent=1)
    return 0 if d else 1


def post_reel(key, path, desc):
    """Upload a local mp4 as a Facebook Page Reel. Returns the video id or None (not configured)."""
    pid, tok = page(key)
    if not pid:
        return None
    data = open(path, "rb").read()
    err = ""
    for attempt in range(4):
        s = requests.post(f"{G}/{pid}/video_reels", data={"upload_phase": "start", "access_token": tok}, timeout=60)
        if not s.ok:
            raise RuntimeError(f"FB start: {s.status_code} {s.text[:300]}")
        vid = s.json()["video_id"]
        u = requests.post(s.json().get("upload_url") or f"https://rupload.facebook.com/video-upload/v23.0/{vid}", data=data,
                          headers={"Authorization": f"OAuth {tok}", "offset": "0", "file_size": str(len(data))}, timeout=600)
        if u.ok:
            break
        err = f"FB upload: {u.status_code} {u.text[:300]}"
        print(f"  (Facebook-Upload Versuch {attempt + 1} fehlgeschlagen: {err[:160]})")
        time.sleep(20 * (attempt + 1))
    else:
        raise RuntimeError(err)
    fin = requests.post(f"{G}/{pid}/video_reels", data={"upload_phase": "finish", "video_id": vid, "video_state": "PUBLISHED",
                                                        "description": desc[:2000], "access_token": tok}, timeout=120)
    if not fin.ok:
        raise RuntimeError(f"FB finish: {fin.status_code} {fin.text[:300]}")
    return vid


def comment(key, video_id, text):
    pid, tok = page(key)
    if not pid:
        return None
    for _ in range(12):   # the comment edge only exists once the reel is processed
        r = requests.post(f"{G}/{video_id}/comments", data={"message": text, "access_token": tok}, timeout=60)
        if r.ok:
            return r.json().get("id")
        time.sleep(15)
    raise RuntimeError(f"FB Kommentar: {r.status_code} {r.text[:200]}")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "setup":
        sys.exit(setup())
    for k in ("kanal1", "kanal2"):
        pid, tok = page(k)
        if pid:
            r = requests.get(f"{G}/{pid}", params={"fields": "name,followers_count", "access_token": tok}, timeout=60)
            print(k, r.status_code, r.text[:200])
        else:
            print(k, "keine Facebook-Seite eingerichtet")
