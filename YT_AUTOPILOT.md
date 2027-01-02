# YT-Autopilot – Playbook für die täglichen automatischen Läufe (YouTube-Mathe-Kanäle)

Owner spricht Deutsch. Kanäle:
- **Kanal 1 „Wurzelwerk.Mathe“** – Deutsch – Drive-Ordner `1QFuMZchUxEmWFyRqXpYj3QfMXnDBfn0n`
- **Kanal 2 „RootWork Math“** – Englisch – Drive-Ordner `1X9ElZwE_V709ghQ7QBC5vaf6yTcLp8gz`
- Ordner „YT-Autopilot“ `13JH_35N-_bhym9UHJGsfad7rEtAZ42PN` enthält `themen_liste.txt` (ID ändert sich täglich → per Titel suchen).

Das Hochladen zu YouTube macht NICHT dieser Lauf, sondern GitHub Actions (`.github/workflows/yt-autopilot.yml` auf `main`, Dauerschleife, Slots 10/12/17/20 Uhr Wien, max. 5/Tag):
es nimmt pro Kanal das älteste Video aus dem Drive-Ordner, lädt es öffentlich hoch (KI-Label `containsSyntheticMedia`), setzt Beschreibung/Tags/Titel
aus der gleichnamigen `.txt` (Zeilen `TITLE:`, `TAGS:`, `KIND:`, `FORMAT:`, `PLAYLIST:`, `COMMENT:`, `SERIES:` – schreibt alles `finalize.py`), das Thumbnail aus der gleichnamigen `.jpg`,
sortiert das Video in die Themen-Playlist (legt sie bei Bedarf an), postet den ersten Kommentar (Frage an die Zuschauer), setzt in Shorts den Link
„▶ Ganzes Video dazu“ zum neuesten langen Video derselben Playlist (sonst Playlist-Link) und ergänzt nach einem langen Video diesen Link in den letzten 3 Shorts
derselben Playlist. Danach legt es die Drive-Dateien in den Papierkorb. Jeden Abend 22:41 schreibt `.github/workflows/yt-stats.yml` die Zahlen nach
`tools/yt_autopilot/stats.json` (und sortiert alte Videos in Playlists ein).
**Dieser Lauf erzeugt also nur die Videos + Begleitdateien und legt sie in die Drive-Ordner.**

## Regeln (vom Owner, nicht verhandelbar)
- Kein Rückfragen während des Laufs. **Den Owner nur bei Problemen benachrichtigen.**
- Nur legale Inhalte: keine fremde Musik (nur die eigene Synth-Musik aus `audio.py`), keine fremden Clips, keine echten Personen, keine Marken/Figuren.
- KI-Kennzeichnung NUR über das offizielle YouTube-Flag (`containsSyntheticMedia`, setzt der Uploader). KEIN „KI“/„AI“-Hinweis in Titel,
  Beschreibung, Hashtags oder im Video (Wunsch des Besitzers 06.12.2026, soll nicht auffallen).
- Mathe muss 100 % stimmen: jede Zahl/Lösung mit `python3` nachrechnen, bevor gerendert wird.
- Kein Thema wiederholen (themen_liste.txt prüfen – gleiche Aufgabe/gleiches Konzept-Beispiel = Wiederholung).
- Anti-Massenproduktion: jedes Video sieht anders aus als das vorige (anderes Format, andere Akzentfarbe, andere Musik, anderer Aufbau);
  Karoheft-Hintergrund, Schrift, Logo, Untertitel und Follow-Button bleiben immer gleich (Markenzeichen).
- Der englische Kanal ist KEINE 1:1-Übersetzung des deutschen Shorts vom selben Tag (anderes Thema oder anderes Format).
- Shorts: 1080×1920, H.264+AAC, **20–35 s** (Daten 09.12.2026: ≤ 35 s ≈ 900–1.200 Aufrufe, > 38 s ≈ 300–600 → max. 38 s), klein (2–5 MB). Lange Videos: 1920×1080, **≥ 8:00**, Abo-Aufruf bei 45–55 %, am Ende Abo + Teaser.
- Dateiname = Titel: max. 90 Zeichen, nur Buchstaben/Zahlen/Leerzeichen/?/!/-, Shorts enden auf ` #Shorts` (macht `finalize.py`; der echte YouTube-Titel mit = ² usw. steht in der `TITLE:`-Zeile).

