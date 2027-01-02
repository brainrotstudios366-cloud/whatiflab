# 05 – Episode 1 script: "Into the Sun" (series REAL PLACES)
Channel: **Rendered Reality** – *"The real universe, simulated."* · Head Writer & Fact-Checker · as of 02.01.2027
Narrator: **Puck** (synthetic, energetic, amazed) · Language: English · Format: 16:9 long-form, ~10:40 (narration 1,555 words ≈ 10:22 at 160 wpm + pauses, then a 20-s end screen)
Look: CINE engine (photoreal shaders, Montserrat, glass cards, grain). New shots needed: `SUN` (No. 10 in 04_look), `VENUS`, probe model, Alfvén shell, `LAUNCH`, `LAB` cutaway, `AURORA`.
Sources: every number is listed in section 3 with a link. Unit conversions and comparisons we calculated ourselves are marked **(our calc)**.

---

## 1. Packaging

### 1.1 Title options (≤ 60 characters)
| # | Title | Characters | Why |
|---|---|---|---|
| **A (recommended)** | **We Flew Through the Sun's Atmosphere (Real NASA Path)** | 53 | Real place + "we did it" + proof of realness. The brackets give the second layer (what's real). |
| B | 1,000,000° Outside, 30° Inside: Flying Into the Sun | 51 | The paradox as a number. Strong curiosity gap. Good A/B candidate against A. |
| C | We Simulated the Closest Dive Ever Made Into the Sun | 52 | Series word "simulated" + superlative + real event. |

A/B test: run A against B in YouTube "Test & Compare" (title + thumbnail).
Keywords for the description and tags: "3D simulation", "Parker Solar Probe", "sun's corona" (low competition per 01_trends: "3d simulation" comp. 35).

### 1.2 Thumbnail concept (max. 3 words)
- **Image:** the Parker probe as a dark silhouette at the upper left. Its shield glows white-orange at the front edge. The lower 2/3 of the frame is the Sun's surface (granulation, one prominence loop behind the probe). Cool Navy/Teal behind the probe, hot orange below. That's a strong complementary contrast.
- **Text (2 chips, 3 "words"):** top right, a Coral chip **`1,000,000°`**. Directly below it, a Mint chip **`30°`**, smaller. A thin cyan line connects them, with a small "vs" in light weight. No face and no arrows.
- **Brand stamp:** small "REAL PLACES" small caps + readout frame at the bottom left, the same as the series signature.
- Alternative for the A/B test: a wide shot, with a tiny probe against a gigantic corona filled with streamers. Text: **`WE WENT IN`**.

### 1.3 Premise (one paragraph)
We fly the real path of NASA's Parker Solar Probe from Earth orbit down to its record closest approach, 6.1 million km above the Sun's surface. An on-screen readout replaces the usual clock: **DISTANCE TO SUN · SUNLIGHT × EARTH · TEMPERATURE**. The TEMPERATURE line stays empty until we actually cross into the Sun's atmosphere. Then it snaps to ">1,000,000 °C". At the moment of the twist it splits into three lines (plasma / shield / inside). The journey has 5 real waypoints: the launch, Venus braking, the switchback discovery, crossing the Alfvén surface in 2021, and the Christmas Eve 2024 dive. Each one carries its own "wait, what?" moment. The mid-video twist: nobody knows why the corona is hotter than the surface. The payoff, "What We Found": you can fly through a million degrees and stay at room temperature.

