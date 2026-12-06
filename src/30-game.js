// ===================================================================
// GAME — run state, waves, combat, AI, rendering. Fixed 60 Hz update.
// ===================================================================
const G={state:'loading',paused:false,speed:1,auto:false,god:false,t:0,shake:0,flash:0};
let R=null; // current run
const keys={};
const stick={on:false,id:null,ox:0,oy:0,x:0,y:0};
let cv,cx2d,camX=0,camY=0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, dist2=(ax,ay,bx,by)=>(ax-bx)*(ax-bx)+(ay-by)*(ay-by), rr=(a,b)=>a+Math.random()*(b-a), pick=a=>a[(Math.random()*a.length)|0];
const SAVE_KEY='toast-survivors-v1';
function loadSave(){try{return JSON.parse(localStorage.getItem(SAVE_KEY))||{}}catch(e){return {}}}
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
  G.state='play';sfx('wave');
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
function queueSpawn(type,x,y){R.tele.push({type,x,y,t:.9})}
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
function addText(x,y,txt,col='#fff',size=14){if(R.texts.length>90)R.texts.shift();R.texts.push({x,y,txt,col,size,t:.8})}
function addFx(o){if(R.fx.length>320)R.fx.shift();R.fx.push(o)}
function burst(x,y,col,n=8,sp=180){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=rr(sp*.3,sp);addFx({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:rr(.25,.6),col,s:rr(2,5)})}}
function weaponDamage(w){const d=WEAPONS[w.id],s=R.s;let v=d.dmg[w.tier];for(const k in d.sc)v+=s[k]*d.sc[k];v*=1+s.dmg/100;
  let crit=false;if(Math.random()<d.crit+s.crit/100){v*=d.critx;crit=true}return {v:Math.max(1,Math.round(v)),crit}}
function hitEnemy(e,dmg,crit,src){if(e.dead)return;e.hp-=dmg;e.flash=.08;addText(e.x+rr(-8,8),e.y-e.r,''+dmg,crit?'#FFD400':'#fff',crit?18:13);sfx('hit');
  if(R.s.lifesteal>0&&R.p.lsCd<=0&&Math.random()<R.s.lifesteal/100){heal(1);R.p.lsCd=.1}
  if(src&&src.heal&&Math.random()<.6)heal(src.heal);
  if(e.hp<=0)killEnemy(e)}
function heal(n){const p=R.p;const before=p.hp;p.hp=Math.min(R.s.maxhp,p.hp+n);if(p.hp>before)addText(p.x,p.y-30,'+'+Math.round(p.hp-before),'#9dff6a',13)}
function killEnemy(e){if(e.dead)return;e.dead=true;R.kills++;sfx('kill');burst(e.x,e.y,e.type=='butter'||e.type=='bomber'?'#ffe27a':'#c8862a',e.d.boss?40:10);
  for(let i=0;i<e.d.crumbs;i++)R.pick.push({k:'crumb',x:e.x+rr(-12,12),y:e.y+rr(-12,12),v:1});
  const snack=.02+R.s.luck/1000+(R.char=='fatcoty'?.05:0);if(!e.d.boss&&Math.random()<snack)R.pick.push({k:'snack',x:e.x,y:e.y,f:(Math.random()*16)|0});
  if(e.d.patch)R.zones.push({k:'slow',x:e.x,y:e.y,r:42,t:6});
  if(e.d.elite){R.pick.push({k:'crate',x:e.x,y:e.y});banner(e.d.name+' TOASTED',1.5)}
  if(e.d.boss){G.shake=.6;sfx('boom');if(!R.enemies.some(x=>x.d.boss&&!x.dead)){R.bossDead=true;R.feastT=3.2;G.state='feast';for(const o of R.enemies)if(!o.d.boss){o.dead=true;burst(o.x,o.y,'#FFD400',4)}R.eb.length=0;R.feastX=e.x;R.feastY=e.y;sfx('chomp')}}
}
function playerHit(dmg,src){const p=R.p;if(p.iframe>0||G.god||G.state!='play')return;
  if(Math.random()<Math.min(60,R.s.dodge)/100){addText(p.x,p.y-30,'DODGE','#00f0ff',14);sfx('dodge');p.iframe=.25;
    if(R.char=='chrome'){const a=Math.random()*6.28;burst(p.x,p.y,'#00f0ff',10);p.x=clamp(p.x+Math.cos(a)*90,20,WORLD_W-20);p.y=clamp(p.y+Math.sin(a)*90,20,WORLD_H-20);burst(p.x,p.y,'#ff00c8',10)}return}
  if(R.blockLeft>0){R.blockLeft--;addText(p.x,p.y-30,'BLOCK','#ff2d8a',14);p.iframe=.4;return}
  const a=R.s.armor;let d=a>=0?dmg/(1+a/15):dmg*(1-a/15);d=Math.max(1,Math.round(d));
  p.hp-=d;p.iframe=.45;G.flash=.15;sfx('hurt');addText(p.x,p.y-30,'-'+d,'#ff2045',16);
  if(R.items.spring){for(let i=0;i<8*R.items.spring;i++){const an=i/(8*R.items.spring)*6.28;R.pb.push({x:p.x,y:p.y,vx:Math.cos(an)*600,vy:Math.sin(an)*600,dmg:6+R.s.ranged,r:6,life:.6,k:'crumb'})}}
  if(p.hp<=0){if(R.items.goldtoast&&!R.revived){R.revived=true;p.hp=Math.ceil(R.s.maxhp/2);p.iframe=2;banner('GOLDEN TOAST: REVIVED',1.5);sfx('level')}else gameOver(false)}}
