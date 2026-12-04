#!/usr/bin/env python3
"""SFX + self-made background music (numpy synth, no foreign music) + voice -> mix.wav. Run inside work dir after dump.js.
Music varies per spec (spec.music: 'calm' | 'upbeat' | 'puzzle'; key/progression picked from the slug hash)."""
import json, wave, zlib
import numpy as np

SR = 48000
spec = json.load(open("spec.json", encoding="utf-8"))
d = json.load(open("vo/timing.json")); DUR = d["dur"]; N = int(DUR * SR) + SR
sfx = json.load(open("sfx.json"))
seed = zlib.crc32(spec.get("slug", "x").encode()) & 0xffff
rng = np.random.default_rng(seed)
fx = np.zeros(N); mus = np.zeros(N)
tt = lambda dd: np.arange(int(dd * SR)) / SR

def add(buf, s, t0, g=1.0):
    i = int(t0 * SR)
    if i < 0: s = s[-i:]; i = 0
    n = min(len(s), N - i)
    if n > 0: buf[i:i + n] += s[:n] * g

def bandnoise(dd, lo, hi):
    n = rng.standard_normal(int(dd * SR)); F = np.fft.rfft(n); f = np.fft.rfftfreq(len(n), 1 / SR); F[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(F, len(n))

def pencil(dd):
    x = tt(dd); s = bandnoise(dd, 2500, 7000); s /= np.max(np.abs(s)) + 1e-9
    m = (0.5 + 0.5 * np.sin(2 * np.pi * (7 + rng.random() * 2) * x + rng.random() * 6)) ** 2
    env = np.minimum(1, x / 0.03) * np.minimum(1, (dd - x) / 0.05); return s * m * env

def chime(base=1046.5):
    x = tt(1.3); s = np.zeros(len(x))
    for i, f in enumerate([base, base * 1.25, base * 1.5]):
        o = int(i * 0.06 * SR); y = np.zeros(len(x)); y[o:] = np.sin(2 * np.pi * f * x[:len(x) - o]) * np.exp(-x[:len(x) - o] * 3.5); s += y
    return s * 0.35

def buzz():
    x = tt(0.35); return (np.sin(2 * np.pi * 180 * x) + 0.5 * np.sin(2 * np.pi * 120 * x)) * np.exp(-x * 7) * 0.5

def thump():
    x = tt(0.4); f = 140 * np.exp(-x * 9) + 50; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 8)

def pop():
    x = tt(0.12); f = 500 + 900 * x / 0.12; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 40) * 0.6

def tick(hi=False):
    x = tt(0.06); return np.sin(2 * np.pi * (2200 if hi else 1500) * x) * np.exp(-x * 80)

def whoosh():
    dd = 0.6; x = tt(dd); s = bandnoise(dd, 400, 6000); s /= np.max(np.abs(s)) + 1e-9; return s * np.sin(np.pi * x / dd) ** 2 * 0.6

for t0, du in sfx["W"]: add(fx, pencil(max(0.15, du)), t0, 0.06)
for t0 in sfx["X"]: add(fx, thump(), t0 + 0.12, 0.30); add(fx, buzz(), t0 + 0.15, 0.20)
for t0 in sfx["K"]: add(fx, chime(), t0 + 0.1, 0.22)
for t0 in sfx.get("P", []): add(fx, pop(), t0 + 0.05, 0.22)
for t0 in sfx.get("PG", []): add(fx, whoosh(), t0 - 0.1, 0.16)
for t0, y in sfx.get("CAM", [])[1:]: add(fx, whoosh(), t0 - 0.05, 0.12)
cds = sfx.get("CD", [])
for t0, secs in cds:
    for i in range(int(secs)): add(fx, tick(i == int(secs) - 1), t0 + i, 0.22)
    add(fx, chime(1318.5), t0 + secs, 0.2)

# ---------------- music (own synth)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
PROGS = [[[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]],   # Cmaj7 Am7 Fmaj7 G
         [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]],   # Am F C G
         [[50, 57, 60, 65], [43, 50, 55, 59], [48, 55, 60, 64], [45, 52, 57, 60]],   # Dm G C Am
         [[41, 48, 53, 57], [43, 50, 55, 59], [45, 52, 57, 60], [48, 55, 60, 64]]]   # F G Am C
style = spec.get("music") or ("calm" if spec.get("mode") == "long" else ["calm", "upbeat", "puzzle"][seed % 3])
prog = PROGS[seed % len(PROGS)]; tr = int(rng.integers(-2, 3))
bar = {"calm": 3.2, "upbeat": 2.4, "puzzle": 2.8}[style]
t = 0; ci = 0
while t < DUR:
    c = [m + tr for m in prog[ci % 4]]; x = tt(bar + 0.6)
    pad = sum(np.sin(2 * np.pi * mf(m + 12) * x) * 0.6 + np.sin(2 * np.pi * mf(m + 12) * 2.001 * x) * 0.12 for m in c) / 4
    env = np.minimum(1, x / 0.6) * np.minimum(1, (bar + 0.6 - x) / 0.6); add(mus, pad * env * (0.35 if style == "upbeat" else 0.45), t)
    steps = 8
    for b in range(steps):
        if style == "puzzle" or b % 2 == 0:
            y = tt(0.5); nt = c[(b * (3 if style == "puzzle" else 1) // (1 if style == "puzzle" else 2)) % 4] + 24
            add(mus, np.sin(2 * np.pi * mf(nt) * y) * np.exp(-y * (9 if style == "puzzle" else 6)) * 0.2, t + b * bar / steps)
    if style == "upbeat":
        for b in range(8):
            if b % 4 == 0: add(mus, thump() * 0.5, t + b * bar / 8)
            add(mus, bandnoise(0.05, 6000, 12000) * np.exp(-tt(0.05) * 70) * (0.05 if b % 2 else 0.08), t + b * bar / 8)
    t += bar; ci += 1

w = wave.open("vo/vo_full.wav"); vsr = w.getframerate()
v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v); vo = np.zeros(N); vo[:min(N, len(v))] = v[:N]
envv = np.convolve(np.abs(vo), np.ones(int(0.35 * SR)) / int(0.35 * SR), "same"); sp = np.clip(envv / 0.03, 0, 1)
duck = 0.05 * (1 - sp) + 0.018 * sp
tim = np.arange(N) / SR
for t0, secs in cds: duck[(tim > t0 - 0.2) & (tim < t0 + secs + 0.3)] = 0.085
out = vo + fx + mus * duck; out = out / np.max(np.abs(out)) * 0.9
w = wave.open("mix.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print("ok music", style, "prog", seed % len(PROGS), "transpose", tr)
