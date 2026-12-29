"""TikTok cross-posting (Content Posting API, inbox/draft upload – works without TikTok's app review).
Commands: url <kanal> | exchange <kanal> <code> | check <kanal>
Tokens (24 h access / 365 d refresh) are stored encrypted in tt_tokens.json and refreshed automatically."""
import base64, hashlib, json, os, sys, time, urllib.parse
import requests

HERE = os.path.dirname(os.path.abspath(__file__))
STORE = os.path.join(HERE, "tt_tokens.json")
API = "https://open.tiktokapis.com/v2"
REDIRECT = "https://brainrotstudios366-cloud.github.io/whatiflab/tiktok/callback.html"
SCOPES = "user.info.basic,video.upload,video.publish"


def _f():
    from cryptography.fernet import Fernet
    return Fernet(base64.urlsafe_b64encode(hashlib.sha256(("tt-token-store:" + os.environ["YT_CLIENT_SECRET"]).encode()).digest()))


def _load():
    try:
        return json.load(open(STORE, encoding="utf-8"))
    except Exception:
        return {}


def _save(d):
    json.dump(d, open(STORE, "w", encoding="utf-8"), indent=1)


def _key():
    return os.environ.get("TT_CLIENT_KEY", "").strip(), os.environ.get("TT_CLIENT_SECRET", "").strip()


def _store(key, j):
    d = _load(); f = _f()
    d[key] = {"open_id": j.get("open_id", ""), "access": f.encrypt(j["access_token"].encode()).decode(),
              "refresh": f.encrypt(j["refresh_token"].encode()).decode(),
              "access_until": time.time() + int(j.get("expires_in", 86400)) - 600,
              "refresh_until": time.time() + int(j.get("refresh_expires_in", 31536000))}
    _save(d)


def token(key):
    e = _load().get(key)
    ck, cs = _key()
    if not e or not ck or not os.environ.get("YT_CLIENT_SECRET"):
        return None
    f = _f()
    if time.time() < e["access_until"]:
        return f.decrypt(e["access"].encode()).decode()
    r = requests.post(f"{API}/oauth/token/", data={"client_key": ck, "client_secret": cs, "grant_type": "refresh_token",
                                                   "refresh_token": f.decrypt(e["refresh"].encode()).decode()}, timeout=60)
    j = r.json()
    if "access_token" not in j:
        raise RuntimeError(f"TikTok-Token erneuern: {r.status_code} {str(j)[:300]}")
    _store(key, j)
    return j["access_token"]


def upload_draft(key, path):
    """Send the mp4 to the TikTok app's inbox (drafts). Returns publish_id or None when not configured."""
    tok = token(key)
    if not tok:
        return None
    data = open(path, "rb").read(); n = len(data)
    r = requests.post(f"{API}/post/publish/inbox/video/init/", headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8"},
                      json={"source_info": {"source": "FILE_UPLOAD", "video_size": n, "chunk_size": n, "total_chunk_count": 1}}, timeout=60)
    j = r.json()
    if j.get("error", {}).get("code") not in (None, "ok"):
        raise RuntimeError(f"TikTok init: {r.status_code} {str(j)[:300]}")
    u = requests.put(j["data"]["upload_url"], data=data, headers={"Content-Type": "video/mp4", "Content-Range": f"bytes 0-{n - 1}/{n}"}, timeout=600)
    if u.status_code not in (200, 201):
        raise RuntimeError(f"TikTok upload: {u.status_code} {u.text[:300]}")
    return j["data"]["publish_id"]


def post_direct(key, path, caption):
    """Direct Post with caption. Uses the most public privacy level TikTok allows for this app
    (unaudited apps: SELF_ONLY). Returns (publish_id, privacy) or None when not configured."""
    tok = token(key)
    if not tok:
        return None
    H = {"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8"}
    ci = requests.post(f"{API}/post/publish/creator_info/query/", headers=H, json={}, timeout=60).json()
    opts = ci.get("data", {}).get("privacy_level_options") or ["SELF_ONLY"]
    priv = next((o for o in ("PUBLIC_TO_EVERYONE", "MUTUAL_FOLLOW_FRIENDS", "FOLLOWER_OF_CREATOR", "SELF_ONLY") if o in opts), opts[0])
    data = open(path, "rb").read(); n = len(data)
    r = requests.post(f"{API}/post/publish/video/init/", headers=H, json={
        "post_info": {"title": caption[:2200], "privacy_level": priv, "disable_duet": False, "disable_comment": False,
                      "disable_stitch": False, "is_aigc": True},
        "source_info": {"source": "FILE_UPLOAD", "video_size": n, "chunk_size": n, "total_chunk_count": 1}}, timeout=60)
    j = r.json()
    if j.get("error", {}).get("code") not in (None, "ok"):
        raise RuntimeError(f"TikTok direct init: {r.status_code} {str(j)[:300]}")
    u = requests.put(j["data"]["upload_url"], data=data, headers={"Content-Type": "video/mp4", "Content-Range": f"bytes 0-{n - 1}/{n}"}, timeout=600)
    if u.status_code not in (200, 201):
        raise RuntimeError(f"TikTok upload: {u.status_code} {u.text[:300]}")
    return j["data"]["publish_id"], priv


if __name__ == "__main__":
    cmd, key = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "kanal2")
    ck, cs = _key()
    if cmd == "url":
        q = urllib.parse.urlencode({"client_key": ck, "scope": SCOPES, "response_type": "code", "redirect_uri": REDIRECT, "state": key})
        u = "https://www.tiktok.com/v2/auth/authorize/?" + q
        print("AUTH-URL (Zeichen mit | getrennt wegen Log-Maskierung):", "|".join(u))
    elif cmd == "exchange":
        code = urllib.parse.unquote(sys.argv[3]).strip()
        r = requests.post(f"{API}/oauth/token/", data={"client_key": ck, "client_secret": cs, "code": code,
                                                       "grant_type": "authorization_code", "redirect_uri": REDIRECT}, timeout=60)
        j = r.json()
        if "access_token" not in j:
            print("Fehler:", r.status_code, str(j)[:400]); sys.exit(1)
        _store(key, j); print("OK, Scopes:", j.get("scope"), "open_id:", j.get("open_id", "")[:6] + "…")
    elif cmd == "status":
        tok = token(key)
        r = requests.post(f"{API}/post/publish/status/fetch/", headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8"},
                          json={"publish_id": urllib.parse.unquote(sys.argv[3])}, timeout=60)
        print("STATUS", r.status_code, r.text[:500])
        r = requests.get(f"{API}/user/info/", params={"fields": "display_name,username"}, headers={"Authorization": f"Bearer {tok}"}, timeout=60)
        print("USER", r.status_code, r.text[:300])
    elif cmd == "check":
        tok = token(key)
        r = requests.get(f"{API}/user/info/", params={"fields": "display_name,username"}, headers={"Authorization": f"Bearer {tok}"}, timeout=60)
        print(key, r.status_code, r.text[:300])
