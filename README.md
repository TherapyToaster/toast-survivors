# Toast Survivors: Therapy Hours

An arena roguelite in the Therapy Toaster world. Pick a survivor, live through timed waves while your weapons fire on their own, spend Golden Crumbs at the CRUMB-O-MAT between waves, and be ready when the Therapy Toaster truck rolls in. Then eat it.

**Status:** playable prototype (branch `prototype`).

## Play
**Live:** https://therapytoaster.github.io/toast-survivors/

- Desktop: WASD or arrow keys to move, P or Esc to pause. Weapons fire on their own.
- Phone / touch: drag anywhere for the floating stick. Landscape works best. The pause button is top-right.
- Settings (pause menu or character select): Quality AUTO / HIGH / LOW (AUTO drops to LOW if the frame rate stays under 48 fps), and Screen shake + hit-stop ON / OFF.
- To run it locally, open `index.html` in a browser (it works from a file), or serve the folder: `python3 -m http.server` then open http://localhost:8000/.

## What's in it
- 5 survivors with their own rules: Fat Coty, Mr. Toasty, Chrome Skull, ACID, Therapy Toaster (Cybertruck).
- 10-wave or 20-wave runs. Timed waves, and the last wave is the Therapy Toaster truck boss. Burn levels 0-5: elites from Burn 2, and Burn 5 adds The Glitch as a second boss.
- 16 weapons with tiers I-IV (Pale, Golden, Dark, Charcoal). Two copies of the same weapon and tier merge into the next tier. 6 slots (4 for ACID). 7 weapon classes with set bonuses.
  - The first 8: Butter Knife, Fork, Oven Mitts, Chomp, Toast Launcher, Butter Blaster, Rusty Coil, 850HP Lightbar.
  - v3 arsenal: Extension Cord (tether), Toast Halo (orbit), Smoke Alarm (pulse), Skullz Familiar (summon), No-Signal Cannon (glitch-hop shot), RC Therapy Truck (bowling charge), Hot Sauce Lobber (lob + burning puddle), Jam Trap (mines). New Glitch class: +2% Dodge and +2% Crit per level.
- 12 items. Level-ups offer a choice of 1 of 4 stat upgrades, with reroll. 16 stats, including Harvesting.
- CRUMB-O-MAT shop: 4 offers, Bread Tie lock, reroll ("Rattle") cost that rises with each reroll, recycle, and buy all 4 to get a free reroll.
- Enemies: Punk, Butter, Burnt Toast, Rage Toaster, Antenna Skull, Butter Bomber. Elites: Chrome Screamer, Hive Skull, Quartz King.
- Best run saved in localStorage. Credits screen and `CREDITS.md`.

## Code layout
- `src/00-data.js`: every table (characters, weapons, items, enemies, waves, Burn levels, art). Most tuning happens here.
- `src/10-art.js` (sprites), `20-audio.js` (procedural sound), `30-game.js` (loop, combat, AI), `35-fx.js`, `36-weapons.js` (the first 8 weapons), `37-render.js`, `38-weapons2.js` (v3 weapons: logic and visuals), `40-ui.js` (screens), `50-main.js` (boot, input, scaling).
- `python3 tools/build.py` inlines `src/*.js` into `index.html`. Run it after every edit.
- `python3 tools/smoke_test.py [url] [outdir]`: headless Chrome smoke test that plays a few waves and saves screenshots.
- `python3 tools/smoke_v2.py [url] [outdir]`: graphics/weapons check: arsenal gameplay shots, FPS sampling at high and low quality, a per-weapon solo damage check, shop, level-up, boss and phone shots.
- `python3 tools/smoke_v3.py [url] [outdir] [--ref] [--shots]`: the 8 v3 weapons: damage at tier I and IV (`--ref` benches the first 8 beside them), FPS on high and low quality, in-action screenshots, shop cards, a Burn 5 boss run with all of them, console errors. `--shots` skips the long checks.

Vanilla JS and Canvas 2D at 1280x720 logical size, scaled to fit, with a fixed 60 Hz update. No libraries, no build tools beyond the inline script.
