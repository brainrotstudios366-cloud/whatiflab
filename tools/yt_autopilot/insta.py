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
FB_GRAPH = "https://graph.facebook.com/v23.0"
CFG = json.load(open(os.path.join(HERE, "config.json"), encoding="utf-8"))


def _base(tok):
    """IG... tokens (Instagram Login) -> graph.instagram.com; EAA... tokens (Facebook/Unified Login) -> graph.facebook.com."""
    return GRAPH if tok.startswith("IG") else FB_GRAPH


def _uid(key, tok):
    if not tok.startswith("IG"):
        uid = str(CFG["channels"][key].get("instagram_id", "")).strip()
        if uid:
            return uid
    if not tok.startswith("IG"):   # Facebook/Unified token without configured id: find the IG account behind it
        want = str(CFG["channels"][key].get("instagram_handle", "")).lstrip("@").lower()
        try:   # business portfolio -> its Instagram accounts (works for tokens made via "Unified login")
            bs = requests.get(f"{FB_GRAPH}/me/businesses", params={"fields": "id,name,owned_instagram_accounts{id,username},instagram_accounts{id,username}", "access_token": tok}, timeout=60).json()
            print("  ID-Suche businesses", str(bs)[:400])
            for b in bs.get("data", []):
                for fld in ("owned_instagram_accounts", "instagram_accounts"):
                    for a in (b.get(fld) or {}).get("data", []):
                        if not want or a.get("username", "").lower() == want:
                            return a["id"]
        except Exception as e:
            print("  ID-Suche Fehler", e)
        for url, prm in ((f"{FB_GRAPH}/me/accounts", {"fields": "instagram_business_account{id,username}"}),
                         ("https://graph.instagram.com/me", {"fields": "user_id,username"})):
            try:
                r = requests.get(url, params={**prm, "access_token": tok}, timeout=60).json()
                print("  ID-Suche", url.rsplit("/", 1)[-1], str(r)[:300])
                for it in (r.get("data") or [r]):
                    iba = (it.get("instagram_business_account") or ({"id": it.get("user_id")} if it.get("user_id") else None)) if isinstance(it, dict) else None
                    if iba and iba.get("id"):
                        return iba["id"]
            except Exception as e:
                print("  ID-Suche Fehler", e)
    flds = "user_id,username" if tok.startswith("IG") else "id,username"
    me = requests.get(f"{_base(tok)}/me", params={"fields": flds, "access_token": tok}, timeout=60)
    print("  /me:", me.status_code, me.text[:200])
    me.raise_for_status()
    return me.json().get("user_id") or me.json()["id"]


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
    if tok.startswith("IG") and (not last or (now - datetime.datetime.fromisoformat(last)).days >= 6):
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
    uid = _uid(key, tok)
    B = _base(tok)
    data = open(path, "rb").read()
    err = ""
    for attempt in range(4):   # Meta's upload endpoint fails now and then (ProcessingFailedError) -> fresh container, retry
        r = requests.post(f"{B}/{uid}/media", data={"media_type": "REELS", "upload_type": "resumable",
                                                         "caption": cap, "share_to_feed": "true", "access_token": tok}, timeout=60)
        if not r.ok:
            raise RuntimeError(f"Container: {r.status_code} {r.text[:300]}")
        cid, uri = r.json()["id"], r.json()["uri"]
        u = requests.post(uri, data=data, headers={"Authorization": f"OAuth {tok}", "offset": "0",
                                                   "file_size": str(len(data)), "Content-Type": "application/octet-stream"}, timeout=600)
        if u.ok:
            break
        err = f"Upload: {u.status_code} {u.text[:300]}"
        print(f"  (Instagram-Upload Versuch {attempt + 1} fehlgeschlagen: {err[:160]})")
        time.sleep(20 * (attempt + 1))
    else:
        raise RuntimeError(err)
    for _ in range(60):
        s = requests.get(f"{B}/{cid}", params={"fields": "status_code,status", "access_token": tok}, timeout=60).json()
        if s.get("status_code") == "FINISHED":
            break
        if s.get("status_code") in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"Verarbeitung: {s}")
        time.sleep(10)
    else:
        raise RuntimeError("Verarbeitung dauert zu lange")
    p = requests.post(f"{B}/{uid}/media_publish", data={"creation_id": cid, "access_token": tok}, timeout=120)
    if not p.ok:
        raise RuntimeError(f"Veroeffentlichen: {p.status_code} {p.text[:300]}")
    return p.json()["id"]