## Plan pro Lauf (geändert 09.12.2026 nach Auswertung, vom Besitzer freigegeben)
- **Lauf „SHORTS“ (täglich 06:40):** 2 Shorts Kanal 1 (DE) + 2 Shorts Kanal 2 (EN).
- **Lauf „LANG“ (Mo–Sa 12:17):** EIN langes Video – **Mo/Mi/Fr Kanal 1 (DE), Di/Do/Sa Kanal 2 (EN)**, So frei.
  Lange Videos sind dem Owner WICHTIG (Watchtime fürs Partnerprogramm). Aufbau-Typ fest nach Wochentag (siehe „Lange Videos – Strategie“).
  Pro Kanal ≈ 14 Shorts + 3 lange/Woche. Uploader max. 5/Tag (API-Kontingent inkl. Playlist/Kommentar). Keine `.srt` hochladen (Untertitel eingebrannt).

## Was funktioniert (Daten 26.12.2026 – `perf.py` zeigt den aktuellen Stand)
- Wurzelwerk.Mathe: Kopfrechen-Trick Ø ≈ 1.000 und `falsch` (kurz, ≤ 30 s) inzwischen ebenfalls ≈ 800–1.070 → Mix aus 1× Trick + 1× FALSCH pro Tag beibehalten.
- RootWork Math: WRONG/SAT-Fallen, Rätsel („Most people say …“) und Kopfrechnen alle ≈ 750–1.150; einzelne Rätsel fallen durch (145–300) → klare, kurze Rätsel mit EINER Zahl im Titel.
- Shorts ≤ 30 s laufen am besten; > 35 s klar schwächer.
- Abo-Quote nur ≈ 0,1 % → Serien, Playlists, Abo-Satz am Ende, Link zum langen Video.
- Lange Videos: nach 1–3 Wochen fast immer 0–7 Aufrufe (K1: 20 Videos, 1.100 Aufrufe gesamt; K2: 13 Videos, 156) → Suchtitel; Entscheidung über Weiterführung liegt beim Owner.

## Ablauf
### 0. Setup
Repo finden: Ist das aktuelle Arbeitsverzeichnis (oder `/home/user/whatiflab`, `$HOME/whatiflab`) ein Klon von `brainrotstudios366-cloud/whatiflab`, nimm es.
Sonst: `mcp__claude-code-remote__add_repo` (owner `brainrotstudios366-cloud`, repo `whatiflab`, access `read`) →
`git clone --depth 1 https://github.com/brainrotstudios366-cloud/whatiflab $HOME/whatiflab` → `register_repo_root`.
```
cd <repo>; REPO=$(git rev-parse --show-toplevel)
git fetch -q origin main && git checkout -q origin/main -- projects/ytshort YT_AUTOPILOT.md tools/yt_autopilot
WORK=$HOME/work; mkdir -p $WORK
python3 -c "import numpy, scipy.signal, PIL.Image" 2>/dev/null || pip install -q --break-system-packages numpy scipy pillow   # manche Container haben ein kaputtes PIL
TZ=Europe/Vienna date '+%F %A %H:%M'
```
**OUT-Ordner** (für die Drive-Uploads muss die Datei unter dem Arbeitsverzeichnis ODER im Scratchpad liegen): `OUT=<Scratchpad-Verzeichnis aus dem
System-Prompt>/out`, falls keins genannt ist `OUT=<primäres Arbeitsverzeichnis>/out` (bei Bedarf in `.git/info/exclude` eintragen); Unterordner `kanal1`, `kanal2`.
Werkzeuge: node + playwright, ffmpeg, python3 (numpy, PIL) sind installiert. Doku der Spec: `projects/ytshort/README.md`, Beispiele `projects/ytshort/examples/`.
Zeitbudget: Shorts-Lauf ≈ 40–60 min, Lang-Lauf ≈ 30–45 min.

### 1. Themenliste lesen
Google Drive `search_files` mit `parentId = '13JH_35N-_bhym9UHJGsfad7rEtAZ42PN' and title = 'themen_liste.txt' and trashed = false` → `read_file_content`.
Format der Zeilen: `Datum | Kanal | Format | Stufe | Titel`. Gibt es die Datei nicht, mit leerem Inhalt starten (in Schritt 7 neu anlegen). Merke dir die letzten Formate pro Kanal (nicht 2× dasselbe Format hintereinander).

