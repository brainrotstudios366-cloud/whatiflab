# 06 – Fact-check: Episode 1 "Into the Sun" (05_folge1_sonne_skript.md)
Independent check · as of 02.01.2027 · checked against NASA / JHU APL / papers. Recomputed numbers with python (inverse square, unit conversions, speeds).
Overall: the script is well researched. Most numbers hold. The problems are one wrong fact (dust ring), one wrong readout value, plasma temperatures that are stated too strongly, one misleading teaser, and a few places where "showed" should be "suggests".

## MUST FIX before recording
1. **Beat 09 – dust ring was NOT seen "on one of those flybys".** WISPR took the images on 25 Aug 2019, after a roll manoeuvre on the way to a solar pass. That date was not a Venus flyby (the flybys were Oct 2018, Dec 2019 and Jul 2020). → Say: *"And along the way, after a routine roll, the probe's camera caught something nobody had seen in full before: a ring of dust, stretched all the way around Venus's orbit. A ghost ring, circling the Sun."*
2. **Readout "First passes" SUNLIGHT ×38 → ×36.** The first perihelion was 35.7 R☉ from the centre (24.8 million km), so (149.6/24.8)² = 36.3. Even the script's own formula (24.0 + 0.696) gives 36.7, not 38.
3. **Plasma temperature stated too strongly ("over a million degrees" / ">1,000,000 °C" at the probe).** NASA's figure for the material Parker flies through is *">1 million °F"* (≈ 555,000 °C). PSP electron data (Mozer et al. 2022: 55 eV at 15 R☉, T ∝ R^-4/3) gives about **0.6 MK at 15 R☉, 0.44 MK at 18.8 R☉ and ≈1.0 MK at perihelion**, and protons are cooler. So "~1 million" holds at closest approach. ">1,000,000 °C" at corona entry (13 million km) is wrong.
   → Readout at entry and pseudostreamer: `SUN'S ATMOSPHERE >500,000 °C`. Readout at perihelion: `PLASMA ≈1,000,000 °C`. Narration in Beats 01, 22 and 38 and in Short A: change "over a million degrees" to **"about a million degrees"**. Thumbnail and title B: `~1,000,000°`. Pinned comment: "Outside: about 1,000,000 °C." (The Beat 26 figure for the low corona, ">1,000,000 °C", is fine. NASA says it reaches "upward of 2 million °F" ≈ 1.1 million °C.)
4. **Beat 39 teaser: "Spoiler: the oceans would notice."** This is physically doubtful. Tides respond over hours, and a 5-second loss of the Moon's pull would barely move the ocean. → *"Spoiler: the answer is not what you'd expect. See you there."* (Don't promise an effect the next episode can't honestly deliver.)
5. **Beat 26: "hundreds of times hotter"** → NASA says *"nearly 200 times hotter"*. → *"The corona above it is about two hundred times hotter."*
6. **Beat 37 and its readout: "more than thirteen million kilometres"** is not supported. The crossing was at ≈13 million km, and models put the surface at 10–20 R☉. → *"In places, it reaches out about thirteen million kilometres, and its edge is wrinkled."* Readout: `#2 · THE SUN'S ATMOSPHERE REACHES ≈13 MILLION km`.
7. **Beat 28: "Parker's data showed they arrive in patches that line up with giant magnetic funnels"** overstates it. NASA: the data showed patches, and scientists *"think"* the funnels *"might be"* a source. → *"Parker's data showed they arrive in patches, and those patches seem to line up with giant magnetic funnels at the Sun's surface…"*
8. **Beat 11 solar wind ">1.6 million km/h".** Slow wind is ~350 km/s (NASA: "220 miles per second" ≈ 1.27 million km/h), so "more than 1.6 million" isn't always true. → *"…the stream of charged particles the Sun blasts into space at over a million kilometres per hour."* Card: `SOLAR WIND · >1 million km/h`.

---

## Full claim table

