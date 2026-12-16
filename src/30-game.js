// ===================================================================
// GAME — run state, waves, combat, AI, rendering. Fixed 60 Hz update.
// ===================================================================
const G={state:'loading',paused:false,speed:1,auto:false,god:false,t:0,shake:0,shakeAmp:0,flash:0,hitstop:0,trans:0,fps:60};
let R=null; // current run
const keys={};
const stick={on:false,id:null,ox:0,oy:0,x:0,y:0};
let cv,cx2d,camX=0,camY=0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, dist2=(ax,ay,bx,by)=>(ax-bx)*(ax-bx)+(ay-by)*(ay-by), rr=(a,b)=>a+Math.random()*(b-a), pick=a=>a[(Math.random()*a.length)|0];
const SAVE_KEY='toast-survivors-v1';
function loadSave(){try{const v=JSON.parse(localStorage.getItem(SAVE_KEY));if(!(v&&typeof v=='object'&&!Array.isArray(v)))return {};
  const b=v.best;if(b!==undefined&&!(b&&typeof b=='object'&&CHARS[b.char]&&Number.isFinite(+b.wave)))delete v.best; // corrupt best run: drop it rather than show a blank entry
  else if(b){b.wave=+b.wave||0;b.burn=+b.burn||0;b.len=+b.len||10}
  return v}catch(e){return {}}}
function writeSave(s){try{localStorage.setItem(SAVE_KEY,JSON.stringify(s))}catch(e){}}

// ---------- run setup ----------
function newRun(charId,burn,len){
  const ch=CHARS[charId];
  R={char:charId,ch,burn,len,run:RUNS[len],wave:0,t:0,waveTime:0,boss:false,
    p:{x:WORLD_W/2,y:WORLD_H/2,r:ch.r||18,hp:1,face:1,iframe:0,anim:0,moving:false,hop:0,lsCd:0,regenAcc:0},
    enemies:[],pb:[],eb:[],pick:[],zones:[],fx:[],texts:[],tele:[],
    crumbs:0,xp:0,level:0,pending:0,weapons:[],items:{},up:{},locks:[false,false,false,false],offers:[],
    rerollN:0,lvRerollN:0,kills:0,spawnT:0,elitesLeft:[],usedElites:[],blockLeft:0,revived:false,harvestBonus:0,growHP:0,s:null,over:false,feastT:0,bossDead:false};
  R.weapons.push({id:ch.start,tier:0,cd:.5,anim:0,ax:0,ay:0,ang:0});
  // pick elite waves
  const n=BURN[burn].elites;const ew=R.run.elites[n>=3?1:0];R.eliteWaves=n?ew.slice(0,n):[];
  calcStats();R.p.hp=R.s.maxhp;
  startWave(1);
}
function calcStats(){
  const s={};for(const k of STATS)s[k]=0;s.maxhp=15;
  const add=o=>{for(const k in o)s[k]+=o[k]};
  add(R.ch.base);add(R.up);
  for(const id in R.items){const it=ITEMS[id],n=R.items[id];for(const k in it.fx)s[k]+=it.fx[k]*n}
  s.maxhp+=R.level+R.growHP;
  // class bonuses
  const cnt={};for(const w of R.weapons)for(const c of WEAPONS[w.id].cls)cnt[c]=(cnt[c]||0)+((R.char=='acid'&&c=='gadget')?2:1);
  R.classLv={};for(const c in cnt){const lv=Math.min(5,cnt[c]-1);if(lv>0){CLASSES[c].apply(s,lv);R.classLv[c]=lv}}
  if(R.char=='fatcoty')s.dodge=0;
  s.maxhp=Math.max(1,Math.round(s.maxhp));
  R.s=s;if(R.p.hp>s.maxhp)R.p.hp=s.maxhp;
}
function waveScale(){return (R.wave-1)*R.run.scale} // effective waves past 1
function effWave(){return 1+waveScale()+(BURN[R.burn].more?1:0)}
function startWave(n){
  R.wave=n;R.boss=n===R.run.len;R.waveTime=R.t=R.run.times[n-1];R.spawnT=1;R.blockLeft=(R.items.ovenmitt||0);
  R.enemies.length=R.eb.length=R.pb.length=R.zones.length=R.tele.length=0;
  R.p.x=WORLD_W/2;R.p.y=WORLD_H/2;R.p.hp=R.s.maxhp;R.p.iframe=1;
  R.eliteDue=R.eliteWaves.includes(n)?2.5:-1;
  if(R.boss){spawnEnemy('tt',WORLD_W/2,140);if(BURN[R.burn].two)spawnEnemy('glitchboss',WORLD_W/2,WORLD_H-140);sfx('horn');banner('WAVE '+n+' — THE THERAPY TOASTER',3)}
  else banner('WAVE '+n,1.6);
  resetW2();G.state='play';sfx('wave');G.trans=.55;sfx('trans');
}
let BAN={t:0,txt:''};function banner(txt,t){BAN={txt,t,max:t}}
function endWave(){
  // bag all crumbs, harvesting, then level-ups and shop
  let bag=0;for(const c of R.pick)if(c.k=='crumb')bag+=c.v;R.pick.length=0;
  if(bag){R.crumbs+=bag;gainXP(bag)}
  const h=Math.round(R.s.harvest*(1+R.harvestBonus));if(h>0){R.crumbs+=h;gainXP(h)}
  if(R.s.harvest>0)R.harvestBonus+=.05;
  if(R.items.sourdough){R.growHP+=2*R.items.sourdough;calcStats()}
  R.enemies.length=0;R.eb.length=0;R.pb.length=0;R.tele.length=0;
  R.rerollN=0;R.lvRerollN=0;
  if(R.pending>0)UI.levelUp();else openShop();
}
function gainXP(v){R.xp+=v;while(R.xp>=xpNeed(R.level)){R.xp-=xpNeed(R.level);R.level++;R.pending++;calcStats();R.p.hp=Math.min(R.s.maxhp,R.p.hp+1);if(G.state=='play'){sfx('level');addText(R.p.x,R.p.y-40,'LEVEL UP','#FFD400',18)}}}
function xpNeed(l){return (l+3)*(l+3)}

