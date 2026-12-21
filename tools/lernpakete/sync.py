#!/usr/bin/env python3
"""Runs inside the YT-Autopilot upload loop (GitHub Actions).
Takes finished study packs from the Drive folder "Lernpakete (Autopilot)" and publishes them:
    <slug>.pdf  + <slug>.json  (meta: slug, channel, lang, playlist, title)
-> docs/lernpakete/<slug>.pdf, registry.json, index pages. Afterwards both Drive files go to the trash.
The workflow commits docs/ and registry.json; GitHub Pages then serves the PDF."""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "yt_autopilot"))
import packs
from upload import access_token, list_folder, trash, log, CFG, DRIVE
import requests

FOLDER = CFG.get("lernpakete_folder", "")


def get(tok, fid):
    r = requests.get(f"{DRIVE}/{fid}", params={"alt": "media", "supportsAllDrives": "true"},
                     headers={"Authorization": f"Bearer {tok}"}, timeout=120)
    r.raise_for_status()
    return r.content


def main():
    if not FOLDER:
        return 0
    tok = access_token("DRIVE_REFRESH" if os.environ.get("DRIVE_REFRESH", "").strip() else "YT_REFRESH_KANAL1")
    files = list_folder(tok, FOLDER)
    by = {}
    for f in files:
        base, ext = os.path.splitext(f["name"])
        by.setdefault(base, {})[ext.lower()] = f
    n = 0
    for base, fs in by.items():
        if ".pdf" not in fs or ".json" not in fs:
            if ".pdf" in fs or ".json" in fs:
                log(f"[Lernpakete] {base}: warte auf PDF + JSON")
            continue
        try:
            meta = json.loads(get(tok, fs[".json"]["id"]).decode("utf-8-sig"))
            reg = packs.add(meta, get(tok, fs[".pdf"]["id"]))
            p = packs.pack_for(meta["channel"], meta["playlist"], reg)
            log(f"[Lernpakete] veroeffentlicht: {meta['title']} -> {packs.BASE}lernpakete/{p['file']}")
            for f in fs.values():
                trash(tok, f["id"])
            n += 1
        except Exception as e:
            log(f"[Lernpakete] FEHLER {base}: {e}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
