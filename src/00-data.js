'use strict';
// ===================================================================
// TOAST SURVIVORS: THERAPY HOURS — data tables
// Edit these to add characters, weapons, items, enemies and waves.
// ===================================================================
const VIEW_W=1280,VIEW_H=720,WORLD_W=1500,WORLD_H=900,STEP=1/60;
const STATS=['maxhp','regen','lifesteal','dmg','melee','ranged','elem','eng','aspd','crit','range','armor','dodge','speed','luck','harvest'];
const STAT_LABEL={maxhp:'Max HP',regen:'HP Regen',lifesteal:'Life Steal',dmg:'% Damage',melee:'Melee Dmg',ranged:'Ranged Dmg',elem:'Elemental Dmg',eng:'Engineering',aspd:'% Attack Speed',crit:'% Crit',range:'Range',armor:'Armor',dodge:'% Dodge',speed:'% Speed',luck:'Luck',harvest:'Harvesting'};
// level-up upgrades: values for tiers I..IV (same shape as the original loop)
const UPGRADES={maxhp:[3,6,9,12],regen:[2,3,4,5],lifesteal:[1,2,3,4],dmg:[5,8,12,16],melee:[2,4,6,8],ranged:[1,2,3,4],elem:[1,2,3,4],eng:[2,3,4,5],aspd:[5,10,15,20],crit:[3,5,7,9],range:[15,30,45,60],armor:[1,2,3,4],dodge:[3,6,9,12],speed:[3,6,9,12],luck:[5,10,15,20],harvest:[5,8,10,12]};
const UP_NAME={maxhp:'Crust',regen:'Therapy',lifesteal:'Sweet Tooth',dmg:'Hot Plate',melee:'Knuckles',ranged:'Aim',elem:'Coils',eng:'Wiring',aspd:'Pop-Up Timer',crit:'Sharp Crumbs',range:'Long Cord',armor:'Oven Glove',dodge:'Glitch Step',speed:'Butter Feet',luck:'Lucky Slice',harvest:'Crumb Tray'};
const TIER_NAME=['Pale','Golden','Dark','Charcoal'];
// toast shades: border/ink colour per tier, plus a glow colour used for tier effects
const TIER_COL=['#f0e2b6','#ffbe2e','#d0702a','#ff4a1c'];
const TIER_GLOW=['#fff3c4','#ffd400','#ff8a2a','#ff3a10'];
const TIER_SCALE=[1,1.15,1.32,1.55];

// weapon classes (set bonuses). lv = held weapons of the class minus 1 (2 weapons = lv1 ... 6 = lv5)
const CLASSES={
  cutlery:{name:'Cutlery',col:'#d7dbe3',desc:lv=>`+${2*lv} Melee, +${3*lv}% Crit`,apply:(s,lv)=>{s.melee+=2*lv;s.crit+=3*lv}},
  butter:{name:'Butter',col:'#ffe27a',desc:lv=>`+${lv} Life Steal, +${lv} Regen`,apply:(s,lv)=>{s.lifesteal+=lv;s.regen+=lv}},
  toaster:{name:'Toaster',col:'#ff7a1a',desc:lv=>`+${lv} Elemental`,apply:(s,lv)=>{s.elem+=lv}},
  bruiser:{name:'Bruiser',col:'#ff2d8a',desc:lv=>`+${lv} Armor, +${3*lv} Max HP, -${2*lv}% Speed`,apply:(s,lv)=>{s.armor+=lv;s.maxhp+=3*lv;s.speed-=2*lv}},
  gun:{name:'Gun',col:'#00f0ff',desc:lv=>`+${15*lv} Range`,apply:(s,lv)=>{s.range+=15*lv}},
  gadget:{name:'Gadget',col:'#9dff6a',desc:lv=>`+${lv} Engineering`,apply:(s,lv)=>{s.eng+=lv}},
  glitch:{name:'Glitch',col:'#ff00c8',desc:lv=>`+${2*lv}% Dodge, +${2*lv}% Crit`,apply:(s,lv)=>{s.dodge+=2*lv;s.crit+=2*lv}},
};

