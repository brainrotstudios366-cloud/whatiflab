#!/usr/bin/env python3
"""One-time YouTube OAuth for a new channel (refresh token stored ENCRYPTED in yt_tokens.json, never printed).
    python yt_setup.py url      <key> <redirect>          -> prints the consent URL (base64, because GitHub masks the client id)
    python yt_setup.py exchange <key> <redirect> <code>   -> stores the refresh token for <key>
    python yt_setup.py check    <key>                     -> prints channel title/id for <key>"""
import base64, hashlib, json, os, sys, urllib.parse
import requests
HERE = os.path.dirname(os.path.abspath(__file__))
STORE = os.path.join(HERE, "yt_tokens.json")
SCOPES = "https://www.googleapis.com/auth/youtube.force-ssl https://www.googleapis.com/auth/youtube.upload"


def _f():
    from cryptography.fernet import Fernet
    return Fernet(base64.urlsafe_b64encode(hashlib.sha256(("yt-token-store:" + os.environ["YT_CLIENT_SECRET"]).encode()).digest()))


def load():
    try:
        return json.load(open(STORE))
    except Exception:
        return {}


def refresh_token(key):
    e = load().get(key)
    return _f().decrypt(e.encode()).decode() if e else ""


def main(a):
    cmd, key = a[0], a[1]
    cid, sec = os.environ["YT_CLIENT_ID"].strip(), os.environ["YT_CLIENT_SECRET"].strip()
    if cmd == "url":
        u = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
            "client_id": cid, "redirect_uri": a[2], "response_type": "code", "scope": SCOPES,
            "access_type": "offline", "prompt": "consent select_account", "include_granted_scopes": "true"})
        print("AUTH_URL_B64:", base64.b64encode(u.encode()).decode())
    elif cmd == "exchange":
        r = requests.post("https://oauth2.googleapis.com/token", data={"code": a[3].strip(), "client_id": cid, "client_secret": sec,
                                                                        "redirect_uri": a[2], "grant_type": "authorization_code"}, timeout=30)
        j = r.json()
        if "refresh_token" not in j:
            sys.exit(f"Fehler: {r.status_code} {j.get('error')} {j.get('error_description')}")
        d = load(); d[key] = _f().encrypt(j["refresh_token"].encode()).decode()
        json.dump(d, open(STORE, "w"), indent=1)
        ch = requests.get("https://www.googleapis.com/youtube/v3/channels", params={"part": "snippet", "mine": "true"},
                          headers={"Authorization": "Bearer " + j["access_token"]}, timeout=30).json()
        for it in ch.get("items", []):
            print("KANAL:", it["snippet"]["title"], it["id"])
        print("OK, Token gespeichert fuer", key)
    elif cmd == "check":
        r = requests.post("https://oauth2.googleapis.com/token", data={"client_id": cid, "client_secret": sec,
                          "refresh_token": refresh_token(key), "grant_type": "refresh_token"}, timeout=30).json()
        ch = requests.get("https://www.googleapis.com/youtube/v3/channels", params={"part": "snippet", "mine": "true"},
                          headers={"Authorization": "Bearer " + r["access_token"]}, timeout=30).json()
        for it in ch.get("items", []):
            print("KANAL:", it["snippet"]["title"], it["id"])


if __name__ == "__main__":
    main(sys.argv[1:])
