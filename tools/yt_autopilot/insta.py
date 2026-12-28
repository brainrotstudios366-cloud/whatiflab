"""Instagram Reels cross-posting for the YT autopilot (Instagram API with Instagram Login).

Secrets (GitHub Actions): IG_TOKEN_KANAL1 / IG_TOKEN_KANAL2 = long-lived Instagram user access token
(scopes instagram_business_basic + instagram_business_content_publish). Missing secret -> Instagram is skipped.
Long-lived tokens expire after 60 days; we refresh them weekly and keep the newest one ENCRYPTED in
ig_tokens.json (key derived from the YT_CLIENT_SECRET secret, so the public repo only holds ciphertext).
"""
import base64, datetime, hashlib, json, os, re, time
import requests

HERE = os.path.dirname(os.path.abspath(__file__))
STORE = os.path.join(HERE, "ig_tokens.json")
GRAPH = "https://graph.instagram.com"


def _fernet():
    from cryptography.fernet import Fernet
    k = hashlib.sha256(("ig-token-store:" + os.environ["YT_CLIENT_SECRET"]).encode()).digest()
    return Fernet(base64.urlsafe_b64encode(k))


def _load():
    try:
        return json.load(open(STORE))
    except Exception:
        return {}


def _save(d):
    json.dump(d, open(STORE, "w"), indent=1, sort_keys=True)


def token(key):
    """Current token for channel key (kanal1/kanal2) or None. Refreshes it about once a week."""
    sec = os.environ.get(f"IG_TOKEN_{key.upper()}", "").strip()
    if not sec:
        return None
    src = hashlib.sha256(sec.encode()).hexdigest()[:16]
    d = _load()
    ent = d.get(key, {})
    f = _fernet()
    tok = sec
    if ent.get("src") == src and ent.get("enc"):
        try:
            tok = f.decrypt(ent["enc"].encode()).decode()
        except Exception:
            tok = sec
    else:
        ent = {"src": src, "refreshed": ""}
    last = ent.get("refreshed", "")
    now = datetime.datetime.now(datetime.timezone.utc)
    if not last or (now - datetime.datetime.fromisoformat(last)).days >= 6:
        try:
            r = requests.get(f"{GRAPH}/refresh_access_token",
                             params={"grant_type": "ig_refresh_token", "access_token": tok}, timeout=60)
            if r.ok and r.json().get("access_token"):
                tok = r.json()["access_token"]
                ent.update(enc=f.encrypt(tok.encode()).decode(), refreshed=now.isoformat())
                d[key] = ent
                _save(d)
                print(f"  Instagram-Token {key} erneuert (gueltig ~{r.json().get('expires_in', 0) // 86400} Tage)")
            else:
                print(f"  (Instagram-Token {key} nicht erneuert: {r.status_code} {r.text[:200]})")
        except Exception as e:
            print(f"  (Instagram-Token {key} nicht erneuert: {e})")
    return tok


def caption(title, desc, lang):
    """Instagram caption: hook title, short text without links, 'link in bio', max 15 hashtags."""
    title = re.sub(r"\s#\S+", "", title).strip()
    tags, lines = [], []
    for ln in desc.splitlines():
        found = re.findall(r"#[\wÄÖÜäöüß]+", ln)
        if found and len(found) >= len(ln.split()) * 0.6:
            tags += found
            continue
        if "http" in ln or ln.strip().startswith(("▶", "📘", "📚")):
            continue
        lines.append(ln)
    body = re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()
    seen, tg = set(), []
    for t in tags:
        if t.lower() in ("#shorts", "#short", "#youtubeshorts") or t.lower() in seen:
            continue
        seen.add(t.lower()); tg.append(t)
    tg = tg[:12] + (["#mathereels"] if lang == "de" else ["#mathreels"])
    bio = "🎥 Ganze Videos auf YouTube – Link in der Bio" if lang == "de" else "🎥 Full videos on YouTube – link in bio"
    cap = f"{title}\n\n{body}\n\n{bio}\n\n{' '.join(tg)}"
    return cap[:2150]


def post_reel(key, path, cap):
    """Upload a local mp4 as a Reel. Returns the media id or None (Instagram not configured)."""
    tok = token(key)
    if not tok:
        return None
    me = requests.get(f"{GRAPH}/me", params={"fields": "user_id,username", "access_token": tok}, timeout=60)
    me.raise_for_status()
    uid = me.json().get("user_id") or me.json()["id"]
    r = requests.post(f"{GRAPH}/{uid}/media", data={"media_type": "REELS", "upload_type": "resumable",
                                                     "caption": cap, "share_to_feed": "true", "access_token": tok}, timeout=60)
    if not r.ok:
        raise RuntimeError(f"Container: {r.status_code} {r.text[:300]}")
    cid, uri = r.json()["id"], r.json()["uri"]
    data = open(path, "rb").read()
    u = requests.post(uri, data=data, headers={"Authorization": f"OAuth {tok}", "offset": "0",
                                               "file_size": str(len(data))}, timeout=600)
    if not u.ok:
        raise RuntimeError(f"Upload: {u.status_code} {u.text[:300]}")
    for _ in range(60):
        s = requests.get(f"{GRAPH}/{cid}", params={"fields": "status_code,status", "access_token": tok}, timeout=60).json()
        if s.get("status_code") == "FINISHED":
            break
        if s.get("status_code") in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"Verarbeitung: {s}")
        time.sleep(10)
    else:
        raise RuntimeError("Verarbeitung dauert zu lange")
    p = requests.post(f"{GRAPH}/{uid}/media_publish", data={"creation_id": cid, "access_token": tok}, timeout=120)
    if not p.ok:
        raise RuntimeError(f"Veroeffentlichen: {p.status_code} {p.text[:300]}")
    return p.json()["id"]