// weapons: arrays are per tier I..IV. kind: thrust (melee line), proj (ranged), chain (zap), aura (pulse)
const WEAPONS={
  knife:{name:'Butter Knife',cls:['cutlery','butter'],kind:'slash',melee:true,dmg:[6,10,16,26],sc:{melee:.8},cd:[.85,.8,.74,.66],range:135,arc:[100,112,124,140],crit:.18,critx:2,price:14,sfx:'swish',desc:'Buttery slash arc. Hits everything in the swing.'},
  fork:{name:'Fork',cls:['cutlery'],kind:'jab',melee:true,dmg:[9,15,24,38],sc:{melee:1},cd:[1.2,1.15,1.05,.95],range:205,w:24,crit:.28,critx:2.3,price:18,sfx:'clink',desc:'Long triple-prong jab. Pierces a line. Big crits.'},
  mitts:{name:'Oven Mitts',cls:['bruiser'],kind:'punch',melee:true,dmg:[10,17,27,42],sc:{melee:1.1},cd:[1,.95,.9,.82],range:130,shock:[55,65,78,95],kb:34,crit:.05,critx:1.5,price:16,sfx:'thud',desc:'Heavy punch. Shockwave knocks back everything nearby.'},
  chomp:{name:'Chomp',cls:['bruiser','butter'],kind:'bite',melee:true,dmg:[20,30,44,66],sc:{melee:1.2},cd:[1.3,1.2,1.1,1],range:100,crit:.1,critx:2,heal:[1,1,2,3],price:20,sfx:'chomp',desc:'Toothy snap on one foe. Heals you on hit.'},
  launcher:{name:'Toast Launcher',cls:['toaster','gun'],kind:'toast',dmg:[14,20,30,46],sc:{ranged:.8,elem:.5},cd:[1.45,1.35,1.25,1.1],range:440,spd:560,shards:[4,5,6,8],crit:.05,critx:1.5,price:24,sfx:'pop',desc:'Spinning toast slice. Pops into crumb shrapnel.'},
  blaster:{name:'Butter Blaster',cls:['butter','gun'],kind:'stream',dmg:[5,8,11,16],sc:{ranged:.55},cd:[.3,.28,.26,.23],range:330,spd:620,slick:[.18,.22,.26,.32],crit:.04,critx:1.8,price:18,sfx:'squelch',desc:'Melted-butter stream. Leaves slick puddles that slow foes.'},
  coil:{name:'Rusty Coil',cls:['toaster','gadget'],kind:'chain',dmg:[6,10,15,24],sc:{elem:1,eng:.3},cd:[1.05,1,.95,.85],range:240,chains:[2,2,3,4],burn:[2,3,4,6],crit:.03,critx:1.5,price:20,sfx:'zap',desc:'Red-hot coil arcs jump between foes. Burns.'},
  lightbar:{name:'850HP Lightbar',cls:['gadget','toaster'],kind:'beam',dmg:[5,8,13,22],sc:{eng:1,elem:.5},cd:[2,1.9,1.8,1.6],range:230,sweep:[1.3,1.5,1.7,2],burn:[1,2,3,4],stun:.35,crit:0,critx:1,price:22,sfx:'hum',desc:'Sweeping light beam. Sears and stuns what it crosses.'},
  // ---- v3 arsenal: persist = always-on (orbit / summon / tether); others fire on cooldown ----
  cord:{name:'Extension Cord',cls:['gadget','glitch'],kind:'tether',persist:true,noRot:true,dmg:[6,8,11,15],sc:{eng:.5,elem:.2},cd:[.45,.42,.4,.36],range:250,links:[1,2,2,3],ramp:1,crit:.05,critx:1.5,price:20,sfx:'plug',desc:'Plugs into the nearest foe and holds it frozen while the current ramps up. More plugs each tier.'},
  halo:{name:'Toast Halo',cls:['toaster','butter'],kind:'orbit',persist:true,noRot:true,dmg:[5,9,15,24],sc:{melee:.3,elem:.5},cd:[.55,.5,.45,.4],n:[2,3,4,5],orad:78,sr:13,spin:[2.4,2.7,3,3.4],kb:140,range:92,crit:.06,critx:1.6,price:22,sfx:'halo',desc:'Toast slices orbit you and clip anything that wanders close. More slices each tier.'},
  alarm:{name:'Smoke Alarm',cls:['gadget'],kind:'pulse',noRot:true,dmg:[6,11,19,31],sc:{eng:.9},cd:[2.4,2.2,2,1.8],range:200,stun:[.35,.45,.55,.7],crit:.04,critx:1.5,price:20,sfx:'beep',desc:'BEEP BEEP BEEP. A shrieking ring rolls out from you, hurting and stunning everything it crosses.'},
  skull:{name:'Skullz Familiar',cls:['glitch'],kind:'familiar',persist:true,noRot:true,dmg:[8,12,18,28],sc:{melee:.4,elem:.4},cd:[1,.9,.8,.7],range:300,n:[1,2,2,3],bounce:[0,0,1,2],crit:.1,critx:1.8,price:24,sfx:'blink',desc:'A chrome skull glitch-dashes through foes, then floats home. Tier III and up it hops on to the next victim.'},
  cannon:{name:'No-Signal Cannon',cls:['glitch','gun'],kind:'glitchshot',dmg:[14,20,29,42],sc:{ranged:.8},cd:[1.35,1.3,1.2,1.1],range:400,spd:420,pierce:[2,3,4,6],crit:.08,critx:1.7,price:22,sfx:'glitch',desc:'Fires a glitch orb that blinks forward in jumps, punching through the crowd.'},
  rctruck:{name:'RC Therapy Truck',cls:['bruiser','toaster'],kind:'rc',dmg:[16,24,35,52],sc:{elem:.5,eng:.4},cd:[3.2,3,2.8,2.5],range:430,spd:680,passes:[0,0,1,1],kb:760,crit:.05,critx:1.5,price:26,sfx:'honk',desc:'A pocket Therapy Toaster pickup charges through the lot and bowls everything over. Higher tiers come back for a second pass.'},
  sauce:{name:'Hot Sauce Lobber',cls:['toaster','gun'],kind:'lob',dmg:[10,15,23,36],sc:{elem:.8,ranged:.3},cd:[1.9,1.8,1.65,1.5],range:400,rad:[56,62,70,80],pool:[48,56,66,78],dur:[3.5,4,4.5,5],crit:.05,critx:1.5,price:22,sfx:'glug',desc:'Lobs a bottle that shatters into a burning puddle. Everything standing in it keeps cooking.'},
  jam:{name:'Jam Trap',cls:['butter','gadget'],kind:'mine',noRot:true,dmg:[16,24,36,56],sc:{eng:.8,elem:.2},cd:[2.4,2.2,2,1.8],range:320,max:[3,4,5,6],trig:34,rad:[70,78,88,100],heal:[0,0,1,2],life:14,crit:.04,critx:1.5,price:18,sfx:'plop',desc:'Drops sticky grape-jam mines. They arm, then burst and gum up whoever steps on them.'},
};
const TIER_PRICE=[1,1.9,3.5,6.5];

