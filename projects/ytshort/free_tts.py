#!/usr/bin/env python3
"""Free offline fallback voice (Piper) when Speko has no credit or fails.
usage: python3 free_tts.py <workdir> <de|en>   -> writes vo/lNN.wav for every line in vo/lines.json
Installs piper-tts from PyPI and downloads the voice from GitHub releases on first use (cached in ~/.cache/piper)."""
import glob, json, os, shutil, subprocess, sys, tarfile, urllib.request

VOICES = {"de": "de_DE-thorsten-high", "en": "en-us-ryan-high"}
HERE = os.path.dirname(os.path.abspath(__file__))
URL = "https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-{}.tar.gz"
wd, lang = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "de")
cache = os.path.expanduser("~/.cache/piper"); os.makedirs(cache, exist_ok=True)
venv = os.path.join(cache, "venv"); piper = os.path.join(venv, "bin", "piper")
if not os.path.exists(piper):
    subprocess.run([sys.executable, "-m", "venv", venv], check=True)
    subprocess.run([os.path.join(venv, "bin", "pip"), "install", "-q", "piper-tts"], check=True)
name = VOICES["de" if lang == "de" else "en"]
model = os.path.join(cache, name, name + ".onnx")
parts = sorted(glob.glob(os.path.join(HERE, "voices", name + ".onnx.part*")))
if parts and not os.path.exists(model):   # voice shipped in the repo (split because of GitHub's 100 MB limit)
    os.makedirs(os.path.dirname(model), exist_ok=True)
    with open(model, "wb") as out:
        for p in parts:
            out.write(open(p, "rb").read())
    shutil.copy(os.path.join(HERE, "voices", name + ".onnx.json"), model + ".json")
if not os.path.exists(model):
    tgz = os.path.join(cache, name + ".tar.gz")
    urllib.request.urlretrieve(URL.format(name), tgz)
    os.makedirs(os.path.dirname(model), exist_ok=True)
    tarfile.open(tgz).extractall(os.path.dirname(model)); os.remove(tgz)
    for f in glob.glob(os.path.join(os.path.dirname(model), "*.onnx*")):   # old archives may use other names
        if f.endswith(".onnx.json") and not os.path.exists(model + ".json"): shutil.copy(f, model + ".json")
        elif f.endswith(".onnx") and f != model: shutil.copy(f, model)
lines = json.load(open(os.path.join(wd, "vo", "lines.json"), encoding="utf-8"))
for i, text in enumerate(lines):
    raw = os.path.join(wd, "vo", f"raw{i:02d}.wav"); dst = os.path.join(wd, "vo", f"l{i:02d}.wav")
    subprocess.run([piper, "-m", model, "-f", raw], input=text.encode("utf-8"), check=True, capture_output=True)
    # a bit faster + brighter so it sounds more energetic; 24 kHz mono like the Speko files
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
                    "atempo=1.06,highpass=f=70,equalizer=f=3500:t=q:w=1:g=3,silenceremove=start_periods=1:start_threshold=-45dB,"
                    "areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                    "-ar", "24000", "-ac", "1", dst], check=True)
    os.remove(raw)
    print(f"l{i:02d}.wav  {text[:60]}")
print("OK: Gratis-Stimme", name)