### 1b. Eigene Zahlen auswerten (IMMER, vor der Themenwahl)
`python3 $REPO/projects/ytshort/perf.py $REPO` → Ø Aufrufe/Kommentare pro Format und Länge, Top/Flop der letzten 14 Tage, getrennt pro Kanal.
**Formatwahl danach gewichten:** das beste Format des Kanals ≈ 50 % der Shorts, das zweitbeste ≈ 30 %, Rest zum Testen (ein Format, das ≥ 3× klar unter
dem Kanal-Schnitt lag, 1 Woche pausieren). Startwerte: Kanal 1 → täglich mind. 1× `falsch`; Kanal 2 → täglich 1× `falsch`/`trick` + 1× `raetsel`/`quiz` mit Kommentar-Frage.
Was du daraus ableitest, kurz in die Themenliste schreiben (Zeile `# Erkenntnis <Datum>: …`).

### 2. Recherche (IMMER)
- WebSearch nach **aktuellen viralen Mathe-Aufgaben** (z. B. „viral math problem this week“, „math question stumps internet“, „Mathe Aufgabe viral“,
  „TikTok math trend“, aktuelle Abitur-/Prüfungsaufgaben, Mathe-News, saisonale Themen: Weihnachten, Silvester, Black Friday-Rabatte, Zinsen …).
- Wähle Aufgaben, über die viel diskutiert wird (Kommentare!), mische **leicht / mittel / schwer** (pro Tag und Kanal ein leichteres und ein schwereres Video).
- Kanal 2 (EN) zusätzlich: Prüfungsthemen **SAT / GCSE / ACT** („SAT math trap“, „GCSE question most students get wrong“) – große Zielgruppe.
- Bewährt (Daten des Owners): Fehler-/Provokations-Titel („… = ? FALSCH!“, „Fast alle sagen …“), Minus-/Vorzeichen-Fallen, Punkt-vor-Strich-Köder,
  Prozent-Fallen, Brüche, Potenzen, Kopfrechen-Tricks, Logik-Rätsel. Neutrale Titel laufen schlecht.

### 2c. Gesundheits-Check (nur Lauf SHORTS, ganz am Anfang)
`python3 tools/yt_autopilot/health.py` (im Repo, nach dem Checkout von main). Keine Ausgabe = alles ok. Jede Zeile = Problem
(YouTube-Uploader hängt, Reels fehlen auf Instagram, Upload-Schleife steht) → Videos trotzdem bauen, aber die Abschlusszeile beginnt mit
„⚠️ YT-Autopilot Problem:“ + die Zeilen von health.py + PushNotification.

### 2d. Kommentare beantworten (nur Lauf SHORTS, nach dem Gesundheits-Check)
Drive-Ordner 13JH_35N-_bhym9UHJGsfad7rEtAZ42PN: Datei „Kommentare (offen).json" lesen (falls vorhanden; der Uploader aktualisiert sie alle ~2 h).
Für jeden Kommentar eine Antwort schreiben – in der Sprache des Kommentars (Kanal 1 meist Deutsch, Kanal 2 Englisch), 1–2 kurze Sätze, freundlich,
mit 0–2 Emojis, persönlich auf den Inhalt bezogen (Mathe immer mit python3 prüfen!): richtige Lösung → loben + kleine Zusatzfrage; falsche Lösung →
freundlich korrigieren mit kurzem Tipp; Frage → kurz erklären; Lob → bedanken + nächstes Thema anteasern. Spam, Beleidigungen, Links, Werbung,
persönliche Daten → `"reply": ""` (wird übersprungen). Nie „KI“/„Bot“ erwähnen, nie Links posten, keine Versprechen.
Ergebnis als NEUE Datei „Kommentar-Antworten.json" in denselben Ordner (create_file, text/plain, disableConversionToGoogleType true):
`[{"id": "<id>", "kanal": "kanal1|kanal2", "reply": "…"}]` – höchstens 15 Antworten, die mit den meisten Likes / neuesten zuerst.
Liegt dort schon eine „Kommentar-Antworten.json", nichts tun (wird noch gepostet). Fehler hier sind KEIN Problem-Fall (nur kurz in der ✅-Zeile erwähnen).