| # | Claim (beat) | Verdict | Correct value / replacement wording | Source |
|---|---|---|---|---|
| 1 | B01 "Outside… it's over a million degrees" | HEDGE | "Outside this spacecraft, it's about a million degrees." Electrons ≈1 MK at 9.86 R☉ (our calc from Mozer 2022 power law). NASA floor: >1 million °F | https://www.nasa.gov/science-research/heliophysics/traveling-to-the-sun-why-wont-parker-solar-probe-melt/ · https://arxiv.org/abs/2202.10345 |
| 2 | B01 "Inside, it's about thirty" | OK | 85 °F = 29.4 °C | NASA "Why won't it melt" (above) |
| 3 | B01 readout `OUTSIDE >1,000,000 °C` | FIX | `OUTSIDE ≈1,000,000 °C` | as #1 |
| 4 | B01/B17 readout 6,100,000 km · ×475 | OK | 3.8 million mi ≈ 6.1–6.17 million km above surface. 9.86 R☉ from centre = 6.86 million km → ×475 (our calc). Note: the script's own formula (6.1 + 0.696) would give ×484, but ×475 is the correct one | https://www.jhuapl.edu/news/news-releases/241227-parker-closest-approach |
| 5 | B02 "fastest object humans have ever built" | OK | APL: "faster than any human-made object has ever moved" (speed relative to the Sun) | APL (above) |
| 6 | B02 "closest we have ever come to touching a star" | OK | – | NASA closest pass: https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-makes-history-with-closest-pass-to-Sun |
| 7 | B03 "Every number on screen is real" | HEDGE | True only if fixes 2–3 are made. Suggest: "Every number on screen comes from real mission data." | – |
| 8 | B04 12 Aug 2018, 3:31 a.m. EDT, Cape Canaveral, Delta IV Heavy, small-car size | OK | – | https://www.nasa.gov/news-release/nasa-ula-launch-parker-solar-probe-on-historic-journey-to-touch-sun/ |
| 9 | B04 Parker, 91, watching | OK | Born 10 Jun 1927 → 91. UChicago: "first person to witness the launch of their namesake spacecraft" (optional line) | https://news.uchicago.edu/story/eugene-parker-legendary-figure-solar-science-and-namesake-parker-solar-probe-1927-2022 |
| 10 | B05 "55 times more energy… than Mars" | OK | NASA quote, exact | https://www.nasa.gov/solar-system/its-surprisingly-hard-to-go-to-the-sun/ |
| 11 | B05 "The Sun is the hardest place in the solar system to get to" | HEDGE | "The Sun is one of the hardest places in the whole solar system to reach." | same |
| 12 | B06 Earth ≈108,000 km/h sideways; shed ≈85,000 km/h | OK | 67,000 mph = 107,826 km/h; 53,000 mph = 85,295 km/h (our calc) | same |
| 13 | B07 "No rocket can do that alone" | OK | Defensible: even the Delta IV Heavy plus its Star 48BV upper stage needed the 7 Venus assists | same |
| 14 | B08 Seven Venus flybys; hands orbital energy to Venus; orbit shrinks | OK | NASA: "shed sideways speed into Venus' well of orbital energy". Last flyby 6 Nov 2024 | same · NASA closest pass |
| 15 | B09 "on one of those flybys… saw" dust ring | **FIX** | Images 25 Aug 2019, after a roll manoeuvre, not a flyby. Replacement in MUST FIX 1 | https://www.nasa.gov/solar-system/nasas-parker-solar-probe-sees-venus-orbital-dust-ring-in-1st-complete-view |
| 16 | B09 "nobody had seen in full before" / card NASA 2021 | OK | "first… nearly its entire 360-degree span". Helios/STEREO had seen parts. Published 7 Apr 2021 (ApJ) | same |
| 17 | B10 Mercury orbit 57.2 million km, ×6.7, "almost seven times" | OK | (149.6/57.9)² = 6.68 | NASA planetary fact sheet |
| 18 | B08 Venus orbit 107.5 million km, ×1.9 | OK | (149.6/108.2)² = 1.91 | – |
| 19 | B11 First passes 24 million km, 2018/19 | OK | 35.7 R☉ centre = 24.8 million km → 24.1 million km above surface (≈15 million mi) | NASA launch release |
| 20 | B11 readout SUNLIGHT ×38 | **FIX** | **×36** | our calc |
| 21 | B11 solar wind ">1.6 million km/h" | **FIX** | "over a million kilometres per hour" / card `>1 million km/h` | https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-snaps-closest-ever-images-to-sun/ (slow wind 220 mi/s) |
| 22 | B12 switchbacks: seconds to minutes, point almost straight back at the Sun | OK | NASA: "a few seconds to several minutes… pointed almost directly back at the Sun" | https://www.nasa.gov/news-release/first-nasa-parker-solar-probe-results-reveal-surprising-details-about-our-sun/ |
| 23 | B12 "They were everywhere" | HEDGE | "And they weren't rare. They were all over the place." NASA: "a very common phenomenon… inside the orbit of Mercury" | same |
| 24 | B14 28 Apr 2021, 13 million km "from the surface" | OK | NASA and Kasper et al. PRL 2021: "13 million km above the photosphere" (18.8 R☉) | https://www.nasa.gov/missions/parker-solar-probe/nasa-enters-the-solar-atmosphere-for-the-first-time-bringing-new-discoveries/ · https://repository.arizona.edu/handle/10150/663300 |
| 25 | B14 readout ×119 | OK | (149.6/13.7)² = 119, consistent with "above surface" | our calc |
| 26 | B14 Alfvén surface definition | OK | NASA: "marks the end of the solar atmosphere and beginning of the solar wind". Inside = magnetically dominated (Kasper title) | same |
| 27 | B14 readout `SUN'S ATMOSPHERE >1,000,000 °C` at 13 million km | **FIX** | `SUN'S ATMOSPHERE >500,000 °C`. Electrons ≈0.44 MK at 18.8 R☉ (our calc, Mozer 2022). NASA: ">1 million °F" | https://arxiv.org/abs/2202.10345 · NASA "melt" |
| 28 | B15 "For the first time ever, a spacecraft had touched the Sun" / hero "We touched the Sun." | HEDGE | NASA's own words, but the Sun has no solid surface. → "For the first time ever, a spacecraft had touched the Sun, well, its atmosphere." Hero: *It touched the Sun.* ("we" didn't) | NASA 2021 |
| 29 | B15 wrinkled, spikes and valleys | OK | NASA quote | NASA 2021 |
| 30 | B15 "Out here, even the space dust is starting to thin out" | HEDGE | Dust thinning was seen from ~7 million mi (≈11 million km), which is closer in than 13 million km. → "And closer in, even the space dust starts to thin out." | NASA 2019 first results |
| 31 | B16 pseudostreamer ≈10.5 million km; calm, particles slowed, switchbacks fewer | OK | NASA: "just beneath 15 solar radii (around 6.5 million miles) from the Sun's surface… particles slowed, and number of switchbacks dropped". "Faded" is fine | NASA 2021 |
| 32 | B16 readout ×178 | OK | (149.6/11.2)² = 178 | our calc |
| 33 | B16 readout `>1,000,000 °C` | **FIX** | `>500,000 °C` (as #27) | as #27 |
| 34 | B17 Christmas Eve 2024, after 7th/final Venus flyby, 6.1 million km, closest ever | OK | – | NASA closest pass · APL |
| 35 | B18 100-m track → 4 m from finish | OK | 6.1/148.9 = 4.1 % (NASA: 4 yards on a football field) | NASA closest pass |
| 36 | B19 692,000 km/h ≈ 192 km/s; London–NY ≈ half a minute | OK | 430,000 mph = 692,018 km/h = 192.2 km/s; 5,570 km / 192 = 29 s | APL |
| 37 | B20 sunlight ≈475×; signal ≈8 min; limb sensors, autonomous | OK | NASA: "light eight minutes to reach Earth" (actual Earth–probe distance varies, ~7–9.5 min; "about eight" is fine) | NASA "melt" · IEEE Spectrum |
| 38 | B21 silence for days; beacon late 26 Dec | OK | APL/NASA: beacon "late on Dec. 26" | APL |
| 39 | B22 "Over a million degrees outside" | HEDGE | "About a million degrees outside." | as #1 |
| 40 | B23 temperature = particle speed, heat = energy transferred; thin corona | OK | NASA quote, near exact. Oven analogy OK | NASA "melt" |
| 41 | B25 "about eleven and a half centimetres of carbon foam between two carbon plates" | HEDGE | NASA gives 4.5 in (≈115 mm) as the shield's total thickness. → "an eleven-and-a-half-centimetre sandwich: carbon foam between two carbon plates, with a white ceramic coat" | NASA "melt" |
| 42 | B25 built for ≈1,400 °C; expected ≈1,000 °C; behind ≈30 °C | OK | 2,500–2,600 °F = 1,371–1,427 °C; expected 1,800 °F = 982 °C; 85 °F = 29 °C | NASA "melt" · NASA closest pass · APL |
| 43 | B25 readout `PLASMA >1,000,000 °C` | FIX | `PLASMA ≈1,000,000 °C` | as #1 |
| 44 | B26 surface ≈5,500 °C | OK | 10,000 °F = 5,538 °C | https://www.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-and-the-curious-case-of-the-hot-corona |
| 45 | B26 "hundreds of times hotter" | **FIX** | "about two hundred times hotter" (NASA: "nearly 200 times") | same |
| 46 | B26 readout CORONA >1,000,000 °C (low corona) | OK | NASA "upward of 2 million °F" ≈ 1.1 million °C | same |
| 47 | B26 "Nobody knows for sure… biggest unsolved questions" | OK | NASA: models "can only partially explain coronal heating" | same |
| 48 | B27 waves vs nanoflares, "might be both" | OK | NASA: "not necessarily mutually exclusive… both may be involved" | same |
| 49 | B28 "data showed they arrive in patches that line up with funnels" | **HEDGE** | "Parker's data showed they arrive in patches, and those patches seem to line up with giant magnetic funnels…" | NASA 2021 |
| 50 | B28 funnels up to ≈29,000 km, >2× Earth | OK | 18,000 mi = 28,968 km; /12,742 = 2.27× | https://physics.berkeley.edu/node/2017 |
| 51 | B29 2023: fast wind "seems to spring from exactly these funnels" | HEDGE (minor) | Drop "exactly": "…fast solar wind seems to spring from these funnels…". Bale et al., Nature, June 2023, "strong evidence" for reconnection | same |
| 52 | B29 2024: switchback energy "looks like enough" to heat and speed up fastest wind | OK | NASA: "persuasive evidence"; used Parker + Solar Orbiter (Feb 2022 alignment). Rivera, Badman et al., Science, 30 Aug 2024 | https://science.nasa.gov/science-research/heliophysics/nasa-esa-missions-help-scientists-uncover-how-solar-wind-gets-energy/ |
| 53 | B30 wind behind the northern lights, "some of its push" | OK | Hedged correctly; "doesn't close the case" is good | – |
| 54 | B31 WISPR closest images, HCS, colliding CMEs first time in high resolution; card NASA 2025 | OK | NASA 10 Jul 2025 | NASA closest-ever images |
| 55 | B32 1950s prediction; reviewer "utter nonsense"; editor found no mistake, published; card 1958 | OK | UChicago: "the first reviewer… 'utter nonsense'"; Chandrasekhar overrode. Paper ApJ 1958 | UChicago |
| 56 | B33 Mariner 2 four years later; 60 years; died 2022 aged 94 | OK | 1962; 1958→2018; died 15 Mar 2022, aged 94 | UChicago |
| 57 | B34 30th close approach 1 Dec 2026, 9th at record distance; extended through 2029; declining solar activity | OK | NASA blog 9 Dec 2026: "30th close approach… 3.8 million miles… for the ninth time… extended through 2029… declining phase". Beacon 5 Dec. No newer perihelion as of 2 Jan 2027 (next ≈ late Feb 2027, about 88 days later): recheck if upload is after ~1 Mar 2027 | https://science.nasa.gov/blogs/parker-solar-probe/2026/12/09/nasas-parker-solar-probe-marks-30th-solar-encounter/ |
| 58 | B36 "you don't speed up. You have to slow down" | HEDGE (minor) | Physically it's sideways speed you lose (the probe then speeds up enormously as it falls). → "To reach the Sun, you don't aim at it. You have to kill your sideways speed, and you need a planet to help." | NASA "hard to go" |
| 59 | B37 "more than thirteen million kilometres" | **FIX** | "about thirteen million kilometres"; readout `≈13 MILLION km` | NASA 2021 · https://en.wikipedia.org/wiki/Alfv%C3%A9n_surface (10–20 R☉ estimates) |
| 60 | B37 "We've flown right through it" | HEDGE | "Parker has flown right through it." (the channel simulated it) | – |
| 61 | B38 "more than a million degrees and stay at room temperature" | HEDGE | "about a million degrees" | as #1 |
| 62 | B39 "the oceans would notice" (Moon gone 5 s) | **FIX** | "Spoiler: the answer is not what you'd expect." | physics: tidal response timescale is hours |
| 63 | B39/end screen 384,400 km to the Moon | OK | Mean centre-to-centre distance; show `≈384,400 km` | NASA Moon fact sheet |
| 64 | Title A "We Flew Through the Sun's Atmosphere (Real NASA Path)" | HEDGE | Reads as a real flight. → "We Simulated Flying Through the Sun's Atmosphere" (50 chars) or keep A, with the thumbnail/first line making "3D simulation" clear | – |
| 65 | Title B / thumbnail "1,000,000° … 30°" | HEDGE | `~1,000,000°` vs `30°` | as #1 |
| 66 | Short A "Over a million degrees outside" (0–1 s + loop) | HEDGE | "About a million degrees outside." (the loop still works) | as #1 |
| 67 | Short A "an eleven-centimetre carbon shield", ×475, shield ≈1,000 °C | OK | – | NASA / APL |
| 68 | Short B London→NY 30 s, 692,000 km/h, 7 Venus flybys, 4 m | OK | – | APL / NASA |
| 69 | Short C surface 5,500 °C, corona "over a million", two suspects | OK | The low corona is >1 million °C. Fine | NASA hot corona |
| 70 | Description "Every number on screen is real" | HEDGE | "Every number on screen comes from NASA mission data or is calculated from it." | – |
| 71 | Pinned comment "over 1,000,000 °C… Every distance and temperature… is from NASA / APL" | HEDGE | "Outside: about 1,000,000 °C. Inside: about 30 °C… Every figure on screen is based on NASA / Johns Hopkins APL data." (The sunlight multipliers and Venus/Mercury distances are our calcs) | – |
| 72 | Fact sheet #7 "first NASA mission named after a living researcher" | OK (not in narration) | Optional spoken line from UChicago: "the first person to watch the launch of a spacecraft named after them" | UChicago |

### Notes on the distance reference (surface vs centre)
- NASA/APL give the perihelion (3.8 million mi ≈ 6.1–6.17 million km), the 2021 crossing (13 million km, "18.8 R☉", Kasper PRL abstract "above the photosphere") and the pseudostreamer ("just beneath 15 R☉ from the Sun's surface", 6.5 million mi) all as **above the surface**. So the readout label "DISTANCE TO SUN (surface)" is consistent. Sunlight multipliers must use centre distance = surface + 0.696 million km. Only the perihelion (use 6.86 million km centre → ×475) and the first passes (×36) differ from the script's table.
- Recomputed: Earth ×1.0 · Venus ×1.9 · Mercury ×6.7 · first passes **×36** · corona entry ×119 · pseudostreamer ×178 (×180 with 10.46 million km) · perihelion ×475.
