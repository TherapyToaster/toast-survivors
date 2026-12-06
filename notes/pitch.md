# Pitch: THERAPY TOASTER: LAST SLICE (working title)

Status: pitch only. Nothing is built. Pick title and characters, then I start.

## Hook
You're one of Coty's characters, alone on the Toaster Lot with burnt toast, butter bruisers and glitch skulls closing in. Survive 20 timed waves, spend Golden Crumbs at the CRUMB-O-MAT between waves, stack up to six weapons, and be alive when the Therapy Toaster truck rolls in at wave 20. Then you eat it.

Title options: **Last Slice** (my pick) / **Burnt Out** / **Toast Survivors**: Therapy Hours.

## How it plays (Brotato loop, toast skin)
- One arena, top-down, you move, weapons auto-aim and auto-fire at the nearest enemy.
- 20 waves. Timers like Brotato: 20s up to 60s, wave 20 is the boss fight.
- Enemies drop **Golden Crumbs** (money + XP). Leveling gives a 1-of-4 stat pick.
- After each wave: level-ups, then the **CRUMB-O-MAT** shop.

## Characters (pick 4-5; each has a build rule)
1. **Fat Coty** (Final Bite cartoon sprite, already drawn). *Big Appetite*: +40 Max HP, -15% speed, no Dodge. Starts with **Chomp** (bite heals). Every kill has 5% chance to drop a snack that heals. Melee/Bruiser build.
2. **Mr. Toasty** (Skullz hero). *Pop-Up*: +3 Elemental, +10% attack speed, but guns and melee both cost 20% more in the shop. Starts with **Rusty Coil**. Elemental build.
3. **Chrome Skull** (Coty's chrome skull figurine, Glitched Skullz look). *Glitch Step*: +15% Dodge, -2 Armor; each Dodge teleports you a short hop. Starts with **Fork**. Crit/dodge build.
4. **ACID** (Cybertruck then Mars guide, pixel-ized, no cigarette). *Mission Control*: +4 Engineering, +10 Luck; can only hold 4 weapons but each gadget counts double toward class bonuses. Starts with **850HP Lightbar**. Gadget/Luck build.
5. **The Cybertruck "Therapy Toaster"** (plate: THERAPY TOASTER, no logos). *Pickup Rules*: +30% speed, +3 Armor, big hitbox; can't use melee. Starts with **Toast Launcher**. Gun build.

Unlockables (Brotato-style, win a Danger level to get them): **Punk** (fast glass cannon) and **Butter** (slow tank). Their sprites already exist.

## First 8 weapons (class tags in brackets)
Classes (kept to six for v1): **Cutlery** (+Crit%, +Melee), **Butter** (+Life Steal, slows enemies), **Toaster** (+Elemental, burn), **Bruiser** (+Armor, +Max HP, -Speed), **Gun** (+Range), **Gadget** (+Engineering).
1. **Butter Knife** [Cutlery, Butter]: quick melee thrust, hits a line.
2. **Fork** [Cutlery]: long lunge, extra crit.
3. **Oven Mitts** [Bruiser]: short, hard punches, small knockback (Final Bite punch 14 / kick 22 as the base).
4. **Chomp** [Bruiser, Butter]: short bite, big hit, heals on hit (Final Bite bite 42 / heals 12 as the base).
5. **Toast Launcher** [Toaster, Gun]: toast rocket, crumb trail, small explosion.
6. **Butter Blaster** [Butter, Gun]: shots leave a slippery slow patch.
7. **Rusty Coil** [Toaster, Gadget]: zaps nearby enemies, adds burn.
8. **850HP Lightbar** [Gadget, Toaster]: pulses a blinding flash that stuns and damages around you.
Each comes in tier I-IV (named **Pale, Golden, Dark, Charcoal** toast shades). Two same-tier copies combine up a tier. 6 slots, as in the original.

Item pool for v1 (all names from his games): Oven Mitt, Pop-Up Spring, Golden Toast, Bread Tie, Extension Cord, Therapy Couch, Crumb Tray, Hot Sauce, CRT Helmet, Smoke Alarm, Jam Packet, Glitch Filter.

## Enemies (reuse first) and bosses
1. **Punk** (Final Bite): fast, light. 42 HP, 9 dmg.
2. **Butter** (Final Bite): slow bruiser, 98 HP, 16 dmg. Leaves a butter patch when it dies.
3. **Burnt Toast** (Skullz/Pit): straight-line charger.
4. **Rage Toaster** (Crypt): charges, pops toast shots when it hits a wall.
5. **Antenna Skull** (Skullz): stays back and fires signal bolts.
6. **Butter Bomber** (Skullz): dives in and bursts.
Weak filler: **Crumbling** (breaks into crumbs). Elites at waves 11-18 on Danger 2+: **Chrome Screamer** (shriek stuns), **Quartz King**, **Hive Skull** (shockwaves). Each drops a Legendary item and a heal.

**Boss, wave 20: The Therapy Toaster truck** (Final Bite boss, 340 HP in the brawler, scaled up): idle, telegraph, fast charge, recover; also spits toast slices from the bed. When it goes down: "Grand prize. Eat it." and win text "He ate the truck."
**Danger 5 second boss: The Glitch** (Skullz finale). Both fight at once, like Brotato's two-boss wave.
Coty's persona bosses (Toasty Coty, Triggered Coty, Yellow Blankey, InsiderNoThreat) stay out of the first build; good for an endless mode later.

## Shop and wave loop as adapted
- **CRUMB-O-MAT**: 4 offers per shop (weapons and items). Buy, or lock with a **Bread Tie** (his item). **Reroll** price rises each press and resets every shop (Brotato's formula). Buy all 4 = one free reroll. Recycle gives 25% back.
- Price inflation by wave, tiers unlock by wave (II from shop 2, III from 4, IV from 8).
- Level-up cards: 1 of 4 stat picks, tiers I-IV.
- **Stats (v1, 16)**: Max HP, HP Regen, Life Steal, Damage %, Melee, Ranged, Elemental, Engineering, Attack Speed, Crit, Range, Armor, Dodge, Speed, Luck, Harvesting. (Harvesting = "Crumb Tray": +crumbs/XP each wave, grows 5%.)
- **Burn Levels 0-5** instead of Danger: 0 base; 1 more enemy types; 2 one elite wave (11/12); 3 +12% enemy HP/damage; 4 +26% and three special waves (11-12, 14-15, 17-18); 5 +40% and two bosses. Clearing a level unlocks a character.
- Shop shows a "next waves" radar from Burn 2.
- Run ends at 0 HP, or when the boss dies.

## Look, sound, scope
- 16-bit pixel look to match Final Bite and Skullz, with his brand glitch: black, #FFD400 yellow, hot pink, scanlines, RGB-split on crits and hits. Arena: Toaster Lot (cracked lot, chain-link, silver trucks, purple storm sky) using his existing background.
- Procedural WebAudio only (like his other games): chiptune bass loop, punch/chomp hits, boss horn, win fanfare. No music files.
- Own art only: no outside-artist GIFs in v1 unless Coty re-approves them for this game.

## Tech plan
- **Vanilla JS + Canvas 2D**, no libraries, one `index.html` with a small `/js` folder bundled at build to one page. Fits his GitHub Pages games.
- 1280x720 logical canvas, scaled to fit. Fixed 60 Hz update with interpolated render. Object pools, spatial-hash grid for collisions, cap ~250 live enemies, damage numbers pooled.
- **Controls**: desktop WASD/arrows (+ gamepad later); **Android/touch: floating virtual stick** on the left thumb, nothing else needed in combat; shop and cards are big tap targets (44px+). Weapons **auto-aim** nearest enemy in range (melee swings at the nearest too).
- Data-driven tables (`CHARACTERS`, `WEAPONS`, `ENEMIES`, `ITEMS`, `WAVES`, `STATS`) like his Skullz/Crypt code, so adding things is a line of data.
- Save: localStorage (unlocks, best wave per Burn level). Optional ARTcade high-score hook he already uses (`hs-report-v1.js`).
- Art: Phase 1 slice the Final Bite atlas (Fat Coty, Punk, Butter, truck); code-draw the rest with his Skullz/Crypt sprite functions; pixel-ize ACID, the Cybertruck and Chrome Skull. 
- Test: headless Chrome smoke + frame-time check with 250 enemies at 390x844 and 1280x720.
- Milestones: (1) arena + move + auto-fire + 3 enemies; (2) waves, crumbs, level-ups; (3) shop, tiers, combine, classes; (4) 5 characters, elites, boss; (5) touch polish + audio + Burn levels.

## Decisions for Coty
1. **Title**: Last Slice / Burnt Out / Toast Survivors: Therapy Hours?
2. **Which characters** (of Fat Coty, Mr. Toasty, Chrome Skull, ACID, Cybertruck; I suggest the first three plus the Cybertruck)? And is it OK that Fat Coty plays here when he's a boss in Crypt/Skullz?
3. **Art rule**: pixel style with his own art only (my plan), or also feature outside-artist GIFs / specific SkulRz tokens (needs his fresh OK for this game)?