// ---------- shop ----------
function rerollCost(n){const w=R.wave,inc=Math.max(1,Math.floor(.4*w));return Math.floor(w*.75)+inc+inc*n}
function priceOf(o){let base=o.w?WEAPONS[o.id].price*TIER_PRICE[o.tier]:ITEMS[o.id].price;const w=R.wave;let p=(base+w+base*.1*w);
  if(o.w&&R.char=='mrtoasty'){const c=WEAPONS[o.id].cls;if(!c.includes('toaster')&&!c.includes('gadget'))p*=1.2}
  return Math.max(1,Math.floor(p))}
function rollTier(){const w=R.wave,l=1+R.s.luck/100;const r=Math.random();
  const p4=w>=8?Math.min(.12,(.01+.01*(w-8))*l):0,p3=w>=4?Math.min(.3,(.05+.02*(w-4))*l):0,p2=w>=3?Math.min(.5,(.12+.04*(w-3))*l):0;
  return r<p4?3:r<p4+p3?2:r<p4+p3+p2?1:0}
function rollOffer(){
  const canW=Object.keys(WEAPONS).filter(id=>!(R.char=='truck'&&WEAPONS[id].melee));
  if(Math.random()<.42){const owned=R.weapons.map(w=>w.id).filter(x=>canW.includes(x));const id=(owned.length&&Math.random()<.35)?pick(owned):pick(canW);return {w:true,id,tier:rollTier()}}
  const items=Object.keys(ITEMS).filter(id=>!(ITEMS[id].unique&&R.items[id]));return {w:false,id:pick(items)}}