### 3. Formate rotieren (6 Short-Formate)
`falsch` (Fehler-Check mit FALSCH-Stempel) · `trick` (Kopfrechen-Trick + „Jetzt du“) · `raetsel` (Rätsel mit Countdown) ·
`mythos` (WAHR/FALSCH-Verdict) · `quiz` (3 Antworten + Countdown + Auflösung) · `alltag` (Alltags-Mathe: Pizza, Rabatt, Handyvertrag …).
**NEU – `richtig` (TEST 29.12.2026–04.01.2027: pro Kanal täglich GENAU 1 Short `richtig`, der andere = bestes Format laut perf.py).**
Vorbild: Fitness-Reels „SEITHEBEN RICHTIG – Schulter statt Nacken“ (48k), „RUDERN RICHTIG – 3 Fixes für den Lat“ (25k) – zwei riesige Wörter,
ein klares Bild, ein rotes Versprechen-Kästchen, eine knallige Farbe pro Video, Thema = Fehler, den man SELBST macht.
Umsetzung: `hook.text` = THEMA + RICHTIG in zwei riesigen Wörtern (DE „BRÜCHE RICHTIG“, „PROZENT RICHTIG“, „KÜRZEN RICHTIG“; EN „FRACTIONS RIGHT“,
„PERCENT RIGHT“), `size` 150–170, `hook.kicker` = Versprechen („3 Fixes für die nächste Arbeit“, „Nie wieder Vorzeichenfehler“, EN „3 fixes for your next test“).
Zeile 0 nennt den typischen Fehler, dann **genau 3 nummerierte Fixes** (je `eq` + `check`, Fix-Nummer groß), am Ende `stamp` „RICHTIG ✓“ / „RIGHT ✓“
in `green` und `sticky` mit Merksatz. Pro Video eine knallige Akzentfarbe (grün #0CA678, blau #1C7ED6, rot #D63A3A, orange #F08C00), nicht 2× hintereinander gleich.
Titel: DE „Brüche RICHTIG kürzen – 3 Fixes, die fast keiner kennt“, EN „Fractions the RIGHT way – 3 fixes almost nobody knows“.
Serie: K1 „Mathe RICHTIG #N“, K2 „Math the RIGHT Way #N“. Nach dem Test: in perf.py vergleichen; ist `richtig` ≥ Kanalschnitt → fest in die Rotation.
Akzentfarben rotieren (z. B. #E8590C #7B2FF7 #0CA678 #1C7ED6 #D6336C #F08C00 #2B8A3E #D63A3A), Musik `calm|upbeat|puzzle` wechseln.

### 3b. Look-Vergleich „Holz“ gegen „bisher“ (05.01.–18.01.2027, vom Besitzer am 02.01.2027 freigegeben)
Pro Kanal und Tag GENAU 1 Short im **Holz-Look** (`"mode":"holz"`, `"format":"holz"`, Doku: README „Holz-Look“) + 1 Short im **bisherigen Look** (`fmt.js`).
Anzahl bleibt bei 4 Shorts pro Lauf. Der Vergleich muss fair sein:
- Beide Shorts eines Kanals: ähnlich leicht, ähnlich starkes Thema (Aufgabe mit Zahlen im Titel), ähnliche Länge. Der bisherige Look nimmt `falsch` oder `trick`, **kein `richtig`** mehr
  (Test beendet: Kanal 1 Ø 249, Kanal 2 Ø 720 Aufrufe, klar unter Schnitt).
- Reihenfolge beim Drive-Upload wechseln: gerades Datum Holz zuerst, ungerades Datum bisheriger Look zuerst (der Uploader nimmt das älteste Video zuerst).
- Im Holz-Look: **12–20 s**, 5–6 Zeilen, Antwort erst im letzten Drittel, KEIN Outro und kein Folge-Button; letzte Zeile = kurze Aufgabe an die Zuschauer („Und jetzt du: …“),
  die Folge-Bitte steht nur in Beschreibung/Kommentar. Nur Wörter sagen, die man braucht. Nicht „ohne Stift“ sagen (der Bleistift schreibt mit).
- Stimme im Holz-Look: `Zubenelgenubi` (setzt `new_short.py`), EIN Aufruf für den ganzen Text, dann `split_tts.py`. Bisheriger Look: weiter Puck.
- Würfel nur, wo sie etwas ZEIGEN: Prozent, Malnehmen (zerlegen, halbieren/verdoppeln, neuner = zehner − 1), Quadratzahlen, Summen, Brüche einer Menge, Differenzen. Regeln (Vorzeichen,
  Klammern, Potenzen) ohne Würfel, nur Papier + Stift (`holz_ohne_wuerfel_de.json`). Höchstens ≈ 120 Würfel, `s` ≥ 46.
- Abwechslung ist Pflicht: nie zweimal hintereinander gleicher `intro`, gleiche Farbe, gleiche Anordnung (Raster links + Rechnung rechts / Raster oben + Rechnung unten / zwei Blöcke).
- Prüfen: Vorschau ohne `OFFPAGE`/`OVERLAP`; Würfelzahlen mit python3 nachrechnen; die ersten 0,5 s müssen sich bewegen und die Aufgabe ist ab Bild 0 lesbar.
Scheitert der Holz-Look technisch, das Video im bisherigen Look bauen und in der Abschlusszeile als Problem nennen.
Ab 19.01.2027: `perf.py` vergleichen (`holz` gegen `falsch`/`trick` seit 05.01.); bis der Besitzer entscheidet, 1:1 weitermachen.

### 4. Spec schreiben (pro Video eine JSON-Datei, siehe README + examples)
Pflichtfelder für den Uploader (alle Videos): `"playlist"` = GENAU einer der Namen aus `tools/yt_autopilot/config.json` → `channels.<kanal>.playlists`
(erste Spalte; nicht neu erfinden), `"comment"` = erster Kommentar unter dem Video (konkrete Frage zum Video, z. B. „Was hast du zuerst gerechnet – 1 oder 9? 👇“,
EN „Be honest: did you say 64? 👇“), `"series"` = Serienname mit Nummer (siehe Serien), `"format"` wie gehabt (bei langen Videos `"long_type"`).
**Serien** (Nummer = bisherige Anzahl dieser Serie in der Themenliste + 1; auch als `hook.kicker` bzw. kleine Zeile im Video, z. B. „FEHLER DES TAGES #15“):
Kanal 1: `falsch` → „Mathe-Fehler des Tages #N“, `trick` → „Kopfrechen-Trick #N“, `raetsel`/`quiz` → „Mathe-Rätsel #N“, `mythos` → „Mythos-Check #N“, `alltag` → „Alltags-Mathe #N“.
Kanal 2: „Math Mistake of the Day #N“, „Mental Math Trick #N“, „Math Riddle #N“, „Myth Check #N“, „Real-Life Math #N“.
Shorts-Regeln:
- **Sekunde 1 = Hook**: `hook` (+ `kicker`) ist ab Frame 0 sichtbar; Zeile 0 spricht die Behauptung/Frage (≤ 3 s).
- **5–7 Zeilen, Ziel 20–35 s** (finalize warnt ab 40 s → kürzen!), kurze Sätze; Zahlen im `say` als Wörter, im `cap` als Ziffern. Keine langen Story-Shorts.
- Letzte Zeile = Kommentar-Frage + Abo-Satz, kurz: „Schreib deine Antwort in die Kommentare – und folge für täglich einen Mathe-Trick!“ /
  „Comment your answer – and follow for a math trick every day!“
- Schritte so wählen, dass alle 2–3 s etwas Neues erscheint; Countdown bei Quiz/Rätsel/Mythos; Kommentar-Aufforderung (sticky) am Ende.
- `title`: Hook-Titel (≤ 80 Zeichen, Fehler/Provokation/Frage). `file_title`: einfache Variante ohne Sonderzeichen.
- `description`: 2–3 Zeilen inkl. Frage an die Zuschauer; das Hauptsuchwort (z. B. „Bruchrechnen“, „Prozentrechnung“, „quadratic equation“) im 1. Satz.
- `hashtags` (8–12, Sprache des Kanals, IMMER genau zum Thema – keine fremden Trend-/Spam-Tags wie #fyp #viral #iqtest #challenge):
  **Reihenfolge zählt – die ersten 3 erscheinen über dem Titel:** 1) das konkrete Thema (#bruchrechnen / #quadraticequation),
  2) Format/Nutzen (#kopfrechnen / #mathetricks / #mathquiz), 3) Kanal-Kern (#mathe / #math); danach 2–3 Unterthemen/Varianten
  (#brüche #kehrwert), 2 Zielgruppe (#klasse7 #matheabi / #highschoolmath #satmath), 1–2 breite (#mathematik #lernen bzw. #maths #mathhelp).
  **Titel von Shorts:** Der Shorts-Player zeigt die Hashtags aus dem TITEL, nicht aus der Beschreibung → `finalize.py` hängt die ersten 3 Hashtags
  (ohne #shorts) an den Titel an, z. B. „68 · 9 = ? Im Kopf in 3 Sekunden #kopfrechnen #mathetricks #mathe“. Deshalb `title` ohne „#Shorts“, OHNE Seriennummer („#4“ wäre ein Hashtag) und ≤ 65 Zeichen,
  die ersten 3 Hashtags müssen die besten Suchbegriffe sein. `#shorts` setzt finalize.py nur in der Beschreibung an Position 3. Mehr als 15 → YouTube ignoriert alle (finalize kürzt auf 12).
  `tags`: 12–20 Suchbegriffe (Thema, Varianten, Schulstufe, Kanalname). Beides muss zum konkreten Thema passen.
- (Bisheriger Look) Ton (`tone`) gelegentlich variieren (z. B. „verschwörerisch-spannend“, „Quizshow-Moderator“, „ruhig-erklärend mit Aha-Moment“) – Stimme bleibt Puck.

Lange Videos (`"mode": "long"`) – **Strategie ab 28.12.2026** (Daten 26.12.: reine Schul-Erklärvideos „X einfach erklärt – Klasse 7“
bekommen nach 1–3 Wochen 0–7 Aufrufe – die Suche wird von großen Kanälen beherrscht, deutsche Suchvolumen für solche Begriffe sind winzig;
kleine Kanäle wachsen dagegen mit langen **Quiz-/Challenge-** und **Trick-Sammel**-Videos, die über „Vorgeschlagen/Startseite“ laufen und genau
das Publikum unserer erfolgreichen Shorts treffen – vidIQ-Outlier: „99% FAIL This Math Quiz – Easy to Impossible“, „5 Impossible Calculations
You Can Do in Your Head“, „Kannst du diese Bruchrechnung im Kopf lösen?“, „Wie hoch ist der rote Balken? – Mathe RÄTSEL“ je 3–400× über Kanalschnitt).
Typ nach Wochentag (`TZ=Europe/Vienna date +%u`):
- **CHALLENGE (Mo K1 / Di K2):** 20–25 Aufgaben in 4 Levels (leicht → mittel → schwer → „unmöglich“), jede Aufgabe groß im Bild + Countdown
  (`secs` 5–8, Level 4: 10), dann Lösung + 1 Satz Trick. Zuschauer zählen Punkte; Level-Übergänge mit „Wer noch alle hat: …“; am Ende
  Punkte-Skala („18–20: Kopfrechen-Genie …“) + „Schreib deine Punktzahl in die Kommentare“. Aufgaben aus unseren stärksten Short-Themen
  (`perf.py`). Titel: DE „Kopfrechen-Challenge: Schaffst du 20/20? (leicht → unmöglich)“, „Nur 3 % schaffen alle 20 – Mathe-Quiz ohne Taschenrechner“;
  EN „Mental Math Quiz: Can You Get 20/20? (Easy to Impossible)“, „99% Fail This Math Quiz – No Calculator“. Playlist: Kopfrechen-Tricks / Mental Math Tricks
  (oder Rätsel). `long_type`: "challenge". `comment`: „Wie viele Punkte hattest du? 👇“.
- **SAMMLUNG (Mi K1 / Do K2):** die Langfassung dessen, was als Short viral ging: „Die 10 Mathe-Fallen, auf die fast ALLE reinfallen“,
  „12 Kopfrechen-Tricks, mit denen du wie ein Genie aussiehst“, EN „10 Math Mistakes Almost Everyone Makes“, „7 Mental Math Tricks Faster Than a Calculator“.
  Je Punkt: Falle/Trick zeigen → Zuschauer raten lassen (Countdown 5 s) → warum → Mini-Übung. Top-Themen aus `perf.py` nehmen. `long_type`: "sammlung".
- **SUCHTHEMA (Fr K1 / Sa K2):** gezielt auf eine Suche mit wenig Konkurrenz – vorher Suchbegriffe prüfen (WebSearch; falls vidIQ-Tools
  verfügbar `vidiq_keyword_research`, Ziel: Wettbewerb ≤ 40). DE: Oberstufe/Abitur/Matura statt Unterstufe (z. B. „Extremwertaufgaben mit
  Nebenbedingung – Abi-Aufgabe Schritt für Schritt“, „Kurvendiskussion komplett – Abitur 2027“); EN: Klassenstufen-/Prüfungs-Long-Tail
  („Math Quiz for Grade 7“, „Mental Math Quiz“, „SAT Math: …“, „GCSE Maths: …“). Hauptsuchwort vorne im Titel + 1. Satz Beschreibung. `long_type`: "suche".
Für ALLE langen Videos:
- **Erste 15 s = Hook, kein „In diesem Video lernst du …“**: sofort Aufgabe 1 / steile Behauptung („Nur 3 % schaffen alle 20. Frage 1 – 10 Sekunden.“),
  danach ein Satz Versprechen. Alle 30–60 s ein neuer Reiz (Level, Countdown, Stempel, Profi-Tipp).
- **Thumbnail:** max. 3 Wörter, riesig, starker Kontrast (z. B. „20/20?“, „99 % FALSCH“, „GENIE-TRICK“), eine große Aufgabe + Stempel/Pfeil; Karoheft bleibt Hintergrund.
- 55–70 Zeilen (≈ 8:00–11:00), 6–10 Sections mit `chapter` (bei CHALLENGE: Level 1–4), Mid-CTA-Section (`type:"cta"`, „Kurze Pause: Wenn dir das bis hier
  hilft, lass ein Like da und abonnier – jede Woche neue Mathe-Challenges.“) bei 45–55 %, End-Section (`type:"end"`) mit Zusammenfassung + Teaser aufs
  nächste lange Video + Abo. Playlist immer die, in der die stärksten Shorts zum Thema liegen (der Uploader verlinkt das lange Video dann automatisch in diesen Shorts).
- Englische Videos ebenfalls eigene Variation (andere Aufgaben, andere Reihenfolge), nie 1:1 übersetzen.

### 5. Bauen + Selbstkontrolle (Pflicht)
```
P=$REPO/projects/ytshort; W=$WORK/<slug>
python3 $P/new_short.py spec.json $W && cd $W && python3 fake_vo.py . && ./make.sh preview
```
→ `sheet.jpg` mit Read ansehen: nichts abgeschnitten/überlappend, Text lesbar, Mathe korrekt, keine `ERR`/`WORD?`/`OVERFLOW`/`STEP?`.
Spec im Work-Dir anpassen und `python3 $P/new_short.py spec.json $W` erneut ausführen, bis es passt.
**Stimme – Gratis-Ersatz (Owner will kein Geld mehr ausgeben, Stand 28.12.2026):** VOR der ersten TTS-Zeile `credits_balance_get` (Speko).
Guthaben < 0,40 $ ODER Speko fehlt/`audio_synthesize` scheitert 2× → statt Speko + collect_tts: `python3 $P/free_tts.py $W de` (bzw. `en`) –
kostenlose Offline-Stimme (Piper, lädt sich beim ersten Mal selbst von PyPI/GitHub). Das ist KEIN Problem-Fall: normale ✅-Zeile mit Zusatz „(Gratis-Stimme)“.
Bei der Gratis-Stimme Zahlen im `say` immer als Wörter schreiben und Sätze kurz halten (klingt sonst monoton).
Dann TTS: `date +%s%3N` merken → **Speko `audio_synthesize` eine Zeile pro Aufruf, nacheinander (nicht parallel)**, Body exakt wie von `new_short.py` ausgegeben
(`voice:"Puck"`, `constraints.allowedProviders.tts:["google-tts"]`, `instructions` = Ton) → `python3 collect_tts.py . <marker>` → `./make.sh preview` erneut ansehen
(Timing: Elemente erscheinen passend zum gesprochenen Wort) → `./make.sh render` (Shorts ≈ 5 min: im Vordergrund mit timeout 600000;
lange Videos ≈ 8–15 min: Bash mit `run_in_background: true` und `./make.sh render > render.log 2>&1` – du wirst beim Ende geweckt; gibt es den Parameter nicht:
`nohup setsid ./make.sh render > render.log 2>&1 < /dev/null &` und abwarten. `KEEPSEG=1 ./make.sh render` setzt einen abgebrochenen Render fort).
Danach 8–12 Frames aus `short.mp4` als Sheet prüfen (ffmpeg -ss … -frames:v 1) und `volumedetect` (mean ≈ −16…−19 dB, max ≤ −1 dB).
`python3 finalize.py . $OUT/kanal1` (bzw. kanal2) → gibt Pfade + sha256 aus.
Speko-Fehler: 1× wiederholen; geht es weiter nicht → dieses Video auslassen und als Problem melden.

### 6. In Drive ablegen
Google Drive `create_file` mit `parentId` = Kanal-Ordner, `title` = Dateiname, `contentMimeType`, `disableConversionToGoogleType: true`,
`base64Content: "sha256:<hex>:<absoluter Pfad>"` (Datei muss unter dem Arbeitsverzeichnis oder im Scratchpad liegen – `$OUT/...`; lehnt das Tool den Pfad ab, Datei ins primäre Arbeitsverzeichnis kopieren und erneut).
**Reihenfolge: zuerst `.txt` (text/plain) und bei langen Videos `.jpg` (image/jpeg), ZULETZT die `.mp4` (video/mp4).** Antwort prüfen (id, fileSize).
**Große Videos (> 6,5 MB, also alle langen):** Der Drive-Connector nimmt nur ~7 MB pro Datei. `finalize.py` zerlegt sie daher automatisch in `mp4_parts`
(`<Name>.mp4.part01of06` …). Lade ALLE Teile einzeln hoch (`contentMimeType: application/octet-stream`, Reihenfolge part01, part02, …) –
NICHT stärker komprimieren. Der Uploader auf GitHub setzt die Teile wieder zusammen, sobald alle da sind.

### 7. Themenliste aktualisieren
`create_file` (`title: themen_liste.txt`, `parentId` YT-Autopilot-Ordner, `textContent` = alter Inhalt + neue Zeilen, `contentMimeType: text/plain`,
`disableConversionToGoogleType: true`), danach die alte Datei mit `trash_file` löschen. Neue Zeile pro Video: `YYYY-MM-DD | Kanal | Format | Stufe | Titel`.

### 8. Aufräumen
`search_files` in beiden Kanal-Ordnern: `parentId = '<Ordner>' and createdTime < '<jetzt − 3 Tage, RFC3339>' and trashed = false` → `trash_file`
(nur wenn `capabilities.canTrash`). Lokale Work-Dirs dürfen bleiben (Container ist kurzlebig).

### 9. Abschluss
- Alles ok → letzte Antwort nur eine kurze Zeile: „✅ YT-Autopilot <Datum>: <n> Videos in Drive (Titel …)“. Keine Benachrichtigung.
- Problem (Video ausgelassen, Upload fehlgeschlagen, Speko/Drive nicht erreichbar, Render-Fehler …) → letzte Antwort beginnt mit
  „⚠️ YT-Autopilot Problem:“ + kurze Ursache auf Deutsch + was trotzdem geklappt hat; zusätzlich `PushNotification` (falls verfügbar) mit derselben Kurzinfo.
  Nie still abbrechen.
- Nichts committen/pushen (Lauf ist zustandslos, Zustand liegt in Drive). Keine mp4/wav ins Repo.

## Gratis-Lernpakete (seit 21.12.2026)
Jedes Video verlinkt ein kostenloses PDF-Lernpaket (📘-Zeile in Beschreibung + Kommentar), Ziel: Abo-Quote rauf.
Wöchentliche Aufgabe „Lernpaket-Autopilot“ erzeugt je Kanal ein Paket, die Upload-Schleife veröffentlicht es über GitHub Pages.
Alles Weitere: `tools/lernpakete/README.md`. Neue Videos brauchen dafür nichts – der Link kommt automatisch über die PLAYLIST-Zeile.