function gameOver(won){if(R.over)return;R.over=true;R.won=won;sfx(won?'win':'lose');
  const s=loadSave();const score=(won?1000:0)+R.wave*10+R.burn;const prev=s.best?((s.best.won?1000:0)+s.best.wave*10+s.best.burn):-1;
  R.newBest=score>prev;if(R.newBest)s.best={wave:R.wave,won,burn:R.burn,len:R.len,char:R.char,kills:R.kills,level:R.level,date:new Date().toISOString().slice(0,10)};
  s.runs=(s.runs||0)+1;writeSave(s);G.state='over';UI.over()}

// spatial hash
const GRID=80;let grid=new Map();
function buildGrid(){grid.clear();for(const e of R.enemies){const k=((e.x/GRID)|0)+((e.y/GRID)|0)*1000;let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(e)}}
function query(x,y,r,fn){const x0=((x-r)/GRID)|0,x1=((x+r)/GRID)|0,y0=((y-r)/GRID)|0,y1=((y+r)/GRID)|0;for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){const a=grid.get(gx+gy*1000);if(a)for(const e of a)fn(e)}}
function nearest(x,y,range,skip){let best=null,bd=range*range;for(const e of R.enemies){if(e.dead||(skip&&skip.has(e)))continue;const d=dist2(x,y,e.x,e.y)-e.r*e.r;if(d<bd){bd=d;best=e}}return best}