def comment_text(question, lang, handle=""):
    """First comment under a reel: the viewer question, styled."""
    q = re.sub(r"\s*👇\s*$", "", (question or "").strip()) or ({"de": "Hättest du's gewusst? 🤔", "en": "Did you know this? 🤔"}[lang if lang == "de" else "en"])
    if lang == "de":
        lines = [f"🧠 {q}", "", "👇 Schreib deine Antwort – ehrlich, ohne Taschenrechner!",
                 f"➕ Folge {handle or 'uns'} für jeden Tag einen neuen Mathe-Trick ✏️"]
    else:
        lines = [f"🧠 {q}", "", "👇 Drop your answer – no calculator!",
                 f"➕ Follow {handle or 'us'} for a new math trick every day ✏️"]
    return "\n".join(lines)[:2000]


def comment(key, media_id, text):
    tok = token(key)
    if not tok or not media_id:
        return None
    r = requests.post(f"{_base(tok)}/{media_id}/comments", data={"message": text, "access_token": tok}, timeout=60)
    if not r.ok:
        raise RuntimeError(f"Kommentar: {r.status_code} {r.text[:300]}")
    return r.json().get("id")


def check(key):
    """Diagnose without posting: token type, validity/expiry, account name, publishing quota."""
    tok = token(key)
    if not tok:
        print(f"{key}: kein IG_TOKEN_{key.upper()} gesetzt"); return 1
    B = _base(tok)
    print(f"{key}: Token-Typ {'Instagram-Login' if B == GRAPH else 'Facebook/Unified-Login'}, Laenge {len(tok)}")
    if B == FB_GRAPH:
        d = requests.get(f"{FB_GRAPH}/debug_token", params={"input_token": tok, "access_token": tok}, timeout=60).json()
        dd = d.get("data", d)
        exp = dd.get("expires_at"); dexp = dd.get("data_access_expires_at")
        f = lambda t: "nie" if not t else datetime.datetime.fromtimestamp(t, datetime.timezone.utc).strftime("%Y-%m-%d")
        print(f"  gueltig={dd.get('is_valid')} typ={dd.get('type')} laeuft_ab={f(exp)} datenzugriff_bis={f(dexp)} scopes={dd.get('scopes')}")
    uid = _uid(key, tok)
    a = requests.get(f"{B}/{uid}", params={"fields": "username,media_count", "access_token": tok}, timeout=60)
    print("  Konto:", a.status_code, a.text[:300])
    q = requests.get(f"{B}/{uid}/content_publishing_limit", params={"fields": "config,quota_usage", "access_token": tok}, timeout=60)
    print("  Posting-Limit:", q.status_code, q.text[:300])
    m = requests.get(f"{B}/{uid}/media", params={"fields": "id,media_type,media_product_type,permalink,timestamp,caption", "limit": 25, "access_token": tok}, timeout=60)
    for it in m.json().get("data", []) if m.ok else []:
        print("  MEDIA", it.get("timestamp"), it.get("media_product_type"), it.get("permalink"), (it.get("caption") or "")[:50].replace("\n", " "))
    if not m.ok:
        print("  Media-Liste:", m.status_code, m.text[:300])
    return 0 if a.ok else 1


if __name__ == "__main__":
    import sys
    k = sys.argv[1] if len(sys.argv) > 1 else "kanal1"
    rc = check(k)
    if len(sys.argv) > 2 and sys.argv[2]:   # optional: media id -> post the styled comment under it (test)
        q = sys.argv[3] if len(sys.argv) > 3 else ""
        lang = CFG["channels"][k]["language"]
        print("Kommentar-ID:", comment(k, sys.argv[2], comment_text(q, lang, CFG["channels"][k].get("instagram_handle", ""))))
    sys.exit(rc)