**Readout spec (series signature "Real Places"):** top left, `x=96, y=80`. Small caps labels 24 px (Lab Cyan), values 44 px Montserrat 800 (Ice White; numbers in Amber while they count). The SUNLIGHT values are real inverse-square physics **(our calc, (149.6 / r)², r = distance from the Sun's centre)**. They match NASA/IEEE's "≈ 475–500×" at perihelion.
| Waypoint | DISTANCE TO SUN (surface) | SUNLIGHT | TEMPERATURE |
|---|---|---|---|
| Earth | 148,900,000 km | ×1.0 | — |
| Venus orbit | 107,500,000 km | ×1.9 | — |
| Mercury orbit | 57,200,000 km | ×6.7 | — |
| First passes 2018/19 | 24,000,000 km | ×38 | — |
| Corona entry 2021 | 13,000,000 km | ×119 | SUN'S ATMOSPHERE >1,000,000 °C |
| Pseudostreamer | 10,500,000 km | ×178 | >1,000,000 °C |
| Perihelion 2024 | 6,100,000 km | ×475 | PLASMA >1,000,000 °C · SHIELD ≈1,000 °C · INSIDE ≈30 °C |
Between waypoints the numbers count smoothly (easeInOut). On each waypoint: glass tick + dot pop.

---

## 2. Full script (beats)
Timestamps are calculated at 160 wpm + pauses (sting, chapter cards, silences). After the Puck recording, rebuild the EV table from the word times (`audio_transcribe`, `word_timestamps:true`).
Pattern interrupts are marked `[PI: …]`. Re-hooks: 0:00 · 0:57 (55× Mars) · 1:29 · 2:34 (switchbacks) · 2:58 (crossing) · 3:51 (closest pass) · 4:54 (silence) · 5:04 (paradox) · 5:49 (**mid-twist**) · 7:04 (callback to the clue) · 8:21 (Parker story) · 9:22 (What We Found) – gaps ≤ 80 s.
Subscribe line: **Beat 24, 5:36 (≈ 52 %)**.

**Puck instructions (Speko):** `"Say this like an excited, amazed science creator on a real expedition: fast and punchy in the action parts, slower and softer in chapter 8 (Eugene Parker), dramatic pauses before big numbers. Keep the same voice throughout."` Synthesize the whole script in ONE call. Pronunciation: "Alfvén" = *AHLF-vayn*, "WISPR" = *whisper*, "pseudostreamer" = *SOO-doh-streamer*.

### COLD OPEN

**Beat 01 · 0:00–0:09** (24 words)

- 🎙️ **Narration (Puck):** "Outside this spacecraft, it's over a million degrees. Inside, it's about thirty. And right now, it is flying through the atmosphere of the Sun."
- 🎥 **Visuals / camera:** **Frame 1 = payoff.** `SUN` shader fills lower 2/3, granulation boiling, coronal streamers rising. Extreme close-up on the white rim of the heat shield glowing orange-white, plasma sparks streaking past (additive particles). 0.5 s in: fast orbit move (30°) around the shield rim revealing the probe body in deep blue shadow. 2.39:1 letterbox bars. Micro-shake 2 px.
- 📟 **Readout / on-screen text:** `DISTANCE TO SUN 6,100,000 km` · `SUNLIGHT ×475` · TEMPERATURE splits on the words: `OUTSIDE >1,000,000 °C` (Coral) / `INSIDE ~30 °C` (Mint). Hero line: *Over a million degrees.*
- 🔊 **Sound:** No music. Deep plasma roar + crackle. Sub-drop exactly on "Sun".

**Beat 02 · 0:09–0:19** (24 words)

- 🎙️ **Narration (Puck):** "This is NASA's Parker Solar Probe. The fastest object humans have ever built, and the closest we have ever come to touching a star."
- 🎥 **Visuals / camera:** Slow dolly along the probe silhouette (hexagonal body, white shield disc, two short solar wings tucked behind the shadow line). Solar-wind streaks pass right to left. Lower third: `SPACECRAFT` / Parker Solar Probe · NASA / JHU APL.
- 📟 **Readout / on-screen text:** Readout stays. Lower third.
- 🔊 **Sound:** Shimmer rise, first low synth pad.

**Beat 03 · 0:19–0:34** (32 words)

- 🎙️ **Narration (Puck):** "Today, we ride along. Every number on screen is real. Every kilometre of this path is one it actually flew. From Earth, all the way down into the Sun's atmosphere. Let's go."
- 🎥 **Visuals / camera:** **Scale Jump / rewind:** camera pulls back violently, the Sun shrinks to a dot, probe trail rewinds along the real spiral orbit (top-down ORBIT overlay) to Earth. Ends on `EARTH` shader, probe tiny against Earth's night side. Then 3-s series sting: `RENDERED REALITY` · small caps `REAL PLACES · EPISODE 1`.
- 📟 **Readout / on-screen text:** Distance counter spins UP from 6,100,000 to `148,900,000 km`; `SUNLIGHT ×1.0`; `TEMPERATURE —` (empty, pulsing dash). Hero: *Every number is real.*
- 🔊 **Sound:** Tape-rewind whoosh → sound logo (glass tick + shimmer, 1.2 s).


### CH1 · THE HARDEST TRIP

**Beat 04 · 0:34–0:57** (53 words)

- 🎙️ **Narration (Puck):** "August twelfth, 2018. Cape Canaveral, Florida. Three thirty-one in the morning. A Delta IV Heavy rocket lights up the night, carrying a spacecraft about the size of a small car. Watching from the crowd is a ninety-one-year-old physicist named Eugene Parker. This probe carries his name. Remember him. We'll come back to him."
- 🎥 **Visuals / camera:** Night launch: new `LAUNCH` shot (TERR flat coastline + OCEAN + volumetric plume glow lighting low clouds). Camera low on the beach, tilt up with the rocket. Cut to wide: plume arc over the Atlantic. Lower third `LAUNCH` / Cape Canaveral · 12 Aug 2018 · 3:31 a.m. EDT. Second lower third: `NAMESAKE` / Eugene N. Parker, physicist (text only, no face).
- 📟 **Readout / on-screen text:** `148,900,000 km` · `×1.0` · `—`. Chapter card 2.5 s: `CHAPTER 1` / *The hardest trip*.
- 🔊 **Sound:** Rocket rumble builds, crowd-free ambience (waves). Music: pulse enters.

**Beat 05 · 0:57–1:10** (34 words)

- 🎙️ **Narration (Puck):** "Now, here's the first surprise. The Sun is the hardest place in the solar system to get to. NASA says it takes fifty-five times more energy to reach the Sun than to reach Mars."
- 🎥 **Visuals / camera:** `FIELD` top-down solar system (realistic planet discs). Two paths light up: Earth→Mars (short cyan arc) vs Earth→Sun. Energy bars grow: Mars 1 unit, Sun 55 units (bar shoots off-frame, camera pans to follow = visual joke).
- 📟 **Readout / on-screen text:** Glass card: `ENERGY TO REACH` · **55× Mars** · chip `NASA`.
- 🔊 **Sound:** Bar-grow riser, comedic stop "tok" when bar leaves frame. [PI: number reveal]

**Beat 06 · 1:10–1:29** (50 words)

- 🎙️ **Narration (Puck):** "Why? Because Earth is racing sideways around the Sun at about a hundred and eight thousand kilometres per hour. And so is everything you launch from it. To fall inward, you have to throw that sideways speed away. Parker had to shed about eighty-five thousand kilometres per hour of it."
- 🎥 **Visuals / camera:** Top-down: Earth with a long sideways velocity arrow; probe detaches with the same arrow; arrow shrinks while the probe's path curls inward. Ghost path shows what happens without braking (probe just orbits with Earth).
- 📟 **Readout / on-screen text:** Card 1: `EARTH'S SPEED AROUND THE SUN` · **≈108,000 km/h**. Card 2 (replaces): `SIDEWAYS SPEED TO LOSE` · **≈85,000 km/h** · `NASA`.
- 🔊 **Sound:** Doppler whoosh past camera.

**Beat 07 · 1:29–1:36** (17 words)

- 🎙️ **Narration (Puck):** "No rocket can do that alone. So the plan is sneakier: borrow the brakes from a planet."
- 🎥 **Visuals / camera:** Hard cut: Venus cloud disc rushes into frame from black (Scale Jump).
- 📟 **Readout / on-screen text:** —
- 🔊 **Sound:** Silence 0.6 s, then one bass hit on "planet". [PI: silence]


### CH2 · VENUS, THE BRAKE PEDAL

**Beat 08 · 1:36–1:52** (34 words)

- 🎙️ **Narration (Puck):** "Venus. Seven times, Parker swings past it, and every flyby hands a little of its orbital energy to the planet. Each time, its orbit shrinks, and it falls a little closer to the Sun."
- 🎥 **Visuals / camera:** New `VENUS` shader (variant of `ATMOS`: sulphur-yellow cloud bands, night side faint thermal glow). Probe skims past, camera tracks behind it. Overlay: 7 nested ellipses drawn one after another, each smaller (the real orbit sequence), counter `FLYBY 1/7 … 7/7`.
- 📟 **Readout / on-screen text:** `DISTANCE TO SUN 107,500,000 km` · `SUNLIGHT ×1.9` · `—`. Chapter card `CHAPTER 2` / *Venus, the brake pedal*.
- 🔊 **Sound:** 7 soft "whum" passes, rising in pitch.

**Beat 09 · 1:52–2:06** (36 words)

- 🎙️ **Narration (Puck):** "And on one of those flybys, the probe looked back and saw something nobody had seen in full before: a ring of dust, stretched all the way around Venus's orbit. A ghost ring, circling the Sun."
- 🎥 **Visuals / camera:** WISPR-style grayscale look (our render, film grain up): faint dust band arcing across the starfield. Then pull out to 3/4 view: a faint dusty torus along Venus's orbit around the Sun.
- 📟 **Readout / on-screen text:** Card: `DISCOVERED` · *Venus's dust ring, first complete view* · `NASA · 2021`.
- 🔊 **Sound:** Airy choir pad, very quiet. [PI: perspective flip]

**Beat 10 · 2:06–2:13** (19 words)

- 🎙️ **Narration (Puck):** "Past Mercury's orbit now. Sunlight here is already almost seven times stronger than on Earth. And we've barely started."
- 🎥 **Visuals / camera:** Fast fly-by of Mercury's orbit line (Mercury itself small, far). Shield begins to glow faintly warmer in the shader (emissive ramp).
- 📟 **Readout / on-screen text:** `57,200,000 km` · `SUNLIGHT ×6.7` (count-up, Amber) · `—`.
- 🔊 **Sound:** Tick on readout change.


### CH3 · THE WIND THAT FLIPS

**Beat 11 · 2:13–2:34** (49 words)

- 🎙️ **Narration (Puck):** "Twenty-four million kilometres. This is where Parker's very first passes took it, back in 2018 and 2019. And right away, it found something strange in the solar wind, the stream of charged particles the Sun blasts into space at more than one and a half million kilometres per hour."
- 🎥 **Visuals / camera:** `SUN` shader now large (disc ~25 % of frame), solar wind as streaming particle lines flowing outward past the camera (parallax, 3 layers).
- 📟 **Readout / on-screen text:** `24,000,000 km` · `SUNLIGHT ×38` · `—`. Chapter card `CHAPTER 3` / *The wind that flips*. Card: `SOLAR WIND` · **>1.6 million km/h** · `NASA`.
- 🔊 **Sound:** Constant wind hiss, music tempo up.

**Beat 12 · 2:34–2:51** (43 words)

- 🎙️ **Narration (Puck):** "But the magnetic field kept flipping. For a few seconds, or a few minutes, it would whip back on itself until it pointed almost straight back at the Sun. Then snap back. Scientists call them switchbacks. And they weren't rare. They were everywhere."
- 🎥 **Visuals / camera:** A glowing cyan magnetic field line runs from the Sun past the probe; S-shaped kinks travel outward along it and whip through the probe. On each kink the whole readout glitches (1-frame offset) and the camera jolts.
- 📟 **Readout / on-screen text:** Hero line: *Switchbacks.* Card: `FIELD FLIPS LAST` · **seconds to minutes** · `NASA · 2019`.
- 🔊 **Sound:** Sharp "zip" + reverse-cymbal on every flip (4×). [PI: glitch]

**Beat 13 · 2:51–2:58** (18 words)

- 🎙️ **Narration (Puck):** "Hold that thought. Those zig-zags turn out to be one of the biggest clues in this whole story."
- 🎥 **Visuals / camera:** Freeze on one kink, it shrinks into a small icon that parks in the top-right corner (it returns in Ch. 7).
- 📟 **Readout / on-screen text:** Small caps `CLUE #1` under the icon.
- 🔊 **Sound:** Music dips, single pluck.


### CH4 · CROSSING THE LINE

**Beat 14 · 2:58–3:20** (50 words)

- 🎙️ **Narration (Puck):** "April twenty-eighth, 2021. Thirteen million kilometres from the surface. On this pass, Parker crosses an invisible boundary called the Alfvén critical surface. Outside it, solar material breaks free and streams away as wind. Inside it, the Sun's magnetic field is still in charge. Inside it, you're in the Sun's atmosphere."
- 🎥 **Visuals / camera:** **Big set piece #1.** A translucent, faintly iridescent shell around the Sun (noise-displaced sphere with spikes and valleys). Camera rides just behind the probe toward it, slow-motion as the shield touches the surface — white flash (POOF-style) — inside, colours warm, streamers tower around us.
- 📟 **Readout / on-screen text:** `13,000,000 km` · `SUNLIGHT ×119`. **TEMPERATURE snaps on** at "atmosphere": `SUN'S ATMOSPHERE >1,000,000 °C` (Coral). Chapter card `CHAPTER 4` / *Crossing the line*.
- 🔊 **Sound:** Rising riser → 0.4 s silence → whoomph + shimmer on contact. [PI: POOF]

**Beat 15 · 3:20–3:34** (38 words)

- 🎙️ **Narration (Puck):** "For the first time ever, a spacecraft had touched the Sun. And that boundary? It isn't a smooth bubble. Parker found it's wrinkled, with spikes and valleys. Out here, even the space dust is starting to thin out."
- 🎥 **Visuals / camera:** Pull-back reveals the wrinkled shell shape from outside, probe path threading through a spike. Dust motes in foreground fade in density.
- 📟 **Readout / on-screen text:** Hero: *We touched the Sun.* Card: `FIRST ENTRY INTO THE CORONA` · **28 Apr 2021** · `NASA / APL`.
- 🔊 **Sound:** Warm chord.

**Beat 16 · 3:34–3:51** (43 words)

- 🎙️ **Narration (Puck):** "Then, a little deeper, around ten and a half million kilometres out, it flew into a giant structure called a pseudostreamer. Suddenly, everything went calm. The particles slowed down. The switchbacks faded. Scientists compared it to flying into the eye of a storm."
- 🎥 **Visuals / camera:** Towering eclipse-like streamer arch (volumetric glow) swallows the camera. Inside: particle streaks slow to 20 % speed, camera drift slows, colours desaturate slightly.
- 📟 **Readout / on-screen text:** `10,500,000 km` · `SUNLIGHT ×178` · `>1,000,000 °C`. Lower third `STRUCTURE` / pseudostreamer.
- 🔊 **Sound:** All music + wind drop out for 2 s (only soft room tone) — then back in. [PI: silence]


### CH5 · THE CLOSEST PASS

**Beat 17 · 3:51–4:05** (30 words)

- 🎙️ **Narration (Puck):** "Christmas Eve, 2024. After its seventh and final Venus flyby, Parker dives to six point one million kilometres above the surface. Closer to the Sun than any human-made object, ever."
- 🎥 **Visuals / camera:** **Big set piece #2.** `SUN` shader fills 80 % of frame: granulation, spicule fringe at the limb, loops and a prominence arch. Probe enters frame from top-left, shield facing the Sun, glowing.
- 📟 **Readout / on-screen text:** `6,100,000 km` (Amber count-down) · `SUNLIGHT ×475` · `>1,000,000 °C`. Chapter card `CHAPTER 5` / *The closest pass*.
- 🔊 **Sound:** Full music hit, choir swell.

**Beat 18 · 4:05–4:15** (26 words)

- 🎙️ **Narration (Puck):** "To picture that: if the distance from Earth to the Sun were a hundred-metre sprint track, Parker would be just four metres from the finish line."
- 🎥 **Visuals / camera:** Abstract glass track (LAB look) 100 m, Earth at start, Sun at finish; a glowing marker slides to 96 m.
- 📟 **Readout / on-screen text:** Comparison card: `EARTH → SUN = 100 m` · **Parker: 4 m from the finish** · chip `our calc (6.1 / 148.9 million km)`.
- 🔊 **Sound:** Footstep ticks, whistle blip at the marker.

**Beat 19 · 4:15–4:29** (36 words)

- 🎙️ **Narration (Puck):** "And it's moving at six hundred and ninety-two thousand kilometres per hour. That's almost two hundred kilometres every single second. At that speed, you could cross from London to New York in about half a minute."
- 🎥 **Visuals / camera:** Probe streaks past camera (motion blur). Inset: Earth globe (EARTH shader) with a cyan streak London→New York timed to a 29-s stopwatch compressed into 2 s.
- 📟 **Readout / on-screen text:** Card: `TOP SPEED` · **692,000 km/h** · `NASA / APL`. Sub: *≈192 km every second*.
- 🔊 **Sound:** Jet-pass whoosh, stopwatch tick.

**Beat 20 · 4:29–4:54** (65 words)

- 🎙️ **Narration (Puck):** "Sunlight here is around four hundred and seventy-five times stronger than on Earth. And nobody can help. A radio signal takes about eight minutes to reach home, far too slow to react. So Parker flies itself. Sensors along the edge of its shadow watch for sunlight sneaking past the shield. If they see any, the probe turns itself back into the shade. No humans involved."
- 🎥 **Visuals / camera:** POV at the shield rim: tiny sensors glint; a thin blade of sunlight creeps over the edge onto the body — sensor flashes cyan — probe rotates a few degrees, shadow snaps back. Then wide: probe tiny against the Sun.
- 📟 **Readout / on-screen text:** Card: `SIGNAL DELAY TO EARTH` · **≈8 min** · `NASA`.
- 🔊 **Sound:** Sensor beep, servo whirr.

**Beat 21 · 4:54–5:04** (21 words)

- 🎙️ **Narration (Puck):** "Then: silence. For days, mission control hears nothing. Until, late on December twenty-sixth, a single beacon tone arrives. Parker is alive."
- 🎥 **Visuals / camera:** Dark glass card with a flat cyan line (no people, no real control room) — holds — one pulse spike. Cut back to the probe emerging from behind the Sun's limb.
- 📟 **Readout / on-screen text:** Small caps `26 DEC 2024 · BEACON RECEIVED` (Mint).
- 🔊 **Sound:** 1.5 s total silence, one clean beep, warm chord. [PI: silence]


### CH6 · THE PARADOX

**Beat 22 · 5:04–5:11** (18 words)

- 🎙️ **Narration (Puck):** "But wait. Look at that readout again. Over a million degrees outside. So why isn't Parker a puddle?"
- 🎥 **Visuals / camera:** Freeze-frame. Readout zooms to fill the screen; the `>1,000,000 °C` pulses Coral.
- 📟 **Readout / on-screen text:** "Wait…" card: *Wait… that can't be right.*
- 🔊 **Sound:** Record-scratch-style tape stop. [PI: wait card]

**Beat 23 · 5:11–5:36** (67 words)

- 🎙️ **Narration (Puck):** "Because temperature and heat are not the same thing. Temperature is how fast particles are moving. Heat is how much energy they actually hand over to you. And the corona is incredibly thin. The particles are blazing fast, but there are so few of them that they barely touch the probe. It's like a hot oven. The air inside won't burn you instantly. The metal tray will."
- 🎥 **Visuals / camera:** `LAB` macro: sparse glowing particles zip across a dark void; only a rare one strikes the shield (tiny spark). Then cut to a photoreal oven interior (new simple shot): shimmering air vs glowing tray.
- 📟 **Readout / on-screen text:** Split cards: `TEMPERATURE` = *how fast particles move* / `HEAT` = *how much energy they transfer* · `NASA`.
- 🔊 **Sound:** Each particle hit = tiny "tink".

**Beat 24 · 5:36–5:49** (32 words)

- 🎙️ **Narration (Puck):** "That's what this channel is about. Real places, real numbers, rendered so you can actually see them. If you want to keep flying with us, subscribe. Now, let's look at that shield."
- 🎥 **Visuals / camera:** Subtle: small cyan glass pill `SUBSCRIBE` slides in bottom-right for 4 s, a spark travels along the readout to it. No big animation.
- 📟 **Readout / on-screen text:** —
- 🔊 **Sound:** Soft chime.

**Beat 25 · 5:49–6:14** (67 words)

- 🎙️ **Narration (Puck):** "What really heats Parker is sunlight. So its shield takes the blast: about eleven and a half centimetres of carbon foam between two carbon plates, with a white ceramic coat on the front. It was built to handle around fourteen hundred degrees. At closest approach, NASA expected the front to reach roughly a thousand. And just behind it? About thirty degrees. Room temperature. Inside the Sun's atmosphere."
- 🎥 **Visuals / camera:** Cutaway of the shield (exploded view, glass-card style): carbon plate / foam / carbon plate / white coat, with labels. Heat colour map: front white-hot → back cool blue → spacecraft body green.
- 📟 **Readout / on-screen text:** **Readout splits into three lines (signature moment):** `PLASMA >1,000,000 °C` · `SHIELD ≈1,000 °C` · `INSIDE ≈30 °C`. Card: `SHIELD` · **11.5 cm** · *built for ≈1,400 °C* · `NASA / APL`.
- 🔊 **Sound:** Three ascending ticks as the readout splits.

**Beat 26 · 6:14–6:40** (67 words)

- 🎙️ **Narration (Puck):** "But that million-degree number hides the biggest mystery in this whole video. The surface of the Sun, the part you can see, is about five and a half thousand degrees. The corona above it is hundreds of times hotter. Which makes no sense. It's like walking away from a campfire, and getting hotter. Nobody knows for sure why. It's one of the biggest unsolved questions in astrophysics."
- 🎥 **Visuals / camera:** **Mid-video twist.** Camera rises from the surface (5,500 °C label pinned to granulation) up into the corona (1,000,000 °C label). Then a campfire at night on a beach (TERR + fire particles): a silhouetted walker steps away and a thermometer overlay goes UP.
- 📟 **Readout / on-screen text:** Cards: `SURFACE` **≈5,500 °C** → `CORONA` **>1,000,000 °C**. Hero: *~~Hotter~~ further away = hotter?* Small caps `UNSOLVED`.
- 🔊 **Sound:** Music drops to a single low drone; reverse swell into the reveal. [PI: mythos vs fact]

**Beat 27 · 6:40–7:04** (63 words)

- 🎙️ **Narration (Puck):** "There are two main suspects. Suspect one: waves. The Sun's boiling surface shakes its magnetic field, sending waves up into the corona that pour energy into the particles. Suspect two: nanoflares. A constant crackle of tiny explosions, where tangled magnetic fields snap and reconnect, heating the atmosphere from below. It might be both. And that's exactly why Parker had to go in person."
- 🎥 **Visuals / camera:** Two glass case-files slide in: `SUSPECT 1 · WAVES` (field lines ripple upward from granulation) / `SUSPECT 2 · NANOFLARES` (hundreds of pin-prick flashes across the surface). End: both cards overlap with `BOTH?`.
- 📟 **Readout / on-screen text:** Cards as described · chip `NASA`.
- 🔊 **Sound:** Bassy "case file" thunks; crackle SFX for nanoflares.


### CH7 · WHERE THE WIND IS BORN

**Beat 28 · 7:04–7:27** (53 words)

- 🎙️ **Narration (Puck):** "Remember those switchbacks? Here's where they come back. Parker's data showed they arrive in patches that line up with giant magnetic funnels at the Sun's surface, between huge boiling cells of plasma called supergranules. Some of these funnels are up to about twenty-nine thousand kilometres across. More than twice the width of Earth."
- 🎥 **Visuals / camera:** The parked switchback icon flies back to centre (callback). Dive down to the surface: granulation → supergranule network (larger cells) → bouquets of cyan field lines rising from the cell edges. Earth disc placed next to one funnel for scale.
- 📟 **Readout / on-screen text:** `CLUE #1` returns. Card: `FUNNEL WIDTH` · **up to ≈29,000 km** · *>2× Earth* · `Nature 2023`. Chapter card `CHAPTER 7` / *Where the wind is born*.
- 🔊 **Sound:** Callback pluck (same as B13).

**Beat 29 · 7:27–7:47** (53 words)

- 🎙️ **Narration (Puck):** "In 2023, scientists reported that inside coronal holes, fast solar wind seems to spring from exactly these funnels, where magnetic fields snap, reconnect, and fling particles out into space. Then, in 2024, another study found that the energy carried by switchbacks looks like enough to heat and speed up the fastest solar wind."
- 🎥 **Visuals / camera:** Coronal hole as a darker region of the `SUN` shader; jets spray out of funnel tops; switchback kinks ride outward on the streams.
- 📟 **Readout / on-screen text:** Card 1: `FAST WIND SOURCE` · *funnels in coronal holes* · `Bale et al., Nature 2023`. Card 2: `SWITCHBACKS` · *enough energy to power fast wind* · `Rivera et al., Science 2024`.
- 🔊 **Sound:** Snap/crack on reconnection, rising whoosh.

**Beat 30 · 7:47–8:02** (39 words)

- 🎙️ **Narration (Puck):** "So the wind that sweeps past Earth, the wind behind the northern lights, gets some of its push right here, from magnetic whiplash. It doesn't close the case on the corona. But it's a big piece of the puzzle."
- 🎥 **Visuals / camera:** Follow one jet all the way out (Scale Jump) → `AURORA` curtain over a fjord at night (TERR + AURORA).
- 📟 **Readout / on-screen text:** Hero: *Born in a funnel. Ends as an aurora.*
- 🔊 **Sound:** Music opens up, gentle.

**Beat 31 · 8:02–8:21** (50 words)

- 🎙️ **Narration (Puck):** "And Parker didn't just measure. It took pictures. On its closest passes, its camera, WISPR, captured the closest images ever taken of the Sun's atmosphere: the heliospheric current sheet, where the Sun's magnetic field flips direction, and several coronal mass ejections colliding, seen in high resolution for the first time."
- 🎥 **Visuals / camera:** Optional: real NASA/APL/NRL WISPR clip (NASA media is generally free to use, add credit on screen). Otherwise our grayscale recreation: fan of streamers, a bright ribbon (current sheet), two CME bubbles merging.
- 📟 **Readout / on-screen text:** Credit chip `Imagery: NASA/JHUAPL/NRL` if real footage is used. Card: `CLOSEST IMAGES EVER` · `NASA · 2025`.
- 🔊 **Sound:** Camera-shutter clicks ×3.


### CH8 · THE MAN WHO WAS TOLD HE WAS WRONG

**Beat 32 · 8:21–8:44** (54 words)

- 🎙️ **Narration (Puck):** "Now, remember Eugene Parker? In the 1950s, he predicted that the Sun doesn't just shine. It blows. A constant wind of particles, streaming out in every direction. When he submitted the paper, a reviewer called it utter nonsense. The journal's editor couldn't find a single mistake in the maths, so he published it anyway."
- 🎥 **Visuals / camera:** Quiet chapter. Slow push on a sheet of paper in a dark study (LAB look) with handwritten-looking equations (generic, not a real manuscript); the word `NONSENSE` stamped, then crossed out in cyan.
- 📟 **Readout / on-screen text:** Chapter card `CHAPTER 8` / *The man who was told he was wrong*. Card: `SOLAR WIND PREDICTED` · **1958** · `NASA`.
- 🔊 **Sound:** Piano-like pad, stamp thud.

**Beat 33 · 8:44–9:05** (55 words)

- 🎙️ **Narration (Puck):** "Four years later, a NASA spacecraft on its way to Venus flew through a steady stream of particles from the Sun. The wind was real. Sixty years after his paper, Parker watched a probe with his name on it head into that wind. He died in 2022, at ninety-four. His probe is still out there."
- 🎥 **Visuals / camera:** Mariner-2-style silhouette crosses a particle stream (generic 1960s probe shape). Match cut: its silhouette → Parker Solar Probe silhouette against the Sun. Hold.
- 📟 **Readout / on-screen text:** Small caps `EUGENE N. PARKER · 1927–2022`.
- 🔊 **Sound:** Music resolves, warm.


### CH9 · STILL FLYING

**Beat 34 · 9:05–9:22** (43 words)

- 🎙️ **Narration (Puck):** "In fact, on December first, 2026, Parker completed its thirtieth close approach to the Sun, its ninth at that record distance. NASA has extended the mission through 2029, so it can keep watching as the Sun calms down after its most active years."
- 🎥 **Visuals / camera:** Top-down orbit overlay: the current tight orbit loops repeat, counter ticks up to 30. Sun activity dial drifts from HIGH to LOWER.
- 📟 **Readout / on-screen text:** `PERIHELION 30 ✓` · `MISSION EXTENDED → 2029` · `NASA`.
- 🔊 **Sound:** Counter ticks.


### WHAT WE FOUND

**Beat 35 · 9:22–9:27** (11 words)

- 🎙️ **Narration (Puck):** "So, what did we find on the way down? Three things."
- 🎥 **Visuals / camera:** Full-frame `NEB` background, readout shrinks to a glass panel on the left.
- 📟 **Readout / on-screen text:** Title card `WHAT WE FOUND`.
- 🔊 **Sound:** Sound logo.

**Beat 36 · 9:27–9:36** (22 words)

- 🎙️ **Narration (Puck):** "Number three. To reach the Sun, you don't speed up. You have to slow down, and you need a planet to help."
- 🎥 **Visuals / camera:** Quick recap shot: Venus flyby + shrinking ellipses.
- 📟 **Readout / on-screen text:** `#3 · SLOW DOWN TO FALL IN`.
- 🔊 **Sound:** Tick.

**Beat 37 · 9:36–9:49** (33 words)

- 🎙️ **Narration (Puck):** "Number two. The Sun's atmosphere doesn't end at the glowing disc you see. In places, it reaches out more than thirteen million kilometres, and its edge is wrinkled. We've flown right through it."
- 🎥 **Visuals / camera:** Recap: wrinkled Alfvén shell with probe threading it.
- 📟 **Readout / on-screen text:** `#2 · THE SUN'S ATMOSPHERE REACHES >13 MILLION km`.
- 🔊 **Sound:** Tick.

**Beat 38 · 9:49–10:09** (53 words)

- 🎙️ **Narration (Puck):** "And number one, the most surprising fact of all. You can fly through more than a million degrees and stay at room temperature. Because what burns you isn't how hot something is. It's how much of that heat actually reaches you. Parker is the proof, and it's flying around a star right now."
- 🎥 **Visuals / camera:** Return to the cold-open framing (book-end): shield rim, Sun below, readout in full three-line split. Slow pull-out until the probe is a speck against the Sun.
- 📟 **Readout / on-screen text:** `#1` · `PLASMA >1,000,000 °C` · `INSIDE ≈30 °C`.
- 🔊 **Sound:** Full theme, then fade.


### TEASER + END SCREEN

**Beat 39 · 10:09–10:22** (33 words)

- 🎙️ **Narration (Puck):** "Next time, we leave the Sun and come home, to a question that sounds simple but isn't. What if the Moon disappeared for five seconds? Spoiler: the oceans would notice. See you there."
- 🎥 **Visuals / camera:** Sun fades to `MOON` shot over `OCEAN`; at "disappeared" the Moon POOFs (white flash + grey dust shards). 20-s end screen: left video slot (next episode), right subscribe circle, readout reduced to `NEXT: EARTH · 384,400 km TO THE MOON`.
- 📟 **Readout / on-screen text:** Small caps `NEXT · WHAT IF` / Hero *What if the Moon disappeared for 5 seconds?*
- 🔊 **Sound:** POOF whumpf + 200 ms silence, then outro theme.


**End screen · 10:22–10:42** (20 s, no narration): next-episode slot left, subscribe circle right, outro theme, readout `NEXT: EARTH–MOON · 384,400 km`.

---

## 3. Fact sheet (every number/claim → source)
Conversions mi→km and °F→°C are **(our calc)** (1 mi = 1.609 km; °C = (°F−32)/1.8).

| # | Claim in the script | Value used | Source | Note / hedge |
|---|---|---|---|---|
| 1 | Closest approach Christmas Eve 2024, 3.8 million miles above the surface | 24 Dec 2024 · **6.1 million km** | [NASA: Parker makes history with closest pass](https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-makes-history-with-closest-pass-to-Sun) · [JHU APL release](https://www.jhuapl.edu/news/news-releases/241227-parker-closest-approach) | APL gives "about 6.1 million km" directly. |
| 2 | Speed 430,000 mph = fastest human-made object | **692,000 km/h** ≈ 192 km/s | [JHU APL](https://www.jhuapl.edu/news/news-releases/241227-parker-closest-approach) · [NASA launch release](https://www.nasa.gov/news-release/nasa-ula-launch-parker-solar-probe-on-historic-journey-to-touch-sun/) | km/s = our calc. |
| 3 | London→New York in about half a minute | ≈ 29 s | our calc: ~5,570 km great-circle ÷ 192 km/s | Said as "about half a minute". |
| 4 | Earth→Sun as a 100-m track → Parker 4 m from the finish | 4.1 % | our calc: 6.1 / 148.9 million km | NASA's own analogy is a football field, 4 yards ([NASA](https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-makes-history-with-closest-pass-to-Sun)). |
| 5 | Sunlight ≈ 475× stronger than at Earth | ×475 | [IEEE Spectrum](https://spectrum.ieee.org/how-the-parker-solar-probe-survives-close-encounters-with-the-sun) ("almost 500 times", ~650 kW/m²) + our inverse-square calc (476×) | Said as "around 475 times". |
| 6 | Launch 12 Aug 2018, 3:31 a.m. EDT, Cape Canaveral, Delta IV Heavy, size of a small car | – | [NASA launch release](https://www.nasa.gov/news-release/nasa-ula-launch-parker-solar-probe-on-historic-journey-to-touch-sun/) | |
| 7 | Eugene Parker watched the launch in person; first NASA mission named after a living researcher; age 91 at launch | – | [UChicago News](https://news.uchicago.edu/story/eugene-parker-legendary-figure-solar-science-and-namesake-parker-solar-probe-1927-2022) · [NASA launch release](https://www.nasa.gov/news-release/nasa-ula-launch-parker-solar-probe-on-historic-journey-to-touch-sun/) | Age: born 1927, launch 2018 → 91 (our calc; UChicago gives 1927–2022). |
| 8 | 55× more energy to reach the Sun than Mars | 55× | [NASA: It's surprisingly hard to go to the Sun](https://www.nasa.gov/solar-system/its-surprisingly-hard-to-go-to-the-sun/) | |
| 9 | Earth moves ~67,000 mph sideways; Parker must drop ~53,000 mph | **≈108,000 km/h / ≈85,000 km/h** | same NASA page | our conversion. |
| 10 | 7 Venus gravity assists; last one 6 Nov 2024 | 7 | [NASA closest-pass article](https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-makes-history-with-closest-pass-to-Sun) · [NASA "hard to go to the Sun"](https://www.nasa.gov/solar-system/its-surprisingly-hard-to-go-to-the-sun/) | "hands energy to the planet" = simplified. |
| 11 | First complete view of Venus's orbital dust ring | images 25 Aug 2019, publ. 2021 | [NASA: Venus orbital dust ring](https://www.nasa.gov/solar-system/nasas-parker-solar-probe-sees-venus-orbital-dust-ring-in-1st-complete-view) | |
| 12 | Dust starts to thin out (~7 million mi ≈ 11 million km) | – | [NASA: First Parker results (2019)](https://www.nasa.gov/news-release/first-nasa-parker-solar-probe-results-reveal-surprising-details-about-our-sun/) | A truly dust-free zone only expected at ~2–3 million mi, so we say only "starting to thin out". |
| 13 | First passes ~15 million mi (≈24 million km); switchbacks found 2019 | ≈24 million km | [NASA launch release](https://www.nasa.gov/news-release/nasa-ula-launch-parker-solar-probe-on-historic-journey-to-touch-sun/) (first perihelion "as close as 15 million miles") · [NASA 2021](https://www.nasa.gov/missions/parker-solar-probe/nasa-enters-the-solar-atmosphere-for-the-first-time-bringing-new-discoveries/) (switchbacks 2019 at 34 solar radii) | |
| 14 | Switchbacks: field flips for seconds to minutes, points almost straight back at the Sun; common, not rare | – | [NASA 2019 results](https://www.nasa.gov/news-release/first-nasa-parker-solar-probe-results-reveal-surprising-details-about-our-sun/) · [NASA 2021](https://www.nasa.gov/missions/parker-solar-probe/nasa-enters-the-solar-atmosphere-for-the-first-time-bringing-new-discoveries/) | |
| 15 | Solar wind > 1 million mph | **> 1.6 million km/h** | [NASA: closest-ever images (2025)](https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-snaps-closest-ever-images-to-sun/) | We say "more than one and a half million km/h". |
| 16 | Corona entry 28 Apr 2021 at 18.8 solar radii (~8.1 million mi ≈ 13 million km); Alfvén critical surface = where the wind breaks free; "touched the Sun" | 13 million km | [NASA: Enters the solar atmosphere](https://www.nasa.gov/missions/parker-solar-probe/nasa-enters-the-solar-atmosphere-for-the-first-time-bringing-new-discoveries/) · [JHU Hub](https://hub.jhu.edu/2021/12/15/parker-solar-probe-touches-the-sun/) | |
| 17 | Alfvén surface is wrinkled ("spikes and valleys") | – | same NASA 2021 page | |
| 18 | Pseudostreamer just under 15 solar radii (~6.5 million mi ≈ 10.5 million km); calm, "eye of a storm" | 10.5 million km | same NASA 2021 page | |
| 19 | Corona > 1 million °F; NASA also says "upward of 2 million °F", ~200× hotter than the surface; 2018 release "more than 300 times" | **> 1,000,000 °C** (2 million °F ≈ 1.1 million °C) | [NASA: Curious case of the hot corona](https://www.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-and-the-curious-case-of-the-hot-corona) · [NASA "Why won't it melt"](https://www.nasa.gov/science-research/heliophysics/traveling-to-the-sun-why-wont-parker-solar-probe-melt/) | ⚠️ ">1 million °C" holds for the hot corona ("upward of 2 million °F"). NASA's plain minimum figure is ">1 million °F". In the script we therefore say "over a million degrees" without a unit and "hundreds of times hotter". |
| 20 | Sun's visible surface ≈ 10,000 °F | **≈ 5,500 °C** | [NASA hot corona](https://www.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-and-the-curious-case-of-the-hot-corona) | |
| 21 | Temperature = particle speed, heat = energy transferred; space/corona mostly empty | – | [NASA "Why won't Parker melt"](https://www.nasa.gov/science-research/heliophysics/traveling-to-the-sun-why-wont-parker-solar-probe-melt/) | The oven analogy is ours (everyday physics). |
| 22 | Shield: 4.5 in (≈11.5 cm) carbon foam between two carbon plates, white ceramic coat, 8 ft (2.4 m) wide | 11.5 cm | same NASA page | |
| 23 | Shield built for ≈2,500–2,600 °F (≈1,400 °C); expected ≈1,800 °F (≈980 °C) at the 2024 approach; tested to 3,000 °F | "built for ~1,400 °C", "roughly a thousand" | [NASA "Why won't it melt" (2018)](https://www.nasa.gov/science-research/heliophysics/traveling-to-the-sun-why-wont-parker-solar-probe-melt/) · [NASA 2024](https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-makes-history-with-closest-pass-to-Sun) · [APL 2024](https://www.jhuapl.edu/news/news-releases/241227-parker-closest-approach) | ⚠️ Correction to the briefing: "~1,400 °C" is the **design/max value**. NASA only *expected* ~980 °C at the approach, so the readout says `SHIELD ≈1,000 °C`. |
| 24 | Behind the shield ≈ 85 °F | **≈ 30 °C** | [NASA "Why won't it melt"](https://www.nasa.gov/science-research/heliophysics/traveling-to-the-sun-why-wont-parker-solar-probe-melt/) | |
| 25 | Signal to Earth ≈ 8 min; shadow-edge light sensors, onboard computer corrects attitude without humans | – | same NASA page | "turns itself back into the shade" = simplified. |
| 26 | Beacon tone late on 26 Dec 2024 | – | [NASA](https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-makes-history-with-closest-pass-to-Sun) · [APL](https://www.jhuapl.edu/news/news-releases/241227-parker-closest-approach) | "For days" = ~2.5 days of silence. |
| 27 | Coronal heating unsolved; suspects: Alfvén waves and nanoflares (magnetic reconnection), possibly both | – | [NASA hot corona](https://www.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-and-the-curious-case-of-the-hot-corona) | Hedged: "nobody knows for sure", "might be both". |
| 28 | Switchbacks in patches that line up with magnetic funnels between supergranules (2021) | – | [NASA 2021](https://www.nasa.gov/missions/parker-solar-probe/nasa-enters-the-solar-atmosphere-for-the-first-time-bringing-new-discoveries/) | NASA: how switchbacks form is not confirmed. |
| 29 | Funnels up to 18,000 mi across; fast wind from coronal holes via reconnection in funnels (Bale et al., *Nature*, June 2023) | **up to ≈29,000 km, >2× Earth** | [UC Berkeley Physics](https://physics.berkeley.edu/node/2017) · [Paper (Princeton record)](https://collaborate.princeton.edu/en/publications/interchange-reconnection-as-the-source-of-the-fast-solar-wind-wit/) | Earth's diameter 12,742 km → 2.3× (our calc). Hedged: "seems to spring". |
| 30 | Switchbacks carry enough energy to heat + accelerate the fast solar wind (Rivera et al., *Science*, 30 Aug 2024) | – | [NASA/ESA 2024](https://science.nasa.gov/science-research/heliophysics/nasa-esa-missions-help-scientists-uncover-how-solar-wind-gets-energy/) | Hedged: "looks like enough". NOT the solution to coronal heating; the script says so explicitly. |
| 31 | WISPR: closest images ever; heliospheric current sheet; colliding CMEs in high resolution for the first time (publ. July 2025, from the Dec 2024 pass) | – | [NASA: Closest-ever images](https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-snaps-closest-ever-images-to-sun/) · [JHU Hub 2025](https://hub.jhu.edu/2025/07/15/sun-images-parker-solar-probe) | If real footage is used: credit NASA/JHUAPL/NRL. |
| 32 | Parker predicted the solar wind in 1958; reviewer: "utter nonsense"; editor (Chandrasekhar) found no mistake and published | – | [NASA launch release](https://www.nasa.gov/news-release/nasa-ula-launch-parker-solar-probe-on-historic-journey-to-touch-sun/) (1958) · [UChicago](https://news.uchicago.edu/story/eugene-parker-legendary-figure-solar-science-and-namesake-parker-solar-probe-1927-2022) | "in the 1950s" in the script = safe. |
| 33 | Mariner 2 (1962) measured a constant particle stream on the way to Venus | "four years later" | [UChicago](https://news.uchicago.edu/story/eugene-parker-legendary-figure-solar-science-and-namesake-parker-solar-probe-1927-2022) | |
| 34 | Parker died 15 Mar 2022, aged 94 | – | [UChicago](https://news.uchicago.edu/story/eugene-parker-legendary-figure-solar-science-and-namesake-parker-solar-probe-1927-2022) · [PBS](https://www.pbs.org/newshour/science/physicist-eugene-parker-namesake-of-nasa-probe-dies-at-94) | |
| 35 | 30th close approach on 1 Dec 2026, 9th at 3.8 million mi; mission extended through 2029, into the declining phase of solar activity | – | [NASA blog 09.12.2026](https://science.nasa.gov/blogs/parker-solar-probe/2026/12/09/nasas-parker-solar-probe-marks-30th-solar-encounter/) · [NASA SVS extended mission](https://svs.gsfc.nasa.gov/5534) | Check for a newer encounter before upload. |
| 36 | Distances of the waypoints Venus/Mercury orbit | 107.5 / 57.2 million km | our calc: mean orbital radius (108.2 / 57.9 million km, NASA Planetary Fact Sheets) minus the Sun's radius (0.696 million km) | Orbits are elliptical, so the readout shows "≈". |

**Deliberately NOT used (too uncertain or not verified):** the exact number of particles per cm³ in the corona; "dust-free zone reached"; "the shield glows at 1,400 °C at the approach"; "millions of nanoflares per second"; claims that the switchbacks "solve" coronal heating.

---

## 4. Three Shorts (9:16, native vertical render, 30–45 s, own recording)
Rules from 04_look: frame 0 = payoff, text hook ≤ 7 words, captions word by word in the zone y 560–1000, readout at y 1420/1470, no chart music (Content ID), loop ending with no "follow" sentence, related video = episode 1.

### Short A – "A Million Degrees, Room Temperature" (≈ 40 s, post on release day)
| Time | Narration (Puck) | Image | On-screen text |
|---|---|---|---|
| 0.0–1.0 | "Over a million degrees outside." | Frame 0: glowing shield rim, Sun below, plasma sparks; camera already moving | Hook: **1,000,000° outside.** |
| 1.0–3.5 | "About thirty degrees inside." | Whip pan to the probe body in shadow | **30° inside.** (Mint) |
| 3.5–8 | "This is NASA's Parker Solar Probe, flying through the Sun's atmosphere. For real." | Wide: probe against the Sun | Readout `6,100,000 km` |
| 8–16 | "So why doesn't it melt? Because temperature isn't heat. Temperature is how fast particles move. Heat is how much energy they hand over." | LAB: sparse, fast particles | `TEMPERATURE ≠ HEAT` |
| 16–23 | "The corona is so thin, the particles barely touch the probe. Like a hot oven: the air won't burn you instantly. The tray will." | Particles rarely hit; oven shot | `THIN = LITTLE HEAT` |
| 23–32 | "The real danger is sunlight, about four hundred seventy-five times Earth's. So an eleven-centimetre carbon shield takes the hit." | Shield cutaway, heat colours | `SUNLIGHT ×475` · `SHIELD ≈1,000 °C` |
| 32–40 | "And just behind it, the inside stays at room temperature, while outside it's—" | Pull back to the opening framing (same camera as frame 0) | Readout three lines → cut in the middle of the sentence = **loop** to "over a million degrees outside." |
Caption keywords: *million* (Coral), *thirty* (Mint), *heat* (Cyan).

### Short B – "The Fastest Thing We've Ever Built" (≈ 35 s, 2 days BEFORE release as a teaser)
| Time | Narration | Image | Text |
|---|---|---|---|
| 0.0–1.0 | "London to New York." | Earth globe, cyan streak already flying | Hook: **London → New York: 30 s** |
| 1.0–4 | "In about thirty seconds. That's how fast this thing goes." | Streak arrives, cut to the probe in motion blur | |
| 4–11 | "Parker Solar Probe. Six hundred ninety-two thousand kilometres per hour. Almost two hundred kilometres every second." | Probe streaks past the Sun | **692,000 km/h** (count-up) |
| 11–19 | "Why so fast? It's falling toward the Sun. And it took seven flybys of Venus just to get this close." | Orbit spiral shrinks, Venus | `7 VENUS FLYBYS` |
| 19–27 | "Six point one million kilometres from the surface. If Earth to Sun were a hundred-metre track, it's four metres from the finish." | Track graphic | `4 m FROM THE FINISH` |
| 27–35 | "Full flight on the channel. Because at this speed, London to New York takes—" | Back to the globe, streak starts again | **Loop** to "London to New York." · small caps `FULL FLIGHT ON THE CHANNEL` |

### Short C – "The Sun's Biggest Mystery" (≈ 42 s, 3 days after release, drives comments)
| Time | Narration | Image | Text |
|---|---|---|---|
| 0.0–1.0 | "The Sun's air is hotter than its surface." | Camera shoots up from the granulation into the corona | Hook: **Hotter further away?!** |
| 1–6 | "The surface: about five and a half thousand degrees. The corona above it: over a million." | Labels pinned to the layers | `≈5,500 °C` → `>1,000,000 °C` |
| 6–11 | "That's like walking away from a campfire, and getting hotter." | Beach campfire, silhouette steps back, thermometer rises | `?!` |
| 11–20 | "Nobody knows for sure why. It's one of the biggest open questions in astrophysics." | Slow push on the corona | `UNSOLVED` (small caps) |
| 20–30 | "Suspect one: magnetic waves shaking the atmosphere. Suspect two: nanoflares, constant tiny explosions." | Two glass case files | `WAVES` vs `NANOFLARES` |
| 30–37 | "NASA sent a probe into the corona to find out. It might be both." | Probe in the corona | `BOTH?` |
| 37–42 | "So which one's your bet? Because right now, the Sun's air is still hotter than its surface." | Back to the granulation shot from frame 0 | **Loop** + comment question `WAVES or NANOFLARES? 👇` |

---

## 5. YouTube upload texts

### 5.1 Description (English)
```
We rebuilt NASA's Parker Solar Probe's real path, from Earth orbit all the way into the Sun's atmosphere, as a cinematic 3D simulation. Every number on screen is real: distances, speeds, temperatures.

Outside: over a million degrees. Inside: about 30 °C. How is that possible, and why is the Sun's atmosphere hotter than its surface? (Spoiler: nobody knows for sure yet.)

CHAPTERS
0:00 Over a million degrees outside, 30° inside
0:34 The hardest trip in the solar system
1:36 Venus, the brake pedal
2:13 The wind that flips (switchbacks)
2:58 Crossing the line: touching the Sun
3:51 The closest pass, Christmas Eve 2024
5:04 The paradox: temperature vs heat
7:04 Where the solar wind is born
8:21 The man who was told he was wrong
9:05 Still flying
9:22 What we found
10:09 Next: What if the Moon disappeared for 5 seconds?

SOURCES
NASA – Parker Solar Probe makes history with closest pass: https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-makes-history-with-closest-pass-to-Sun
JHU APL – Closest approach (6.1 million km, 692,000 km/h): https://www.jhuapl.edu/news/news-releases/241227-parker-closest-approach
NASA – Why won't Parker Solar Probe melt?: https://www.nasa.gov/science-research/heliophysics/traveling-to-the-sun-why-wont-parker-solar-probe-melt/
NASA – It's surprisingly hard to go to the Sun: https://www.nasa.gov/solar-system/its-surprisingly-hard-to-go-to-the-sun/
NASA – Parker enters the solar atmosphere (2021): https://www.nasa.gov/missions/parker-solar-probe/nasa-enters-the-solar-atmosphere-for-the-first-time-bringing-new-discoveries/
NASA – The curious case of the hot corona: https://www.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-and-the-curious-case-of-the-hot-corona
NASA – First Parker results (2019): https://www.nasa.gov/news-release/first-nasa-parker-solar-probe-results-reveal-surprising-details-about-our-sun/
NASA – Venus orbital dust ring: https://www.nasa.gov/solar-system/nasas-parker-solar-probe-sees-venus-orbital-dust-ring-in-1st-complete-view
Bale et al., Nature 2023 (fast solar wind source) – summary: https://physics.berkeley.edu/node/2017
Rivera et al., Science 2024 (switchbacks power fast wind) – NASA summary: https://science.nasa.gov/science-research/heliophysics/nasa-esa-missions-help-scientists-uncover-how-solar-wind-gets-energy/
NASA – Closest-ever images of the Sun (WISPR, 2025): https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-snaps-closest-ever-images-to-sun/
NASA – 30th solar encounter, mission extended through 2029: https://science.nasa.gov/blogs/parker-solar-probe/2026/12/09/nasas-parker-solar-probe-marks-30th-solar-encounter/
IEEE Spectrum – How Parker survives (sunlight ~500× Earth): https://spectrum.ieee.org/how-the-parker-solar-probe-survives-close-encounters-with-the-sun
UChicago – Eugene Parker, 1927–2022: https://news.uchicago.edu/story/eugene-parker-legendary-figure-solar-science-and-namesake-parker-solar-probe-1927-2022

Comparisons (100 m track, London–New York time, sunlight multipliers) are our own calculations from the figures above.
Visuals are a 3D simulation/recreation, not real footage (unless credited on screen). Narration voice is synthetic.

Rendered Reality: the real universe, simulated.
Series: Real Places · Real Events · We Simulated It · What If

#ParkerSolarProbe #Sun #3DSimulation
```
YouTube settings: tick "Altered or synthetic content". Subtitles as an SRT from the Puck transcript. Set the Shorts' related video to this episode.

### 5.2 Tags (10)
`parker solar probe` · `flying through the sun` · `sun's corona` · `3d simulation space` · `closest approach to the sun` · `solar wind` · `why is the corona hotter than the surface` · `nasa sun mission` · `heat vs temperature` · `space documentary`

### 5.3 Pinned comment
```
Outside: over 1,000,000 °C. Inside: about 30 °C. 🌞🛰️
Every distance and temperature on screen is from NASA / Johns Hopkins APL. Sources are in the description.

Your turn: why is the Sun's atmosphere hotter than its surface?
🌊 Magnetic WAVES   or   💥 NANOFLARES?
Reply with your bet. Next Real Places episode: What if the Moon disappeared for 5 seconds?
```
