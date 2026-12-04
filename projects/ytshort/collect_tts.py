#!/usr/bin/env python3
"""Copy the Speko TTS results (one call per line, made sequentially after the marker) into vo/lNN.wav.
usage: python3 collect_tts.py <workdir> <marker_ms>
marker_ms = output of `date +%s%3N` taken right before the first audio_synthesize call."""
import glob, json, os, re, shutil, sys, wave

wd, marker = sys.argv[1], int(sys.argv[2])
lines = json.load(open(os.path.join(wd, "vo", "lines.json"), encoding="utf-8"))
res = []
roots = {os.path.expanduser("~/.claude"), "/root/.claude", os.environ.get("CLAUDE_CONFIG_DIR", "/root/.claude")}
files = {p for r in roots for p in glob.glob(os.path.join(r, "projects", "**", "mcp-Speko-audio_synthesize-*.txt"), recursive=True)}
for p in sorted(files):
    m = re.search(r"audio_synthesize-(\d+)-", p)
    if m and int(m.group(1)) > marker:
        txt = open(p, encoding="utf-8", errors="ignore").read()
        w = re.search(r"saved to (\S+?\.wav)", txt)
        if w:
            res.append((int(m.group(1)), w.group(1)))
res.sort()
if len(res) != len(lines):
    sys.exit(f"ERROR: found {len(res)} TTS results after marker, expected {len(lines)} – redo the TTS calls (sequentially) with a new marker")
rates = []
for i, (_, src) in enumerate(res):
    dst = os.path.join(wd, "vo", f"l{i:02d}.wav")
    shutil.copy(src, dst)
    w = wave.open(dst)
    d = w.getnframes() / w.getframerate()
    rates.append(len(lines[i]) / max(d, 0.1))
    print(f"l{i:02d}.wav {d:5.2f}s  {rates[-1]:5.1f} chars/s  {lines[i][:60]}")
med = sorted(rates)[len(rates) // 2]
bad = [i for i, r in enumerate(rates) if r < med * 0.55 or r > med * 1.8]
if bad:
    print("WARNING: unusual speech rate for lines", bad, "-> maybe out of order or truncated; listen-check by duration")
else:
    print("OK: all lines plausible")