// items (stack). fx are stat deltas; flags handled in code.
const ITEMS={
  ovenmitt:{name:'Oven Mitt',fx:{armor:2,speed:-2},flag:'block',price:22,desc:'+2 Armor, -2% Speed. Blocks the first hit each wave.'},
  spring:{name:'Pop-Up Spring',fx:{maxhp:2},flag:'spring',price:24,desc:'+2 Max HP. When hit, fire a ring of crumbs.'},
  goldtoast:{name:'Golden Toast',fx:{},flag:'revive',price:45,unique:true,desc:'Revive once at half HP.'},
  cord:{name:'Extension Cord',fx:{range:40,aspd:5},price:20,desc:'+40 Range, +5% Attack Speed.'},
  couch:{name:'Therapy Couch',fx:{regen:3,speed:-1},price:18,desc:'+3 HP Regen, -1% Speed. Lie down. Talk about it.'},
  tray:{name:'Crumb Tray',fx:{harvest:6},flag:'magnet',price:20,desc:'+6 Harvesting, +40% pickup range.'},
  hotsauce:{name:'Hot Sauce',fx:{dmg:8,elem:1,maxhp:-2},price:24,desc:'+8% Damage, +1 Elemental, -2 Max HP.'},
  crt:{name:'CRT Helmet',fx:{maxhp:5,armor:1,speed:-2},price:22,desc:'+5 Max HP, +1 Armor, -2% Speed.'},
  alarm:{name:'Smoke Alarm',fx:{dodge:5,luck:5},price:20,desc:'+5% Dodge, +5 Luck. Beep.'},
  jam:{name:'Jam Packet',fx:{maxhp:4,regen:1},flag:'jam',price:16,desc:'+4 Max HP, +1 Regen. Snacks heal +1 more.'},
  glitch:{name:'Glitch Filter',fx:{dodge:9,armor:-1},price:22,desc:'+9% Dodge, -1 Armor.'},
  sourdough:{name:'Sourdough Starter',fx:{},flag:'grow',price:18,desc:'+2 Max HP at the end of every wave.'},
};

