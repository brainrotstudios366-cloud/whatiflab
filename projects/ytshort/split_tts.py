#!/usr/bin/env python3
"""Holz-Look voice: ONE audio_synthesize call with the whole script (lines joined by a blank line) sounds far more natural than
one call per line. This cuts that WAV at the right pauses into vo/lNN.wav.
usage: python3 split_tts.py <workdir> <file.wav>      (path = "saved to ..." in the tool result)
Exit code != 0 -> call TTS once more, or fall back to one call per line + collect_tts.py."""
import json, re, subprocess, sys, wave
import numpy as np
wd, src = sys.argv[1:3]; SR = 24000
L = json.load(open(f"{wd}/vo/lines.json", encoding="utf-8"))
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
h = SR // 100; n = len(x) // h
e = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); th = max(e.max() * 10 ** (-34 / 20), 1e-4); on = e > th
idx = np.where(on)[0]; a0, a1 = idx[0], idx[-1] + 1
gaps = []; i = a0
while i < a1:
    if not on[i]:
        j = i
        while j < a1 and not on[j]: j += 1
        if j - i >= 14: gaps.append((i, j))
        i = j
    else: i += 1
N = len(L)
if len(gaps) < N - 1: sys.exit(f"ERROR: only {len(gaps)} pauses for {N} lines")
# choose N-1 pauses: speech time between cuts ~ text length, long pauses preferred
w = [len(s) + 3 for s in L]; speech = lambda p, q: on[p:q].sum()
tot = speech(a0, a1); exp = [v / sum(w) * tot for v in w]
INF = 1e9; K = len(gaps); cost = np.full((N, K + 1), INF); back = np.zeros((N, K + 1), int)
marks = [len(re.findall(r"[.,:;?!–]\s", s.strip() + "")) for s in L]      # pauses expected INSIDE a line
def seg(l, p, q):
    inner = sum(1 for g in gaps if g[0] > p and g[1] < q)
    return ((speech(p, q) - exp[l]) / (exp[l] + 20)) ** 2 * 4 + .55 * max(0, inner - marks[l]) + .2 * max(0, marks[l] - inner)
for k, (p, q) in enumerate(gaps): cost[0][k] = seg(0, a0, p) - min(q - p, 90) / 90 * .8
for l in range(1, N):
    for k in range(l, K + 1):
        p, q = gaps[k] if k < K else (a1, a1)
        if (k == K) != (l == N - 1): continue
        for m in range(l - 1, k if k < K else K):
            c = cost[l - 1][m] + seg(l, gaps[m][1], p) - (min(q - p, 90) / 90 * .8 if k < K else 0)
            if c < cost[l][k]: cost[l][k] = c; back[l][k] = m
cuts = []; k = K
for l in range(N - 1, 0, -1): k = back[l][k]; cuts.append(k)
cuts = [gaps[k] for k in reversed(cuts)]; st = [a0] + [q for _, q in cuts]; en = [p for p, _ in cuts] + [a1]
bad = []
for i, (p, q) in enumerate(zip(st, en)):
    r = speech(p, q) / exp[i]; s0 = max(0, (p - 4) * h); s1 = min(len(x), (q + 8) * h)
    o = wave.open(f"{wd}/vo/l{i:02d}.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x[s0:s1], -1, 1) * 32767).astype("<i2").tobytes()); o.close()
    print(f"l{i:02d}.wav {p / 100:6.2f}-{q / 100:5.2f}s  x{r:4.2f}  {L[i][:60]}")
    if not .5 < r < 1.9: bad.append(i)
if bad: sys.exit(f"ERROR: implausible length for lines {bad}")
print("OK: all lines plausible")
