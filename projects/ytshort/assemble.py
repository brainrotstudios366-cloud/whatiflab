#!/usr/bin/env python3
"""Trim each vo/lNN.wav, place them on a timeline (gap + countdown pauses from spec.json), write vo/vo_full.wav, vo/timing.json, vo.js.
run inside the work dir: python3 assemble.py"""
import json, wave
import numpy as np

spec = json.load(open("spec.json", encoding="utf-8"))
L = json.load(open("vo/lines.json", encoding="utf-8"))
pause = {}
ALL = list(spec.get("steps", [])) + [st for sec in spec.get("sections", []) for st in sec.get("steps", [])]
for s in ALL:
    if s.get("type") == "countdown":
        pause[int(s["at"])] = pause.get(int(s["at"]), 0) + s.get("secs", 4) + 0.5
for k, v in (spec.get("pauses") or {}).items():
    pause[int(k)] = pause.get(int(k), 0) + float(v)
LONG = spec.get("mode") == "long"
gap0 = float(spec.get("lineGap", 1.1 if LONG else 0.3))
secstart = {int(sec["at"]) for sec in spec.get("sections", []) if isinstance(sec.get("at"), int)}
segs = []; sr = None
for i in range(len(L)):
    w = wave.open(f"vo/l{i:02d}.wav"); sr = w.getframerate()
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if w.getnchannels() == 2:
        a = a.reshape(-1, 2).mean(1)
    e = np.abs(a); idx = np.where(e > 0.02)[0]
    s = max(0, idx[0] - int(0.05 * sr)); t = min(len(a), idx[-1] + int(0.12 * sr)); a = a[s:t].copy()
    n = int(0.015 * sr); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n); segs.append(a)
t = float(spec.get("lead", 0.15)); lt = []; parts = []
for i, a in enumerate(segs):
    lt.append({"i": i, "t0": round(t, 3), "t1": round(t + len(a) / sr, 3)}); parts.append((t, a))
    gap = gap0 + (0.15 if i == 0 else 0) + pause.get(i, 0) + (0.5 if LONG and (i + 1) in secstart else 0)
    t += len(a) / sr + gap
tot = t + float(spec.get("tail", 1.4))
buf = np.zeros(int(tot * sr), np.float32)
for st, a in parts:
    k = int(st * sr); buf[k:k + len(a)] += a
w = wave.open("vo/vo_full.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
json.dump({"lines": lt, "dur": tot, "text": L}, open("vo/timing.json", "w"), ensure_ascii=False)
open("vo.js", "w").write("const VO=" + json.dumps([[l["t0"], l["t1"]] for l in lt]) + ";const VOTXT=" + json.dumps(L, ensure_ascii=False) + f";const VO_DUR={round(tot, 2)};\n")
if LONG:
    print("dur", round(tot, 2), "s", f"= {int(tot // 60)}:{int(tot % 60):02d}", "(WARNING: under 8:00 – add content or raise lineGap!)" if tot < 482 else "OK (>= 8:00)")
else:
    print("dur", round(tot, 2), "s", "(WARNING: over 58 s – shorten!)" if tot > 58 else "OK")