function openShop(){
  for(let i=0;i<4;i++)if(!R.locks[i]||!R.offers[i])R.offers[i]=rollOffer();
  for(const o of R.offers)if(o)o.sold=false;
  G.state='shop';UI.shop();
}
function reroll(){const c=rerollCost(R.rerollN);if(R.crumbs<c){sfx('no');return false}R.crumbs-=c;R.rerollN++;for(let i=0;i<4;i++)if(!R.locks[i])R.offers[i]=rollOffer();sfx('buy');return true}
function canTakeWeapon(id,tier){const slots=R.ch.slots;if(R.weapons.length<slots)return true;return tier<3&&R.weapons.some(w=>w.id==id&&w.tier==tier)}
function buy(i){const o=R.offers[i];if(!o||o.sold)return false;const p=priceOf(o);if(R.crumbs<p){sfx('no');return false}
  if(o.w){if(!canTakeWeapon(o.id,o.tier)){sfx('no');UI.toast('Weapon slots full');return false}
    R.crumbs-=p;if(R.weapons.length<R.ch.slots)R.weapons.push({id:o.id,tier:o.tier,cd:.3,anim:0,ang:0});else{const w=R.weapons.find(w=>w.id==o.id&&w.tier==o.tier);w.tier++;UI.toast('Merged into '+TIER_NAME[w.tier]+' '+WEAPONS[w.id].name)}}
  else{R.crumbs-=p;R.items[o.id]=(R.items[o.id]||0)+1}
  o.sold=true;R.locks[i]=false;calcStats();sfx('buy');
  if(R.offers.every(x=>x.sold)){R.rerollN=Math.max(0,R.rerollN-1);R.freeRoll=true;UI.toast('Bought all 4: free reroll')}
  return true}
function mergeWeapon(idx){const w=R.weapons[idx];if(w.tier>=3)return false;const j=R.weapons.findIndex((x,k)=>k!=idx&&x.id==w.id&&x.tier==w.tier);if(j<0)return false;w.tier++;R.weapons.splice(j,1);calcStats();sfx('level');return true}
function recycleWeapon(idx){if(R.weapons.length<=1){sfx('no');return false}const w=R.weapons[idx];const v=Math.max(1,Math.floor(priceOf({w:true,id:w.id,tier:w.tier})*.25));R.crumbs+=v;R.weapons.splice(idx,1);calcStats();sfx('buy');return v}
function nextWave(){startWave(R.wave+1)}

// ---------- level-up offers ----------
function rollUpgrades(){const keys=STATS.slice();const out=[];const lvl=R.level-R.pending+1;
  let fixed=lvl==1?0:lvl==5?1:(lvl%5==0&&lvl<25)?2:lvl>=25&&lvl%5==0?3:-1;
  while(out.length<4){const k=keys.splice((Math.random()*keys.length)|0,1)[0];let t=fixed>=0?fixed:(()=>{const l=1+R.s.luck/100,r=Math.random();const p4=lvl>=8?Math.min(.1,.01*(lvl-7)*l):0,p3=lvl>=4?Math.min(.3,(.05+.02*(lvl-4))*l):0,p2=Math.min(.5,(.15+.04*lvl)*l);return r<p4?3:r<p4+p3?2:r<p4+p3+p2?1:0})();
    if(k=='dodge'&&R.char=='fatcoty')continue;out.push({k,t,v:UPGRADES[k][t]})}
  return out}
function takeUpgrade(u){R.up[u.k]=(R.up[u.k]||0)+u.v;R.pending--;calcStats();sfx('buy')}

// ---------- spawning ----------
function spawnEnemy(type,x,y){const d=ENEMIES[type],ws=d.boss?0:waveScale(),b=BURN[R.burn];
  const hp=(d.hp+d.hpw*ws)*b.hp*(d.boss?(R.run.len==10?.8:1):1);
  const e={type,d,x,y,r:d.r,hp,maxhp:hp,dmg:Math.round((d.dmg+d.dmgw*ws)*b.dmg*10)/10,spd:d.spd*(1+Math.min(.3,ws*.01)),st:'go',stT:rr(.5,1.5),cd:rr(1,2.5),kx:0,ky:0,stun:0,burn:0,burnT:0,burnTick:0,flash:0,f:0,dx:0,dy:0,slow:0,cyc:0,id:Math.random()};
  R.enemies.push(e);return e}
