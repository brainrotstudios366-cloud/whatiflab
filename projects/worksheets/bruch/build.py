#!/usr/bin/env python3
"""Trainingsheft "Bruchrechnen komplett – Klasse 6/7" (Wurzelwerk.Mathe).
python3 build.py -> bruch.html ; node ../render.js bruch.html Bruchrechnen.pdf
All solutions are computed with exact fractions (asserts below)."""
import os, sys
from fractions import Fraction as Fr
from math import gcd
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from wslib import *

HERE = os.path.dirname(os.path.abspath(__file__))
PAGES, SOL = [], []          # SOL: list of (chapter title, [(label, html)])
FOOT = "Bruchrechnen komplett · Klasse 6/7"

def add_page(body, plain=False):
    PAGES.append(page(body, FOOT, len(PAGES) + 1, plain))

def sol_chapter(title):
    SOL.append((title, []))

def sol(label, html):
    SOL[-1][1].append((label, html))

def task(nr, text, lst, sols, cols=2, stars=1, name="Basis", hint=""):
    """numbered exercise with items a), b) ... ; sols = list of HTML solutions (same order)"""
    assert len(lst) == len(sols)
    letters = "abcdefghijklmnopqrstuvwxyz"
    for i, s in enumerate(sols):
        sol(f"{nr}{letters[i]}", s)
    return level(stars, f"Aufgabe {nr} · {name}", hint) + f'<div class="tx">{text}</div>' + items(lst, cols)

def textask(nr, text, solhtml, stars=2, name="Training", space="write2"):
    sol(f"{nr}", solhtml)
    return level(stars, f"Aufgabe {nr} · {name}") + f'<div class="tx">{text}</div><div class="{space}"></div>'

R = lambda a, b: Fr(a, b)

# ---------- small SVGs ----------
def bar(n, k, w=60, h=11, col="#4DA3FF"):
    cw = w / n
    rects = "".join(f'<rect x="{i*cw:.2f}" y="0" width="{cw:.2f}" height="{h}" fill="{col if i < k else "#fff"}" stroke="#1D3B6E" stroke-width=".5"/>' for i in range(n))
    return f'<svg width="{w}mm" height="{h}mm" viewBox="0 0 {w} {h}" style="display:inline-block;vertical-align:middle">{rects}</svg>'

def pie(n, k, r=8, col="#FF9F43"):
    import math
    out = []
    for i in range(n):
        a0, a1 = -math.pi / 2 + i * 2 * math.pi / n, -math.pi / 2 + (i + 1) * 2 * math.pi / n
        x0, y0, x1, y1 = r + r * math.cos(a0), r + r * math.sin(a0), r + r * math.cos(a1), r + r * math.sin(a1)
        large = 1 if (a1 - a0) > math.pi else 0
        out.append(f'<path d="M{r},{r} L{x0:.2f},{y0:.2f} A{r},{r} 0 {large} 1 {x1:.2f},{y1:.2f} Z" fill="{col if i < k else "#fff"}" stroke="#1D3B6E" stroke-width=".45"/>')
    return f'<svg width="{2*r+.6}mm" height="{2*r+.6}mm" viewBox="-.3 -.3 {2*r+.6} {2*r+.6}" style="display:inline-block;vertical-align:middle">{"".join(out)}</svg>'

def grid_fig(rows, cols, k, col="#26C281"):
    s = 4.2
    rects = "".join(f'<rect x="{(i%cols)*s}" y="{(i//cols)*s}" width="{s}" height="{s}" fill="{col if i < k else "#fff"}" stroke="#1D3B6E" stroke-width=".4"/>' for i in range(rows * cols))
    return f'<svg width="{cols*s}mm" height="{rows*s}mm" viewBox="0 0 {cols*s} {rows*s}" style="display:inline-block;vertical-align:middle">{rects}</svg>'

def numline(lo, hi, sub, w=165, marks=None, labels_every=None):
    """number line from lo to hi, sub ticks per unit; marks = [(Fraction,label,color)]"""
    n = (hi - lo) * sub
    x = lambda v: 6 + (float(v) - lo) / (hi - lo) * (w - 12)
    out = [f'<line x1="2" y1="10" x2="{w-2}" y2="10" stroke="#1D3B6E" stroke-width=".5"/>',
           f'<path d="M{w-2},10 l-2.5,-1.4 v2.8 z" fill="#1D3B6E"/>']
    for i in range(n + 1):
        v = lo + Fr(i, sub)
        big = v.denominator == 1
        out.append(f'<line x1="{x(v):.2f}" y1="{10-(3 if big else 1.6)}" x2="{x(v):.2f}" y2="{10+(3 if big else 1.6)}" stroke="#1D3B6E" stroke-width="{.55 if big else .35}"/>')
        if big:
            out.append(f'<text x="{x(v):.2f}" y="18" font-size="4" text-anchor="middle" fill="#1D3B6E" font-family="Inter" font-weight="700">{v.numerator}</text>')
    for v, lab, c in (marks or []):
        out.append(f'<circle cx="{x(v):.2f}" cy="10" r="1.2" fill="{c}"/><text x="{x(v):.2f}" y="5" font-size="3.4" text-anchor="middle" fill="{c}" font-family="Inter" font-weight="800">{lab}</text>')
    return f'<svg width="{w}mm" height="20mm" viewBox="0 0 {w} 20">{"".join(out)}</svg>'

# ---------- expression trees for "Punkt vor Strich" ----------
PREC = {"+": 1, "−": 1, "·": 2, ":": 2}
def L_(x): return ("n", Fr(x))
def O(op, a, b): return (op, a, b)
def rend(t, parent=None, right=False):
    if t[0] == "n":
        return Fi(t[1])
    op, a, b = t
    if op == "/":
        return f'<span class="fr big"><span class="nu">{rend(a)}</span><span class="de">{rend(b)}</span></span>'
    s = f"{rend(a, op, False)} {op} {rend(b, op, True)}"
    if parent in PREC and (PREC[op] < PREC[parent] or (right and PREC[op] == PREC[parent] and parent in "−:")):
        s = f"({s})"
    return s
def ev(op, x, y):
    return {"+": x + y, "−": x - y, "·": x * y, ":": x / y, "/": x / y}[op]
def reducible(t, path=()):
    if t[0] == "n":
        return []
    out = []
    if t[1][0] == "n" and t[2][0] == "n":
        out.append((path, t[0]))
    out += reducible(t[1], path + (1,)) + reducible(t[2], path + (2,))
    return out
def replace(t, path, new):
    if not path:
        return new
    l = list(t); l[path[0]] = replace(t[path[0]], path[1:], new); return tuple(l)
def get(t, path):
    for p in path: t = t[p]
    return t
def chain(t):
    steps = [rend(t)]
    while t[0] != "n":
        cand = reducible(t)
        cand.sort(key=lambda c: (0 if c[1] in "·:/" else 1, c[0]))
        p, op = cand[0]
        node = get(t, p)
        t = replace(t, p, ("n", ev(op, node[1][1], node[2][1])))
        steps.append(rend(t))
    v = t[1]
    if v.denominator != 1 and abs(v) > 1:
        steps.append(F(v))
    return " = ".join(steps), v

# =====================================================================================
# PAGE 1 – COVER
# =====================================================================================
cover = f"""
<div style="position:absolute;left:16mm;top:20mm;right:14mm">
 <div style="display:flex;align-items:center;gap:4mm">
  <div style="width:20mm;height:20mm;border-radius:50%;background:#123d2a;color:#9be15d;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17pt">√W</div>
  <div><div style="font-weight:900;font-size:13pt">Wurzelwerk.Mathe</div><div class="small">Mathe einfach erklärt – Schritt für Schritt</div></div>
 </div>
 <div style="margin-top:22mm" class="kap">TRAININGSHEFT · KLASSE 6/7</div>
 <h1 style="font-size:64pt;margin-top:3mm">Bruchrechnen<br>komplett</h1>
 <div style="font-size:14pt;font-weight:700;max-width:150mm;margin-top:4mm">Vom ersten Bruch bis zur Klassenarbeit – mit Erklärungen, Schritt-für-Schritt-Beispielen, den typischen Fehlern und allen Lösungswegen.</div>
 <div style="display:flex;gap:6mm;margin-top:12mm;align-items:center">{pie(8,3,13)}{pie(6,5,13,"#4DA3FF")}{pie(4,1,13,"#26C281")}
   <div style="font-family:Caveat;font-size:30pt;margin-left:4mm">{fr(3,8)} + {fr(5,6)} + {fr(1,4)} = ?</div></div>
 <div class="grid2" style="margin-top:14mm;gap:3mm 8mm;max-width:170mm">
  <div class="box merk" style="margin:0"><div class="t">Drin</div>10 Kapitel · über 200 Aufgaben in 3 Stufen ★ ★★ ★★★</div>
  <div class="box bsp" style="margin:0"><div class="t">Lösungen</div>jede Aufgabe mit komplettem Rechenweg – nicht nur das Ergebnis</div>
  <div class="box fehler" style="margin:0"><div class="t">Fehler-Detektiv</div>die 10 häufigsten Bruch-Fehler finden und verstehen</div>
  <div class="box tipp" style="margin:0"><div class="t">Klassenarbeit</div>Abschlusstest mit Punkten, Notenschlüssel und Spickzettel</div>
 </div>
</div>
<div style="position:absolute;left:16mm;right:14mm;bottom:16mm" class="small">Name: ____________________________ &nbsp;&nbsp; Klasse: ______ &nbsp;&nbsp; Gestartet am: ____________</div>
"""
add_page(cover)

# =====================================================================================
# PAGE 2 – How to use + self-check + plan
# =====================================================================================
checks = ["Ich weiß, was Zähler und Nenner bedeuten.", "Ich kann Brüche vollständig kürzen.", "Ich finde den Hauptnenner zweier Brüche.",
          "Ich kann ungleichnamige Brüche addieren und subtrahieren.", "Ich rechne sicher mit gemischten Zahlen.", "Ich weiß, warum man bei der Division den Kehrwert nimmt.",
          "Ich wandle Brüche in Dezimalzahlen und Prozent um.", "Ich beachte Punkt vor Strich auch bei Brüchen.", "Ich kann Textaufgaben mit Brüchen lösen."]
