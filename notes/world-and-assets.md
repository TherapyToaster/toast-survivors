# Coty's world and reusable assets (inventory)

Gathered 2026-12-06 from: Toasty Bros Studio's collected style/lore sheets (transcript dd0174a9, Nov 15), Originals Studio, Crypt/Skullz/Pit/Kart/Cards/Bumbo/Arcade studio sheets, the box, and the public Originals game pages. Nothing here is invented; things I could not find are listed at the bottom. "SUGGESTION" items in the source sheets are marked as such.

## Canon in one page
- **Brand look**: black + Toasty yellow (#FFD400), chrome/stainless, RGB-split glitch, scanlines, CRT glow. Goofy-creepy toast humor, never gory (jam is grape/magenta, never red; no blood).
- **Mr. Toasty**: hero of Skullz/Crypt/Pit/Arcade. Black sleeves, yellow gloves printed "MR. TOASTY". Intro line: "I AM THE INSIDER THREAT TO THE GLITCH!!!"
- **Fat Coty**: hero of Feed Fat Coty and Final Bite (cartoon: black cap, magenta shades, gray tee, jeans). Photoreal in Feed Fat Coty (gold mirror shades, black ACID cap, silver chains). Boss in Crypt (rocket wheelchair) and Skullz ("The Final Bite", food-rain boss). Moves in Final Bite: punch 14, kick 22, **bite 42 dmg, heals 12, 6.2s cooldown**.
- **The Therapy Toaster**: silver pickup (truck) with a toaster bed holding two glowing toast slices, a cap on the cab, butter dripping off the back. Final Bite boss, 340 HP: idle -> telegraph -> charge (fast, 20 dmg) -> recover. Win line: "He ate the truck." In Kart it is Coty's stainless Cybertruck with a yellow plate that reads THERAPY TOASTER.
- **ACID**: guide in Cybertruck then Mars. Photoreal: gold shades, yellow headphones, ACID cap, beige "Engineers" jacket, red shirt, cross necklace, tattoos. Dry, sarcastic ("Moon first, then the ship. I'll be here if you miss.").
- **Coty's X personas** (bosses in Skullz; Crypt sheet says reserve them for main bosses, not filler): Fat Coty, Toasty Coty ("The Original"), Triggered Coty, Yellow Blankey / Cyber_Boy, plus @InsiderNoThreat.
- **Breadlord**: debt-collector boss (Toaster Pit, also Crypt). **The Repairman / Cal**: CRT-head boss (Burnt Offerings). **The Glitch**: finale boss of Skullz. **Hive Skull**: honeycomb boss (Crumb Dungeon). **Chrome Screamer / Quartz King**: mini-bosses based on Coty's real skull figurines.
- **Shops in his games**: CRUMB-O-MAT (Cards), Toast-O-Matic (Crypt), vending fridge (Pit), TOASTY'S CART (Skullz). **Bread Tie** = an item that locks something in place (perfect for shop lock). Coins = Golden Crumbs / Toasty Skull tokens / gold.

## Enemies already in his games (reuse first)
| Enemy | Game | Notes |
|---|---|---|
| **Punk** | Final Bite | toast-headed thug, melted-cheese drips; 42 HP, speed 155, 9 dmg (real) |
| **Butter** | Final Bite | big butter-stick bruiser, foil sash; 98 HP, speed 78, 16 dmg (real) |
| **Therapy Toaster** truck | Final Bite | boss, 340 HP (real) |
| Burnt Toast | Skullz / Pit (suggested) | charger |
| Antenna Skull | Skullz | sniper, signal bolts |
| Butter Bomber | Skullz | kamikaze dive, leaves butter patch |
| Crumbling | Skullz | weak walker, breaks to crumbs |
| Mimic Chest | Skullz | fake chest bites |
| Rage Toaster, Burnt End, Butter Blob, Static Skull, Glitchling, Fuse Bun, Hate Watcher, Spam Bot | Crypt | all in /workspace/crypt/src/js/30-data.js (hp 4-16, ai: charge/blink/float/turret) |
| Crust Gremlin, Butter Slime, Fork Ghoul, Burnt Bagel Bat, Cord Snake, Chrome Screamer, Hive Skull | Crumb Dungeon | have pixel sprites: /workspace/bumbo-game/assets/sprites/enemies.png |
| Crumb Rat, Crouton Swarm, Moldy Loaf, Toast Ghost, Rye Knight, Burnt Bagel, Pop-Up, Static Slice | Burnt Offerings | card archetypes (ideas from the sheet) |
| Tilt Tokens, Capsule Crabs, Claw Drops, Static Ghosts, Ticket Snakes | Prize Floor | hazards |

## Items/weapons already named in his games (reuse names)
Butter Knife, Fork, Oven Mitt (blocks a hit), Pop-Up Spring (ring of crumbs when hit), Golden Toast (revive), Bread Tie (lock), Rusty Coil (burn), Extension Cord, Therapy Couch (heals), Crumb Tray (coin magnet), Hot Sauce, CRT Helmet, Smoke Alarm, Pull the Plug, Jam Packet (heal), Toast Rocket, Butter Blaster (slick), 850HP Lightbar (speed burst, blinding flash), Toast Launcher, Flash Toast, Ice Shard, Bone Rattle, Sourdough Starter, Glitch Filter. Source sheets: Toasty Bros transcript dd0174a9 messages 15-22.

## Palettes (hex)
- **Brand / Skullz / Pit / Crypt**: #FFD400 yellow, black #05070d / #0b0a0f, chrome/gunmetal, magenta #ff00c8 / #ff2bd6, cyan #00f0ff, glitch red #ff0040 / alarm #ff2045, toast orange #ff5a00, bone #f4f1e8 / #cbbcd9, crust #c8862a, burnt #8a5a12.
- **Final Bite**: bg #1a1018, surface #2a1824 / #3d2433, cream #f7efe3, ink #12080f, pink #ff2d8a, gold #f5c14a, muted #d7c3c8, punk-burst #e7a15a. Fonts: Lilita One, Nunito.
- **Feed Fat Coty**: bg #1a1410, cream #f4e4c1, pink #ff3d9a, gold #ffc43a. Fonts Fredoka, Nunito.
- **Cybertruck then Mars**: bg #07080c, steel #d7dbe3, ACID gold #d7c36a. Fonts Barlow Condensed, IBM Plex.
- **Burnt Offerings**: gold #ffd400, cream #f2ecd6, jam grape #b54e8c. Fonts Anton, Epilogue.
- **Crumb Dungeon**: kraft #c4a06a / #e0c894, ink #14100c, ember #c45e28.

## Reusable art on the box (reference by path; do not copy yet)
**Pixel sprites ready to use**
- Final Bite atlas (Fat Coty cartoon idle/walk/punch/kick/chomp + Punk + Butter, 512x896, 4 cols x 7 rows, 128px cells): `/workspace/game-backups/final-bite/brawl/atlas.png` (also fetched to `/workspace/toaster-brotato-ref/final-bite/brawl/atlas.png`). Row order: idle, walk, punch, kick, chomp, punk, butter.
- Therapy Toaster truck boss (900x415): `/workspace/game-backups/final-bite/brawl/truck.png`
- Final Bite backgrounds: `/workspace/game-backups/final-bite/brawl/bg-street.jpg`, `bg-diner.jpg`, `bg-lot.jpg` (Toaster Lot = best arena fit)
- Crumb Dungeon enemy sheet (64px, 6 frames each, 7 kinds): `/workspace/bumbo-game/assets/sprites/enemies.png` + `atlas.json`; icons `/workspace/bumbo-game/assets/sprites/icons.png`, tiles `tiles.png`
- Feed Fat Coty photoreal poses + 16 food sprites: `/workspace/game-backups/feed-fat-coty/sprites/` (coty-idle/eat/fat/huge/sick/vomit.png, food-1..16.png)
- Cybertruck then Mars sprites (booster, earth, flame, explosions) and ACID portrait: `/workspace/game-backups/cybertruck-then-mars/sprites/`, `/workspace/game-backups/cybertruck-then-mars/acid.jpg`
- Toaster Tanks Toaster Planet sky + battlefield backdrop: `/workspace/game-backups/toaster-tanks/assets/toaster-planet-sky.jpg`, `battlefield-backdrop.jpg`

**Code-drawn pixel sprites (functions that draw 64x64 on a canvas; copy the code, not images)**
- Skullz: `/workspace/skullz-nosignal/src/js/05-coty-art.js` + sprite table in `10-data.js` (SPRITES: mrToasty hero, fatCoty, toastyCoty, triggeredCoty, cyberBoy [Yellow Blankey], insider, skull variants incl. chrome/crystal/gold, stainlessTruck, glitchBoss, goldBar, food). Also has WEAPONS, UPS (upgrade cards), SYNERGIES, ELITE_MODS, SHOP_ITEMS tables: a ready model for data-driven design. README: `/workspace/skullz-nosignal/README.md`.
- Crypt: `/workspace/crypt/src/js/10-sprites.js`, `12-heroes.js`, `13-enemies.js`, `14-boss-art.js`; data in `30-data.js` (ENEMIES, BOSSES incl. Fat Coty). Shots: `/workspace/crypt/shots/`.
- Toaster Pit: `/workspace/toaster-pit/src/` (10-pixels.js, 33-symbol-art.js, 15-audio.js procedural audio), screenshots `/workspace/toaster-pit/shots/`.
- Toasty Bros platformer source: `/workspace/tt-live-split/tb-src/`
- Toaster Kart assets/credits: `/workspace/toaster-kart-tide/` (CREDITS.md, ref/, assets/)

**Coty's own skull art**
- Real skull figurine photos (chrome skull, crystal crown etc.): `/workspace/coty-skull-photos/` (8 jpgs, 37 MB)
- Coty's owned collections (SkulRz PFP, Messed and Mixed, Mr. Toasty's Skullz): `/workspace/coty-nfts/img/` (338 files). Crumb Dungeon sample portraits: `/workspace/bumbo-game/assets/portraits/skulrz-*.jpg`
- Coty's own GLITCHED SKULLZ + Mr. Toasty's Skullz animated GIFs: `/workspace/nft-export/gif-pack-2026-11-29/own-art/` (also in the later `gif-pack-*-additions/` folders; index `gifs.csv`, collection/name/own_art columns). Files are 17-50 MB each: far too large for the game; make thumbnails.
- Persona avatars/banners (for portraits): `/workspace/kart-research/` (fatcoty, toastycoty, triggeredcoty, insidernothreat, therapytoaster avatar+banner jpgs); Fat Coty media: `/workspace/fatcoty-media/`