function queueSpawn(type,x,y){R.tele.push({type,x:clamp(x,30,WORLD_W-30),y:clamp(y,30,WORLD_H-30),t:.9})}
function spawnPoint(minD=220){for(let i=0;i<20;i++){const x=rr(60,WORLD_W-60),y=rr(60,WORLD_H-60);if(dist2(x,y,R.p.x,R.p.y)>minD*minD)return [x,y]}return [60,60]}
function spawnTick(dt){
  R.spawnT-=dt;const ew=effWave();
  if(R.eliteDue>0){R.eliteDue-=dt;if(R.eliteDue<=0){const pool=['screamer','hive','quartz'].filter(x=>!R.usedElites.includes(x));const t=pick(pool.length?pool:['screamer']);R.usedElites.push(t);const [x,y]=spawnPoint(300);queueSpawn(t,x,y);banner('ELITE: '+ENEMIES[t].name,2)}}
  if(R.spawnT>0)return;
  const live=R.enemies.length+R.tele.length;if(live>190){R.spawnT=.5;return}
  R.spawnT=Math.max(.5,2.0-ew*.08)*(R.boss?2:1);
  const pool=Object.keys(ENEMIES).filter(k=>{const d=ENEMIES[k];return !d.elite&&!d.boss&&d.from<=ew});
  const group=1+Math.floor(Math.random()*(1.6+ew*.3));
  const [x,y]=spawnPoint();
  for(let i=0;i<group;i++){const t=Math.random()<.45?'punk':pick(pool);queueSpawn(t,clamp(x+rr(-60,60),30,WORLD_W-30),clamp(y+rr(-60,60),30,WORLD_H-30))}
}

// ---------- combat helpers ----------
function addText(x,y,txt,col='#fff',size=14,crit=false){if(R.texts.length>Q().maxTexts)R.texts.shift();R.texts.push({x,y,txt,col,size,t:.8,crit,vx:rr(-30,30)})}
function addFx(o){if(R.fx.length>Q().maxFx)R.fx.shift();R.fx.push(o)}
function burst(x,y,col,n=8,sp=180){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=rr(sp*.3,sp);addFx({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:rr(.25,.6),col,s:rr(2,5)})}}
function weaponDamage(w){const d=WEAPONS[w.id],s=R.s;let v=d.dmg[w.tier];for(const k in d.sc)v+=s[k]*d.sc[k];v*=1+s.dmg/100;
  let crit=false;if(Math.random()<d.crit+s.crit/100){v*=d.critx;crit=true}return {v:Math.max(1,Math.round(v)),crit}}
function hitEnemy(e,dmg,crit,src){if(e.dead)return;e.hp-=dmg;R.dmgDealt=(R.dmgDealt||0)+dmg;if(!(e.flash>0))e.flash=e.d.boss?.07:.1;addText(e.x+rr(-8,8),e.y-e.r,crit?dmg+'!':''+dmg,crit?'#FFD400':'#fff',crit?22:14,crit);sfx(crit?'crit':'hit');if(crit&&dmg>=18){hitStop(.04);shake(.08,3)}
  if(R.s.lifesteal>0&&R.p.lsCd<=0&&Math.random()<R.s.lifesteal/100){heal(1);R.p.lsCd=.1}
  if(src&&src.heal&&Math.random()<.6)heal(src.heal);
  if(e.hp<=0)killEnemy(e)}
