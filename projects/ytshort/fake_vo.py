#!/usr/bin/env python3
"""Layout test without TTS: writes silent-ish placeholder vo/lNN.wav (~14 chars/s). usage: python3 fake_vo.py <workdir>
Real TTS later overwrites them (collect_tts.py)."""
import json, sys, wave
import numpy as np
wd = sys.argv[1]
L = json.load(open(f"{wd}/vo/lines.json", encoding="utf-8"))
for i, s in enumerate(L):
    sr = 24000; x = np.arange(int(len(s) / 14.0 * sr)) / sr; a = 0.3 * np.sin(2 * np.pi * 220 * x)
    w = wave.open(f"{wd}/vo/l{i:02d}.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a * 32767).astype(np.int16).tobytes()); w.close()
print("fake VO written for", len(L), "lines")
