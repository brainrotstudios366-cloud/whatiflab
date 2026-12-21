# Gratis-Lernpakete – Autopilot

Ziel: mehr Abos. Jedes Video verlinkt ein kostenloses PDF-Lernpaket (Erklärung, Musterbeispiele, ~20 Übungen, alle Lösungen, Spickzettel).
Kein Verkauf, keine Anmeldung, kein Name des Owners – nur die Marken Wurzelwerk (DE) / RootWork (EN).

Öffentlich (GitHub Pages; Quelle ist derzeit der Branch `ccr-16e2688a-4mgjuf` /docs, `mirror_pages.sh` spiegelt main/docs dorthin):
- DE-Übersicht: https://brainrotstudios366-cloud.github.io/whatiflab/lernpakete/
- EN-Übersicht: https://brainrotstudios366-cloud.github.io/whatiflab/study-packs/
- PDFs: `…/whatiflab/lernpakete/<slug>.pdf`

## Ablauf
1. **Wöchentlicher Cloud-Lauf** (geplante Aufgabe „Lernpaket-Autopilot“, darf nicht pushen):
   `python3 tools/lernpakete/next_topic.py` → Thema je Kanal → Spec-JSON schreiben (Format: Docstring in `make_pack.py`,
   Vorlagen `specs/kopfrechnen-de.json`, `specs/mental-math-en.json`) → `python3 tools/lernpakete/make_pack.py spec.json <slug>.pdf`
   (bricht ab, wenn ein Mathe-Check falsch ist) → Seiten als Bild prüfen → `<slug>.pdf` + `<slug>.json`
   (`{"slug","channel","lang","playlist","title"}`) in den Drive-Ordner **Lernpakete (Autopilot)** `1zyk2iBPBA18Ib4qjmk7VvzVTDm9K8sFT` hochladen.
2. **GitHub Actions** (Upload-Schleife `yt-autopilot.yml`, alle 10 min): `tools/lernpakete/sync.py` holt fertige Paare aus Drive,
   legt das PDF in `docs/lernpakete/`, trägt es in `registry.json` ein, baut die Übersichtsseiten neu, committet, Drive-Dateien → Papierkorb.
3. **Verlinkung** (automatisch, `packs.link_line`):
   - neue Uploads (`upload.py`): 📘-Zeile oben in der Beschreibung (nach dem „▶ Ganzes Video“-Link) + im ersten Kommentar
     (bei langen Videos immer, bei Shorts wenn ein COMMENT da ist). Passendes Paket über die Playlist, sonst die Übersichtsseite.
   - alte Videos (`backfill.py`, nachts): max. 6 Beschreibungen je Kanal (lange zuerst); kommt später ein passendes Paket dazu,
     wird die Zeile automatisch ausgetauscht.
   - Hinweis: In Shorts sind Links nicht klickbar → Owner hat den Übersichts-Link einmal im Kanalprofil eingetragen (Links-Bereich).

## Regeln
- Mathe 100 % richtig: jede Übung hat `check` (Python, muss True sein), Beispiele `checks`. Ohne Check kein PDF.
- Sprache passend zum Kanal (kanal1 = de, kanal2 = en), Stil wie die Kanäle: kurz, freundlich, Schülerniveau.
- Keine KI-Hinweise im PDF, keine echten Personen, keine fremden Inhalte/Bilder.
- slug: nur a-z, 0-9, Bindestrich; Teil 2 eines Themas = neuer slug (z. B. `prozentrechnung-2`).
