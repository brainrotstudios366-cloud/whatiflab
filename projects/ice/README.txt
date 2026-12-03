"What if ICE disappeared for 5 seconds?" – no-narrator what-if sim, 66 s (2026-12-03, winter/December tie-in). Render ~10 min.
Setup = same as projects/water (engine.js from flat; assets/scenes/tracks/sheet.py from neptune; partA0(DUR=66)/partA1/b0/cS/cFX/bM0/qitems/bD0/bF from sgra;
sM.js+v0.js from sun; aM.js = lines 1-43 of spin/pA.js; aH.js from air; cH.js from core) + iT.js (meshes/timeline/scene) + iD.js (overlays). build.sh concatenates.
New reusable parts (iT.js): I_EICE / I_EROCK / I_EFLOOD Earth with big Antarctic ice cap + north sea ice, bare-rock Antarctica with sub-sea-level basins (iBasin) and flooded version,
 frozen-lake scene (I_LAKEICE, I_LAKEW water disc, I_SNOW / I_GRASS shore grids with lake hole, I_TREES_S / I_TREES_G snowy vs green pines), skater falling through (skaterY),
 snowmanItems(items,t,pos,T0,ry) poof+fall helper, drink scene (I_GLASS alpha, I_COLA, I_CUBE, I_TABLE), Saturn ring poof via RINGM + mApply().
iD.js: iBurst() ice shards off/onto globe, splashFX(), poofAt(), ringPoof(), antPanel() cross-section (ocean pours over the lip into a basin below sea level).
Audio (audio_ice.py): crack(), icepoof().
