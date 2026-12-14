"""Helpers for the Wurzelwerk worksheets (HTML -> PDF via Playwright).
Exact arithmetic with fractions.Fraction; every solution step is computed, never typed by hand."""
from fractions import Fraction as Fr
from math import gcd
import html

def lcm(a, b):
    return a * b // gcd(a, b)

def esc(s):
    return html.escape(str(s))

def num(n):
    """integer with a real minus sign"""
    return ("−" if n < 0 else "") + str(abs(n))

def fr(n, d, cls=""):
    """raw (unsimplified) fraction n/d as HTML"""
    sign = ""
    if isinstance(n, int) and isinstance(d, int):
        if (n < 0) != (d < 0) and n != 0:
            sign = "−"
        n, d = abs(n), abs(d)
    c = f' {cls}' if cls else ""
    return f'{sign}<span class="fr{c}"><span class="nu">{n}</span><span class="de">{d}</span></span>'

def F(x, mixed=True, cls=""):
    """Fraction value as HTML (fully reduced). mixed=True -> 2 1/3 instead of 7/3."""
    x = Fr(x)
    if x.denominator == 1:
        return num(x.numerator)
    if mixed and abs(x) > 1:
        sign = "−" if x < 0 else ""
        a = abs(x)
        w = a.numerator // a.denominator
        r = a - w
        return f'{sign}{w}<span class="mx"></span>{fr(r.numerator, r.denominator, cls)}'
    return fr(x.numerator, x.denominator, cls)

def Fi(x):
    """improper (never mixed)"""
    return F(x, mixed=False)

def M(w, n, d):
    """mixed number given as parts (for task text)"""
    return f'{w}<span class="mx"></span>{fr(n, d)}'

def dec(x, nd=None):
    s = f"{x}" if nd is None else f"{x:.{nd}f}"
    return s.replace(".", ",").replace("-", "−")

def eq(*parts):
    return " = ".join(parts)

def reduce_steps(n, d):
    """n/d -> list of HTML steps for reducing (shows the ggT)."""
    g = gcd(n, d)
    if g == 1:
        return [fr(n, d)]
    return [fr(n, d), f'{fr(f"{n}:{g}", f"{d}:{g}")}', Fi(Fr(n, d))]

def finish(x):
    """reduced improper -> mixed (if it changes something)"""
    x = Fr(x)
    out = [Fi(x)]
    if x.denominator != 1 and abs(x) > 1:
        out.append(F(x))
    return out