function heal(n){const p=R.p;const before=p.hp;p.hp=Math.min(R.s.maxhp,p.hp+n);if(p.hp>before)addText(p.x,p.y-30,'+'+Math.round(p.hp-before),'#9dff6a',13)}
function killEnemy(e){if(e.dead)return;e.dead=true;R.kills++;sfx('kill');deathBurst(e);if(e.d.elite||e.d.boss){hitStop(.09);shake(.4,9)}
  for(let i=0;i<e.d.crumbs;i++)R.pick.push({k:'crumb',x:e.x+rr(-12,12),y:e.y+rr(-12,12),v:1});
  const snack=.02+R.s.luck/1000+(R.char=='fatcoty'?.05:0);if(!e.d.boss&&Math.random()<snack)R.pick.push({k:'snack',x:e.x,y:e.y,f:(Math.random()*16)|0});
  if(e.d.patch)R.zones.push({k:'slow',x:e.x,y:e.y,r:42,t:6});
  if(e.d.elite){R.pick.push({k:'crate',x:e.x,y:e.y});banner(e.d.name+' TOASTED',1.5)}
  if(e.d.boss){sfx('boom');if(!R.enemies.some(x=>x.d.boss&&!x.dead)){R.bossDead=true;R.feastT=3.2;G.state='feast';for(const o of R.enemies)if(!o.d.boss){o.dead=true;burst(o.x,o.y,'#FFD400',4)}R.eb.length=0;R.feastX=e.x;R.feastY=e.y;sfx('chomp')}}
}
function playerHit(dmg,src){const p=R.p;if(p.iframe>0||G.god||G.state!='play')return;
  if(Math.random()<Math.min(60,R.s.dodge)/100){addText(p.x,p.y-30,'DODGE','#00f0ff',14);sfx('dodge');p.iframe=.25;
    if(R.char=='chrome'){const a=Math.random()*6.28;burst(p.x,p.y,'#00f0ff',10);p.x=clamp(p.x+Math.cos(a)*90,20,WORLD_W-20);p.y=clamp(p.y+Math.sin(a)*90,20,WORLD_H-20);burst(p.x,p.y,'#ff00c8',10)}return}
  if(R.blockLeft>0){R.blockLeft--;addText(p.x,p.y-30,'BLOCK','#ff2d8a',14);p.iframe=.4;return}
  const a=R.s.armor;let d=a>=0?dmg/(1+a/15):dmg*(1-a/15);d=Math.max(1,Math.round(d));
  p.hp-=d;p.iframe=.45;G.flash=.15;sfx('hurt');shake(.22,6);hitStop(.05);addText(p.x,p.y-30,'-'+d,'#ff2045',16);
  if(R.items.spring){for(let i=0;i<8*R.items.spring;i++){const an=i/(8*R.items.spring)*6.28;R.pb.push({x:p.x,y:p.y,vx:Math.cos(an)*600,vy:Math.sin(an)*600,dmg:6+R.s.ranged,r:6,life:.6,k:'crumb'})}}
  if(p.hp<=0){if(R.items.goldtoast&&!R.revived){R.revived=true;p.hp=Math.ceil(R.s.maxhp/2);p.iframe=2;banner('GOLDEN TOAST: REVIVED',1.5);sfx('level')}else gameOver(false)}}
function gameOver(won){if(R.over)return;R.over=true;R.won=won;sfx(won?'win':'lose');
  const s=loadSave();const score=(won?1000:0)+R.wave*10+R.burn;const prev=s.best?((s.best.won?1000:0)+s.best.wave*10+s.best.burn):-1;
  R.newBest=score>prev;if(R.newBest)s.best={wave:R.wave,won,burn:R.burn,len:R.len,char:R.char,kills:R.kills,level:R.level,date:new Date().toISOString().slice(0,10)};
  s.runs=(+s.runs||0)+1;writeSave(s);G.state='over';UI.over()}

// spatial hash
const GRID=80;let grid=new Map();
function buildGrid(){grid.clear();for(const e of R.enemies){const k=((e.x/GRID)|0)+((e.y/GRID)|0)*1000;let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(e)}}
function query(x,y,r,fn){const x0=((x-r)/GRID)|0,x1=((x+r)/GRID)|0,y0=((y-r)/GRID)|0,y1=((y+r)/GRID)|0;for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){const a=grid.get(gx+gy*1000);if(a)for(const e of a)fn(e)}}
function nearest(x,y,range,skip){let best=null,bd=range*range;for(const e of R.enemies){if(e.dead||(skip&&skip.has(e)))continue;const d=dist2(x,y,e.x,e.y)-e.r*e.r;if(d<bd){bd=d;best=e}}return best}

