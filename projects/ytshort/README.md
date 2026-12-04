# ytshort – Karoheft video generator (Shorts 1080×1920 + long videos 1920×1080)

One JSON spec → finished MP4 + upload sidecars. Used by the daily YT-Autopilot (see `/YT_AUTOPILOT.md`).
Brand look is fixed (Karoheft paper, Caveat handwriting, Inter UI font, captions, brand line, Follow/Abo button);
per video you vary: format, accent colour, level, music style, layout of steps, voice tone.

## Pipeline (commands)
```
P=$REPO/projects/ytshort
python3 $P/new_short.py spec.json /home/user/work/<slug>     # work dir + prints the TTS lines
cd /home/user/work/<slug>
python3 fake_vo.py .  &&  ./make.sh preview                   # layout check WITHOUT TTS -> Read sheet.jpg, fix spec, repeat
#   after editing spec.json in the work dir: python3 $P/new_short.py spec.json . (re-generates spec.js / lines.json)
date +%s%3N                                                   # marker, then Speko audio_synthesize ONE LINE PER CALL, SEQUENTIALLY
python3 collect_tts.py . <marker>                             # -> vo/lNN.wav (checks count + speech rate)
./make.sh preview                                             # real timing -> Read sheet.jpg again
./make.sh render                                              # short.mp4 (shorts ~5 min, long ~30-60 min; KEEPSEG=1 resumes)
python3 finalize.py . $REPO/out/<kanal>                       # checks + <title>.mp4 + .txt (+ .jpg thumbnail for long) and sha256 for Drive
```
`make.sh preview` prints JS errors (`ERR`), `WORD? <line> <word>` (word anchor not found in the `say` text), `OVERFLOW` (step doesn't fit),
`STEP?` (unknown step type) – all must be gone before rendering.

## Spec (short)
```json
{
 "slug": "2026-12-05_k1_quiz_4100",            // unique, used as music seed
 "channel": "kanal1" | "kanal2",               // kanal1 = Wurzelwerk.Mathe (de), kanal2 = RootWork Math (en)
 "lang": "de" | "en",
 "format": "falsch" | "trick" | "raetsel" | "mythos" | "quiz" | "alltag",   // sets the pill label
 "level": 1 | 2 | 3,                           // LEICHT/MITTEL/SCHWER (EASY/MEDIUM/HARD) badge
 "accent": "#7B2FF7",                          // pill, kicker, progress bar, accents
 "music": "calm" | "upbeat" | "puzzle",        // own numpy synth music (never foreign music)
 "tone": "...optional TTS instruction override...",
 "title": "YouTube title (may contain = ? ² …, max ~90 chars; ' #Shorts' is appended)",
 "file_title": "plain file name (letters digits spaces ? ! - only)",
 "hook": {"kicker": "FAST ALLE SAGEN 5000", "text": "line 1\nline 2", "size": 100},  // visible on frame 0!
 "lines": ["plain line", {"say": "TTS text, numbers as words", "cap": "caption with digits 4100"}],
 "steps": [ ... see below ... ],
 "pauses": {"6": 1.0},                         // extra seconds after line 6
 "lineGap": 0.3,                               // gap between lines (short default 0.3)
 "description": "2-3 lines, end with a question for comments",
 "hashtags": ["#mathe", "..."],                // 10-14; '#shorts' is added
 "tags": ["...", "..."]                        // 12-20; trimmed to YouTube's 500-char limit
}
```
### Timing `at`
`3` = start of line 3 · `[3, 0.5]` = 0.5 s after line start · `[3, "word"]` = when "word" is spoken (searched in `say`, case-insensitive)
· `[3, "word", 0.2]` · `[3, "end", 0.3]` = after line end · `"start"` = visible from frame 0.

### Step types (all auto-layout top→bottom; a new page starts automatically when space runs out, or with `clear`)
| type | fields | look |
|---|---|---|
| `eq` | `text` (`[3/4]` = fraction, `^2` superscript), `color`, `size` (100), `box`/`mark`/`ring`/`check`/`cross`/`strike` (true or an `at`) | handwritten formula line |
| `big` | like `eq`, size 150, boxed in accent | result |
| `text` | `text`, `size` 62, `color` | wrapped handwriting |
| `emoji` | `text` ("🍕 vs 🍕🍕"), `size` | pop-in |
| `arrow` | `label`, `color` | down arrow |
| `sticky` | `text` (fractions ok), `sub` (Inter, accent), `size`, `color` | yellow note |
| `options` | `items` [3], `correct` (index), `reveal` (`at`) | A/B/C cards, reveal = green + crosses |
| `countdown` | `at` (line), `secs`, `label` | ring timer AFTER that line; VO pause is added automatically |
| `stamp` | `text`, `color`, `size`, `over:true` (just under the hook, persists) | FALSCH!/WRONG! stamp |
| `verdict` | `value` true/false, `over` | WAHR/FALSCH (TRUE/FALSE) stamp |
| `space` | `h` | gap |
| `clear` | – | fade body, start a new page |
Colors: `ink red green blue accent orange purple gray teal pink` or `#hex`.
Examples for all 6 formats: `examples/*.json` (topics there are already used – don't repeat them).

## Spec (long video, `"mode": "long"`)
Same top-level fields plus `sections` instead of `steps`, and `thumb`:
```json
"mode": "long", "lineGap": 1.25,
"thumb": {"lines": ["5 BRUCH-", "FEHLER"], "markLine": 0, "accentLine": 1, "formula": "1/2 + 1/3 = 2/5 ?", "stamp": "FALSCH!", "sub": "…und wie du sie vermeidest"},
"sections": [
  {"at": 0, "badge": "HEUTE", "title": "5 Bruch-Fehler", "chapter": "Intro", "steps": [...]},
  {"at": 18, "type": "cta", "chapter": "Kurze Pause"},             // mid-video Like + Abo (line text must contain 'Like' and 'abonnier'/'subscribe')
  {"at": 28, "type": "end", "chapter": "Zusammenfassung", "summary": ["...", "..."], "times": [[28,"word"], ...],
   "teaser": "Nächstes Video: …", "teaserAt": [29, "nächsten"]}
]
```
- Each section = one notebook page; the camera scrolls to it 0.7 s before line `at`. Overflow continues on an extra page automatically.
- Step types as above plus `list` (`items`, `times`) and `tip` (`text`, `title` default "💡 PROFI-TIPP"); every step may set `col`: `"L"` | `"R"` | `"C"` (default).
- Chapters → YouTube chapter list in the description (≥ 3, first 0:00). `finalize.py` warns if the CTA is not at 45–55 % or the video is < 8:00.
- 8:00 needs about 55–65 lines (≈ 5500 characters) + exercise countdowns; tune `lineGap` (1.0–1.6) after `assemble`.
- `examples/long_de.json` is a structurally complete but SHORTENED example (30 lines ≈ 4:30) – real videos need the full length.

## Files
`engine/` h1.js (Karoheft helpers), fmt.js (short format engine), fmt_long.js (lesson engine + thumbnail), h3.js (frame, captions),
h.html, rscene.js (frame renderer), rt.js (preview frames), dump.js (SFX events), thumb.js, fonts/ (Caveat, OFL).
`assemble.py` VO timeline · `audio.py` SFX + own music + ducking · `make.sh` preview/render · `finalize.py` checks + upload files ·
`collect_tts.py` · `fake_vo.py` · `new_short.py`.