rows = "".join(f'<tr><td style="padding:1.2mm 2mm 1.2mm 0">{i+1}. {c}</td><td style="text-align:center"><span class="chk"></span></td><td style="text-align:center"><span class="chk"></span></td><td style="text-align:center"><span class="chk"></span></td><td style="text-align:center"><span class="chk"></span></td></tr>' for i, c in enumerate(checks))
p2 = f"""
<div class="kap">START</div><h1>So holst du das Meiste raus</h1>
<p class="lead">Dieses Heft ist so gebaut, wie gute Nachhilfe funktioniert: erst <b>verstehen</b>, dann <b>üben</b>, dann <b>prüfen</b>. Du musst nicht vorne anfangen – mach den Selbstcheck und spring direkt zu deinen Lücken.</p>
<div class="grid3" style="gap:3mm">
 {box("merk","1 · Verstehen","Lies den <b>Merkkasten</b> und rechne das <b>Beispiel</b> selbst mit – mit Stift, nicht nur lesen.")}
 {box("bsp","2 · Üben","Jedes Kapitel hat 3 Stufen: <b>★ Basis</b>, <b>★★ Training</b>, <b>★★★ Profi</b>. Erst weiter, wenn ★★ sitzt.")}
 {box("tipp","3 · Prüfen","Vergleiche mit den <b>Lösungswegen</b> ab Seite SOLPAGE. Falsch? Markiere die Aufgabe und rechne sie 2 Tage später nochmal.")}
</div>
<h3>Selbstcheck – kreuz ehrlich an</h3>
<table style="width:100%;font-size:9.6pt;background:rgba(255,255,255,.9);border-radius:2mm">
<tr class="small" style="font-weight:800"><td></td><td style="text-align:center;width:16mm">sicher 😎</td><td style="text-align:center;width:16mm">meistens</td><td style="text-align:center;width:16mm">unsicher</td><td style="text-align:center;width:16mm">keine Ahnung</td></tr>
{rows}</table>
<p class="small">Alles, wo du „unsicher“ oder „keine Ahnung“ angekreuzt hast: Das ist dein Startpunkt. Am Ende des Heftes machst du den Check nochmal – du wirst den Unterschied sehen.</p>
<h3>Dein 10-Tage-Plan vor der Klassenarbeit</h3>
<table style="width:100%;font-size:9.2pt;background:rgba(255,255,255,.9)">
<tr><td style="padding:1mm 2mm 1mm 0"><b>Tag 1</b> Kap. 1–2 (Grundlagen, Kürzen)</td><td><b>Tag 6</b> Kap. 8 (Dezimal &amp; Prozent)</td></tr>
<tr><td style="padding:1mm 2mm 1mm 0"><b>Tag 2</b> Kap. 3 (Vergleichen)</td><td><b>Tag 7</b> Kap. 9 (Punkt vor Strich)</td></tr>
<tr><td style="padding:1mm 2mm 1mm 0"><b>Tag 3</b> Kap. 4 (Plus &amp; Minus)</td><td><b>Tag 8</b> Kap. 10 (Textaufgaben)</td></tr>
<tr><td style="padding:1mm 2mm 1mm 0"><b>Tag 4</b> Kap. 5 (Gemischte Zahlen)</td><td><b>Tag 9</b> Fehler-Detektiv + markierte Aufgaben</td></tr>
<tr><td style="padding:1mm 2mm 1mm 0"><b>Tag 5</b> Kap. 6–7 (Mal &amp; Geteilt)</td><td><b>Tag 10</b> Abschlusstest auf Zeit (45 min)</td></tr>
</table>
{box("tipp","Profi-Tipp","Pro Tag <b>30 Minuten</b> konzentriert bringen mehr als 4 Stunden am Abend vor der Arbeit. Dein Gehirn speichert im Schlaf – also lieber jeden Tag ein bisschen.")}
"""
add_page(p2)

# =====================================================================================
# KAPITEL 1 – Brüche verstehen
# =====================================================================================
sol_chapter("Kapitel 1 – Brüche verstehen")
k1a = f"""
<div class="kap">KAPITEL 1</div><h1>Brüche verstehen</h1>
<p class="lead">Ein Bruch beschreibt einen <b>Anteil</b>: Ein Ganzes wird in gleich große Teile geteilt, und wir zählen, wie viele davon wir nehmen.</p>
<div style="display:flex;gap:6mm;align-items:center">
 <div style="flex:1">{box("merk","Merke",f'''<div style="display:flex;align-items:center;gap:4mm"><span style="font-family:Caveat;font-size:36pt">{fr(3,8)}</span>
 <div><b class="org">Zähler (3)</b>: wie viele Teile du <b>nimmst</b><br><b class="blu">Nenner (8)</b>: in wie viele gleich große Teile das Ganze <b>geteilt</b> ist<br>Der Bruchstrich bedeutet <b>geteilt</b>: {fr(3,8)} = 3 : 8 = 0,375</div></div>''')}</div>
 <div>{pie(8,3,15)}</div>
</div>
<div class="grid3" style="gap:3mm">
 {box("merk","Echter Bruch",f"Zähler kleiner als Nenner: {fr(3,4)}, {fr(5,9)}<br>→ weniger als 1 Ganzes")}
 {box("merk","Unechter Bruch",f"Zähler größer als Nenner: {fr(7,4)}, {fr(11,3)}<br>→ mehr als 1 Ganzes")}
 {box("merk","Gemischte Zahl",f"Ganze + Bruch: {M(1,3,4)} = {fr(7,4)}<br>(1 Ganzes und {fr(3,4)})")}
</div>
{box("bsp","Beispiel 1 · Unechter Bruch → gemischte Zahl",f'''{fr(11,4)}: Wie oft passt 4 in 11? <b>2-mal</b> (2 · 4 = 8), Rest <b>3</b>.
 &nbsp;→&nbsp; {fr(11,4)} = <span class="hl">{M(2,3,4)}</span> &nbsp; <span class="small">Der Rest wird zum Zähler, der Nenner bleibt.</span>''')}
{box("bsp","Beispiel 2 · Gemischte Zahl → unechter Bruch",f'''{M(3,2,5)} = {fr("3 · 5 + 2",5)} = <span class="hl">{fr(17,5)}</span> &nbsp; <span class="small">„Ganze mal Nenner, plus Zähler – Nenner bleibt.“</span>''')}
{box("fehler","Typischer Fehler",f'''„{fr(1,4)} ist größer als {fr(1,3)}, weil 4 größer ist als 3.“ – <b>Falsch!</b> Je <b>größer der Nenner</b>, desto <b>kleiner die Stücke</b>.
 Eine Pizza in 4 Teile geschnitten gibt kleinere Stücke als in 3 Teile? Nein – größere! Also: {fr(1,4)} &lt; {fr(1,3)}.
 <div style="display:flex;gap:6mm;margin-top:1.5mm;align-items:center">{pie(4,1,9)} <span>{fr(1,4)}</span> {pie(3,1,9)} <span>{fr(1,3)}</span></div>''')}
{box("tipp","Profi-Tipp","Bei jedem Bruch kurz überlegen: <b>Ist er kleiner oder größer als 1? Näher an 0, an ½ oder an 1?</b> Diese Schätzung rettet dich in jeder Klassenarbeit vor Leichtsinnsfehlern.")}
"""
add_page(k1a)

figs = [(pie(8, 3, 7), Fr(3, 8)), (bar(6, 5, 42, 7), Fr(5, 6)), (grid_fig(3, 4, 9), Fr(9, 12)), (pie(5, 2, 7, "#4DA3FF"), Fr(2, 5))]
t11 = task("1.1", "Welcher Anteil ist gefärbt? Schreibe als Bruch (und kürze, wenn möglich).",
           [f[0] for f in figs], [f"{fr(3,8)}", f"{fr(5,6)}", f"{fr(9,12)} = {fr(3,4)}", f"{fr(2,5)}"], cols=4, stars=1, name="Basis")
mixed_in = [(7, 2), (11, 4), (17, 5), (23, 6), (31, 8), (40, 9)]
t12 = task("1.2", "Schreibe als gemischte Zahl.", [fr(n, d) + " =" for n, d in mixed_in], [to_mixed_steps(n, d) for n, d in mixed_in], cols=3, stars=1)
imp_in = [(2, 1, 3), (4, 3, 5), (7, 2, 9), (10, 5, 6), (3, 7, 12), (12, 1, 4)]
t13 = task("1.3", "Schreibe als unechten Bruch.", [M(w, n, d) + " =" for w, n, d in imp_in], [to_improper_steps(w, n, d) for w, n, d in imp_in], cols=3, stars=2, name="Training")
sol("1.4", f"In Achteln: {fr(1,4)} = {fr(2,8)}, {fr(3,4)} = {fr(6,8)}, {M(1,1,2)} = {fr(12,8)}, {fr(7,4)} = {fr(14,8)} (2., 6., 12. und 14. Strich nach der 0).")
t14 = level(3, "Aufgabe 1.4 · Profi") + f'<div class="tx">Trage {fr(1,4)}, {fr(3,4)}, {M(1,1,2)} und {fr(7,4)} am Zahlenstrahl ein. <span class="small">Tipp: Ein Strich = {fr(1,8)}.</span></div>' + numline(0, 2, 8)
mid = (Fr(1, 3) + Fr(1, 2)) / 2
assert mid == Fr(5, 12)
t15 = textask("1.5", f"Welcher Bruch liegt <b>genau in der Mitte</b> zwischen {fr(1,3)} und {fr(1,2)}? Erkläre deinen Weg.",
              f"{fr(1,3)} = {fr(4,12)}, {fr(1,2)} = {fr(6,12)} → genau dazwischen liegt <b>{fr(5,12)}</b>. (Allgemein: (a + b) : 2.)", stars=3, name="Profi", space="write")
t16 = textask("1.6", f"Ole sagt: „{fr(5,4)} kann es nicht geben – man kann nicht 5 von 4 Stücken nehmen.“ Erkläre ihm mit zwei Pizzen, was {fr(5,4)} bedeutet.",
              f"Man hat <b>mehrere Ganze</b>: 2 Pizzen in je 4 Stücke → 8 Viertel. Davon 5 nehmen = 1 ganze Pizza + 1 Stück = {M(1,1,4)}.", stars=2, name="Verstehen", space="write")
add_page(f'<div class="kap">KAPITEL 1 · ÜBEN</div><h2>Brüche verstehen – Aufgaben</h2>{t11}{t12}{t13}{t14}{t15}{t16}')

# =====================================================================================
# KAPITEL 2 – Erweitern & Kürzen
# =====================================================================================
sol_chapter("Kapitel 2 – Erweitern & Kürzen")
k2a = f"""
<div class="kap">KAPITEL 2</div><h1>Erweitern &amp; Kürzen</h1>
<p class="lead">Derselbe Anteil kann ganz verschieden aussehen: {fr(1,2)} = {fr(2,4)} = {fr(4,8)}. Erweitern und Kürzen ändern nur das <b>Aussehen</b>, nie den <b>Wert</b>.</p>
<div style="display:flex;gap:5mm;align-items:center;margin-bottom:1mm">{bar(2,1,40,8)} <span>{fr(1,2)}</span> {bar(4,2,40,8)} <span>{fr(2,4)}</span> {bar(8,4,40,8)} <span>{fr(4,8)}</span></div>
<div class="grid2" style="gap:3mm">
 {box("merk","Erweitern",f"Zähler <b>und</b> Nenner mit <b>derselben</b> Zahl <b>multiplizieren</b>.<br>{fr(3,4)} = {fr('3 · 5','4 · 5')} = {fr(15,20)}<br><span class='small'>Brauchst du für: gleiche Nenner beim Addieren.</span>")}
 {box("merk","Kürzen",f"Zähler <b>und</b> Nenner durch <b>dieselbe</b> Zahl <b>dividieren</b>.<br>{fr(18,24)} = {fr('18 : 6','24 : 6')} = {fr(3,4)}<br><span class='small'>Vollständig gekürzt = durch den <b>ggT</b> geteilt.</span>")}
</div>
{box("bsp","Beispiel · Vollständig kürzen mit dem ggT",f'''{fr(36,48)}: Teiler von 36: 1, 2, 3, 4, 6, 9, <b>12</b>, 18, 36 · Teiler von 48: 1, 2, 3, 4, 6, 8, <b>12</b>, 16, 24, 48<br>
größter gemeinsamer Teiler: <b>ggT = 12</b> → {fr(36,48)} = {fr("36 : 12","48 : 12")} = <span class="hl">{fr(3,4)}</span>
<div class="small" style="margin-top:1mm">Kein ggT gefunden? Kein Problem: In kleinen Schritten kürzen geht auch – {fr(36,48)} = {fr(18,24)} = {fr(9,12)} = {fr(3,4)}. Hauptsache am Ende ist nichts mehr kürzbar.</div>''')}
{box("tipp","Teilbarkeitsregeln – dein Werkzeug fürs Kürzen",'''<b>2</b>: letzte Ziffer gerade · <b>3</b>: Quersumme durch 3 teilbar (z. B. 147 → 1+4+7 = 12 ✓) · <b>4</b>: letzte zwei Ziffern durch 4 teilbar ·
 <b>5</b>: endet auf 0 oder 5 · <b>9</b>: Quersumme durch 9 teilbar · <b>10</b>: endet auf 0''')}
{box("fehler","Typischer Fehler – „Aus Summen kürzen“",f'''{fr("3 + 6","3 + 8")} = {fr(6,8)} ❌ &nbsp; Man darf <b>nur Faktoren</b> kürzen, nie einzelne Summanden! Richtig: {fr("3 + 6","3 + 8")} = <b>{fr(9,11)}</b> (nicht kürzbar).<br>
 <span class="small">Gegenprobe mit einfachen Zahlen: {fr("1 + 1","1 + 2")} = {fr(2,3)} – „die 1 wegkürzen“ würde {fr(1,2)} geben. Stimmt nicht!</span>''')}
{box("fehler","Typischer Fehler – Erweitern mit Plus",f'''{fr(2,3)} → „+2 oben und unten“ → {fr(4,5)} ❌ &nbsp; {fr(2,3)} ≈ 0,67 aber {fr(4,5)} = 0,8. Erweitern heißt <b>multiplizieren</b>: {fr(2,3)} = {fr(4,6)}.''')}
"""
add_page(k2a)
ext = [(1, 2), (3, 4), (5, 6), (2, 3), (7, 8), (5, 12)]
t21 = task("2.1", "Erweitere auf den Nenner 24.", [fr(n, d) + f" = {fr('?',24)}" for n, d in ext],
           [f"{fr(n,d)} = {fr(f'{n} · {24//d}', f'{d} · {24//d}')} = {fr(n*24//d,24)}" for n, d in ext], cols=3, stars=1)
