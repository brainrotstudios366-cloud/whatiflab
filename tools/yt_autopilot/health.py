#!/usr/bin/env python3
"""Daily health check (run by the 06:40 Claude routine on a fresh checkout of main).
Prints one line per problem; no output + exit 0 = all fine."""
import datetime, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(HERE, "config.json"), encoding="utf-8"))
st = json.load(open(os.path.join(HERE, "state.json"), encoding="utf-8"))
now = datetime.datetime.now(datetime.timezone.utc)
ts = lambda s: datetime.datetime.fromisoformat(s.replace("Z", "+00:00"))
IG_SINCE = ts("2026-12-29T00:00:00Z")
problems = []
for key, ch in cfg["channels"].items():
    items = list(st.get("uploaded", {}).get(key, {}).values())
    last = max((ts(i["at"]) for i in items), default=None)
    if not last or now - last > datetime.timedelta(hours=26):
        problems.append(f"{ch['name']}: seit {'nie' if not last else last.strftime('%d.%m. %H:%M UTC')} kein YouTube-Upload (Uploader haengt oder Drive-Ordner leer)")
    if ch.get("instagram_id"):
        recent = [i for i in items if i.get("kind") == "short" and ts(i["at"]) > max(IG_SINCE, now - datetime.timedelta(hours=26))]
        posted = set(st.get("ig_posted", {}).values())
        missing = [i["title"][:40] for i in recent if not i.get("ig") and i.get("ig") not in posted]
        if recent and len(missing) == len(recent):
            problems.append(f"{ch['name']}: {len(missing)} Short(s) nicht auf Instagram (Token abgelaufen? -> IG-Check-Workflow)")
try:
    sa = ts(json.load(open(os.path.join(HERE, "stats.json")))["at"])
    if now - sa > datetime.timedelta(hours=50):
        problems.append(f"Statistik seit {sa:%d.%m.} nicht aktualisiert (Upload-Schleife auf GitHub laeuft evtl. nicht mehr)")
except Exception as e:
    problems.append(f"stats.json unlesbar: {e}")
print("\n".join(problems))
sys.exit(1 if problems else 0)