**Public pages (playable reference)**
- https://therapytoaster.github.io/games/feed-fat-coty/ , /final-bite/ , /cybertruck-then-mars/ (Grok App Builder builds; no source repo, only built bundles; game-backups hold offline copies and NOTES.md with a code read)
- https://therapytoaster.github.io/tt-live/{skullz,crypt,toaster-pit,burnt-offerings,crumb-dungeon,kart,prize-floor}/
- ARTcade high-score hook used by his games: `https://therapytoaster.github.io/tt-live/arcade/hs-report-v1.js` (script tag with `data-slug` and `data-ls-key`)

## Rules from his own studios (carry these over)
- Family-friendly: no gore (jam never red), nothing crude/political, no real-money, wallet, crypto or pay-to-win mechanics (NFT holders at most get cosmetics; TSTR coin stays out of gameplay).
- No Tesla/SpaceX/NASA logos; truck keeps the name Therapy Toaster, plate reads THERAPY TOASTER only (no real plate number).
- No Nintendo/Brotato/other-game names, art, text or music. Brotato is a gameplay reference only.
- Cigarette on ACID's portrait must be removed.
- No goats. No weed-leaf bandana SkulRz pieces. Coty's other personas stay bosses, not filler enemies.
- **Outside artists' GIFs**: the box GIF pack has 13 outside-artist pieces (plus 4 Coty-owned GLITCHED SKULLZ: #027, #037, #064, #081 in the Dec 1 pack) that Coty said he has permission to use, with credit. That permission was given for the Skullz/Crypt/Toaster Pit/Prize Floor walls. **For this new game I would not use them until Coty says yes again.** Own art only by default. If used: credit each artist from `gifs.csv`.
- Check with Coty before showing specific SkulRz tokens (collection founder is @Rescueldn); token ownership: GLITCHED SKULLZ #087 and #002 left his wallet on Dec 5-6, so don't claim them as owned.

## Not found / not verified
- No editable source for Feed Fat Coty, Final Bite, Cybertruck then Mars. Public backup repos exist (github.com/TherapyToaster/feed-fat-coty, fat-coty-final-bite, cybertruck-then-mars) but they hold only the minified published builds, same as /workspace/game-backups/*. The GitHub API was rate-limited from the box; I confirmed repo contents from the web pages.
- The "Electric Speed Square" phrase for the Cyberbeast plate: not in any sheet, backup, or source I searched. Only in the brief's memory notes. Not used in the pitch as canon.
- No TSTR coin art found; none needed.
- X accounts (@TherapyToaster etc.) not skimmed; the personas' look and humor are covered by the studios' sheets and sprite code. Can do on request.
- Toaster Kart Studio's agent id as given (d831d4fd-780d-40ae-9276-19aecad8c3a8) is not readable; used the Kart sheet that Toasty Bros collected on Nov 15 instead.
- No music files exist; all games use procedural WebAudio (reusable approach: `/workspace/toaster-pit/src/15-audio.js`, `/workspace/crypt/src/js/20-audio.js`).