red1 = [(6, 8), (9, 12), (15, 25), (14, 21), (18, 24), (20, 45)]
t22 = task("2.2", "Kürze vollständig.", [fr(n, d) + " =" for n, d in red1], [eq(*reduce_steps(n, d)) + f" <span class='small'>(ggT {gcd(n,d)})</span>" for n, d in red1], cols=3, stars=1)
red2 = [(36, 48), (42, 56), (75, 100), (72, 96), (84, 126), (105, 147)]
t23 = task("2.3", "Kürze vollständig – finde zuerst den ggT.", [fr(n, d) + " =" for n, d in red2], [eq(*reduce_steps(n, d)) + f" <span class='small'>(ggT {gcd(n,d)})</span>" for n, d in red2], cols=3, stars=2, name="Training")
gaps = [((3, 7), (None, 35)), ((4, 9), (20, None)), ((None, 6), (25, 30)), ((12, None), (3, 8)), ((7, 12), (None, 84)), ((None, 15), (36, 45))]
def gap_str(p):
    return fr("?" if p[0] is None else p[0], "?" if p[1] is None else p[1])
gsol = []
for (a, b) in gaps:
    known = a if None not in a else b
    unk = b if known is a else a
    v = Fr(*known)
    if unk[0] is None:
        x = v * unk[1]; assert x.denominator == 1; filled = fr(x.numerator, unk[1]); fac = f"Faktor {Fr(unk[1], v.denominator) if known is a else Fr(known[1], unk[1])}"
    else:
        x = unk[0] / v; assert x.denominator == 1; filled = fr(unk[0], x.numerator)
    gsol.append(f"{gap_str(a)} = {gap_str(b)} → <b>{filled}</b>")
t24 = task("2.4", "Fülle die Lücke.", [f"{gap_str(a)} = {gap_str(b)}" for a, b in gaps], gsol, cols=3, stars=2, name="Training")
grp = [(6, 14), (9, 21), (15, 35), (12, 30), (21, 49), (18, 42)]
odd = [f"{fr(n,d)}" for n, d in grp if Fr(n, d) != Fr(3, 7)]
sol("2.5", f"Alle außer {', '.join(odd)} sind {fr(3,7)}. {fr(12,30)} = {fr(2,5)} gehört nicht dazu.")
t25 = level(3, "Aufgabe 2.5 · Profi") + f'<div class="tx">Welcher Bruch passt <b>nicht</b> zu den anderen? Begründe. &nbsp; {" &nbsp; ".join(fr(n,d) for n,d in grp)}</div><div class="write"></div>'
t26 = textask("2.6", f"Lisa rechnet: {fr('4 + 6','4 + 9')} = {fr(6,9)} = {fr(2,3)}. Finde ihren Fehler und rechne richtig.",
              f"Sie hat aus einer <b>Summe</b> gekürzt (die 4). Richtig: {fr('4 + 6','4 + 9')} = <b>{fr(10,13)}</b> – nicht weiter kürzbar.", stars=3, name="Profi", space="write")
add_page(f'<div class="kap">KAPITEL 2 · ÜBEN</div><h2>Erweitern &amp; Kürzen – Aufgaben</h2>{t21}{t22}{t23}{t24}{t25}{t26}')

# =====================================================================================
# KAPITEL 3 – Vergleichen & Ordnen
# =====================================================================================
sol_chapter("Kapitel 3 – Vergleichen & Ordnen")
k3a = f"""
<div class="kap">KAPITEL 3</div><h1>Brüche vergleichen &amp; ordnen</h1>
<p class="lead">Welcher Bruch ist größer? Mit diesen drei Regeln entscheidest du es immer – ohne Raten.</p>
<div class="grid3" style="gap:3mm">
 {box("merk","1 · Gleicher Nenner",f"Der <b>größere Zähler</b> gewinnt.<br>{fr(5,8)} &gt; {fr(3,8)}")}
 {box("merk","2 · Gleicher Zähler",f"Der <b>kleinere Nenner</b> gewinnt (größere Stücke).<br>{fr(2,5)} &gt; {fr(2,7)}")}
 {box("merk","3 · Alles verschieden",f"Auf den <b>Hauptnenner</b> bringen (kgV der Nenner), dann Regel 1.")}
</div>
{box("bsp","Beispiel · Was ist größer: 5/6 oder 7/9?",f'''Vielfache von 6: 6, 12, <b>18</b> … · Vielfache von 9: 9, <b>18</b> … → Hauptnenner <b>18</b><br>
 {fr(5,6)} = {fr("5 · 3","6 · 3")} = {fr(15,18)} &nbsp;&nbsp; und &nbsp;&nbsp; {fr(7,9)} = {fr("7 · 2","9 · 2")} = {fr(14,18)} &nbsp;&nbsp; → &nbsp; <span class="hl">{fr(5,6)} &gt; {fr(7,9)}</span>''')}
{box("tipp","Profi-Tipp · Der Kreuz-Trick",f'''Für zwei Brüche {fr("a","b")} und {fr("c","d")}: vergleiche <b>a · d</b> mit <b>c · b</b>.<br>
 {fr(5,6)} vs. {fr(7,9)}: 5 · 9 = <b>45</b> und 7 · 6 = <b>42</b> → 45 &gt; 42, also {fr(5,6)} &gt; {fr(7,9)}. <span class="small">(Funktioniert, weil das genau die Zähler beim Nenner 6 · 9 = 54 sind.)</span>''')}
{box("tipp","Profi-Tipp · Mit ½ als Brücke",f'''Oft reicht ein Vergleich mit {fr(1,2)}: {fr(4,9)} ist <b>kleiner</b> als {fr(1,2)} (4,5 wäre die Hälfte von 9), {fr(5,8)} ist <b>größer</b>. Also {fr(4,9)} &lt; {fr(5,8)} – ganz ohne Rechnen.''')}
{box("fehler","Typischer Fehler",f'''„{fr(3,4)} &lt; {fr(4,5)}? Nein, beide haben ja nur 1 Stück Abstand zum Nenner, also gleich groß.“ ❌<br>
 Fehlt jeweils 1 Stück, ist entscheidend, <b>wie groß</b> das fehlende Stück ist: {fr(1,4)} fehlt vs. {fr(1,5)} fehlt. Bei {fr(4,5)} fehlt weniger → {fr(3,4)} &lt; {fr(4,5)}.''')}
"""
add_page(k3a)
def cmp_sol(a, b):
    a, b = Fr(*a), Fr(*b)
    s = ">" if a > b else "<" if a < b else "="
    L = lcm(a.denominator, b.denominator)
    if a.denominator == b.denominator:
        return f"{Fi(a)} {s} {Fi(b)} (gleicher Nenner)"
    return f"{fr(a.numerator*L//a.denominator, L)} {s} {fr(b.numerator*L//b.denominator, L)} → <b>{Fi(a)} {s} {Fi(b)}</b>"
c1 = [((3, 8), (5, 8)), ((2, 5), (2, 7)), ((4, 9), (1, 2)), ((6, 10), (3, 5)), ((5, 12), (1, 3)), ((7, 4), (5, 3))]
t31 = task("3.1", "Setze &lt;, &gt; oder =.", [f"{fr(*a)} ◯ {fr(*b)}" for a, b in c1], [cmp_sol(a, b) for a, b in c1], cols=3, stars=1)
c2 = [((5, 6), (7, 9)), ((3, 4), (5, 7)), ((11, 12), (7, 8)), ((4, 15), (3, 10)), ((9, 14), (2, 3)), ((13, 20), (5, 8))]
t32 = task("3.2", "Bringe auf den Hauptnenner und vergleiche.", [f"{fr(*a)} ◯ {fr(*b)}" for a, b in c2], [cmp_sol(a, b) for a, b in c2], cols=3, stars=2, name="Training")
o1 = [(1, 2), (3, 5), (4, 9), (7, 12)]
o2 = [(5, 8), (2, 3), (7, 10), (3, 4)]
def order_sol(lst):
    L = 1
    for n, d in lst: L = lcm(L, d)
    srt = sorted(lst, key=lambda p: Fr(*p))
    return f"HN {L}: " + ", ".join(f"{fr(n,d)} = {fr(n*L//d, L)}" for n, d in lst) + " → <b>" + " &lt; ".join(fr(n, d) for n, d in srt) + "</b>"
t33 = task("3.3", "Ordne der Größe nach (kleinster zuerst).", [" ; ".join(fr(*p) for p in o1), " ; ".join(fr(*p) for p in o2)], [order_sol(o1), order_sol(o2)], cols=2, stars=2, name="Training")
assert Fr(2, 3) < Fr(17, 24) < Fr(3, 4)
t34 = task("3.4", "Finde einen Bruch, der <b>zwischen</b> den beiden liegt.", [f"{fr(3,7)} &lt; ? &lt; {fr(4,7)}", f"{fr(2,3)} &lt; ? &lt; {fr(3,4)}"],
           [f"z. B. {fr(7,14)} = {fr(1,2)} (erweitern mit 2: {fr(6,14)} &lt; {fr(7,14)} &lt; {fr(8,14)})", f"z. B. {fr(17,24)} (HN 24: {fr(16,24)} &lt; {fr(17,24)} &lt; {fr(18,24)}); viele Lösungen möglich"], cols=2, stars=3, name="Profi")
t35 = textask("3.5", f"Welcher Bruch liegt näher an 1: {fr(7,8)} oder {fr(9,10)}? Begründe ohne Hauptnenner.",
              f"Bei {fr(7,8)} fehlt {fr(1,8)}, bei {fr(9,10)} fehlt nur {fr(1,10)}. Da {fr(1,10)} &lt; {fr(1,8)}, liegt <b>{fr(9,10)}</b> näher an 1.", stars=3, name="Profi", space="write")
add_page(f'<div class="kap">KAPITEL 3 · ÜBEN</div><h2>Vergleichen &amp; Ordnen – Aufgaben</h2>{t31}{t32}{t33}{t34}{t35}')

