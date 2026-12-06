# YT-Autopilot – Playbook für die täglichen automatischen Läufe (YouTube-Mathe-Kanäle)

Owner spricht Deutsch. Kanäle:
- **Kanal 1 „Wurzelwerk.Mathe“** – Deutsch – Drive-Ordner `1QFuMZchUxEmWFyRqXpYj3QfMXnDBfn0n`
- **Kanal 2 „RootWork Math“** – Englisch – Drive-Ordner `1X9ElZwE_V709ghQ7QBC5vaf6yTcLp8gz`
- Ordner „YT-Autopilot“ `13JH_35N-_bhym9UHJGsfad7rEtAZ42PN` enthält `themen_liste.txt` (ID ändert sich täglich → per Titel suchen).

Das Hochladen zu YouTube macht NICHT dieser Lauf, sondern GitHub Actions (`.github/workflows/yt-autopilot.yml` auf `main`, Slots 12/17/20 Uhr Wien):
es nimmt pro Kanal das älteste Video aus dem Drive-Ordner, lädt es öffentlich hoch (KI-Label `containsSyntheticMedia`), setzt Beschreibung/Tags/Titel
aus der gleichnamigen `.txt` (Zeilen `TITLE:` und `TAGS:`), das Thumbnail aus der gleichnamigen `.jpg`, und legt die Dateien danach in den Papierkorb.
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
- Shorts: 1080×1920, H.264+AAC, **unter 60 s** (Ziel 20–45 s), klein (2–5 MB). Lange Videos: 1920×1080, **≥ 8:00**, Abo-Aufruf bei 45–55 %, am Ende Abo + Teaser.
- Dateiname = Titel: max. 90 Zeichen, nur Buchstaben/Zahlen/Leerzeichen/?/!/-, Shorts enden auf ` #Shorts` (macht `finalize.py`; der echte YouTube-Titel mit = ² usw. steht in der `TITLE:`-Zeile).

## Plan pro Lauf
- **Lauf „SHORTS“ (täglich):** 2 Shorts Kanal 1 (DE) + 2 Shorts Kanal 2 (EN).
- **Lauf „LANG“ (täglich, Wunsch des Besitzers 06.12.2026):** 2 lange Videos – eins für Kanal 1 (DE) und eins für Kanal 2 (EN), verschiedene Themen.
  Ergibt pro Kanal und Tag 2 Shorts + 1 langes Video = 6 Uploads/Tag. Das ist das Maximum des YouTube-API-Kontingents (10 000 Einheiten,
  1 Upload ≈ 1 600) – der Uploader begrenzt auf 6/Tag. Keine `.srt` hochladen (Untertitel sind eingebrannt).

## Ablauf
### 0. Setup
Repo finden: Ist das aktuelle Arbeitsverzeichnis (oder `/home/user/whatiflab`, `$HOME/whatiflab`) ein Klon von `brainrotstudios366-cloud/whatiflab`, nimm es.
Sonst: `mcp__claude-code-remote__add_repo` (owner `brainrotstudios366-cloud`, repo `whatiflab`, access `read`) →
`git clone --depth 1 https://github.com/brainrotstudios366-cloud/whatiflab $HOME/whatiflab` → `register_repo_root`.
```
cd <repo>; REPO=$(git rev-parse --show-toplevel)
git fetch -q origin main && git checkout -q origin/main -- projects/ytshort YT_AUTOPILOT.md
WORK=$HOME/work; mkdir -p $WORK
python3 -c "import numpy, PIL.Image" 2>/dev/null || pip install -q numpy pillow   # manche Container haben ein kaputtes PIL
TZ=Europe/Vienna date '+%F %A %H:%M'
```
**OUT-Ordner** (für die Drive-Uploads muss die Datei unter dem Arbeitsverzeichnis ODER im Scratchpad liegen): `OUT=<Scratchpad-Verzeichnis aus dem
System-Prompt>/out`, falls keins genannt ist `OUT=<primäres Arbeitsverzeichnis>/out` (bei Bedarf in `.git/info/exclude` eintragen); Unterordner `kanal1`, `kanal2`.
Werkzeuge: node + playwright, ffmpeg, python3 (numpy, PIL) sind installiert. Doku der Spec: `projects/ytshort/README.md`, Beispiele `projects/ytshort/examples/`.
Zeitbudget: Shorts-Lauf ≈ 40–60 min, Lang-Lauf ≈ 30–45 min.

### 1. Themenliste lesen
Google Drive `search_files` mit `parentId = '13JH_35N-_bhym9UHJGsfad7rEtAZ42PN' and title = 'themen_liste.txt' and trashed = false` → `read_file_content`.
Format der Zeilen: `Datum | Kanal | Format | Stufe | Titel`. Gibt es die Datei nicht, mit leerem Inhalt starten (in Schritt 7 neu anlegen). Merke dir die letzten Formate pro Kanal (nicht 2× dasselbe Format hintereinander).

### 2. Recherche (IMMER)
- WebSearch nach **aktuellen viralen Mathe-Aufgaben** (z. B. „viral math problem this week“, „math question stumps internet“, „Mathe Aufgabe viral“,
  „TikTok math trend“, aktuelle Abitur-/Prüfungsaufgaben, Mathe-News, saisonale Themen: Weihnachten, Silvester, Black Friday-Rabatte, Zinsen …).