def add_steps(a, b, op="+"):
    """a ± b with Hauptnenner; returns HTML chain"""
    a, b = Fr(a), Fr(b)
    L = lcm(a.denominator, b.denominator)
    na, nb = a.numerator * (L // a.denominator), b.numerator * (L // b.denominator)
    res = a + b if op == "+" else a - b
    chain = [f"{Fi(a)} {op} {Fi(b)}"]
    if a.denominator != L or b.denominator != L:
        chain.append(f"{fr(na, L)} {op} {fr(nb, L)}")
    rn = na + nb if op == "+" else na - nb
    chain.append(fr(rn, L) if rn != 0 else "0")
    if Fr(rn, L) != Fr(rn, L).limit_denominator(10**9) or gcd(abs(rn), L) != 1:
        pass
    if rn != 0 and gcd(abs(rn), L) != 1:
        chain.append(Fi(res))
    if res.denominator != 1 and abs(res) > 1:
        chain.append(F(res))
    return eq(*dedupe(chain))

def mul_steps(a, b):
    a, b = Fr(a), Fr(b)
    n1, d1, n2, d2 = a.numerator, a.denominator, b.numerator, b.denominator
    chain = [f"{Fi(a)} · {Fi(b)}"]
    g1, g2 = gcd(abs(n1), d2), gcd(abs(n2), d1)
    if g1 > 1 or g2 > 1:
        chain.append(fr(f"{num(n1 // g1)} · {num(n2 // g2)}", f"{d1 // g2} · {d2 // g1}"))
    else:
        chain.append(fr(f"{num(n1)} · {num(n2)}", f"{d1} · {d2}"))
    res = a * b
    chain.append(Fi(res))
    if res.denominator != 1 and abs(res) > 1:
        chain.append(F(res))
    return eq(*dedupe(chain))

def div_steps(a, b):
    a, b = Fr(a), Fr(b)
    rec = 1 / b
    chain = [f"{Fi(a)} : {Fi(b)}", f"{Fi(a)} · {Fi(rec)}"]
    n1, d1, n2, d2 = a.numerator, a.denominator, rec.numerator, rec.denominator
    g1, g2 = gcd(abs(n1), d2), gcd(abs(n2), d1)
    chain.append(fr(f"{num(n1 // g1)} · {num(n2 // g2)}", f"{d1 // g2} · {d2 // g1}"))
    res = a / b
    chain.append(Fi(res))
    if res.denominator != 1 and abs(res) > 1:
        chain.append(F(res))
    return eq(*dedupe(chain))

def dedupe(chain):
    out = []
    for c in chain:
        if not out or out[-1] != c:
            out.append(c)
    return out

def to_improper_steps(w, n, d):
    return eq(M(w, n, d), fr(f"{w} · {d} + {n}", d), fr(w * d + n, d))

def to_mixed_steps(n, d):
    w, r = divmod(n, d)
    return f"{fr(n, d)}: &nbsp;{n} : {d} = {w} Rest {r} &nbsp;→&nbsp; {F(Fr(n, d))}"


CSS = r"""
@font-face{font-family:Caveat;src:url('../caveat.ttf')}
@page{size:A4;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{font-family:Inter,"Noto Color Emoji",sans-serif;color:#1D3B6E;font-size:10.4pt;line-height:1.42;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;padding:14mm 14mm 16mm 16mm;
 background-color:#FDFCF7;background-image:linear-gradient(#DCE7F1 .25mm,transparent .25mm),linear-gradient(90deg,#DCE7F1 .25mm,transparent .25mm);background-size:5mm 5mm;background-position:-.12mm -.12mm}
.page:after{content:"";position:absolute;left:11mm;top:0;bottom:0;border-left:.5mm solid rgba(214,58,58,.35)}
.page.plain{background-image:none;background:#FDFCF7}
.foot{position:absolute;left:16mm;right:14mm;bottom:7mm;display:flex;justify-content:space-between;font-size:7.6pt;color:#6b7fa3}
.foot b{color:#1D3B6E}
h1{font-family:Caveat;font-size:34pt;line-height:1;margin:0 0 2mm;color:#1D3B6E}
h2{font-family:Caveat;font-size:25pt;line-height:1.05;margin:0 0 2.5mm;color:#1D3B6E}
h3{font-size:11pt;margin:3.5mm 0 1.5mm;color:#1D3B6E;text-transform:uppercase;letter-spacing:.06em}
.kap{display:inline-block;background:#1D6FE0;color:#fff;font-weight:800;font-size:8.5pt;padding:.8mm 2.6mm;border-radius:1.6mm;letter-spacing:.08em;margin-bottom:1.5mm}
.lead{font-size:10.6pt;margin:0 0 3mm;max-width:172mm}
.box{border-radius:2.4mm;padding:3mm 4mm;margin:2.6mm 0;background:rgba(255,255,255,.92);border:.45mm solid #1D6FE0;position:relative;break-inside:avoid}
.box .t{font-weight:800;font-size:8.6pt;letter-spacing:.09em;text-transform:uppercase;margin-bottom:1mm}
.merk{border-color:#1D6FE0}.merk .t{color:#1D6FE0}
.bsp{border-color:#1E9E55}.bsp .t{color:#1E9E55}
.fehler{border-color:#D63A3A;background:rgba(255,245,245,.95)}.fehler .t{color:#D63A3A}
.tipp{border-color:#F08C00;background:rgba(255,250,235,.96)}.tipp .t{color:#C77400}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:0 6mm}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 5mm}
.grid4{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:0 4mm}
.ex{margin:2.2mm 0 0}
.lvl{display:flex;align-items:center;gap:2mm;margin:3.2mm 0 1mm;font-weight:800;font-size:9pt}
.lvl .st{color:#F08C00;letter-spacing:.05em}
.lvl .nm{text-transform:uppercase;letter-spacing:.08em}
.lvl .hint{font-weight:500;color:#6b7fa3;font-size:8.4pt}
.it{display:flex;align-items:center;min-height:10mm;padding:.6mm 0;break-inside:avoid}
.it .l{font-weight:800;width:6mm;flex:none;color:#1D6FE0}
.it .m{flex:none}
.it .line{flex:1;border-bottom:.35mm dotted #8fa6c9;margin-left:2mm;height:5mm;min-width:10mm}
.tx{padding:1mm 0 1mm;break-inside:avoid}
.tx .l{font-weight:800;color:#1D6FE0;margin-right:1.5mm}
.write{height:15mm}
.write2{height:25mm}
.write3{height:36mm}
.fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 .5mm;line-height:1.05}
.fr .nu{border-bottom:.3mm solid currentColor;padding:0 .7mm .2mm}
.fr .de{padding:.2mm .7mm 0}
.fr .nu,.fr .de{font-size:.92em}
.mx{display:inline-block;width:.6mm}
.big{font-size:13pt}
.fr.big>.nu{border-bottom:.65mm solid currentColor;padding:0 2.6mm .6mm}
.fr.big>.de{padding:.6mm 2.6mm 0}
.fr.big>.nu,.fr.big>.de{font-size:1em}
.hl{background:linear-gradient(transparent 55%,rgba(255,224,70,.75) 55%);padding:0 .5mm}
.red{color:#D63A3A}.grn{color:#1E9E55}.blu{color:#1D6FE0}.org{color:#C77400}
.small{font-size:8.6pt;color:#4f6489}
table{border-collapse:collapse}
.sol{font-size:8.7pt;line-height:1.3}
.sol .h{font-weight:800;color:#1D6FE0;margin:2mm 0 .6mm;font-size:9pt;text-transform:uppercase;letter-spacing:.06em}
.sol .r{display:flex;gap:1.5mm;padding:.45mm 0;break-inside:avoid;align-items:center;flex-wrap:wrap}
.sol .r .l{font-weight:800;color:#1D6FE0;width:7mm;flex:none}
.sol .fr .nu,.sol .fr .de{font-size:.95em}
.cols2{column-count:2;column-gap:7mm}
.chk{display:inline-block;width:3.6mm;height:3.6mm;border:.35mm solid #1D3B6E;border-radius:.6mm;vertical-align:middle;margin-right:1.2mm;background:#fff}
.pts{float:right;font-size:8pt;font-weight:800;color:#C77400}
svg{display:block}
"""

def page(body, foot_left="", n=None, plain=False):
    f = f'<div class="foot"><span><b>√W Wurzelwerk.Mathe</b> · {foot_left}</span><span>{n if n else ""}</span></div>'
    return f'<section class="page{" plain" if plain else ""}">{body}{f}</section>'

def items(lst, cols=2, start="a"):
    """lst of HTML tasks -> grid with letters and write lines"""
    letters = "abcdefghijklmnopqrstuvwxyz"
    out = []
    for i, t in enumerate(lst):
        out.append(f'<div class="it"><span class="l">{letters[i]})</span><span class="m">{t}</span><span class="line"></span></div>')
    return f'<div class="grid{cols}">{"".join(out)}</div>'

def level(stars, name, hint=""):
    return f'<div class="lvl"><span class="st">{"★" * stars}<span style="color:#c9d4e6">{"★" * (3 - stars)}</span></span><span class="nm">{name}</span><span class="hint">{hint}</span></div>'

def box(kind, title, body):
    return f'<div class="box {kind}"><div class="t">{title}</div>{body}</div>'