// ---------- enemy AI ----------
function eShoot(e,ang,spd,dmg,k='bolt',r=7){R.eb.push({x:e.x,y:e.y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,dmg,r,k,life:4})}
function updateEnemies(dt){const p=R.p;
  for(const e of R.enemies){if(e.dead)continue;e.f+=dt;e.flash=Math.max(0,e.flash-dt);
    if(e.burn>0){e.burnT-=dt;e.burnTick-=dt;if(e.burnTick<=0){e.burnTick=.5;hitEnemy(e,Math.max(1,Math.round(e.burn*.5)),false)}if(e.burnT<=0)e.burn=0;if(e.dead)continue}
    e.x=clamp(e.x+e.kx*dt,e.r,WORLD_W-e.r);e.y=clamp(e.y+e.ky*dt,e.r,WORLD_H-e.r);e.kx*=.85;e.ky*=.85;
    if(e.stun>0){e.stun-=dt;continue}
    const dx=p.x-e.x,dy=p.y-e.y,dd=Math.hypot(dx,dy)||1,ux=dx/dd,uy=dy/dd;let slow=1;
    for(const z of R.zones)if(z.k=='pslow'&&dist2(z.x,z.y,e.x,e.y)<z.r*z.r)slow=Math.min(slow,z.slow||.55);
    let sp=e.spd*slow,mx=ux,my=uy;e.cd-=dt;
    switch(e.d.ai){
    case'chase':break;
    case'charger':if(e.st=='go'&&dd<300&&e.cd<=0){e.st='tele';e.stT=.5;e.dx=ux;e.dy=uy}
      if(e.st=='tele'){sp=0;e.stT-=dt;if(e.stT<=0){e.st='dash';e.stT=.6}}
      else if(e.st=='dash'){mx=e.dx;my=e.dy;sp=430;e.stT-=dt;if(e.stT<=0){e.st='go';e.cd=1.6}}break;
    case'bomber':if(dd<e.r+p.r+20){R.zones.push({k:'slow',x:e.x,y:e.y,r:50,t:4});addFx({k:'ring',x:e.x,y:e.y,r:70,t:.3,col:'#ffe27a'});sfx('boom');if(dd<70)playerHit(e.dmg);e.hp=0;killEnemy(e);continue}break;
    case'shooter':if(dd<260){mx=-ux;my=-uy}else if(dd<340)sp=0;if(e.cd<=0&&dd<520){e.cd=2.2;eShoot(e,Math.atan2(dy,dx),280,e.dmg)}break;
    case'rage':if(e.st=='go'){sp*=.8;if(e.cd<=0&&dd<480){e.st='tele';e.stT=.6;e.dx=ux;e.dy=uy}}
      else if(e.st=='tele'){sp=0;e.stT-=dt;if(e.stT<=0){e.st='dash';e.stT=1.3}}
      else{mx=e.dx;my=e.dy;sp=470;e.stT-=dt;const nx=e.x+mx*sp*dt,ny=e.y+my*sp*dt;
        if(nx<e.r||ny<e.r||nx>WORLD_W-e.r||ny>WORLD_H-e.r||e.stT<=0){if(e.stT>0){for(let i=0;i<5;i++)eShoot(e,i/5*6.28+Math.random(),240,e.dmg,'toast',9);sfx('boom');e.stun=.6}e.st='go';e.cd=2.6}}break;
    case'screamer':if(e.cd<=0){e.cd=3.4;for(let i=0;i<14;i++)eShoot(e,i/14*6.283,230,e.dmg);addFx({k:'ring',x:e.x,y:e.y,r:90,t:.3,col:'#00f0ff'});sfx('zap')}break;
    case'hive':sp*=.9;if(e.cd<=0){e.cd=3;R.eb.push({k:'wave',x:e.x,y:e.y,r:10,max:260,dmg:e.dmg,life:1.2,hitDone:false});shake(.2,7);sfx('boom')}break;
    case'quartz':if(e.cd<=0){e.cd=4;for(let i=0;i<3;i++)queueSpawn('punk',e.x+rr(-60,60),e.y+rr(-60,60));for(let i=0;i<8;i++)eShoot(e,i/8*6.283,260,e.dmg,'shard',8)}break;
    case'glitch':sp=0;e.stT-=dt;if(e.stT<=0){e.stT=2.6;burst(e.x,e.y,'#ff00c8',14);const a=Math.random()*6.28;e.x=clamp(p.x+Math.cos(a)*300,60,WORLD_W-60);e.y=clamp(p.y+Math.sin(a)*300,60,WORLD_H-60);burst(e.x,e.y,'#00f0ff',14);e.cd=.6;e.cyc=3}
      if(e.cd<=0&&e.cyc>0){e.cyc--;e.cd=.35;const a=Math.atan2(dy,dx);for(const o of[-.15,0,.15])eShoot(e,a+o,320,e.dmg,'rgb')}break;
    case'truck':truckAI(e,dt,dx,dy,dd);continue;
    }
    // separation
    query(e.x,e.y,e.r+30,o=>{if(o===e||o.dead||o.d.boss)return;const sx=e.x-o.x,sy=e.y-o.y,d2=sx*sx+sy*sy,m=e.r+o.r;if(d2>0&&d2<m*m){const d=Math.sqrt(d2),push=(m-d)*.5;e.x+=sx/d*push*.5;e.y+=sy/d*push*.5}});
    e.x=clamp(e.x+mx*sp*dt,e.r,WORLD_W-e.r);e.y=clamp(e.y+my*sp*dt,e.r,WORLD_H-e.r);e.face=mx<0?-1:1;
    if(dd<e.r+p.r)playerHit(e.dmg,e);
  }
  R.enemies=R.enemies.filter(e=>!e.dead)}