# =====================================================================================
# KAPITEL 4 – Addieren & Subtrahieren
# =====================================================================================
sol_chapter("Kapitel 4 – Addieren & Subtrahieren")
k4a = f"""
<div class="kap">KAPITEL 4</div><h1>Addieren &amp; Subtrahieren</h1>
<p class="lead">Man kann nur <b>Gleiches</b> zusammenzählen: 3 Äpfel + 2 Äpfel = 5 Äpfel. Bei Brüchen heißt das: erst <b>gleiche Nenner</b>, dann rechnen.</p>
<div class="grid2" style="gap:3mm">
 {box("merk","Gleichnamig (gleicher Nenner)",f"Zähler addieren, <b>Nenner bleibt</b>.<br>{fr(2,7)} + {fr(3,7)} = {fr('2 + 3',7)} = {fr(5,7)}")}
 {box("merk","Ungleichnamig",f"1. Hauptnenner suchen · 2. erweitern · 3. Zähler rechnen · 4. kürzen &amp; ggf. gemischte Zahl")}
</div>
{box("bsp","Beispiel · 3/4 + 5/6",f'''<b>1.</b> Hauptnenner von 4 und 6: Vielfache von 6 → 6, <b>12</b> (12 ist durch 4 teilbar ✓)<br>
 <b>2.</b> {fr(3,4)} = {fr(9,12)} &nbsp; und &nbsp; {fr(5,6)} = {fr(10,12)}<br>
 <b>3.</b> {fr(9,12)} + {fr(10,12)} = {fr(19,12)} &nbsp; <b>4.</b> = <span class="hl">{M(1,7,12)}</span> &nbsp; <span class="small">Kontrolle: etwas weniger als 1 + etwas weniger als 1 → knapp unter 2 ✓</span>''')}
{box("bsp","Beispiel · 5/6 − 4/9",f'''HN 18: {fr(5,6)} − {fr(4,9)} = {fr(15,18)} − {fr(8,18)} = <span class="hl">{fr(7,18)}</span>''')}
{box("fehler","Der Klassiker unter allen Fehlern",f'''{fr(1,2)} + {fr(1,3)} = {fr(2,5)} ❌ &nbsp; Zähler plus Zähler und Nenner plus Nenner ist <b>immer falsch</b>.
 Schnelltest: {fr(2,5)} ist sogar <b>kleiner</b> als {fr(1,2)} allein – das kann nach dem Addieren nicht stimmen!<br>
 Richtig: {fr(1,2)} + {fr(1,3)} = {fr(3,6)} + {fr(2,6)} = <b>{fr(5,6)}</b>
 <div style="display:flex;gap:4mm;align-items:center;margin-top:1.5mm">{bar(6,3,36,6)} + {bar(6,2,36,6,"#FF9F43")} = {bar(6,5,36,6,"#26C281")}</div>''')}
{box("tipp","Profi-Tipp · Hauptnenner schnell finden","Nimm den <b>größeren</b> Nenner und geh seine Vielfachen durch, bis der kleinere Nenner hineinpasst. Bei 8 und 12: 12 ✗, <b>24</b> ✓. Das Produkt der Nenner (96) geht auch – dann musst du aber am Ende mehr kürzen.")}
"""
add_page(k4a)
a1 = [((2, 7), (3, 7), "+"), ((5, 9), (2, 9), "−"), ((7, 12), (11, 12), "+"), ((13, 15), (4, 15), "−"), ((5, 8), (7, 8), "+"), ((17, 20), (9, 20), "−")]
def as_(a, b, op): return add_steps(Fr(*a), Fr(*b), "+" if op == "+" else "−")
t41 = task("4.1", "Gleichnamig – berechne und kürze.", [f"{fr(*a)} {op} {fr(*b)} =" for a, b, op in a1], [as_(*x) for x in a1], cols=3, stars=1)
a2 = [((1, 2), (1, 3), "+"), ((3, 4), (1, 6), "−"), ((2, 5), (3, 10), "+"), ((5, 6), (4, 9), "−"), ((7, 8), (5, 12), "+"), ((11, 15), (3, 10), "−"), ((3, 4), (2, 3), "+"), ((9, 10), (5, 6), "−")]
t42 = task("4.2", "Ungleichnamig – Hauptnenner, rechnen, kürzen.", [f"{fr(*a)} {op} {fr(*b)} =" for a, b, op in a2], [as_(*x) for x in a2], cols=2, stars=2, name="Training")
e43 = [O("+", O("+", L_(R(1, 2)), L_(R(1, 3))), L_(R(1, 4))), O("−", O("−", L_(R(5, 6)), L_(R(1, 4))), L_(R(1, 3))),
       O("−", O("+", L_(R(3, 8)), L_(R(5, 12))), L_(R(1, 6))), O("+", O("−", L_(R(7, 10)), L_(R(2, 15))), L_(R(1, 6)))]
