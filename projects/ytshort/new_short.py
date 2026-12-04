#!/usr/bin/env python3
"""Create a short work dir from a spec.json.
usage: python3 new_short.py spec.json /home/user/work/<slug>
Writes: engine copy, spec.js, vo/lines.json (TTS text), build.sh, and prints the TTS jobs."""
import json, os, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ENG = os.path.join(HERE, "engine")
TONES_LONG = {
    "de": "Sprich wie ein freundlicher, begeisterter Mathe-Nachhilfelehrer auf YouTube: klar, lebendig, motivierend, mit kleinen Pausen an Satzenden und Betonung auf den Zahlen. Bleib das ganze Video über gleich freundlich und energisch.",
    "en": "Speak like a friendly, upbeat math tutor on YouTube: clear, lively and encouraging, with short pauses at sentence ends and emphasis on the numbers. Keep the same friendly energy the whole video.",
}
TONES = {
    "de": "Sprich das wie ein begeisterter, energiegeladener Mathe-Creator auf YouTube Shorts: schnell, klar, mit Betonung auf den Zahlen und einem Aha-Moment. Bleib von Anfang bis Ende gleich energisch.",
    "en": "Say this like an excited, energetic math creator on YouTube Shorts: fast, clear, punchy, with emphasis on the numbers and an aha moment. Keep the same energy from start to finish.",
}

def main():
    spec_p, wd = sys.argv[1], sys.argv[2]
    spec = json.load(open(spec_p, encoding="utf-8"))
    os.makedirs(os.path.join(wd, "vo"), exist_ok=True)
    for f in os.listdir(ENG):
        src = os.path.join(ENG, f)
        dst = os.path.join(wd, f)
        if f == "fonts":
            if not os.path.exists(dst):
                os.symlink(src, dst)
        elif os.path.isfile(src):
            shutil.copy(src, dst)
    for f in ("assemble.py", "audio.py", "make.sh", "finalize.py", "collect_tts.py", "fake_vo.py"):
        shutil.copy(os.path.join(HERE, f), os.path.join(wd, f))
    os.chmod(os.path.join(wd, "make.sh"), 0o755)
    lines = spec["lines"]
    say = [l["say"] if isinstance(l, dict) else l for l in lines]
    cap = [l.get("cap", l["say"]) if isinstance(l, dict) else l for l in lines]
    json.dump(spec, open(os.path.join(wd, "spec.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(say, open(os.path.join(wd, "vo", "lines.json"), "w", encoding="utf-8"), ensure_ascii=False)
    open(os.path.join(wd, "spec.js"), "w", encoding="utf-8").write(
        "const SPEC=" + json.dumps(spec, ensure_ascii=False) + ";\nconst CAPTXT=" + json.dumps(cap, ensure_ascii=False) + ";\n")
    fmt = "fmt_long.js" if spec.get("mode") == "long" else "fmt.js"
    open(os.path.join(wd, "build.sh"), "w").write(f"cd {wd}; cat vo.js spec.js h1.js {fmt} h3.js > hmain.js\n")
    os.chmod(os.path.join(wd, "build.sh"), 0o755)
    lang = spec.get("lang", "de")
    tone = spec.get("tone") or (TONES_LONG if spec.get("mode") == "long" else TONES)[lang]
    jobs = [{"line": i, "text": s} for i, s in enumerate(say)]
    json.dump({"voice": spec.get("voice", "Puck"), "instructions": tone, "jobs": jobs},
              open(os.path.join(wd, "vo", "tts_jobs.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"work dir ready: {wd}")
    print(f"TTS: {len(say)} lines, voice {spec.get('voice', 'Puck')}, language {lang}. Call Speko audio_synthesize ONE LINE PER CALL, SEQUENTIALLY (line 0 first):")
    print(json.dumps({"intent": {"language": lang}, "voice": spec.get("voice", "Puck"),
                      "constraints": {"allowedProviders": {"tts": ["google-tts"]}}, "instructions": tone}, ensure_ascii=False))
    for j in jobs:
        print(f"  [{j['line']}] {j['text']}")

if __name__ == "__main__":
    main()