function truckAI(e,dt,dx,dy,dd){const p=R.p,low=e.hp<e.maxhp*.5,enr=R.t<=0?1.4:1;e.stT-=dt*enr;
  if(e.st=='go'){e.st='idle';e.stT=1}
  if(e.st=='idle'){e.face=dx<0?-1:1;if(e.stT<=0){e.cyc++;if(e.cyc%3==0){e.st='spit';e.stT=.9;e.n=0}else{e.st='tele';e.stT=low?.55:.8;e.dx=dx/dd;e.dy=dy/dd;sfx('horn')}}}
  else if(e.st=='tele'){e.dx=dx/dd;e.dy=dy/dd;e.face=e.dx<0?-1:1;if(e.stT<=0){e.st='charge';e.stT=1.3}}
  else if(e.st=='charge'){const sp=(low?820:720)*enr;e.x+=e.dx*sp*dt;e.y+=e.dy*sp*dt;if(low&&Math.random()<.3)R.zones.push({k:'slow',x:e.x-e.dx*60,y:e.y,r:28,t:3});
    if(e.x<e.r||e.x>WORLD_W-e.r||e.y<e.r||e.y>WORLD_H-e.r||e.stT<=0){e.x=clamp(e.x,e.r,WORLD_W-e.r);e.y=clamp(e.y,e.r,WORLD_H-e.r);shake(.35,7);sfx('boom');e.st='recover';e.stT=.9}}
  else if(e.st=='spit'){if(e.stT<.9-e.n*.12&&e.n<7){const a=Math.atan2(dy,dx)+(e.n-3)*.18;eShoot(e,a,300,Math.max(2,e.dmg-2),'toast',10);e.n++;sfx('shoot')}if(e.stT<=0){e.st='idle';e.stT=low?.6:1}}
  else if(e.st=='recover'){if(e.stT<=0){e.st='idle';e.stT=low?.5:.9}}
  // hitbox is a long rectangle-ish: two circles
  for(const o of[-40,40])if(dist2(e.x+o,e.y,p.x,p.y)<(48+p.r)**2)playerHit(e.st=='charge'?e.dmg*1.6:e.dmg)}
function updateEB(dt){const p=R.p;for(let i=R.eb.length-1;i>=0;i--){const b=R.eb[i];b.life-=dt;
  if(b.k=='wave'){b.r+=(b.max/1.2)*dt;const d=Math.sqrt(dist2(b.x,b.y,p.x,p.y));if(!b.hitDone&&Math.abs(d-b.r)<18){b.hitDone=true;playerHit(b.dmg)}if(b.life<=0)R.eb.splice(i,1);continue}
  b.x+=b.vx*dt;b.y+=b.vy*dt;if(dist2(b.x,b.y,p.x,p.y)<(b.r+p.r*.8)**2){playerHit(b.dmg);R.eb.splice(i,1);continue}
  if(b.life<=0||b.x<-20||b.y<-20||b.x>WORLD_W+20||b.y>WORLD_H+20)R.eb.splice(i,1)}}

// ---------- player ----------
function moveInput(){let x=0,y=0;if(keys.ArrowLeft||keys.KeyA)x--;if(keys.ArrowRight||keys.KeyD)x++;if(keys.ArrowUp||keys.KeyW)y--;if(keys.ArrowDown||keys.KeyS)y++;
  if(stick.on){const sx=stick.x-stick.ox,sy=stick.y-stick.oy,m=Math.hypot(sx,sy);if(m>8){x=sx/Math.max(m,70);y=sy/Math.max(m,70)}}
  if(G.auto&&R){const e=nearest(R.p.x,R.p.y,260);const t=G.t;let ax=Math.cos(t*.7)*.6,ay=Math.sin(t*.9)*.6;if(e){ax-=(e.x-R.p.x)/260;ay-=(e.y-R.p.y)/260}ax+=(WORLD_W/2-R.p.x)/900;ay+=(WORLD_H/2-R.p.y)/600;x=ax;y=ay}
  const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}return [x,y]}