// characters
const CHARS={
  fatcoty:{name:'Fat Coty',sub:'Big Appetite',start:'chomp',base:{maxhp:10,speed:-15},rules:['+10 Max HP, -15% Speed','Dodge is always 0','Kills can drop snacks that heal (+5%)'],slots:6,col:'#ff2d8a'},
  mrtoasty:{name:'Mr. Toasty',sub:'Pop-Up',start:'coil',base:{elem:3,aspd:10,maxhp:-2},rules:['+3 Elemental, +10% Attack Speed, -2 Max HP','Weapons without Toaster or Gadget tags cost 20% more'],slots:6,col:'#FFD400'},
  chrome:{name:'Chrome Skull',sub:'Glitch Step',start:'fork',base:{dodge:15,armor:-2,crit:5},rules:['+15% Dodge, -2 Armor, +5% Crit','Every dodge teleports you a short hop'],slots:6,col:'#00f0ff'},
  acid:{name:'ACID',sub:'Mission Control',start:'lightbar',base:{eng:4,luck:10},rules:['+4 Engineering, +10 Luck','Only 4 weapon slots','Gadget weapons count double for class bonuses'],slots:4,col:'#d7c36a'},
  truck:{name:'Therapy Toaster',sub:'Pickup Rules',start:'launcher',base:{speed:30,armor:3},rules:['+30% Speed, +3 Armor, bigger hitbox','Cannot use melee weapons'],slots:6,col:'#d7dbe3',r:30},
};