- Wähle Aufgaben, über die viel diskutiert wird (Kommentare!), mische **leicht / mittel / schwer** (pro Tag und Kanal ein leichteres und ein schwereres Video).
- Bewährt (Daten des Owners): Fehler-/Provokations-Titel („… = ? FALSCH!“, „Fast alle sagen …“), Minus-/Vorzeichen-Fallen, Punkt-vor-Strich-Köder,
  Prozent-Fallen, Brüche, Potenzen, Kopfrechen-Tricks, Logik-Rätsel. Neutrale Titel laufen schlecht.

### 3. Formate rotieren (6 Short-Formate)
`falsch` (Fehler-Check mit FALSCH-Stempel) · `trick` (Kopfrechen-Trick + „Jetzt du“) · `raetsel` (Rätsel mit Countdown) ·
`mythos` (WAHR/FALSCH-Verdict) · `quiz` (3 Antworten + Countdown + Auflösung) · `alltag` (Alltags-Mathe: Pizza, Rabatt, Handyvertrag …).
Akzentfarben rotieren (z. B. #E8590C #7B2FF7 #0CA678 #1C7ED6 #D6336C #F08C00 #2B8A3E #D63A3A), Musik `calm|upbeat|puzzle` wechseln.

### 4. Spec schreiben (pro Video eine JSON-Datei, siehe README + examples)
Shorts-Regeln:
- **Sekunde 1 = Hook**: `hook` (+ `kicker`) ist ab Frame 0 sichtbar; Zeile 0 spricht die Behauptung/Frage (≤ 3 s).
- 5–9 Zeilen, kurze Sätze; Zahlen im `say` als Wörter, im `cap` als Ziffern. Letzte Zeile = Kommentar-Frage + „Folge für mehr …“/„Follow for more …“.
- Schritte so wählen, dass alle 2–3 s etwas Neues erscheint; Countdown bei Quiz/Rätsel/Mythos; Kommentar-Aufforderung (sticky) am Ende.
- `title`: Hook-Titel (≤ 80 Zeichen, Fehler/Provokation/Frage). `file_title`: einfache Variante ohne Sonderzeichen.
- `description`: 2–3 Zeilen inkl. Frage an die Zuschauer; das Hauptsuchwort (z. B. „Bruchrechnen“, „Prozentrechnung“, „quadratic equation“) im 1. Satz.
- `hashtags` (8–12, Sprache des Kanals, IMMER genau zum Thema – keine fremden Trend-/Spam-Tags wie #fyp #viral #iqtest #challenge):
  **Reihenfolge zählt – die ersten 3 erscheinen über dem Titel:** 1) das konkrete Thema (#bruchrechnen / #quadraticequation),
  2) Format/Nutzen (#kopfrechnen / #mathetricks / #mathquiz), 3) Kanal-Kern (#mathe / #math); danach 2–3 Unterthemen/Varianten
  (#brüche #kehrwert), 2 Zielgruppe (#klasse7 #matheabi / #highschoolmath #satmath), 1–2 breite (#mathematik #lernen bzw. #maths #mathhelp).
  `#shorts` setzt finalize.py selbst an Position 3. Mehr als 15 → YouTube ignoriert alle (finalize kürzt auf 12).
  `tags`: 12–20 Suchbegriffe (Thema, Varianten, Schulstufe, Kanalname). Beides muss zum konkreten Thema passen.
- Ton (`tone`) gelegentlich variieren (z. B. „verschwörerisch-spannend“, „Quizshow-Moderator“, „ruhig-erklärend mit Aha-Moment“) – Stimme bleibt Puck.

Lange Videos (`"mode": "long"`): 55–65 Zeilen (≈ 8:00–10:00), 6–10 Sections mit `chapter`, mindestens 2 Übungen (Countdown 10–15 s),
1–2 Profi-Tipps, Mid-CTA-Section (`type:"cta"`, Zeile z. B. „Kurze Pause: Wenn dir das bis hier hilft, lass ein Like da und abonnier – jede Woche neue
Mathe-Themen und hilfreiche Tipps.“) bei 45–55 %, End-Section (`type:"end"`) mit Zusammenfassung + Teaser + Abo. `thumb` mit 2 kurzen großen Zeilen,
einer Formel und einem Stempel. Aufbau jedes Mal anders (rotieren): Fehler-Countdown, Mythos-Check, Level-System (leicht→schwer), Alltags-Story,
Rätsel-Challenge, Klassiker mit 3 Übungen, „Lehrer vs. Schüler“-Vergleich. Englische Videos ebenfalls eigene Variation.

### 5. Bauen + Selbstkontrolle (Pflicht)
```
P=$REPO/projects/ytshort; W=$WORK/<slug>
python3 $P/new_short.py spec.json $W && cd $W && python3 fake_vo.py . && ./make.sh preview
```
→ `sheet.jpg` mit Read ansehen: nichts abgeschnitten/überlappend, Text lesbar, Mathe korrekt, keine `ERR`/`WORD?`/`OVERFLOW`/`STEP?`.
Spec im Work-Dir anpassen und `python3 $P/new_short.py spec.json $W` erneut ausführen, bis es passt.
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
