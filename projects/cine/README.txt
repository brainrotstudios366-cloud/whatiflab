CINE engine = the "award look" (owner's Jugend Award Wasser video, ref frames in projects/award_ref/). Default for ALL videos since 03.12.2026.
First used: "What if ICE disappeared for 5 seconds?" v2 (ice.js). Render ~12 min for 66 s (2 workers, 720x1280 shader res upscaled to 1080x1920).
Files: shaders.js (GLSL scenes), engine.js (GL setup, shade(), Montserrat typography, fact cards, SECOND n caps + dots, grain/vignette), ice.js (timeline: render(t) picks shader+uniforms, TX text lines, CARDS, poof shards/flash, frame()).
 ice.html loads shaders.js+engine.js+<video>.js. rt.js <times> -> rt_<t>.jpg; sheet.py; runall.sh (8 segs, 2 workers) muxes sfx_norm.wav. test.html+st.js = quick shader tests.
Shaders (full-screen raymarch/analytic, all take uT,uP,uQ,uC):
 OCEAN  realistic sunset ocean (seascape-style waves) ; uP=[ice 0..1, floes coverage, warm sky, -], uQ=[cam height, pitch, crack glow, freeze front 0..1], uC.x=cam z (forward motion)
 TERR   raymarched mountains/fjords with soft shadows; uP=[snow cover, ice sheet 0..1, water level, warm], uQ=[cam z, cam height, cam x, rock darkness]
 SAT    Saturn + rings (ring dissolve uP.x 1->0 with sparkles), optional Earth sphere uP.y size/uP.z x ; uQ=[orbit angle, dist, height, look x]
 EARTH  planet with continents, polar ice (uP.x), warm tint uP.y, rotation uP.z, atmosphere rim; uQ=[dist,pitch,yaw,look y], uC.xyz=sun dir
 NEB    domain-warped blue nebula / fluid lines (title + fact backgrounds) ; ORB glassy ice/water orb for countdowns
Text style (award): Montserrat 800 white hero lines with *cyan* _yellow_ ~pink~ accents, Montserrat 300 sublines, letter-spaced small caps (SECOND n + 5 dots), dark soft backdrop behind text, glass fact cards.
New videos: add shaders as needed (e.g. underwater, clouds, desert dunes like award_ref), keep the same typography + pacing (new text every 2-3 s, POOF = flash + ice/particle shards).
