#!/usr/bin/env python3
"""Roblox promo short generator (1080x1920, 30 fps) for "Junk to Jackpot".

Builds a meme-style vertical short from the game's own thumbnails (no gameplay
clips needed): Ken-Burns crops in a framed panel, big captions, stamps,
countdown, aura counter, synthesized SFX + beat.

usage: python3 make_short.py spec.json assets_dir out.mp4
spec: {"dur": 23, "scenes": [ {t0,t1,img,crop0,crop1,top,bottom,fx:[...]} ], "sfx": [[t,name],...]}
"""
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
FB = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
FEMO = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
COL = {"w": (255, 255, 255), "y": (255, 216, 74), "r": (255, 70, 90), "g": (90, 255, 140),
       "c": (90, 240, 255), "p": (200, 120, 255), "o": (255, 150, 40)}
_fc = {}


def font(sz):
    if sz not in _fc:
        _fc[sz] = ImageFont.truetype(FB, sz)
    return _fc[sz]


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def pop(x):  # 0..1 -> overshoot scale
    x = max(0.0, min(1.0, x))
    return 1 + 0.25 * math.sin(math.pi * x) * (1 - x) if x < 1 else 1.0


_emo = {}


def emoji(ch, size):
    key = (ch, size)
    if key not in _emo:
        f = ImageFont.truetype(FEMO, 109)
        im = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((10, 10), ch, font=f, embedded_color=True)
        im = im.crop(im.getbbox())
        s = size / max(im.size)
        _emo[key] = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
    return _emo[key]


def rich(spec):
    """'a |y:PIRATE| walks' -> [(text,color)]"""
    out = []
    for i, part in enumerate(spec.split("|")):
        if not part:
            continue
        if i % 2 == 1 and ":" in part:
            k, t = part.split(":", 1)
            out.append((t, COL.get(k, COL["w"])))
        else:
            out.append((part, COL["w"]))
    return out