function updatePlayer(dt){const p=R.p,s=R.s;const [mx,my]=moveInput();let sp=300*Math.max(.1,1+s.speed/100);
  for(const z of R.zones)if(z.k=='slow'&&dist2(z.x,z.y,p.x,p.y)<z.r*z.r)sp*=.6;
  p.moving=Math.abs(mx)+Math.abs(my)>.05;if(p.moving){p.anim+=dt;if(Math.abs(mx)>.1)p.face=mx<0?-1:1}
  p.x=clamp(p.x+mx*sp*dt,p.r,WORLD_W-p.r);p.y=clamp(p.y+my*sp*dt,p.r,WORLD_H-p.r);
  p.iframe=Math.max(0,p.iframe-dt);p.lsCd-=dt;
  if(s.regen>0){const per=s.regen>0?1/(0.2+0.089*(s.regen-1)):1e9;p.regenAcc+=dt;if(p.regenAcc>=per){p.regenAcc=0;heal(1)}}
  // pickups
  const mag=90*(1+.4*(R.items.tray||0));
  for(let i=R.pick.length-1;i>=0;i--){const c=R.pick[i];const d2=dist2(c.x,c.y,p.x,p.y);
    if(d2<mag*mag||c.pull){c.pull=true;const d=Math.sqrt(d2)||1;c.x+=(p.x-c.x)/d*700*dt;c.y+=(p.y-c.y)/d*700*dt}
    if(d2<(p.r+12)**2){R.pick.splice(i,1);
      if(c.k=='crumb'){R.crumbs+=c.v;gainXP(c.v);sfx('crumb')}
      else if(c.k=='snack'){heal(3+(R.items.jam||0));sfx('chomp')}
      else if(c.k=='crate'){const ids=Object.keys(ITEMS).filter(id=>!(ITEMS[id].unique&&R.items[id]));const id=pick(ids);R.items[id]=(R.items[id]||0)+1;calcStats();heal(100);banner('LEGENDARY CRATE: '+ITEMS[id].name,2);sfx('level')}}}}

// ---------- main update ----------
function update(dt){G.t+=dt;if(BAN.t>0)BAN.t-=dt;G.shake=Math.max(0,G.shake-dt);G.flash=Math.max(0,G.flash-dt);G.trans=Math.max(0,G.trans-dt);if(G.hitstop>0){G.hitstop-=dt;return}
  if(!R)return;
  updateFx(dt);
  for(const t of R.texts){t.t-=dt;t.y-=(t.crit?55:40)*dt;t.x+=t.vx*dt;t.vx*=.9}R.texts=R.texts.filter(t=>t.t>0);
  if(G.state=='feast'){R.feastT-=dt;if(R.feastT<=0)gameOver(true);return}
  if(G.state!='play'||G.paused)return;
  R.t-=dt;
  for(const z of R.zones)z.t-=dt;R.zones=R.zones.filter(z=>z.t>0);
  for(let i=R.tele.length-1;i>=0;i--){const t=R.tele[i];t.t-=dt;if(t.t<=0){spawnEnemy(t.type,t.x,t.y);R.tele.splice(i,1)}}
  buildGrid();updatePlayer(dt);if(G.state!='play')return;updateWeapons(dt);updatePB(dt);updateEnemies(dt);updateEB(dt);if(G.state!='play')return;spawnTick(dt);
  if(!R.boss&&R.t<=0){R.t=0;sfx('wave');endWave()}
}

// ---------- loop ----------
let lastT=0,acc=0;
function frame(ts){const raw=(ts-lastT)/1000||0,dt=Math.min(.25,raw);lastT=ts;fpsTick(raw);acc+=dt*G.speed;let n=0;while(acc>=STEP&&n<600){update(STEP);acc-=STEP;n++}
  render();musicTick(G.state=='play'&&!G.paused);requestAnimationFrame(frame)}