// ---------- weapons ----------
function updateWeapons(dt){const p=R.p,s=R.s,n=R.weapons.length;const am=s.aspd>=0?1+s.aspd/100:1/(1-s.aspd/100);
  R.weapons.forEach((w,i)=>{const d=WEAPONS[w.id];const a=i/n*6.283+.3;w.ax=p.x+Math.cos(a)*(p.r+26);w.ay=p.y+6+Math.sin(a)*(p.r+16);w.anim=Math.max(0,w.anim-dt);
    w.cd-=dt*am;const range=d.range+(d.melee?s.range/2:s.range);
    const tgt=nearest(w.ax,w.ay,d.kind=='aura'?range*.9:range);if(tgt)w.ang=Math.atan2(tgt.y-w.ay,tgt.x-w.ax);
    if(w.cd>0||!tgt)return;w.cd=d.cd[w.tier];w.anim=.18;
    if(d.kind=='thrust'){const dx=Math.cos(w.ang),dy=Math.sin(w.ang),len=range;sfx(w.id=='chomp'?'chomp':'thrust');
      w.tx=w.ax+dx*Math.min(len,Math.sqrt(dist2(w.ax,w.ay,tgt.x,tgt.y))+10);w.ty=w.ay+dy*Math.min(len,Math.sqrt(dist2(w.ax,w.ay,tgt.x,tgt.y))+10);
      query(w.ax+dx*len/2,w.ay+dy*len/2,len/2+40,e=>{if(e.dead)return;const ex=e.x-w.ax,ey=e.y-w.ay,t=clamp(ex*dx+ey*dy,0,len),px=ex-dx*t,py=ey-dy*t;
        if(px*px+py*py<(d.w/2+e.r)*(d.w/2+e.r)){const h=weaponDamage(w);if(d.kb&&!e.d.boss){e.kx+=dx*d.kb*8;e.ky+=dy*d.kb*8}hitEnemy(e,h.v,h.crit,d.heal?{heal:d.heal[w.tier]}:null)}});
      addFx({k:'slash',x:w.ax,y:w.ay,a:w.ang,len:Math.min(len,Math.sqrt(dist2(w.ax,w.ay,tgt.x,tgt.y))+10),w:d.w,t:.14,col:CLASSES[d.cls[0]].col})}
    else if(d.kind=='proj'){const h=weaponDamage(w);sfx('shoot');R.pb.push({x:w.ax,y:w.ay,vx:Math.cos(w.ang)*d.spd,vy:Math.sin(w.ang)*d.spd,dmg:h.v,crit:h.crit,r:w.id=='launcher'?9:6,life:range/d.spd+.05,k:w.id,aoe:d.aoe,slick:d.slick})}
    else if(d.kind=='chain'){sfx('zap');let from={x:w.ax,y:w.ay},cur=tgt;const seen=new Set();for(let c=0;c<=d.chains[w.tier]&&cur;c++){seen.add(cur);const h=weaponDamage(w);addFx({k:'bolt',x1:from.x,y1:from.y,x2:cur.x,y2:cur.y,t:.12});cur.burn=Math.max(cur.burn,d.burn[w.tier]+s.elem*.5);cur.burnT=3;hitEnemy(cur,h.v,h.crit);from=cur;cur=nearest(cur.x,cur.y,180,seen)}}
    else if(d.kind=='aura'){addFx({k:'ring',x:p.x,y:p.y,r:range,t:.25,col:'#FFD400'});sfx('zap');query(p.x,p.y,range,e=>{if(e.dead)return;if(dist2(e.x,e.y,p.x,p.y)<(range+e.r)*(range+e.r)){const h=weaponDamage(w);if(!e.d.boss)e.stun=Math.max(e.stun,d.stun);hitEnemy(e,h.v,h.crit)}})}
  })}