def three_sol(t):
    a, b, c = t[1][1][1], t[1][2][1], t[2][1]
    L = lcm(lcm(a.denominator, b.denominator), c.denominator)
    v = ev(t[0], ev(t[1][0], a, b), c)
    n = lambda x: x.numerator * L // x.denominator
    s = f"HN {L}: {fr(n(a),L)} {t[1][0]} {fr(n(b),L)} {t[0]} {fr(n(c),L)} = {fr(n(v) if True else 0, L)}"
    if gcd(abs(v.numerator * L // v.denominator), L) != 1: s += f" = {Fi(v)}"
    if v.denominator != 1 and abs(v) > 1: s += f" = {F(v)}"
    return s
t43 = task("4.3", "Drei Brüche – suche <b>einen</b> Hauptnenner für alle.", [rend(t) + " =" for t in e43], [three_sol(t) for t in e43], cols=2, stars=3, name="Profi")
g1 = Fr(5, 6) - Fr(3, 8); g2 = Fr(1, 6) + Fr(2, 9)
t44 = task("4.4", "Welcher Bruch fehlt?", [f"{fr(3,8)} + ? = {fr(5,6)}", f"? − {fr(2,9)} = {fr(1,6)}"],
           [f"? = {fr(5,6)} − {fr(3,8)} = {fr(20,24)} − {fr(9,24)} = <b>{Fi(g1)}</b>", f"? = {fr(1,6)} + {fr(2,9)} = {fr(3,18)} + {fr(4,18)} = <b>{Fi(g2)}</b>"], cols=2, stars=3, name="Profi")
add_page(f'<div class="kap">KAPITEL 4 · ÜBEN</div><h2>Addieren &amp; Subtrahieren – Aufgaben</h2>{t41}{t42}{t43}{t44}')

# =====================================================================================
# KAPITEL 5 – Gemischte Zahlen
# =====================================================================================
sol_chapter("Kapitel 5 – Gemischte Zahlen")
k5a = f"""
<div class="kap">KAPITEL 5</div><h1>Rechnen mit gemischten Zahlen</h1>
<p class="lead">Für gemischte Zahlen gibt es zwei Wege. Beide sind richtig – such dir deinen Lieblingsweg aus.</p>
<div class="grid2" style="gap:3mm">
 {box("merk","Weg A · Alles in unechte Brüche",f"{M(2,1,3)} + {M(1,1,2)} = {fr(7,3)} + {fr(3,2)} = {fr(14,6)} + {fr(9,6)} = {fr(23,6)} = {M(3,5,6)}<br><span class='small'>Sicher, funktioniert immer – auch bei Mal und Geteilt.</span>")}
 {box("merk","Weg B · Ganze und Brüche getrennt",f"{M(2,1,3)} + {M(1,1,2)} = (2 + 1) + ({fr(2,6)} + {fr(3,6)}) = {M(3,5,6)}<br><span class='small'>Schnell bei Plus und Minus mit kleinen Zahlen.</span>")}
</div>
{box("bsp","Beispiel · Minus mit „Ausleihen“ (Weg B)",f'''{M(3,1,4)} − {M(1,2,3)}: HN 12 → {M(3,3,12)} − {M(1,8,12)}. Problem: {fr(3,12)} − {fr(8,12)} geht nicht!<br>
 Leihe <b>1 Ganzes = {fr(12,12)}</b> aus: {M(3,3,12)} = {M(2,15,12)} → {M(2,15,12)} − {M(1,8,12)} = <span class="hl">{M(1,7,12)}</span><br>
 <span class="small">Mit Weg A: {fr(13,4)} − {fr(5,3)} = {fr(39,12)} − {fr(20,12)} = {fr(19,12)} = {M(1,7,12)} ✓ – gleiches Ergebnis.</span>''')}
{box("fehler","Typischer Fehler",f'''{M(3,1,4)} − {M(1,2,3)} = 2 und „{fr(1,4)} − {fr(2,3)} geht nicht, also lasse ich es weg“ ❌ – oder: „{fr(2,3)} − {fr(1,4)} rechnen, ist ja egal“ ❌<br>
 Minus ist <b>nicht vertauschbar</b>! Wenn der Bruchteil oben zu klein ist: ausleihen oder Weg A nehmen.''')}
{box("fehler","Typischer Fehler bei Mal",f'''{M(2,1,2)} · 2 = {M(4,1,2)} ❌ &nbsp; Auch der Bruchteil muss verdoppelt werden: {M(2,1,2)} · 2 = 4 + 1 = <b>5</b>. Sicherer Weg: {fr(5,2)} · 2 = 5.''')}
{box("tipp","Profi-Tipp","Bei <b>Mal und Geteilt</b> gemischte Zahlen <b>immer</b> zuerst in unechte Brüche umwandeln. Weg B funktioniert dort nicht!")}
"""
mx1 = [((2, 1, 3), (1, 1, 2), "+"), ((4, 3, 4), (2, 5, 8), "+"), ((3, 5, 6), (1, 1, 3), "−"), ((5, 2, 5), (3, 3, 4), "+")]
mx2 = [((4, 1, 5), (1, 2, 3), "−"), ((6, 0, 1), (2, 3, 7), "−"), ((7, 1, 6), (3, 3, 4), "−"), ((10, 1, 8), (4, 5, 6), "−")]
def mtxt(m):
    w, n, d = m
    return str(w) if n == 0 else M(w, n, d)
def mval(m):
    w, n, d = m
    return w + Fr(n, d)
def msol(a, b, op):
    A, B = mval(a), mval(b)
    s = f"{Fi(A)} {op} {Fi(B)}"
    L = lcm(A.denominator, B.denominator)
    s += f" = {fr(A.numerator*L//A.denominator, L)} {op} {fr(B.numerator*L//B.denominator, L)}"
    v = A + B if op == "+" else A - B
    rn = v.numerator * L // v.denominator
    s += f" = {fr(rn, L)}"
    if Fi(v) != fr(rn, L): s += f" = {Fi(v)}"
    if v.denominator != 1 and abs(v) > 1: s += f" = <b>{F(v)}</b>"
    return s
t51 = task("5.1", "Berechne (Weg A oder B).", [f"{mtxt(a)} {op} {mtxt(b)} =" for a, b, op in mx1], [msol(*x) for x in mx1], cols=2, stars=2, name="Training")
t52 = task("5.2", "Hier musst du ausleihen (oder Weg A nehmen).", [f"{mtxt(a)} {op} {mtxt(b)} =" for a, b, op in mx2], [msol(*x) for x in mx2], cols=2, stars=3, name="Profi")
v53 = Fr(3, 4) + Fr(5, 2) + Fr(7, 4)
assert v53 == 5
t53 = textask("5.3", f"Mia läuft am Montag {fr(3,4)} km, am Mittwoch {M(2,1,2)} km und am Freitag {M(1,3,4)} km. Wie weit läuft sie insgesamt? Wie viel fehlt bis 6 km?",
              f"{fr(3,4)} + {M(2,1,2)} + {M(1,3,4)} = {fr(3,4)} + {fr(10,4)} + {fr(7,4)} = {fr(20,4)} = <b>5 km</b>. Bis 6 km fehlt <b>1 km</b>.", stars=2, name="Anwenden", space="write")
add_page(k5a)
add_page(f'<div class="kap">KAPITEL 5 · ÜBEN</div><h2>Gemischte Zahlen – Aufgaben</h2>{t51}{t52}{t53}')

# =====================================================================================
# KAPITEL 6 – Multiplizieren
# =====================================================================================
sol_chapter("Kapitel 6 – Multiplizieren")
k6a = f"""
<div class="kap">KAPITEL 6</div><h1>Brüche multiplizieren</h1>
<p class="lead">Malnehmen ist bei Brüchen sogar <b>einfacher</b> als Plus: Kein Hauptnenner nötig!</p>
{box("merk","Merke",f'''<b>Zähler mal Zähler, Nenner mal Nenner.</b> &nbsp; {fr(2,3)} · {fr(4,5)} = {fr("2 · 4","3 · 5")} = {fr(8,15)}<br>
 Ganze Zahl? Schreibe sie als Bruch mit Nenner 1: &nbsp; 3 · {fr(2,7)} = {fr(3,1)} · {fr(2,7)} = {fr(6,7)}<br>
 <b>„von“ heißt „mal“</b>: {fr(3,4)} von 20 € = {fr(3,4)} · 20 € = 15 €''')}
<div style="display:flex;gap:5mm;align-items:center;margin:1mm 0">
 <div style="flex:1">{box("bsp","Warum? – Ein Bild sagt mehr",f'''{fr(2,3)} · {fr(3,4)} heißt: „nimm {fr(2,3)} <b>von</b> {fr(3,4)}“. Im Rechteck (3 × 4 = 12 Kästchen) überlappen sich {fr(2,3)} und {fr(3,4)} in <b>6 von 12</b> Kästchen → {fr(6,12)} = {fr(1,2)}.''')}</div>
 <div>{grid_fig(3,4,0)}</div>
</div>
{box("bsp","Beispiel · Vorher kürzen spart Arbeit",f'''{fr(4,9)} · {fr(15,16)}: Kürze <b>über Kreuz</b> – 4 und 16 durch 4, 15 und 9 durch 3:<br>
 {fr(4,9)} · {fr(15,16)} = {fr("1 · 5","3 · 4")} = <span class="hl">{fr(5,12)}</span> &nbsp; <span class="small">Ohne Kürzen: {fr(60,144)} – das musst du dann erst mühsam kürzen.</span>''')}
{box("fehler","Typischer Fehler",f'''2 · {fr(3,5)} = {fr(6,10)} ❌ &nbsp; Die 2 ist {fr(2,1)}, nicht {fr(2,2)}! Nur der Zähler wird verdoppelt: 2 · {fr(3,5)} = <b>{fr(6,5)}</b> = {M(1,1,5)}<br>
 <span class="small">Gegenprobe: {fr(6,10)} = {fr(3,5)} – „doppelt so viel“ kann nicht gleich viel sein.</span>''')}
{box("tipp","Profi-Tipp · Das Ergebnis vorher schätzen","Mal einen Bruch <b>kleiner als 1</b> macht eine Zahl <b>kleiner</b>: {} · 60 ist weniger als 60. Wenn dein Ergebnis größer ist, stimmt was nicht.".format(fr(3,4)))}
"""
k6a = k6a.replace(grid_fig(3, 4, 0), '<svg width="34mm" height="26mm" viewBox="0 0 34 26">' + "".join(
    f'<rect x="{c*8+1}" y="{r*8+1}" width="8" height="8" fill="{"#7DD3A8" if (r < 2 and c < 3) else ("#BFE0FF" if c < 3 else ("#FFD9B0" if r < 2 else "#fff"))}" stroke="#1D3B6E" stroke-width=".4"/>' for r in range(3) for c in range(4)) + '</svg>')
add_page(k6a)
m1 = [(R(2, 3), R(4, 5)), (R(3, 7), R(2, 5)), (R(5, 6), R(3, 4)), (Fr(3), R(2, 7)), (R(4, 9), Fr(6)), (R(7, 10), R(5, 14))]
t61 = task("6.1", "Berechne und kürze.", [f"{Fi(a)} · {Fi(b)} =" for a, b in m1], [mul_steps(a, b) for a, b in m1], cols=3, stars=1)
m2 = [(R(8, 15), R(5, 12)), (R(9, 14), R(7, 18)), (R(12, 25), R(15, 16)), (R(21, 32), R(16, 35)), (R(27, 40), R(25, 36)), (R(14, 45), R(18, 49))]
t62 = task("6.2", "Kürze <b>vor</b> dem Ausrechnen über Kreuz.", [f"{Fi(a)} · {Fi(b)} =" for a, b in m2], [mul_steps(a, b) for a, b in m2], cols=3, stars=2, name="Training")
von = [("3/4", "60 €", R(3, 4) * 60, "€"), ("2/5", "35 kg", R(2, 5) * 35, "kg"), ("5/8", "2 Stunden (in min)", R(5, 8) * 120, "min"), ("2/3", "3/4 Liter", R(2, 3) * R(3, 4), "l")]
vsol = [f"{fr(3,4)} · 60 € = 45 €", f"{fr(2,5)} · 35 kg = 14 kg", f"{fr(5,8)} · 120 min = 75 min", f"{fr(2,3)} · {fr(3,4)} l = {fr(6,12)} l = {fr(1,2)} l"]
assert von[0][2] == 45 and von[1][2] == 14 and von[2][2] == 75 and von[3][2] == R(1, 2)
t63 = task("6.3", "„von“ heißt mal.", [f"{fr(3,4)} von 60 €", f"{fr(2,5)} von 35 kg", f"{fr(5,8)} von 2 Stunden (in Minuten)", f"{fr(2,3)} von {fr(3,4)} Liter"], vsol, cols=2, stars=2, name="Training")
m4 = [((2, 1, 2), (1, 3, 5)), ((3, 1, 3), (2, 1, 4)), ((1, 7, 8), (2, 2, 5))]
def mm_sol(a, b):
    A, B = mval(a), mval(b)
    return f"{mtxt(a)} · {mtxt(b)} = " + mul_steps(A, B)
t64 = task("6.4", "Gemischte Zahlen – erst umwandeln!", [f"{mtxt(a)} · {mtxt(b)} =" for a, b in m4], [mm_sol(a, b) for a, b in m4], cols=3, stars=3, name="Profi")
add_page(f'<div class="kap">KAPITEL 6 · ÜBEN</div><h2>Multiplizieren – Aufgaben</h2>{t61}{t62}{t63}{t64}')

# =====================================================================================
# KAPITEL 7 – Dividieren
# =====================================================================================
sol_chapter("Kapitel 7 – Dividieren")
k7a = f"""
<div class="kap">KAPITEL 7</div><h1>Brüche dividieren</h1>
<p class="lead">Teilen durch einen Bruch klingt schwer – ist aber nur <b>ein Trick</b> plus Malnehmen.</p>
{box("merk","Merke",f'''<b>Durch einen Bruch teilen = mit dem Kehrwert malnehmen.</b><br>
 Kehrwert: Zähler und Nenner tauschen. &nbsp; {fr(3,5)} → {fr(5,3)} &nbsp;·&nbsp; 4 = {fr(4,1)} → {fr(1,4)} &nbsp;·&nbsp; {M(2,1,3)} = {fr(7,3)} → {fr(3,7)}<br>
 {fr(3,4)} : {fr(5,8)} = {fr(3,4)} · {fr(8,5)} = {fr("3 · 2","1 · 5")} = {fr(6,5)} = {M(1,1,5)}''')}
{box("bsp","Warum funktioniert das?",f'''Teilen fragt: <b>„Wie oft passt das eine ins andere?“</b><br>
 3 : {fr(1,2)} = ? &nbsp; Wie oft passt eine halbe Pizza in 3 Pizzen? <b>6-mal</b>. Und 3 · {fr(2,1)} = 6 ✓<br>
 In jedes Ganze passen 2 Hälften – deshalb wird aus „durch {fr(1,2)}“ ein „mal 2“.''')}
{box("fehler","Der Fehler, den fast alle machen",f'''{fr(1,2)} : {fr(1,2)} = {fr(1,4)} ❌ &nbsp; Das wäre <b>mal</b>! Wie oft passt {fr(1,2)} in {fr(1,2)}? Genau <b>1-mal</b>.<br>
 Richtig: {fr(1,2)} : {fr(1,2)} = {fr(1,2)} · {fr(2,1)} = <b>1</b>. &nbsp; Jede Zahl durch sich selbst ist 1.''')}
{box("fehler","Noch ein Klassiker",f'''{fr(6,7)} : {fr(2,7)} → „Kehrwert vom <b>ersten</b> Bruch“ ❌. Nur der Bruch <b>hinter</b> dem Geteiltzeichen wird umgedreht: {fr(6,7)} · {fr(7,2)} = <b>3</b>.''')}
{box("tipp","Profi-Tipp · Ergebnis wird größer!",f'''Teilst du durch einen Bruch <b>kleiner als 1</b>, wird das Ergebnis <b>größer</b>: 6 : {fr(3,4)} = 8. Das fühlt sich falsch an – ist aber logisch: {fr(3,4)} passt 8-mal in 6.''')}
"""
add_page(k7a)
kw = [R(3, 5), R(7, 2), R(1, 9), Fr(4), (2, 1, 3), R(11, 6)]
kw_txt = [Fi(x) if not isinstance(x, tuple) else mtxt(x) for x in kw]
kw_sol = [f"{Fi(x)} → {Fi(1/x)}" if not isinstance(x, tuple) else f"{mtxt(x)} = {Fi(mval(x))} → {Fi(1/mval(x))}" for x in kw]
t71 = task("7.1", "Bilde den Kehrwert.", [t + " →" for t in kw_txt], kw_sol, cols=3, stars=1)
d2 = [(R(2, 3), R(4, 9)), (R(5, 6), R(10, 21)), (R(7, 8), R(7, 12)), (R(9, 10), R(3, 5)), (R(4, 7), Fr(2)), (Fr(6), R(3, 4))]
t72 = task("7.2", "Berechne mit dem Kehrwert und kürze.", [f"{Fi(a)} : {Fi(b)} =" for a, b in d2], [div_steps(a, b) for a, b in d2], cols=3, stars=2, name="Training")
d3 = [((2, 1, 4), (1, 1, 2)), ((3, 1, 3), (0, 5, 6)), ((4, 0, 1), (1, 3, 5)), ((1, 1, 8), (2, 1, 4))]
def md_sol(a, b):
    A, B = mval(a), mval(b)
    return f"{mtxt(a)} : {mtxt(b)} = " + div_steps(A, B)
def mtxt2(m):
    return fr(m[1], m[2]) if m[0] == 0 else mtxt(m)
t73 = task("7.3", "Gemischte Zahlen dividieren.", [f"{mtxt2(a)} : {mtxt2(b)} =" for a, b in d3], [md_sol(a, b).replace(mtxt((0,5,6)), fr(5,6)) for a, b in d3], cols=2, stars=3, name="Profi")
assert Fr(6) / R(3, 8) == 16
t74 = textask("7.4", f"Wie viele Gläser mit je {fr(3,8)} Liter kann man aus einer 6-Liter-Flasche füllen?",
              f"6 : {fr(3,8)} = 6 · {fr(8,3)} = {fr(48,3)} = <b>16 Gläser</b>", stars=2, name="Anwenden", space="write")
assert Fr(5, 6) / 5 == R(1, 6)
t75 = textask("7.5", f"{fr(5,6)} einer Torte werden gerecht an 5 Kinder verteilt. Welchen Anteil der <b>ganzen</b> Torte bekommt jedes Kind?",
              f"{fr(5,6)} : 5 = {fr(5,6)} · {fr(1,5)} = <b>{fr(1,6)}</b> der Torte", stars=3, name="Profi", space="write")
add_page(f'<div class="kap">KAPITEL 7 · ÜBEN</div><h2>Dividieren – Aufgaben</h2>{t71}{t72}{t73}{t74}{t75}')

# =====================================================================================
# KAPITEL 8 – Dezimalzahlen & Prozent
# =====================================================================================
sol_chapter("Kapitel 8 – Dezimalzahlen & Prozent")
OV = lambda d: f'<span style="text-decoration:overline">{d}</span>'
tab = [(R(1, 2), "0,5", "50 %"), (R(1, 4), "0,25", "25 %"), (R(3, 4), "0,75", "75 %"), (R(1, 5), "0,2", "20 %"), (R(1, 10), "0,1", "10 %"),
       (R(1, 8), "0,125", "12,5 %"), (R(1, 3), f"0,{OV(3)}", f"33,{OV(3)} %"), (R(2, 3), f"0,{OV(6)}", f"66,{OV(6)} %"), (R(1, 20), "0,05", "5 %"), (R(1, 100), "0,01", "1 %")]
trows = "".join(f'<tr><td style="padding:.8mm 3mm">{Fi(a)}</td><td style="padding:.8mm 3mm">{b}</td><td style="padding:.8mm 3mm">{c}</td></tr>' for a, b, c in tab)
k8a = f"""
<div class="kap">KAPITEL 8</div><h1>Brüche, Dezimalzahlen &amp; Prozent</h1>
<p class="lead">{fr(1,4)}, 0,25 und 25 % sind <b>dieselbe Zahl</b> – nur verschieden angezogen. Wer zwischen den drei Formen wechseln kann, hat in Mathe einen riesigen Vorteil.</p>
<div style="display:flex;gap:5mm">
 <div style="flex:1.25">
 {box("merk","Bruch → Dezimalzahl",f"Entweder auf 10, 100, 1000 erweitern: {fr(7,20)} = {fr(35,100)} = 0,35<br>oder Zähler : Nenner rechnen: {fr(3,8)} = 3 : 8 = 0,375")}
 {box("merk","Dezimalzahl → Bruch",f"Stellen hinter dem Komma = Nenner 10, 100, 1000 …<br>0,35 = {fr(35,100)} = {fr(7,20)} &nbsp;·&nbsp; 1,75 = {fr(175,100)} = {fr(7,4)} = {M(1,3,4)}")}
 {box("merk","Prozent",f"Prozent heißt „von Hundert“: 35 % = {fr(35,100)} = 0,35<br>Bruch → %: als Hundertstel schreiben: {fr(3,5)} = {fr(60,100)} = 60 %")}
 </div>
 <div style="flex:1">{box("tipp","Diese 10 solltest du auswendig kennen",f'<table style="width:100%;font-size:10pt"><tr class="small" style="font-weight:800"><td style="padding:.5mm 3mm">Bruch</td><td style="padding:.5mm 3mm">Dezimal</td><td style="padding:.5mm 3mm">Prozent</td></tr>{trows}</table>')}</div>
</div>
{box("bsp","Beispiel · Periodische Dezimalzahl",f'''{fr(1,3)} = 1 : 3 = 0,333… Die 3 wiederholt sich unendlich – man schreibt <b>0,{OV(3)}</b> (Strich über der Periode).<br>
 Merke: Ein vollständig gekürzter Bruch ergibt eine <b>endliche</b> Dezimalzahl, wenn im Nenner nur die Primfaktoren <b>2 und 5</b> stecken (z. B. 8, 20, 25, 40). Sonst wird sie periodisch ({fr(1,3)}, {fr(5,6)}, {fr(2,7)} …).''')}
{box("fehler","Typischer Fehler",f'''0,4 = {fr(1,4)} ❌ &nbsp; Die 4 steht an der <b>Zehntel</b>-Stelle: 0,4 = {fr(4,10)} = <b>{fr(2,5)}</b>. Und {fr(1,4)} = 0,25.''')}
"""
add_page(k8a)
def decstr(x):
    x = Fr(x)
    d = x.denominator
    while d % 2 == 0: d //= 2
    while d % 5 == 0: d //= 5
    if d == 1:
        s = f"{float(x):.6f}".rstrip("0").rstrip(".")
        p = f"{float(x*100):.4f}".rstrip("0").rstrip(".")
        return s.replace(".", ","), p.replace(".", ",") + " %"
    return None
b2d = [R(3, 4), R(2, 5), R(7, 20), R(3, 8), R(9, 25), R(1, 3)]
b2d_sol = []
for x in b2d:
    r = decstr(x)
    b2d_sol.append(f"{Fi(x)} = {r[0]} = {r[1]}" if r else f"{Fi(x)} = 1 : 3 = 0,{OV(3)} = 33,{OV(3)} %")
t81 = task("8.1", "Schreibe als Dezimalzahl <b>und</b> in Prozent.", [f"{Fi(x)} =" for x in b2d], b2d_sol, cols=3, stars=1)
d2b = ["0,6", "0,35", "0,125", "1,75", "0,04", "2,45"]
def d2b_sol(s):
    a, b = s.split(",")
    den = 10 ** len(b)
    n = int(a) * den + int(b)
    v = Fr(n, den)
    out = f"{s} = {fr(n, den)}"
    if Fi(v) != fr(n, den): out += f" = {Fi(v)}"
    if v.denominator != 1 and v > 1: out += f" = {F(v)}"
    return out
t82 = task("8.2", "Schreibe als vollständig gekürzten Bruch.", [f"{s} =" for s in d2b], [d2b_sol(s) for s in d2b], cols=3, stars=2, name="Training")
p2b = [("25 %", R(25, 100)), ("40 %", R(40, 100)), ("75 %", R(75, 100)), ("12,5 %", R(125, 1000)), ("5 %", R(5, 100)), ("150 %", R(150, 100))]
p2b_sol = [f"{p} = {fr(25,100)} = {Fi(v)}" if p == "25 %" else f"{p} = {fr(p.replace(' %','').replace(',',''), 100 if ',' not in p else 1000)} = {F(v)}" for p, v in p2b]
t83 = task("8.3", "Schreibe als Bruch (gekürzt).", [f"{p} =" for p, _ in p2b], p2b_sol, cols=3, stars=2, name="Training")
ordl = [("0,7", Fr(7, 10)), (fr(2, 3), R(2, 3)), ("68 %", R(68, 100)), (fr(13, 20), R(13, 20)), ("0,666", R(666, 1000))]
srt = sorted(ordl, key=lambda p: p[1])
sol("8.4", "Als Dezimalzahl: 0,7 · 0,6666… · 0,68 · 0,65 · 0,666 → <b>" + " &lt; ".join(p[0] for p in srt) + f"</b> <span class='small'>(Achtung: 0,666 &lt; {fr(2,3)} = 0,666…)</span>")
t84 = level(3, "Aufgabe 8.4 · Profi") + f'<div class="tx">Ordne der Größe nach: &nbsp; {" &nbsp;;&nbsp; ".join(p[0] for p in ordl)}</div><div class="write"></div>'
assert R(3, 20) * 80 == 12
t85 = textask("8.5", f"Eine Jacke kostet 80 €. Im Sale gibt es {fr(3,20)} Rabatt. Wie viel Prozent sind das, und wie viel kostet die Jacke dann?",
              f"{fr(3,20)} = {fr(15,100)} = <b>15 %</b>. Rabatt: {fr(3,20)} · 80 € = 12 € → neuer Preis <b>68 €</b>.", stars=2, name="Anwenden", space="write")
add_page(f'<div class="kap">KAPITEL 8 · ÜBEN</div><h2>Dezimalzahlen &amp; Prozent – Aufgaben</h2>{t81}{t82}{t83}{t84}{t85}')

# =====================================================================================
# KAPITEL 9 – Rechenregeln & Doppelbrüche
# =====================================================================================
sol_chapter("Kapitel 9 – Rechenregeln & Doppelbrüche")
k9a = f"""
<div class="kap">KAPITEL 9</div><h1>Punkt vor Strich &amp; Doppelbrüche</h1>
<p class="lead">Bei Brüchen gelten genau dieselben Vorfahrtsregeln wie bei ganzen Zahlen. Wer sie vergisst, rechnet perfekt – und bekommt trotzdem das falsche Ergebnis.</p>
{box("merk","Die Reihenfolge",f'''<b>1. Klammern</b> &nbsp;→&nbsp; <b>2. Punkt</b> ( · und : ) &nbsp;→&nbsp; <b>3. Strich</b> ( + und − ) &nbsp;→&nbsp; Gleichrangiges <b>von links nach rechts</b>.''')}
{box("bsp","Beispiel",f'''{chain(O("+", L_(R(1,2)), O("·", L_(R(1,3)), L_(R(3,4)))))[0]}<br>
 <span class="small">Erst {fr(1,3)} · {fr(3,4)} = {fr(1,4)}, dann addieren.</span>''')}
{box("fehler","Typischer Fehler",f'''{fr(1,2)} + {fr(1,3)} · {fr(3,4)} „von links“ gerechnet: ({fr(1,2)} + {fr(1,3)}) · {fr(3,4)} = {fr(5,6)} · {fr(3,4)} = {fr(5,8)} ❌ &nbsp; Ohne Klammer kommt <b>Punkt zuerst</b> → richtig ist {fr(3,4)}.''')}
{box("merk","Doppelbrüche",f'''Ein Bruch, in dessen Zähler oder Nenner wieder ein Bruch steht. Der große Bruchstrich ist ein <b>Geteiltzeichen</b>:
 <div style="display:flex;align-items:center;gap:3mm;margin-top:1.5mm;font-size:12pt"><span class="fr big"><span class="nu">{fr(3,4)}</span><span class="de">{fr(9,10)}</span></span> = {fr(3,4)} : {fr(9,10)} = {fr(3,4)} · {fr(10,9)} = {fr(5,6)}</div>
 <span class="small">Achtung: Der <b>Hauptbruchstrich</b> ist länger – er entscheidet, was durch was geteilt wird. Zähler und Nenner zuerst einzeln ausrechnen!</span>''')}
{box("tipp","Profi-Tipp","Schreib bei langen Aufgaben <b>jeden Zwischenschritt in eine neue Zeile</b> und unterstreiche, was du gerade rechnest. 80 % der Fehler passieren beim Abschreiben, nicht beim Rechnen.")}
"""
e91 = [O("+", L_(R(1, 2)), O("·", L_(R(1, 3)), L_(R(3, 4)))), O("−", L_(R(5, 6)), O(":", L_(R(1, 2)), L_(R(3, 4)))), O("·", O("+", L_(R(2, 3)), L_(R(1, 6))), L_(R(3, 5))),
       O(":", L_(R(3, 4)), O("−", L_(R(1, 2)), L_(R(1, 8)))), O("+", O("·", L_(R(2, 5)), L_(R(5, 6))), L_(R(1, 3))), O(":", O("−", L_(R(5, 8)), L_(R(1, 4))), L_(R(3, 2)))]
e91 = e91[1:]   # first one is the worked example
t91 = task("9.1", "Beachte Punkt vor Strich und Klammern.", [rend(t) + " =" for t in e91], [chain(t)[0] for t in e91], cols=2, stars=2, name="Training")
e92 = [O("/", L_(R(2, 3)), L_(Fr(4))), O("/", L_(Fr(5)), L_(R(10, 7))), O("/", O("+", L_(R(1, 2)), L_(R(1, 3))), O("−", L_(R(1, 2)), L_(R(1, 3)))), O("/", O("·", L_(R(3, 4)), L_(R(2, 9))), O("+", L_(R(1, 6)), L_(R(1, 3))))]
def dsol(t):
    c, v = chain(t)
    return c
t92 = task("9.2", "Doppelbrüche – erst Zähler und Nenner ausrechnen, dann teilen.", [rend(t) + " =" for t in e92], [dsol(t) for t in e92], cols=2, stars=3, name="Profi")
assert (R(1, 2) + R(1, 2)) * R(1, 2) == R(1, 2) and (R(3, 4) - R(1, 4)) * 2 == 1
sol("9.3", f"a) ({fr(1,2)} + {fr(1,2)}) · {fr(1,2)} = 1 · {fr(1,2)} = {fr(1,2)} &nbsp; b) ({fr(3,4)} − {fr(1,4)}) · 2 = {fr(1,2)} · 2 = 1")
t93 = level(3, "Aufgabe 9.3 · Profi") + f'<div class="tx">Setze Klammern so, dass die Rechnung stimmt: &nbsp; a) {fr(1,2)} + {fr(1,2)} · {fr(1,2)} = {fr(1,2)} &nbsp;&nbsp;&nbsp; b) {fr(3,4)} − {fr(1,4)} · 2 = 1</div><div class="write"></div>'
add_page(k9a + f'<h2 style="margin-top:1mm">Aufgaben</h2>{t91}')
e94 = [O("·", O("−", L_(R(3, 4)), L_(R(1, 3))), O("+", L_(R(2, 5)), L_(R(1, 5)))), O("−", O(":", L_(R(5, 6)), L_(R(5, 9))), O("·", L_(R(1, 4)), L_(R(2, 3)))),
       O("+", L_(R(7, 8)), O(":", O("−", L_(R(1, 2)), L_(R(1, 6))), L_(R(4, 3)))), O(":", O("·", L_(R(9, 10)), L_(R(5, 6))), O("−", L_(R(2, 3)), L_(R(1, 4)))),
       O("−", O("+", L_(R(1, 2)), O("·", L_(R(3, 5)), L_(R(5, 9)))), L_(R(1, 6))), O("·", L_(Fr(6)), O("−", L_(R(2, 3)), O(":", L_(R(1, 4)), L_(R(3, 4)))))]
t94 = task("9.4", "Gemischtes Training – alles zusammen. Schreib jeden Schritt in eine neue Zeile.", [rend(t) + " =" for t in e94], [chain(t)[0] for t in e94], cols=2, stars=3, name="Profi")
add_page(f'<div class="kap">KAPITEL 9 · ÜBEN</div><h2>Rechenregeln &amp; Doppelbrüche – weiter</h2>{t92}{t93}{t94}'  + box("tipp", "Kontroll-Trick", "Rechne zur Kontrolle mit Dezimalzahlen nach (Taschenrechner erlaubt). Stimmen beide Ergebnisse überein, hast du sehr wahrscheinlich richtig gerechnet."))

# =====================================================================================
# KAPITEL 10 – Textaufgaben
# =====================================================================================
sol_chapter("Kapitel 10 – Textaufgaben")
k10 = f"""
<div class="kap">KAPITEL 10</div><h1>Textaufgaben – Brüche im Alltag</h1>
{box("merk","Die 4-Schritte-Methode",'''<b>1. Verstehen:</b> Was ist gegeben, was ist gesucht? Unterstreiche Zahlen und das Ganze („von was?“). &nbsp;
 <b>2. Planen:</b> Plus, Minus, Mal oder Geteilt? „von“ = mal, „aufteilen“ = geteilt, „Rest“ = 1 minus … &nbsp;
 <b>3. Rechnen</b> &nbsp; <b>4. Antwortsatz + Plausibilität:</b> Kann das Ergebnis stimmen?''')}
"""
tx = []
assert 1 - R(3, 8) - R(1, 4) == R(3, 8)
tx.append(textask("10.1", f"Tom isst {fr(3,8)} einer Pizza, Lea {fr(1,4)}. Welcher Anteil bleibt übrig?",
                  f"1 − {fr(3,8)} − {fr(1,4)} = {fr(8,8)} − {fr(3,8)} − {fr(2,8)} = <b>{fr(3,8)}</b> der Pizza bleiben übrig.", stars=1, name="Basis", space="write"))
assert R(3, 5) - R(1, 4) == R(7, 20)
tx.append(textask("10.2", f"Dein Handy-Akku ist zu {fr(3,5)} voll. Ein Video verbraucht {fr(1,4)} des vollen Akkus. Wie voll ist der Akku danach – als Bruch und in Prozent?",
                  f"{fr(3,5)} − {fr(1,4)} = {fr(12,20)} − {fr(5,20)} = {fr(7,20)} = {fr(35,100)} = <b>35 %</b>", stars=2, name="Training", space="write"))
assert R(3, 4) * R(3, 2) == R(9, 8) and R(2, 3) * R(3, 2) == 1
tx.append(textask("10.3", f"Ein Rezept für 4 Personen braucht {fr(3,4)} l Milch und {fr(2,3)} Tasse Zucker. Wie viel brauchst du für 6 Personen?",
                  f"6 Personen = {fr(6,4)} = {fr(3,2)}-mal so viel. Milch: {fr(3,4)} · {fr(3,2)} = {fr(9,8)} = <b>{M(1,1,8)} l</b>; Zucker: {fr(2,3)} · {fr(3,2)} = <b>1 Tasse</b>.", stars=2, name="Training", space="write"))
bus, rad = R(3, 7) * 28, R(1, 4) * 28
assert bus == 12 and rad == 7
tx.append(textask("10.4", f"In einer Klasse mit 28 Kindern fahren {fr(3,7)} mit dem Bus und {fr(1,4)} mit dem Fahrrad. Der Rest geht zu Fuß. Wie viele Kinder gehen zu Fuß? Welcher Anteil ist das?",
                  f"Bus: {fr(3,7)} · 28 = 12 · Rad: {fr(1,4)} · 28 = 7 · zu Fuß: 28 − 12 − 7 = <b>9 Kinder</b> = <b>{fr(9,28)}</b> der Klasse.", stars=2, name="Training", space="write"))
q = R(11, 4) / R(3, 8)
assert q == R(22, 3) and R(11, 4) - 7 * R(3, 8) == R(1, 8)
tx.append(textask("10.5", f"Ein Brett ist {M(2,3,4)} m lang. Es werden Stücke von je {fr(3,8)} m abgesägt. Wie viele ganze Stücke entstehen, und wie lang ist der Rest?",
                  f"{fr(11,4)} : {fr(3,8)} = {fr(11,4)} · {fr(8,3)} = {fr(22,3)} = {M(7,1,3)} → <b>7 Stücke</b>. Rest: {fr(11,4)} − 7 · {fr(3,8)} = {fr(22,8)} − {fr(21,8)} = <b>{fr(1,8)} m = 12,5 cm</b>.", stars=3, name="Profi", space="write"))
assert 40 - 10 - R(2, 5) * 30 == 18
tx.append(textask("10.6", f"Jonas hat 40 € Taschengeld. Er gibt {fr(1,4)} davon fürs Kino aus und spart {fr(2,5)} <b>vom Rest</b>. Wie viel Geld bleibt ihm zum Ausgeben?",
                  f"Kino: {fr(1,4)} · 40 € = 10 € → Rest 30 €. Sparen: {fr(2,5)} · 30 € = 12 €. Übrig: 30 € − 12 € = <b>18 €</b>. <span class='small'>Achtung: {fr(2,5)} vom <b>Rest</b>, nicht von 40 €!</span>", stars=3, name="Profi", space="write"))
assert R(4, 5) * R(3, 4) == R(3, 5)
tx.append(textask("10.7", f"Ein Shop senkt den Preis erst um {fr(1,5)} und danach den neuen Preis nochmal um {fr(1,4)}. Max sagt: „Das sind zusammen 45 % Rabatt.“ Stimmt das?",
                  f"Nach 1. Senkung bleiben {fr(4,5)}, nach der 2. bleiben {fr(3,4)} davon: {fr(4,5)} · {fr(3,4)} = {fr(3,5)} = 60 %. Rabatt insgesamt: <b>40 %</b>, nicht 45 %. Rabatte darf man nicht einfach addieren.", stars=3, name="Profi", space="write"))
assert Fr(240) / R(2, 3) == 360
tx.append(textask("10.8", f"Ein Wassertank ist zu {fr(2,3)} gefüllt und enthält 240 Liter. Wie viel Liter passen in den vollen Tank?",
                  f"{fr(2,3)} ≙ 240 l → {fr(1,3)} ≙ 120 l → {fr(3,3)} ≙ <b>360 l</b> (oder 240 : {fr(2,3)} = 360).", stars=2, name="Training", space="write"))
add_page(k10 + "".join(tx[:4]))
add_page(f'<div class="kap">KAPITEL 10 · ÜBEN</div><h2>Textaufgaben – weiter</h2>' + "".join(tx[4:]) +
         box("tipp", "Profi-Tipp · Das Ganze finden", f"In jeder Bruch-Textaufgabe steckt die Frage: <b>Wovon</b> ist das ein Bruchteil? In 10.6 ist es „vom Rest“, nicht vom Taschengeld. Wer das Ganze richtig erkennt, hat die Aufgabe schon halb gelöst."))

# =====================================================================================
# FEHLER-DETEKTIV
# =====================================================================================
sol_chapter("Fehler-Detektiv")
det = [
    (f"{fr(1,3)} + {fr(1,4)} = {fr(2,7)}", f"Zähler und Nenner addiert. Richtig: {fr(4,12)} + {fr(3,12)} = <b>{fr(7,12)}</b>"),
    (f"2 · {fr(3,5)} = {fr(6,10)}", f"Nenner mitverdoppelt. Richtig: <b>{fr(6,5)}</b> = {M(1,1,5)}"),
    (f"{fr(3,4)} : {fr(1,2)} = {fr(3,8)}", f"Mal statt Kehrwert. Richtig: {fr(3,4)} · {fr(2,1)} = <b>{fr(3,2)}</b>"),
    (f"{fr('2 + 5','2 + 9')} = {fr(5,9)}", f"Aus einer Summe gekürzt. Richtig: <b>{fr(7,11)}</b>"),
    (f"5 − {fr(2,3)} = {fr(3,3)}", f"5 ist {fr(15,3)}, nicht {fr(5,3)}. Richtig: {fr(15,3)} − {fr(2,3)} = {fr(13,3)} = <b>{M(4,1,3)}</b>"),
    (f"{M(3,1,2)} · 2 = {M(6,1,2)}", f"Bruchteil nicht verdoppelt. Richtig: {fr(7,2)} · 2 = <b>7</b>"),
    (f"{fr(1,2)} von {fr(1,2)} = 1", f"„von“ heißt mal. Richtig: {fr(1,2)} · {fr(1,2)} = <b>{fr(1,4)}</b>"),
    (f"{fr(4,6)} vollständig gekürzt = {fr(2,3)}", "<b>Stimmt!</b> – auch Detektive müssen erkennen, wenn alles richtig ist. 😉"),
    (f"0,4 = {fr(1,4)}", f"0,4 = {fr(4,10)} = <b>{fr(2,5)}</b>"),
    (f"{fr(2,3)} &gt; {fr(3,4)}", f"HN 12: {fr(8,12)} &lt; {fr(9,12)} → <b>{fr(2,3)} &lt; {fr(3,4)}</b>"),
    (f"{fr(1,2)} + {fr(1,2)} · 4 = 4", f"Punkt vor Strich missachtet. Richtig: {fr(1,2)} + 2 = <b>{M(2,1,2)}</b>"),
    (f"{fr(6,7)} : {fr(2,7)} = {fr(7,6)} · {fr(2,7)}", f"Falscher Bruch umgedreht. Richtig: {fr(6,7)} · {fr(7,2)} = <b>3</b>"),
]
assert R(1, 3) + R(1, 4) == R(7, 12) and R(3, 4) / R(1, 2) == R(3, 2) and 5 - R(2, 3) == R(13, 3) and R(1, 2) + R(1, 2) * 4 == R(5, 2) and R(6, 7) / R(2, 7) == 3
for i, (_, s) in enumerate(det):
    sol(f"D{i+1}", s)
drows = "".join(f'<div style="padding:1.6mm 0 1mm;break-inside:avoid"><div><b class="blu">{i+1}.</b>&nbsp; {w} <span class="small" style="margin-left:3mm">richtig <span class="chk"></span> falsch <span class="chk"></span></span></div><div class="it" style="min-height:8mm"><span class="small">Richtig wäre:</span><span class="line"></span></div></div>' for i, (w, _) in enumerate(det))
add_page(f"""<div class="kap">SPEZIAL</div><h1>Fehler-Detektiv 🔍</h1>
<p class="lead">Hier haben „Schüler“ gerechnet – und dabei genau die Fehler gemacht, die in echten Klassenarbeiten am meisten Punkte kosten. Kreuze an, ob die Rechnung stimmt. Wenn nicht: <b>Was</b> ist der Fehler, und wie geht es richtig?</p>
{box("tipp","Warum das so gut hilft","Fehler bei anderen zu finden trainiert genau den Blick, den du beim Kontrollieren deiner eigenen Arbeit brauchst. Profis rechnen nicht fehlerfrei – sie <b>finden</b> ihre Fehler.")}
<div class="grid2">{drows}</div>""")

# =====================================================================================
# ABSCHLUSSTEST
# =====================================================================================
sol_chapter("Abschlusstest")
def tpts(p): return f'<span class="pts">/ {p} P.</span>'
T = []
T.append(("T1", 4, f"Kürze vollständig: &nbsp; a) {fr(24,36)} &nbsp;&nbsp; b) {fr(45,60)}", f"a) {eq(*reduce_steps(24,36))} &nbsp; b) {eq(*reduce_steps(45,60))}", "write"))
T.append(("T2", 3, f"Ordne der Größe nach: &nbsp; {fr(3,4)} ; {fr(5,8)} ; {fr(2,3)}", f"HN 24: {fr(18,24)}, {fr(15,24)}, {fr(16,24)} → <b>{fr(5,8)} &lt; {fr(2,3)} &lt; {fr(3,4)}</b>", "write"))
calc = [("a", f"{fr(2,3)} + {fr(3,5)}", add_steps(R(2, 3), R(3, 5))), ("b", f"{fr(7,8)} − {fr(5,12)}", add_steps(R(7, 8), R(5, 12), "−")),
        ("c", f"{fr(4,9)} · {fr(15,16)}", mul_steps(R(4, 9), R(15, 16))), ("d", f"{fr(5,6)} : {fr(10,9)}", div_steps(R(5, 6), R(10, 9))),
        ("e", f"{M(3,1,4)} − {M(1,5,6)}", msol((3, 1, 4), (1, 5, 6), "−")), ("f", f"{M(2,2,3)} · {M(1,1,8)}", mm_sol((2, 2, 3), (1, 1, 8)))]
T.append(("T3", 12, "Berechne und kürze vollständig (je 2 P.):" + '<div class="grid3" style="margin-top:1mm">' + "".join(f'<div style="height:21mm"><b class="blu">{l})</b> {e} =</div>' for l, e, _ in calc) + "</div>", "<br>".join(f"{l}) {s}" for l, _, s in calc), "none"))
e4a = O("−", L_(R(3, 4)), O("·", L_(R(1, 2)), L_(R(2, 3)))); e4b = O(":", O("+", L_(R(5, 6)), L_(R(1, 4))), L_(R(13, 12)))
T.append(("T4", 6, f"Achte auf die Reihenfolge: &nbsp; a) {rend(e4a)} &nbsp;&nbsp; b) {rend(e4b)}", f"a) {chain(e4a)[0]} &nbsp; b) {chain(e4b)[0]}", "write2"))
T.append(("T5", 6, f"Wandle um: &nbsp; a) {fr(7,8)} in Dezimalzahl und % &nbsp; b) 0,45 in einen Bruch &nbsp; c) 35 % in einen Bruch", f"a) 0,875 = 87,5 % &nbsp; b) {fr(45,100)} = {fr(9,20)} &nbsp; c) {fr(35,100)} = {fr(7,20)}", "write"))
T.append(("T6", 4, f"Finde den Fehler und verbessere: &nbsp; a) {fr(3,5)} + {fr(1,5)} = {fr(4,10)} &nbsp;&nbsp; b) {fr(3,4)} : 3 = {fr(9,4)}", f"a) Nenner bleibt: <b>{fr(4,5)}</b> &nbsp; b) mal statt geteilt: {fr(3,4)} · {fr(1,3)} = <b>{fr(1,4)}</b>", "write"))
assert 120 - (R(2, 5) + R(1, 3)) * 120 == 32
T.append(("T7", 8, f"Familie Kaya fährt 120 km in den Urlaub. In der ersten Stunde schaffen sie {fr(2,5)} der Strecke, in der zweiten {fr(1,3)} der Strecke. a) Welcher Anteil fehlt noch? b) Wie viele km sind das? c) Wie viele km sind sie schon gefahren?",
          f"a) {fr(2,5)} + {fr(1,3)} = {fr(6,15)} + {fr(5,15)} = {fr(11,15)} → es fehlen <b>{fr(4,15)}</b> &nbsp; b) {fr(4,15)} · 120 km = <b>32 km</b> &nbsp; c) 120 − 32 = <b>88 km</b>", "write3"))
assert R(1, 2) * R(1, 3) * R(3, 4) * 96 == 12 and R(5, 8) / R(3, 4) == R(5, 6)
T.append(("T8", 7, f"Knobelaufgaben: &nbsp; a) Berechne die Hälfte von einem Drittel von {fr(3,4)} von 96. &nbsp; b) Welche Zahl ergibt mit {fr(3,4)} multipliziert {fr(5,8)}?",
          f"a) {fr(1,2)} · {fr(1,3)} · {fr(3,4)} · 96 = {fr(1,8)} · 96 = <b>12</b> &nbsp; b) {fr(5,8)} : {fr(3,4)} = {fr(5,8)} · {fr(4,3)} = <b>{fr(5,6)}</b>", "write2"))
assert sum(t[1] for t in T) == 50
for nr, p, q_, s, _ in T:
    sol(nr, s + f" <span class='small'>({p} P.)</span>")
def tblock(t):
    nr, p, q_, s, sp = t
    return f'<div class="tx" style="margin-top:2.5mm"><span class="l">{nr}</span>{tpts(p)}{q_}</div><div class="{sp}"></div>'
add_page(f"""<div class="kap">ABSCHLUSSTEST</div><h1>Bist du bereit für die Klassenarbeit?</h1>
<p class="lead">Zeit: <b>45 Minuten</b> · ohne Taschenrechner · insgesamt <b>50 Punkte</b>. Stell dir einen Wecker und rechne wie in der echten Arbeit – erst danach in die Lösungen schauen!</p>
{"".join(tblock(t) for t in T[:5])}""")
add_page(f"""<div class="kap">ABSCHLUSSTEST · TEIL 2</div>{"".join(tblock(t) for t in T[5:])}
{box("merk","Notenschlüssel","<table style='width:100%;font-size:10pt;text-align:center'><tr><td><b>1</b><br>50–44</td><td><b>2</b><br>43–37</td><td><b>3</b><br>36–30</td><td><b>4</b><br>29–23</td><td><b>5</b><br>22–10</td><td><b>6</b><br>9–0</td></tr></table><div class='small' style='margin-top:1mm'>Orientierung nach einem üblichen Schlüssel – deine Lehrkraft kann anders bewerten. Unter 37 Punkten? Wiederhole die Kapitel, in denen du Punkte verloren hast, und mach den Test eine Woche später nochmal.</div>")}
<div style="margin-top:3mm" class="small">Meine Punkte: ______ / 50 &nbsp;&nbsp;&nbsp; Kapitel zum Wiederholen: ______________________________</div>""")

# =====================================================================================
# LÖSUNGEN
# =====================================================================================
def sol_html():
    out = []
    for title, rows in SOL:
        out.append(f'<div class="h">{title}</div>')
        for lab, h in rows:
            out.append(f'<div class="r"><span class="l">{lab}</span><span>{h}</span></div>')
    return out
blocks = sol_html()
# paginate solutions: greedy by estimated height, verified later in the browser (overflow check)
SOLBUDGET = float(os.environ.get('SOLBUDGET', '150'))
SOL_PAGES = []
cur, h = [], 0
for b in blocks:
    est = 7 if 'class="h"' in b else (6.2 + 3.2 * (b.count("<span class=\"fr") > 6) + 3.4 * (len(b) > 1800))
    if h + est > 2 * SOLBUDGET and cur:
        SOL_PAGES.append(cur); cur, h = [], 0
    cur.append(b); h += est
SOL_PAGES.append(cur)
SOLSTART = len(PAGES) + 1
PAGES[1] = PAGES[1].replace("SOLPAGE", str(SOLSTART))
for i, c in enumerate(SOL_PAGES):
    add_page(f'<div class="kap">LÖSUNGEN{" · " + str(i+1) if len(SOL_PAGES) > 1 else ""}</div>' + ('<h2>Lösungen mit Rechenweg</h2><p class="small" style="margin-top:-1mm">Vergleiche nicht nur das Ergebnis, sondern auch den Weg. Andere richtige Wege sind natürlich erlaubt!</p>' if i == 0 else "") +
             f'<div class="sol cols2">{"".join(c)}</div>', plain=False)

# =====================================================================================
# SPICKZETTEL
# =====================================================================================
add_page(f"""<div class="kap">ZUM HERAUSTRENNEN</div><h1>Spickzettel Bruchrechnen</h1>
<div class="grid2" style="gap:3mm">
{box("merk","Kürzen &amp; Erweitern",f"Oben <b>und</b> unten mit derselben Zahl · oder : <br>{fr(18,24)} = {fr(3,4)} (ggT 6) &nbsp; Nur <b>Faktoren</b> kürzen, nie Summanden!")}
{box("merk","Vergleichen",f"Hauptnenner oder Kreuz-Trick: {fr('a','b')} vs {fr('c','d')} → a·d vs c·b")}
{box("merk","Plus &amp; Minus",f"Erst <b>gleicher Nenner</b>, dann Zähler rechnen.<br>{fr(1,2)} + {fr(1,3)} = {fr(3,6)} + {fr(2,6)} = {fr(5,6)} &nbsp; (nie {fr(2,5)}!)")}
{box("merk","Mal",f"Zähler · Zähler, Nenner · Nenner. Vorher über Kreuz kürzen.<br>„von“ = mal: {fr(3,4)} von 20 = 15")}
{box("merk","Geteilt",f"Mit dem <b>Kehrwert</b> des 2. Bruchs malnehmen.<br>{fr(3,4)} : {fr(5,8)} = {fr(3,4)} · {fr(8,5)} = {fr(6,5)}")}
{box("merk","Gemischte Zahlen",f"{M(3,2,5)} = {fr('3·5+2',5)} = {fr(17,5)} &nbsp;·&nbsp; Bei Mal/Geteilt <b>immer</b> zuerst umwandeln.")}
{box("merk","Dezimal &amp; Prozent",f"{fr(1,2)}=0,5=50 % · {fr(1,4)}=0,25 · {fr(3,4)}=0,75 · {fr(1,5)}=0,2 · {fr(1,8)}=0,125 · {fr(1,3)}=0,{OV(3)}")}
{box("merk","Reihenfolge","Klammer → Punkt (· :) → Strich (+ −) → von links nach rechts")}
</div>
{box("fehler","Die 5 teuersten Fehler",f"① Zähler + Zähler, Nenner + Nenner ② Aus Summen kürzen ③ Bei Geteilt den falschen Bruch umdrehen ④ 2 · {fr(3,5)} = {fr(6,10)} ⑤ Punkt vor Strich vergessen")}
{box("tipp","Vor dem Abgeben","Jedes Ergebnis <b>vollständig gekürzt</b>? · Unechte Brüche als gemischte Zahl, wenn die Aufgabe es verlangt · <b>Schätzprobe</b>: Ist das Ergebnis ungefähr plausibel? · Antwortsatz bei Textaufgaben?")}
<div style="margin-top:4mm;text-align:center" class="small">Mehr Erklärungen &amp; tägliche Mathe-Tricks: <b>YouTube · Wurzelwerk.Mathe</b> 💡📐<br>© Wurzelwerk.Mathe · Für den eigenen Gebrauch und zum Kopieren für die eigene Klasse erlaubt. Weiterverkauf nicht erlaubt.</div>
""")

html_doc = f"""<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Bruchrechnen komplett – Wurzelwerk.Mathe</title><style>{CSS}</style></head><body>{"".join(PAGES)}</body></html>"""
open(os.path.join(HERE, "bruch.html"), "w", encoding="utf-8").write(html_doc)
n_tasks = sum(len(r) for _, r in SOL)
print(f"pages {len(PAGES)}, solution entries {n_tasks}")
