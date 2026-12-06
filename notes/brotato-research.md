# Brotato core loop — research notes

Sources: Brotato Wiki (brotato.wiki.spellsandguns.com: Waves, Stats, Shop, Upgrades, Weapons, Characters, Danger Levels, Horde Wave, Endless Mode), gemelog Danger Levels page, brotator.com Endless article. Fetched 2026-12-06. Numbers are for the current game (1.1.x); we copy the *shape*, not every number.

## Run structure
- One character, one arena, **20 waves**. Wave timers: 20s, 25s, 30s, 35s, 40s, 45s, 50s, 55s, then 60s for waves 9-19, **wave 20 = 90s** (boss wave; ends when boss(es) die).
- You move; weapons **auto-aim and auto-fire**. Only decision in combat is where to stand / what to dodge.
- End of wave: all loose Materials are auto-collected, consumables and loot crates picked up, then **level-up picks** (one per level gained), then the **Shop**.
- Enemies drop **Materials** (currency + XP). Fruits/consumables heal. Loot crates drop items.
- Lose at 0 HP. Win = survive wave 20 and kill the boss(es). Endless mode exists after 20 (not needed for v1).

## Shop (between waves)
- Offers **4** items/weapons; each can be **bought** or **locked** (locked ones stay, keep their price, survive rerolls).
- **Reroll** costs Materials, rises with each reroll in that shop, resets per shop. Formula: increase = floor(0.40 x wave) (min 1); first reroll = floor(0.75 x wave) + increase. Buying all 4 gives a free reroll.
- Price inflation: `(base + wave + base x 0.1 x wave) x shop_price_mult`. Items cost min 1.
- Rarity tiers I-IV gate by wave: tier II from shop 2, III from 4, IV from 8. Luck pushes rarity up.
- **Recycle** an item/weapon for ~25% of price. Items stack (most are unlimited), so builds snowball.
- Character may restrict which weapons are offered (e.g. melee-only, guns-only).

## Weapons
- **6 weapon slots** (some characters differ: 1, 12, 24, or none).
- **Tiers I-IV** (Common / Uncommon / Rare / Legendary). Two identical weapons of the **same tier combine into one of the next tier** (also auto-combines if slots are full and you buy a duplicate). Max tier IV.
- Weapons are **melee** (sweep or thrust, hit many, return after a delay) or **ranged** (projectiles, one target unless pierce/bounce). Damage = base + sum(stat x scaling%): e.g. `20 (80% Melee)` = 20 + 0.8 x Melee Damage.
- **Weapon classes / set bonuses**: each weapon has 1-2 class tags; bonus scales with how many *distinct weapons* of the class you hold (2-6). Examples from the game:
  - Blade: +Melee Damage, +Life Steal  | Blunt: +Armor, +Max HP, -Speed | Elemental: +Elemental Damage
  - Gun: +Range | Precise: +Crit | Heavy: +% Damage | Medical: +HP Regen | Support: +Harvesting
  - Tool: +Engineering | Explosive: +explosion size | Ethereal: +Dodge, -Armor | Unarmed: +Dodge | Musical: +Luck | Primitive: +Max HP
  - Pattern: every class gives one clean bonus; some carry a cost (Blunt slows you, Ethereal lowers Armor).

## Stats
Primary: **Max HP, HP Regen, Life Steal, % Damage, Melee Damage, Ranged Damage, Elemental Damage, Attack Speed, Crit Chance, Engineering, Range, Armor, Dodge, Speed, Luck, Harvesting.**
- % Damage multiplies everything (not structures). Melee/Ranged/Elemental feed weapon scaling.
- Armor = percent damage reduction with diminishing returns (each point ~ +6.66% effective HP). Dodge cap 60%.
- Life Steal = chance per hit to heal 1 HP (max one proc per 0.1s).
- Regen: first point 0.2 HP/s, then +0.089/s each.
- Attack Speed has diminishing returns; Range also slows melee a bit.
- Luck: better drops, higher rarity of shop items and level-up offers.
- **Harvesting**: +N Materials and XP at end of each wave, **grows 5% every wave** (stops growing after 20). It is the "economy build" stat.
- Negatives are real: many items trade one stat for another.

## Level-ups
- Gain XP from Materials. Each level = **pick 1 of 4 stat upgrades** (can reroll with the shop reroll price scale).
- Upgrade tiers I-IV. Guaranteed tier on certain levels: L1 tier I, L5 tier II, L10/15/20 tier III, L25+ every 5th tier IV. Otherwise luck + level decide.
- Stat gains per tier I/II/III/IV: Max HP 3/6/9/12; Regen 2/3/4/5; Life Steal 1/2/3/4; Damage% 5/8/12/16; Melee 2/4/6/8; Ranged 1/2/3/4; Elemental 1/2/3/4; Attack Speed 5/10/15/20; Crit 3/5/7/9; Engineering 2/3/4/5; Range 15/30/45/60; Armor 1/2/3/4; Dodge 3/6/9/12; Speed 3/6/9/12; Luck 5/10/15/20; Harvesting 5/8/10/12.

## Characters
- ~50 in the full game. Each has a **simple rule** that changes how you build: starting weapon/stats, banned weapon types, one big +/- (examples: Brawler = fists only; Ranger = guns only; Mage = elemental; Engineer = structures; Lucky = luck-based; Pacifist = earns from not killing; Glutton/Farmer = harvesting; One Armed = 1 weapon, big bonuses; Multitasker = 12 weapons, weaker).
- Characters unlock by achievements, often by clearing a Danger level.

## Danger levels 0-5
Each level keeps the ones before it.
- D0 baseline | D1 new enemy types | D2 adds elite/horde waves (1, on wave 11 or 12)
- D3 enemy HP and damage +12% | D4 +26%, **three** elite/horde waves | D5 +40%, three special waves, **two bosses at wave 20**
- Clearing a level unlocks a character (One Armed, Bull, Soldier, Masochist, Knight, Demon).
- (Nightmare / DLC tier exists above 5; skip.)

## Elites, hordes, bosses
- Special waves: 11 or 12, 14 or 15, 17 or 18; the last is always an **Elite wave**. First two are 60% elite / 40% horde.
- **Elite**: one of 3 elites with its own attack pattern appears alongside normal enemies; killing it drops a Legendary crate + 100 HP heal. No repeats in a run.
- **Horde**: extra enemies spawn, but they drop ~35% fewer Materials.
- Shop shows an incoming-wave radar on D2+ so you can prepare.
- **Wave 20 boss** (1 boss, or 2 on D5). Run ends when it dies.
- Endless: waves 21+ scale HP/damage/speed on a growing factor; both bosses every 10th wave; harvesting decays. (Stretch goal only.)

## What to copy vs change for us
Copy: 20 timed waves, auto-fire, materials -> shop (4 slots, buy/lock/reroll), 6 slots, tier I-IV combine, class set bonuses, level-up 1-of-4, Harvesting, Danger 0-5, special waves + wave-20 boss.
Change: art, names, weapons, enemies, characters, shop skin (CRUMB-O-MAT), tier names (toast shades), and keep stat count smaller at first (see pitch).
