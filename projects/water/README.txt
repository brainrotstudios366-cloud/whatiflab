"What if WATER disappeared for 5 seconds?" – no-narrator what-if sim, 66 s (2026-12-01, December/snowman tie-in). Render ~10 min.
Setup = same as projects/internet (engine.js from flat; assets/scenes/tracks/sheet.py from neptune; partA0(DUR=66)/partA1/b0/cS/cFX/bM0/qitems/bD0/bF from sgra;
sM.js+v0.js from sun; aM.js = lines 1-43 of spin/pA.js; aH.js from air; cH.js from core) + wT.js (meshes/timeline/scene) + wD.js (overlays). build.sh concatenates.
New reusable parts (wT.js): W_DRY dry Earth (sunken ocean basins via wsph() radius-function sphere, salty seafloor colours), W_BALL water sphere,
 W_SEA ocean surface (MAT.water) + W_FLOOR deep seabed with rocks, W_SHIP cargo ship with containers, W_FISH, snowman parts SN_BODY/SN_HAT/SN_NOSE/SN_EYE/SN_SCARF
 (+ fall/bounce code in fgItems r4), thinM() non-uniform scale around a base point (thin "raisin" jumper), envAt() sun follows the camera for night-side shots.
wD.js: wBurst() droplet ring off/onto the globe, fallMeter()/weightMeter() pill counters, trenchPanel() Challenger Deep vs Everest profile, snowFX(), poofFX().
Audio: splash(), drain().