function updatePB(dt){for(let i=R.pb.length-1;i>=0;i--){const b=R.pb[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let hit=null;
  query(b.x,b.y,b.r+40,e=>{if(!hit&&!e.dead&&dist2(b.x,b.y,e.x,e.y)<(b.r+e.r)*(b.r+e.r))hit=e});
  if(hit||b.life<=0||b.x<0||b.y<0||b.x>WORLD_W||b.y>WORLD_H){
    if(b.aoe&&(hit||b.life<=0)){sfx('boom');addFx({k:'ring',x:b.x,y:b.y,r:b.aoe,t:.25,col:'#ff7a1a'});burst(b.x,b.y,'#c8862a',12,240);query(b.x,b.y,b.aoe+40,e=>{if(!e.dead&&dist2(b.x,b.y,e.x,e.y)<(b.aoe+e.r)**2)hitEnemy(e,b.dmg,b.crit)})}
    else if(hit){hitEnemy(hit,b.dmg,b.crit);if(b.slick&&Math.random()<b.slick)R.zones.push({k:'pslow',x:hit.x,y:hit.y,r:40,t:3})}
    R.pb.splice(i,1)}}}

// ---------- enemy AI ----------
function eShoot(e,ang,spd,dmg,k='bolt',r=7){R.eb.push({x:e.x,y:e.y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,dmg,r,k,life:4})}
function updateEnemies(dt){const p=R.p;
  for(const e of R.enemies){if(e.dead)continue;e.f+=dt;e.flash=Math.max(0,e.flash-dt);
    if(e.burn>0){e.burnT-=dt;e.burnTick-=dt;if(e.burnTick<=0){e.burnTick=.5;hitEnemy(e,Math.max(1,Math.round(e.burn*.5)),false)}if(e.burnT<=0)e.burn=0;if(e.dead)continue}
    e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=.85;e.ky*=.85;
    if(e.stun>0){e.stun-=dt;continue}
    const dx=p.x-e.x,dy=p.y-e.y,dd=Math.hypot(dx,dy)||1,ux=dx/dd,uy=dy/dd;let slow=1;
    for(const z of R.zones)if(z.k=='pslow'&&dist2(z.x,z.y,e.x,e.y)<z.r*z.r)slow=.55;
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
    case'hive':sp*=.9;if(e.cd<=0){e.cd=3;R.eb.push({k:'wave',x:e.x,y:e.y,r:10,max:260,dmg:e.dmg,life:1.2,hitDone:false});G.shake=.2;sfx('boom')}break;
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
    if(e.x<e.r||e.x>WORLD_W-e.r||e.y<e.r||e.y>WORLD_H-e.r||e.stT<=0){e.x=clamp(e.x,e.r,WORLD_W-e.r);e.y=clamp(e.y,e.r,WORLD_H-e.r);G.shake=.35;sfx('boom');e.st='recover';e.stT=.9}}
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
function update(dt){G.t+=dt;if(BAN.t>0)BAN.t-=dt;G.shake=Math.max(0,G.shake-dt);G.flash=Math.max(0,G.flash-dt);
  if(!R)return;
  for(const f of R.fx){f.t-=dt;if(f.k=='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92}}R.fx=R.fx.filter(f=>f.t>0);
  for(const t of R.texts){t.t-=dt;t.y-=40*dt}R.texts=R.texts.filter(t=>t.t>0);
  if(G.state=='feast'){R.feastT-=dt;if(R.feastT<=0)gameOver(true);return}
  if(G.state!='play'||G.paused)return;
  R.t-=dt;
  for(const z of R.zones)z.t-=dt;R.zones=R.zones.filter(z=>z.t>0);
  for(let i=R.tele.length-1;i>=0;i--){const t=R.tele[i];t.t-=dt;if(t.t<=0){spawnEnemy(t.type,t.x,t.y);R.tele.splice(i,1)}}
  buildGrid();updatePlayer(dt);if(G.state!='play')return;updateWeapons(dt);updatePB(dt);updateEnemies(dt);updateEB(dt);if(G.state!='play')return;spawnTick(dt);
  if(!R.boss&&R.t<=0){R.t=0;sfx('wave');endWave()}
}

// ---------- render ----------
function drawFrame(f,x,y,w,h,flip){if(!f.im||!f.im.width)return false;const g=cx2d;g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(f.im,f.sx,f.sy,f.sw,f.sh,-w/2,-h/2,w,h);g.restore();return true}
function drawSpr(c,x,y,w,h,flip){const g=cx2d;g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(c,-w/2,-h/2,w,h);g.restore()}
function render(){const g=cx2d;g.setTransform(1,0,0,1,0,0);g.fillStyle='#05070d';g.fillRect(0,0,VIEW_W,VIEW_H);
  if(!R||!['play','feast','shop','levelup','over'].includes(G.state)){renderBackdrop();return}
  const p=R.p;camX=clamp(p.x-VIEW_W/2,0,WORLD_W-VIEW_W);camY=clamp(p.y-VIEW_H/2,0,WORLD_H-VIEW_H);
  let sx=0,sy=0;if(G.shake>0){sx=rr(-6,6);sy=rr(-6,6)}
  g.setTransform(1,0,0,1,-camX+sx,-camY+sy);g.imageSmoothingEnabled=false;
  // arena
  if(IMG.bg&&IMG.bg.width)g.drawImage(IMG.bg,0,0,WORLD_W,WORLD_H);g.fillStyle='rgba(5,7,13,.62)';g.fillRect(0,0,WORLD_W,WORLD_H);
  g.strokeStyle='rgba(255,212,0,.06)';g.lineWidth=1;g.beginPath();for(let x=0;x<=WORLD_W;x+=60){g.moveTo(x,0);g.lineTo(x,WORLD_H)}for(let y=0;y<=WORLD_H;y+=60){g.moveTo(0,y);g.lineTo(WORLD_W,y)}g.stroke();
  for(let i=0;i<WORLD_W;i+=40){g.fillStyle=(i/40)%2?'#FFD400':'#111';g.fillRect(i,0,40,6);g.fillRect(i,WORLD_H-6,40,6)}for(let i=0;i<WORLD_H;i+=40){g.fillStyle=(i/40)%2?'#FFD400':'#111';g.fillRect(0,i,6,40);g.fillRect(WORLD_W-6,i,6,40)}
  for(const z of R.zones){g.globalAlpha=Math.min(1,z.t)*.6;g.fillStyle=z.k=='slow'?'#ffe27a':'#fff2b0';g.beginPath();g.ellipse(z.x,z.y,z.r,z.r*.7,0,0,7);g.fill();g.globalAlpha=1}
  for(const t of R.tele){g.strokeStyle=ENEMIES[t.type].elite?'#ff00c8':'#ff2045';g.lineWidth=3;const s=10+(1-t.t)*6;g.beginPath();g.moveTo(t.x-s,t.y-s);g.lineTo(t.x+s,t.y+s);g.moveTo(t.x+s,t.y-s);g.lineTo(t.x-s,t.y+s);g.stroke()}
  for(const c of R.pick){if(c.k=='crumb'){g.fillStyle='#FFD400';g.beginPath();g.moveTo(c.x,c.y-6);g.lineTo(c.x+5,c.y);g.lineTo(c.x,c.y+6);g.lineTo(c.x-5,c.y);g.fill();g.fillStyle='#fff8';g.fillRect(c.x-1,c.y-3,2,2)}
    else if(c.k=='snack'){if(IMG['food'+(c.f%6)]&&IMG['food'+(c.f%6)].width)g.drawImage(IMG['food'+(c.f%6)],c.x-14,c.y-14,28,28);else{g.fillStyle='#ff2d8a';g.beginPath();g.arc(c.x,c.y,9,0,7);g.fill()}}
    else if(c.k=='crate'){g.fillStyle='#ff00c8';g.fillRect(c.x-16,c.y-14,32,28);g.strokeStyle='#FFD400';g.lineWidth=3;g.strokeRect(c.x-16,c.y-14,32,28);g.fillStyle='#FFD400';g.font='bold 10px monospace';g.fillText('IV',c.x-6,c.y+4)}}
  for(const e of R.enemies)if(!e.dead)drawEnemy(e);
  drawPlayer();
  for(const b of R.pb){if(b.k=='launcher'){g.fillStyle='#c8862a';g.fillRect(b.x-8,b.y-7,16,14);g.fillStyle='#FFD400';g.fillRect(b.x-6,b.y-5,12,3)}else{g.fillStyle=b.k=='crumb'?'#c8862a':'#ffe27a';g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill()}}
  for(const b of R.eb){if(b.k=='wave'){g.strokeStyle='#FFD400';g.lineWidth=8;g.globalAlpha=.7;g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.stroke();g.globalAlpha=1;continue}
    g.fillStyle={toast:'#c8862a',shard:'#ff00c8',rgb:pick(['#ff00c8','#00f0ff','#fff'])}[b.k]||'#00f0ff';g.beginPath();if(b.k=='toast'){g.fillRect(b.x-b.r,b.y-b.r,b.r*2,b.r*2)}else{g.arc(b.x,b.y,b.r,0,7);g.fill()}g.strokeStyle='#05070d';g.lineWidth=2;g.stroke()}
  for(const f of R.fx){g.globalAlpha=Math.min(1,f.t*4);
    if(f.k=='p'){g.fillStyle=f.col;g.fillRect(f.x,f.y,f.s,f.s)}
    else if(f.k=='slash'){g.save();g.translate(f.x,f.y);g.rotate(f.a);g.fillStyle=f.col;g.globalAlpha*=.75;g.fillRect(0,-f.w/4,f.len,f.w/2);g.fillStyle='#fff';g.fillRect(f.len-10,-3,10,6);g.restore()}
    else if(f.k=='bolt'){g.strokeStyle='#00f0ff';g.lineWidth=3;g.beginPath();g.moveTo(f.x1,f.y1);const n=4;for(let i=1;i<n;i++)g.lineTo(f.x1+(f.x2-f.x1)*i/n+rr(-8,8),f.y1+(f.y2-f.y1)*i/n+rr(-8,8));g.lineTo(f.x2,f.y2);g.stroke()}
    else if(f.k=='ring'){g.strokeStyle=f.col;g.lineWidth=4;g.beginPath();g.arc(f.x,f.y,f.r*(1.1-f.t),0,7);g.stroke()}
    g.globalAlpha=1}
  g.textAlign='center';for(const t of R.texts){g.globalAlpha=Math.min(1,t.t*2);g.font='bold '+t.size+'px "Arial Black",Impact,sans-serif';g.fillStyle='#05070d';g.fillText(t.txt,t.x+2,t.y+2);g.fillStyle=t.col;g.fillText(t.txt,t.x,t.y)}g.globalAlpha=1;g.textAlign='left';
  g.setTransform(1,0,0,1,0,0);
  if(G.flash>0){g.fillStyle='rgba(255,32,69,'+G.flash*2+')';g.fillRect(0,0,VIEW_W,VIEW_H)}
  if(G.state=='feast')drawFeast();
  if(G.state=='play'||G.state=='feast')drawHUD();
}
function drawEnemy(e){const g=cx2d,t=e.type,fr=((e.f*6)|0)%4,flip=e.face<0;
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(e.x,e.y+e.r*.8,e.r,e.r*.35,0,0,7);g.fill();
  if(e.st=='tele'&&(e.d.ai=='charger'||e.d.ai=='rage')){g.strokeStyle='#ff2045';g.lineWidth=2;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.x+e.dx*200,e.y+e.dy*200);g.stroke()}
  if(e.flash>0)g.filter='brightness(3)';
  const s=e.r*3;
  if(t=='punk')drawFrame(atlasFrame(5,fr),e.x,e.y-10,s*1.6,s*1.6,!flip);
  else if(t=='butter')drawFrame(atlasFrame(6,fr),e.x,e.y-12,s*1.45,s*1.45,!flip);
  else if(t=='burnt')drawSpr(SPR.burnt[fr%2],e.x,e.y,s,s,flip);
  else if(t=='rage')drawSpr(SPR.rage[e.st=='tele'?1:0],e.x,e.y,s,s,flip);
  else if(t=='antenna')drawSpr(SPR.antenna,e.x,e.y,s,s,flip);
  else if(t=='bomber')drawSpr(SPR.bomber[fr%2],e.x,e.y,s,s,flip);
  else if(t=='screamer')drawFrame(crumbFrame(5,fr),e.x,e.y,s*1.1,s*1.1,flip);
  else if(t=='hive')drawFrame(crumbFrame(6,fr),e.x,e.y,s*1.1,s*1.1,flip);
  else if(t=='quartz')drawSpr(SPR.quartz,e.x,e.y,s,s,flip);
  else if(t=='glitchboss'){drawSpr(SPR.glitchboss,e.x+rr(-2,2),e.y,s*1.2,s*1.2,false)}
  else if(t=='tt'){if(e.st=='tele'){g.strokeStyle='rgba(255,32,69,.7)';g.lineWidth=60;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.x+e.dx*900,e.y+e.dy*900);g.stroke()}
    if(IMG.truck&&IMG.truck.width){g.save();g.translate(e.x,e.y);if(e.face>0)g.scale(-1,1);if(e.st=='charge')g.rotate(Math.sin(G.t*40)*.03);g.drawImage(IMG.truck,-150,-70,300,138);g.restore()}}
  g.filter='none';
  if(e.burn>0){g.fillStyle='#ff7a1a';g.fillRect(e.x-3,e.y-e.r-12,6,6)}
  if(e.d.elite||(!e.d.boss&&e.hp<e.maxhp)){const w=e.d.elite?60:e.r*1.6;g.fillStyle='#000';g.fillRect(e.x-w/2,e.y-e.r-8,w,4);g.fillStyle=e.d.elite?'#ff00c8':'#ff2045';g.fillRect(e.x-w/2,e.y-e.r-8,w*Math.max(0,e.hp/e.maxhp),4)}}
function drawPlayer(){const g=cx2d,p=R.p,flick=p.iframe>0&&((G.t*20)|0)%2;
  g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(p.x,p.y+p.r*.9,p.r*1.1,p.r*.4,0,0,7);g.fill();
  if(!flick){if(R.char=='fatcoty'){const fr=p.moving?((p.anim*8)|0)%4:((G.t*3)|0)%4;drawFrame(atlasFrame(p.moving?1:0,fr),p.x,p.y-14,96,96,p.face<0)}
    else{const s=R.char=='truck'?96:70,b=p.moving?Math.sin(p.anim*14)*3:0;drawSpr(SPR[R.char],p.x,p.y-6+b,s,s,R.char=='truck'?p.face<0:p.face<0)}}
  for(const w of R.weapons){const ic=SPR.w[w.id];g.save();g.translate(w.ax,w.ay);g.rotate(w.ang+.78);const k=w.anim>0?1.25:1;g.drawImage(ic,-12*k,-12*k,24*k,24*k);g.restore();
    if(w.tier>0){g.fillStyle=TIER_COL[w.tier];g.fillRect(w.ax-3,w.ay+12,6,3)}}}
function drawFeast(){const g=cx2d,t=3.2-R.feastT;g.fillStyle='rgba(5,7,13,.6)';g.fillRect(0,0,VIEW_W,VIEW_H);g.textAlign='center';
  g.font='60px "Arial Black",Impact,sans-serif';const txt=t<1.6?'GRAND PRIZE. EAT IT.':(R.char=='truck'?'TRUCK VS TRUCK. YOU WIN.':'HE ATE THE TRUCK.');
  g.fillStyle='#ff00c8';g.fillText(txt,VIEW_W/2+4,VIEW_H/2);g.fillStyle='#00f0ff';g.fillText(txt,VIEW_W/2-4,VIEW_H/2);g.fillStyle='#FFD400';g.fillText(txt,VIEW_W/2,VIEW_H/2);
  const k=Math.max(0,1-t/3);if(IMG.truck&&IMG.truck.width&&k>0){g.globalAlpha=k;g.drawImage(IMG.truck,VIEW_W/2-20-150*k,VIEW_H/2+120-69*k,300*k,138*k);g.globalAlpha=1}
  if(IMG.atlas&&IMG.atlas.width&&R.char=='fatcoty'){const fr=((t*8)|0)%4;g.drawImage(IMG.atlas,fr*128,4*128,128,128,VIEW_W/2-260,VIEW_H/2+40,180,180)}
  else{const s=SPR[R.char];if(s){g.imageSmoothingEnabled=false;g.drawImage(s,VIEW_W/2-250,VIEW_H/2+60+Math.sin(t*20)*6,150,150)}}g.textAlign='left'}
function drawHUD(){const g=cx2d,p=R.p,s=R.s;
  // HP
  g.fillStyle='#05070d';g.fillRect(16,16,300,26);g.fillStyle='#ff2045';g.fillRect(19,19,294*Math.max(0,p.hp/s.maxhp),20);g.strokeStyle='#FFD400';g.lineWidth=2;g.strokeRect(16,16,300,26);
  g.font='bold 15px "Arial Black",Impact,sans-serif';g.fillStyle='#fff';g.fillText(Math.ceil(Math.max(0,p.hp))+' / '+s.maxhp,26,35);
  // XP
  g.fillStyle='#05070d';g.fillRect(16,46,300,14);g.fillStyle='#9dff6a';g.fillRect(18,48,296*(R.xp/xpNeed(R.level)),10);g.fillStyle='#fff';g.font='bold 11px monospace';g.fillText('LV '+R.level,22,57);
  // crumbs
  g.fillStyle='#FFD400';g.beginPath();g.moveTo(26,68);g.lineTo(34,78);g.lineTo(26,88);g.lineTo(18,78);g.fill();g.font='bold 20px "Arial Black",Impact,sans-serif';g.fillText(''+R.crumbs,42,86);
  // wave + timer
  g.textAlign='center';g.font='bold 18px "Arial Black",Impact,sans-serif';g.fillStyle='#FFD400';g.fillText('WAVE '+R.wave+' / '+R.run.len,VIEW_W/2,32);
  if(!R.boss||R.t>0){g.font='bold 44px "Arial Black",Impact,sans-serif';const tt=Math.ceil(Math.max(0,R.t));g.fillStyle='#ff00c8';g.fillText(tt,VIEW_W/2+2,78);g.fillStyle=tt<=5?'#ff2045':'#fff';g.fillText(tt,VIEW_W/2,76)}
  if(R.boss){const bs=R.enemies.filter(e=>e.d.boss&&!e.dead);bs.forEach((b,i)=>{const y=VIEW_H-40-i*34;g.fillStyle='#05070d';g.fillRect(VIEW_W/2-300,y,600,22);g.fillStyle='#ff00c8';g.fillRect(VIEW_W/2-297,y+3,594*Math.max(0,b.hp/b.maxhp),16);g.strokeStyle='#FFD400';g.strokeRect(VIEW_W/2-300,y,600,22);g.fillStyle='#fff';g.font='bold 14px "Arial Black",Impact,sans-serif';g.fillText(b.d.name,VIEW_W/2,y+16)})}
  if(BAN.t>0){const a=Math.min(1,BAN.t*2,(BAN.max-BAN.t)*4);g.globalAlpha=a;g.font='bold 40px "Arial Black",Impact,sans-serif';g.fillStyle='#05070d';g.fillRect(0,VIEW_H*.3-40,VIEW_W,60);g.fillStyle='#ff00c8';g.fillText(BAN.txt,VIEW_W/2+3,VIEW_H*.3+3);g.fillStyle='#FFD400';g.fillText(BAN.txt,VIEW_W/2,VIEW_H*.3);g.globalAlpha=1}
  g.textAlign='left';
  // stick
  if(stick.on){g.strokeStyle='rgba(255,212,0,.6)';g.lineWidth=3;g.beginPath();g.arc(stick.ox,stick.oy,70,0,7);g.stroke();const sx=stick.x-stick.ox,sy=stick.y-stick.oy,m=Math.hypot(sx,sy),k=m>70?70/m:1;g.fillStyle='rgba(255,212,0,.7)';g.beginPath();g.arc(stick.ox+sx*k,stick.oy+sy*k,30,0,7);g.fill()}
}
function renderBackdrop(){const g=cx2d;g.setTransform(1,0,0,1,0,0);if(IMG.bg&&IMG.bg.width){g.globalAlpha=.35;g.drawImage(IMG.bg,0,0,VIEW_W,VIEW_H);g.globalAlpha=1}g.fillStyle='rgba(5,7,13,.55)';g.fillRect(0,0,VIEW_W,VIEW_H);
  for(let i=0;i<12;i++){g.fillStyle=i%2?'#ff00c8':'#00f0ff';g.globalAlpha=.08;g.fillRect(0,(G.t*120+i*67)%VIEW_H,VIEW_W,2)}g.globalAlpha=1}

// ---------- loop ----------
let lastT=0,acc=0;
function frame(ts){const dt=Math.min(.25,(ts-lastT)/1000||0);lastT=ts;acc+=dt*G.speed;let n=0;while(acc>=STEP&&n<600){update(STEP);acc-=STEP;n++}
  render();musicTick(G.state=='play'&&!G.paused);requestAnimationFrame(frame)}