def draw_text(img, spec, cx, cy, size, scale=1.0, alpha=1.0, maxw=980, stroke=None):
    """Centered rich text, word-wrapped, rendered on its own layer then scaled."""
    if alpha <= 0.01:
        return
    f = font(size)
    words = []
    for t, c in rich(spec):
        for w in t.split(" "):
            if w:
                words.append((w, c))
    lines, cur, curw = [], [], 0
    sp = f.getlength(" ")
    for w, c in words:
        wl = f.getlength(w)
        if cur and curw + sp + wl > maxw:
            lines.append(cur); cur, curw = [], 0
        cur.append((w, c)); curw += (sp if curw else 0) + wl
    if cur:
        lines.append(cur)
    lh = int(size * 1.12)
    st = stroke if stroke is not None else max(4, size // 9)
    lw = [sum(f.getlength(w) for w, _ in ln) + sp * (len(ln) - 1) for ln in lines]
    bw, bh = int(max(lw) + 2 * st + 20), lh * len(lines) + 2 * st + 20
    lay = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for i, ln in enumerate(lines):
        x = (bw - lw[i]) / 2
        y = st + 10 + i * lh
        for w, c in ln:
            d.text((x, y), w, font=f, fill=c + (255,), stroke_width=st, stroke_fill=(0, 0, 0, 255))
            x += f.getlength(w) + sp
    if scale != 1.0:
        lay = lay.resize((max(1, int(bw * scale)), max(1, int(bh * scale))), Image.LANCZOS)
    if alpha < 1:
        a = lay.getchannel("A").point(lambda v: int(v * alpha))
        lay.putalpha(a)
    img.alpha_composite(lay, (int(cx - lay.width / 2), int(cy - lay.height / 2)))


def rounded_mask(w, h, r):
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    return m


PANEL = (40, 430, 1040, 1430)  # 1000x1000 framed panel


UP = 3  # sources are upscaled once, crop coords stay in original pixels


def prep_images(spec, assets):
    imgs = {}
    for k, v in spec["images"].items():
        im = Image.open(os.path.join(assets, v)).convert("RGB")
        im = im.resize((im.width * UP, im.height * UP), Image.LANCZOS)
        for x, y, w, h, txt, rot in spec.get("patches", {}).get(k, []):
            lay = Image.new("RGBA", (w * UP + 40, h * UP + 40), (0, 0, 0, 0))
            d = ImageDraw.Draw(lay)
            d.rounded_rectangle((20, 20, 20 + w * UP, 20 + h * UP), 18 * UP // 3, fill=(255, 216, 74, 255),
                                outline=(20, 20, 20, 255), width=4 * UP)
            f = font(int(h * UP * 0.8))
            tw = f.getlength(txt)
            d.text((20 + (w * UP - tw) / 2, 20 + h * UP * 0.02), txt, font=f, fill=(20, 20, 20, 255))
            lay = lay.rotate(rot, expand=True, resample=Image.BICUBIC)
            cx, cy = (x + w / 2) * UP, (y + h / 2) * UP
            im.paste(lay, (int(cx - lay.width / 2), int(cy - lay.height / 2)), lay)
        imgs[k] = im
    return imgs


def crop_at(src, c0, c1, k):
    c = [(a + (b - a) * k) * UP for a, b in zip(c0, c1)]
    x, y, s = c  # square crop: x,y top-left, size s (source px)
    s = min(s, src.height, src.width)
    x = max(0, min(src.width - s, x)); y = max(0, min(src.height - s, y))
    return src.crop((int(x), int(y), int(x + s), int(y + s)))


def render_frame(spec, imgs, t, cache):
    sc = next((s for s in spec["scenes"] if s["t0"] <= t < s["t1"]), spec["scenes"][-1])
    lt = t - sc["t0"]; dur = sc["t1"] - sc["t0"]; k = ease(lt / dur) if sc.get("ease", True) else lt / dur
    src = imgs[sc["img"]]
    # background: blurred cover of the whole thumbnail
    bkey = ("bg", sc["img"])
    if bkey not in cache:
        s = max(W / src.width, H / src.height)
        b = src.resize((int(src.width * s) + 2, int(src.height * s) + 2), Image.BILINEAR)
        b = b.crop(((b.width - W) // 2, (b.height - H) // 2, (b.width - W) // 2 + W, (b.height - H) // 2 + H))
        b = b.filter(ImageFilter.GaussianBlur(28))
        b = Image.blend(b, Image.new("RGB", (W, H), (8, 6, 20)), 0.55)
        cache[bkey] = b.convert("RGBA")
    frame = cache[bkey].copy()
    # panel with ken burns + small shake on hits
    pw, ph = PANEL[2] - PANEL[0], PANEL[3] - PANEL[1]
    crop = crop_at(src, sc["crop0"], sc.get("crop1", sc["crop0"]), k)
    pan = crop.resize((pw, ph), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    shake = 0
    for fx in sc.get("fx", []):
        if fx["type"] == "stamp" and 0 <= t - fx["t"] < 0.35:
            shake = 14 * (1 - (t - fx["t"]) / 0.35)
    ox = int(math.sin(t * 90) * shake); oy = int(math.cos(t * 77) * shake)
    glow = tuple(sc.get("glow", (255, 216, 74)))
    gl = Image.new("RGBA", (pw + 80, ph + 80), (0, 0, 0, 0))
    ImageDraw.Draw(gl).rounded_rectangle((20, 20, pw + 60, ph + 60), 60, fill=glow + (150,))
    gl = gl.filter(ImageFilter.GaussianBlur(22))
    frame.alpha_composite(gl, (PANEL[0] - 40 + ox, PANEL[1] - 40 + oy))
    pr = pan.convert("RGBA"); pr.putalpha(rounded_mask(pw, ph, 48))
    frame.alpha_composite(pr, (PANEL[0] + ox, PANEL[1] + oy))
    ImageDraw.Draw(frame).rounded_rectangle((PANEL[0] + ox, PANEL[1] + oy, PANEL[2] + ox, PANEL[3] + oy), 48,
                                            outline=(255, 255, 255, 230), width=6)
    # texts
    for tx in sc.get("texts", []):
        a0 = tx.get("t", 0)
        if lt < a0 or ("t_end" in tx and lt > tx["t_end"]):
            continue
        p = (lt - a0) / 0.22
        draw_text(frame, tx["s"], tx.get("x", W // 2), tx["y"], tx.get("size", 92), scale=pop(p),
                  alpha=min(1, p * 2), maxw=tx.get("maxw", 980))
    # effects
    for fx in sc.get("fx", []):
        ft = t - fx["t"]
        if ft < 0:
            continue
        if fx["type"] == "stamp":
            s = 2.2 - 1.2 * ease(ft / 0.18)
            lay = Image.new("RGBA", (760, 300), (0, 0, 0, 0))
            d = ImageDraw.Draw(lay)
            c = COL[fx.get("col", "r")]
            d.rounded_rectangle((10, 10, 750, 290), 40, fill=(255, 255, 255, 235), outline=c + (255,), width=22)
            f = font(190)
            tw = f.getlength(fx["text"])
            d.text(((760 - tw) / 2, 30), fx["text"], font=f, fill=c + (255,))
            lay = lay.rotate(fx.get("rot", -12), expand=True, resample=Image.BICUBIC)
            lay = lay.resize((int(lay.width * s), int(lay.height * s)), Image.LANCZOS)
            a = min(1, ft / 0.08)
            lay.putalpha(lay.getchannel("A").point(lambda v: int(v * a)))
            cx, cy = fx.get("x", W // 2), fx.get("y", 930)
            frame.alpha_composite(lay, (int(cx - lay.width / 2), int(cy - lay.height / 2)))
        elif fx["type"] == "countdown":
            n = int(ft)
            if n < fx.get("n", 3):
                v = fx.get("n", 3) - n
                sub = ft - n
                d = ImageDraw.Draw(frame)
                cx, cy, r = W // 2, fx.get("y", 1600), 120
                d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(10, 10, 30, 230), outline=(255, 255, 255, 255), width=8)
                d.arc((cx - r + 14, cy - r + 14, cx + r - 14, cy + r - 14), -90, -90 + 360 * (1 - sub), fill=COL["y"] + (255,), width=16)
                draw_text(frame, str(v), cx, cy - 8, 150, scale=pop(sub / 0.25), stroke=8)
        elif fx["type"] == "counter":
            k2 = ease(ft / fx.get("dur", 0.8))
            v = int(fx["from"] + (fx["to"] - fx["from"]) * k2)
            sgn = "+" if v > 0 else ("−" if v < 0 else "")
            txt = f"|{fx.get('col','r')}:{sgn}{abs(v):,} {fx.get('unit','AURA')}|"
            draw_text(frame, txt, W // 2, fx.get("y", 1560), fx.get("size", 120), scale=pop(ft / 0.25))
        elif fx["type"] == "emoji":
            if ft > fx.get("dur", 99):
                continue
            e = emoji(fx["ch"], int(fx.get("size", 160) * pop(ft / 0.25)))
            bob = int(math.sin(t * 6) * 10)
            frame.alpha_composite(e, (int(fx["x"] - e.width / 2), int(fx["y"] - e.height / 2 + bob)))
        elif fx["type"] == "flash":
            if ft < 0.2:
                a = int(200 * (1 - ft / 0.2))
                frame.alpha_composite(Image.new("RGBA", (W, H), tuple(fx.get("rgb", (255, 255, 255))) + (a,)))
        elif fx["type"] == "cycle":  # rarity labels cycling
            items = fx["items"]; step = fx.get("step", 0.32)
            i = min(len(items) - 1, int(ft / step))
            lbl, col = items[i]
            draw_text(frame, f"|{col}:{lbl}|", W // 2, fx.get("y", 1580), fx.get("size", 130),
                      scale=pop((ft - i * step) / 0.15))
    # transition flash at scene start
    if lt < 0.12 and sc["t0"] > 0:
        frame.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(160 * (1 - lt / 0.12)))))
    # progress bar
    ImageDraw.Draw(frame).rectangle((0, H - 14, int(W * t / spec["dur"]), H), fill=COL["y"] + (255,))
    return frame.convert("RGB")


# ---------------- audio ----------------
SR = 44100


def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def tone(f, dur, d=0.2, a=0.005, kind="sin"):
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * (np.cumsum(f if np.ndim(f) else np.full(n, f)) / SR)
    w = np.sin(ph) if kind == "sin" else np.sign(np.sin(ph)) * 0.6
    return w * env(n, a, d)


def noise(dur, d=0.1, a=0.002, hp=False):
    n = int(dur * SR); x = np.random.randn(n)
    if hp:
        x = np.diff(np.concatenate([[0], x]))
    return x * env(n, a, d) * 0.5


def sfx(name):
    if name == "boom":
        n = int(1.0 * SR); t = np.arange(n) / SR
        f = 120 * np.exp(-t * 6) + 35
        return tone(f, 1.0, 0.35) * 1.0 + noise(1.0, 0.15) * 0.4
    if name == "whoosh":
        n = int(0.45 * SR); x = np.random.randn(n)
        x = np.convolve(x, np.ones(30) / 30, "same")
        e = np.sin(np.linspace(0, np.pi, n)) ** 2
        return x * e * 1.6
    if name == "tick":
        return tone(1800, 0.08, 0.03) * 0.6
    if name == "buzz":
        return tone(110, 0.6, 0.5, kind="sq") * 0.7 + tone(116, 0.6, 0.5, kind="sq") * 0.5
    if name == "ding":
        return sum(tone(f, 1.2, 0.5) * g for f, g in ((1318, .6), (1976, .4), (2637, .25)))
    if name == "cash":
        a = tone(2093, 0.25, 0.12) * 0.5; b = tone(2637, 0.5, 0.25) * 0.5
        out = np.zeros(int(0.7 * SR)); out[:len(a)] += a; out[int(0.09 * SR):int(0.09 * SR) + len(b)] += b
        return out + noise(0.7, 0.05, hp=True) * 0.3
    if name == "rise":
        n = int(1.6 * SR); t = np.arange(n) / SR
        f = 200 * np.exp(t * 1.4)
        return tone(f, 1.6, 9, a=1.2) * 0.35 + noise(1.6, 9, a=1.4, hp=True) * 0.15
    if name == "sparkle":
        out = np.zeros(int(0.8 * SR))
        for i, f in enumerate((1568, 2093, 2637, 3136, 4186)):
            s = tone(f, 0.4, 0.15) * 0.3; o = int(i * 0.07 * SR); out[o:o + len(s)] += s
        return out
    if name == "pop":
        n = int(0.12 * SR); t = np.arange(n) / SR
        return tone(400 + 900 * t / 0.12, 0.12, 0.05) * 0.6
    raise ValueError(name)


def beat(dur, bpm=140):
    out = np.zeros(int(dur * SR) + SR)
    sp = 60 / bpm
    kick = tone(55 + 0 * np.arange(int(0.3 * SR)), 0.3, 0.18) * 0.9
    n = int(0.3 * SR); t = np.arange(n) / SR
    kick = tone(150 * np.exp(-t * 25) + 45, 0.3, 0.2) * 0.9
    hat = noise(0.05, 0.02, hp=True) * 0.35
    clap = noise(0.2, 0.06) * 0.45
    cow = (tone(560, 0.25, 0.12, kind="sq") + tone(845, 0.25, 0.12, kind="sq")) * 0.18
    i = 0
    while i * sp / 2 < dur:
        o = int(i * sp / 2 * SR)
        if i % 4 == 0 or i % 16 == 11:
            out[o:o + len(kick)] += kick
        if i % 4 == 2:
            out[o:o + len(clap)] += clap
        out[o:o + len(hat)] += hat
        if i % 8 in (3, 6):
            out[o:o + len(cow)] += cow * (1.0 if i % 16 < 8 else 0.8)
        i += 1
    return out[:int(dur * SR)]


def build_audio(spec, path):
    dur = spec["dur"]
    mix = beat(dur, spec.get("bpm", 140)) * 0.55
    mix = np.concatenate([mix, np.zeros(SR)])
    for t, name in spec["sfx"]:
        s = sfx(name); o = int(t * SR)
        mix[o:o + len(s)] += s[:len(mix) - o]
    mix = mix[:int(dur * SR)]
    fade = int(0.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    mix = mix / (np.abs(mix).max() + 1e-9) * 0.9
    st = np.stack([mix, mix], 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


def main(spec_path, assets, out):
    spec = json.load(open(spec_path))
    imgs = prep_images(spec, assets)
    tmp = out + ".audio.wav"
    build_audio(spec, tmp)
    nfr = int(spec["dur"] * FPS)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", tmp,
                          "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "libx264", "-preset", "medium",
                          "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest",
                          "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    cache = {}
    for i in range(nfr):
        p.stdin.write(render_frame(spec, imgs, i / FPS, cache).tobytes())
    p.stdin.close(); p.wait()
    os.remove(tmp)
    if len(sys.argv) > 4:
        for t in sys.argv[4].split(","):
            render_frame(spec, imgs, float(t), cache).save(f"{out[:-4]}_f{t}.jpg", quality=85)


if __name__ == "__main__":
    main(*sys.argv[1:4])
