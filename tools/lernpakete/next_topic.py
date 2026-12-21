#!/usr/bin/env python3
"""Which study pack to make next? One line per channel: the playlist with the most views (stats.json)
that has no pack yet; if every playlist has one, the playlist whose pack is oldest (-> part 2 with new exercises).
    python3 tools/lernpakete/next_topic.py   ->  kanal1 | Prozentrechnung | 8123 views | neu"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import packs
ROOT = packs.ROOT
cfg = json.load(open(os.path.join(ROOT, "tools/yt_autopilot/config.json"), encoding="utf-8"))
try:
    stats = json.load(open(os.path.join(ROOT, "tools/yt_autopilot/stats.json"), encoding="utf-8"))["channels"]
except Exception:
    stats = {}
reg = packs.load()
for key, ch in cfg["channels"].items():
    views = {nm: 0 for nm, _ in ch.get("playlists", [])}
    for v in stats.get(key, {}).get("videos", []):
        nm = next((nm for nm, rx in ch.get("playlists", []) if re.search(rx, v.get("title", ""), re.I)), None)
        if nm:
            views[nm] += int(v.get("viewCount", 0))
    have = {p["playlist"]: p["date"] for p in reg["packs"] if p["channel"] == key}
    new = sorted([nm for nm in views if nm not in have], key=lambda nm: -views[nm])
    if new:
        pick, how = new[0], "neu"
    else:
        pick, how = min(have, key=have.get), "Teil 2 (neue Übungen, anderer slug)"
    print(f"{key} | {pick} | {views.get(pick, 0)} views | {how}")
