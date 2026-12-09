#!/usr/bin/env python3
"""What works on our channels? Reads tools/yt_autopilot/stats.json (nightly) + state.json and prints, per channel,
avg views/likes/comments by short FORMAT and by DURATION bucket (only videos >= 2 days old), plus top/flop titles.
usage: python3 projects/ytshort/perf.py [repo_root]   -> use the result to pick today's formats (playbook step 1b)."""
import datetime, json, os, re, sys
root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
S = json.load(open(os.path.join(root, "tools/yt_autopilot/stats.json"), encoding="utf-8"))
ST = json.load(open(os.path.join(root, "tools/yt_autopilot/state.json"), encoding="utf-8"))
now = datetime.datetime.now(datetime.timezone.utc)
def sec(x):
    m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", x or ""); return sum(int(v or 0) * k for v, k in zip(m.groups(), (3600, 60, 1))) if m else 0
def guess(t):
    t = t.lower()
    if re.search(r"falsch|wrong", t): return "falsch"
    if re.search(r"trick|im kopf|in your head|seconds|sekunden", t): return "trick"
    if re.search(r"wahr|true or false|myth|mythos", t): return "mythos"
    if re.search(r"rätsel|riddle|puzzle|welche|which|how many|wie viele", t): return "raetsel"
    if re.search(r"€|\$|rabatt|credit|penny|gewinn|km/h", t): return "alltag"
    return "?"
print(f"Stats vom {S['at'][:16]} UTC")
for key, c in S["channels"].items():
    meta = {it["video"]: it for it in ST.get("uploaded", {}).get(key, {}).values()}
    ch = c.get("channel", {}); print(f"\n=== {c['name']}: {ch.get('subscriberCount')} Abos, {ch.get('viewCount')} Aufrufe, {ch.get('videoCount')} Videos")
    rows = []
    for v in c.get("videos", []):
        age = (now - datetime.datetime.fromisoformat(v["published"].replace("Z", "+00:00"))).total_seconds() / 86400
        d = sec(v["duration"]); m = meta.get(v["id"], {})
        rows.append(dict(t=v["title"], age=age, d=d, long=d > 180, views=v.get("viewCount", 0), likes=v.get("likeCount", 0),
                         com=v.get("commentCount", 0), fmt=m.get("format") or guess(v["title"]), auto=v.get("auto")))
    old = [r for r in rows if r["age"] >= 2]
    def show(label, grp):
        for k in sorted(grp, key=lambda k: -sum(r["views"] for r in grp[k]) / len(grp[k])):
            g = grp[k]; n = len(g)
            print(f"  {label} {k:<10} n={n:2d}  Ø {sum(r['views'] for r in g) / n:6.0f} Aufrufe  Ø {sum(r['likes'] for r in g) / n:4.1f} Likes  Ø {sum(r['com'] for r in g) / n:4.1f} Komm.")
    sh = [r for r in old if not r["long"]]
    grp = {}
    for r in sh: grp.setdefault(r["fmt"], []).append(r)
    print(" Shorts nach Format (>= 2 Tage alt):"); show("", grp)
    grp = {}
    for r in sh: grp.setdefault("<=25s" if r["d"] <= 25 else "26-35s" if r["d"] <= 35 else "36-45s" if r["d"] <= 45 else ">45s", []).append(r)
    print(" Shorts nach Länge:"); show("", grp)
    lg = [r for r in old if r["long"]]
    if lg: print(f" Lange Videos: n={len(lg)}  Ø {sum(r['views'] for r in lg) / len(lg):.0f} Aufrufe")
    rec = sorted([r for r in sh if r["age"] < 14], key=lambda r: -r["views"])
    print(" Top (letzte 14 Tage):"); [print(f"   {r['views']:5d}  {r['d']:3d}s  {r['t'][:70]}") for r in rec[:3]]
    print(" Flop:"); [print(f"   {r['views']:5d}  {r['d']:3d}s  {r['t'][:70]}") for r in rec[-3:]]