// enemies (wave-1 base numbers; scaled per wave)
const ENEMIES={
  punk:{name:'Punk',hp:4,hpw:2.2,spd:150,dmg:1,dmgw:.5,r:20,ai:'chase',crumbs:1,from:1},
  burnt:{name:'Burnt Toast',hp:3,hpw:1.8,spd:85,dmg:2,dmgw:.5,r:17,ai:'charger',crumbs:1,from:1},
  bomber:{name:'Butter Bomber',hp:2,hpw:1.3,spd:175,dmg:3,dmgw:.7,r:16,ai:'bomber',crumbs:1,from:2},
  butter:{name:'Butter',hp:12,hpw:6,spd:68,dmg:2,dmgw:.7,r:28,ai:'chase',crumbs:3,from:3,patch:true},
  antenna:{name:'Antenna Skull',hp:6,hpw:2.6,spd:85,dmg:1,dmgw:.4,r:19,ai:'shooter',crumbs:2,from:4},
  rage:{name:'Rage Toaster',hp:9,hpw:4,spd:60,dmg:2,dmgw:.6,r:24,ai:'rage',crumbs:2,from:5},
  // elites
  screamer:{name:'Chrome Screamer',hp:180,hpw:40,spd:95,dmg:3,dmgw:.6,r:34,ai:'screamer',crumbs:20,elite:true},
  hive:{name:'Hive Skull',hp:240,hpw:45,spd:60,dmg:4,dmgw:.6,r:40,ai:'hive',crumbs:20,elite:true},
  quartz:{name:'Quartz King',hp:200,hpw:40,spd:80,dmg:3,dmgw:.6,r:34,ai:'quartz',crumbs:20,elite:true},
  // bosses
  tt:{name:'THE THERAPY TOASTER',hp:1500,hpw:0,spd:0,dmg:6,dmgw:0,r:70,ai:'truck',crumbs:0,boss:true},
  glitchboss:{name:'THE GLITCH',hp:1100,hpw:0,spd:90,dmg:4,dmgw:0,r:42,ai:'glitch',crumbs:0,boss:true},
};
// run lengths: wave timers (last wave = boss)
const RUNS={
  10:{len:10,times:[20,25,30,35,40,45,50,55,60,90],elites:[[6],[5,7,8]],scale:1.6},   // short run scales faster
  20:{len:20,times:[20,25,30,35,40,45,50,55,60,60,60,60,60,60,60,60,60,60,60,90],elites:[[11],[11,14,17]],scale:1},
};
// Burn levels (difficulty): hp/dmg multipliers and special waves
const BURN=[
  {name:'Burn 0',hp:1,dmg:1,elites:0,desc:'Lightly toasted.'},
  {name:'Burn 1',hp:1,dmg:1,elites:0,more:true,desc:'More enemy types sooner.'},
  {name:'Burn 2',hp:1,dmg:1,elites:1,more:true,desc:'One elite wave.'},
  {name:'Burn 3',hp:1.12,dmg:1.12,elites:1,more:true,desc:'Enemies +12% HP/damage.'},
  {name:'Burn 4',hp:1.26,dmg:1.26,elites:3,more:true,desc:'+26%, three elite waves.'},
  {name:'Burn 5',hp:1.4,dmg:1.4,elites:3,more:true,two:true,desc:'+40%, two bosses at the end.'},
];
// art pieces (downscaled 8-frame sheets of GIFs). own = Coty Lake's own art.
const ART=[
 {f:'assets/art/g01.jpg',n:8,t:'GLITCHED SKULLZ #037',col:'GLITCHED SKULLZ',by:'Coty Lake (Mr. Toasty)',own:1},
 {f:'assets/art/g02.jpg',n:8,t:'GLITCHED SKULLZ #027',col:'GLITCHED SKULLZ',by:'Coty Lake (Mr. Toasty)',own:1},
 {f:'assets/art/g03.jpg',n:8,t:'GLITCHED SKULLZ #081',col:'GLITCHED SKULLZ',by:'Coty Lake (Mr. Toasty)',own:1},
 {f:'assets/art/g04.jpg',n:8,t:'GLITCHED SKULLZ #064',col:'GLITCHED SKULLZ',by:'Coty Lake (Mr. Toasty)',own:1},
 {f:'assets/art/g05.jpg',n:8,t:"5 O'Clock",col:'Cityscape',by:'Cityscape (collection; artist name not published)'},
 {f:'assets/art/g06.jpg',n:8,t:'Under Construction',col:'Cityscape',by:'Cityscape (collection; artist name not published)'},
 {f:'assets/art/g07.jpg',n:8,t:"I don't want to be a good person",col:'Unexpressed Fractality of Progress',by:'yoshiromare.eth'},
 {f:'assets/art/g08.jpg',n:8,t:'Not in Control',col:'Digital Art',by:'Digital Art (collection; artist name not published)'},
 {f:'assets/art/g09.jpg',n:8,t:'× BΛD ×',col:'DRK☠ΞVʘ',by:'SoLjinN'},
 {f:'assets/art/g10.jpg',n:8,t:'◤◢ MΞLTINԌ ◣◥',col:'DRK☠ΞVʘ',by:'SoLjinN'},
 {f:'assets/art/g13.jpg',n:8,t:'Crimson Static Revenant',col:'Pixeltopia',by:'XYZ_Madness'},
 {f:'assets/art/g14.jpg',n:8,t:'Despair.',col:'Heathens.',by:'Grims.'},
 {f:'assets/art/g15.jpg',n:8,t:'intextual ➊➐',col:'INTEXTUAL',by:'tzdigi'},
 {f:'assets/art/g16.jpg',n:8,t:'The Quiet Between Us',col:'Just Failed Fantasy',by:'failure001.tez'},
];
