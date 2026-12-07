// ===================================================================
// WEAPONS v3 — Extension Cord (tether), Toast Halo (orbit), Smoke Alarm
// (pulse), Skullz Familiar (summon), No-Signal Cannon (glitch-hop shot),
// RC Therapy Truck (bowling charge), Hot Sauce Lobber (lob + burning
// puddle) and Jam Trap (mines). Logic + visuals live here; the data is in
// 00-data.js and the old weapons are untouched. No gore: sparks, crumbs,
// glass, jam and glitch slices only.
// ===================================================================
const TAU=6.2832;
function knock(e,ux,uy,f){if(!e.d.boss){e.kx+=ux*f;e.ky+=uy*f}}
function w2(w){return w}
// called every frame for always-on weapons; returns true when the weapon has no cooldown/target gate
function persistStep(w,d,i,dt){const p=R.p,T=w.tier,k=TIER_SCALE[T];
  switch(d.kind){
  case'orbit':{w.orb=(w.orb||0)+dt*d.spin[T];const n=d.n[T],rad=d.orad+R.s.range*.25+T*5,sr=d.sr*k;w.sl=[];if(!w.hit)w.hit=new Map();if(w.hit.size>240)w.hit.clear();
    for(let j=0;j<n;j++){const a=w.orb+j/n*TAU,x=p.x+Math.cos(a)*rad,y=p.y+Math.sin(a)*rad*.86-6;w.sl.push([x,y,a,rad]);
      query(x,y,sr+34,e=>{if(e.dead||dist2(x,y,e.x,e.y)>(sr+e.r)*(sr+e.r))return;const t0=w.hit.get(e);if(t0!==undefined&&G.t-t0<d.cd[T])return;w.hit.set(e,G.t);
        hitW(w,e);const dd=Math.hypot(e.x-p.x,e.y-p.y)||1;knock(e,(e.x-p.x)/dd,(e.y-p.y)/dd,d.kb*(1+T*.2));sfx('halo');
        shards(e.x,e.y,'#c8862a',2+T,170,5,4);spark(e.x,e.y,'#ffb627',3,150,.25,2.5);if(T>1)addFx({k:'ring',x:e.x,y:e.y,r:22+T*4,t:.18,col:'#ffd400',w:2})})}
    const tg=nearest(p.x,p.y,200);if(tg)w.ang=Math.atan2(tg.y-w.hy,tg.x-w.hx);return true}
  case'tether':{const th=w.tethers||(w.tethers=[]),range=wRange(d);
    for(let j=th.length-1;j>=0;j--){const t=th[j];if(t.e.dead||dist2(t.e.x,t.e.y,p.x,p.y)>(range*1.2)**2)th.splice(j,1)}
    if(th.length<d.links[T]){const seen=new Set(th.map(t=>t.e)),e=nearest(p.x,p.y,range,seen);if(e){th.push({e,t:0,tick:.12,ph:Math.random()*9});sfx('plug');spark(e.x,e.y,'#00f0ff',6,200,.3,3);spark(e.x,e.y,'#ff00c8',4,160,.3,2.5);addFx({k:'slice',x:e.x,y:e.y,t:.2,max:.2,w:44,sl:[[-20,-6,30,3],[-8,2,34,3],[-14,9,26,2]]})}}
    for(const t of th){const e=t.e;t.t+=dt;t.tick-=dt;if(!e.d.boss)e.stun=Math.max(e.stun,.12);
      if(t.tick<=0){t.tick=d.cd[T];hitW(w,e,1+Math.min(1,t.t/2.5)*d.ramp);sfx('crackle');spark(e.x,e.y,pick(['#00f0ff','#ff00c8','#fff']),3,170,.25,2.5)}}
    if(th[0])w.ang=Math.atan2(th[0].e.y-w.hy,th[0].e.x-w.hx);return true}
  case'familiar':{const fl=w.fam||(w.fam=[]),n=d.n[T],am=aspdMul(),reach=wRange(d);
    while(fl.length<n)fl.push({x:p.x+rr(-30,30),y:p.y-40,st:'idle',cd:rr(.2,.6),a:Math.random()*TAU,hits:new Set(),tr:[],dist:0,maxd:0,dx:1,dy:0,b:0});
    while(fl.length>n)fl.pop();
    fl.forEach((f,j)=>{const a=(f.a+=dt*1.7)+j*TAU/n,hx=p.x+Math.cos(a)*58,hy=p.y+Math.sin(a)*38-16+Math.sin(G.t*4+j)*3;
      for(const t of f.tr)t.t-=dt;if(f.tr.length&&f.tr[0].t<=0)f.tr.shift();
      if(f.st=='idle'){f.x+=(hx-f.x)*Math.min(1,dt*8);f.y+=(hy-f.y)*Math.min(1,dt*8);f.cd-=dt*am;
        if(f.cd<=0){const e=nearest(p.x,p.y,reach);if(e){const dd=Math.hypot(e.x-f.x,e.y-f.y)||1;f.st='dash';f.dx=(e.x-f.x)/dd;f.dy=(e.y-f.y)/dd;f.dist=0;f.maxd=dd+110;f.hits=new Set();f.b=d.bounce[T];sfx('blink');
          burst(f.x,f.y,'#ff00c8',6,150);burst(f.x,f.y,'#00f0ff',6,150)}}}
      else if(f.st=='dash'){const sp=720*dt;f.x+=f.dx*sp;f.y+=f.dy*sp;f.dist+=sp;f.tr.push({x:f.x,y:f.y,t:.22});
        query(f.x,f.y,40,e=>{if(e.dead||f.hits.has(e)||dist2(f.x,f.y,e.x,e.y)>(e.r+15)**2)return;f.hits.add(e);hitW(w,e);knock(e,f.dx,f.dy,260);sfx('hit');
          addFx({k:'slice',x:e.x,y:e.y,t:.22,max:.22,w:50,sl:[[-24,-8,36,3],[-10,0,40,3],[-18,8,30,2]]});spark(e.x,e.y,'#ff00c8',3,200,.3,3);spark(e.x,e.y,'#00f0ff',3,200,.3,3);
          if(f.b>0){const nx=nearest(e.x,e.y,230,f.hits);if(nx){f.b--;const dd=Math.hypot(nx.x-f.x,nx.y-f.y)||1;f.dx=(nx.x-f.x)/dd;f.dy=(nx.y-f.y)/dd;f.maxd=f.dist+dd+60;burst(f.x,f.y,'#FFD400',5,140)}}});
        if(f.dist>=f.maxd||f.x<8||f.y<8||f.x>WORLD_W-8||f.y>WORLD_H-8){f.st='back'}}
      else{const dd=Math.hypot(hx-f.x,hy-f.y)||1,sp=560*dt;f.x+=(hx-f.x)/dd*Math.min(sp,dd);f.y+=(hy-f.y)/dd*Math.min(sp,dd);if(dd<18){f.st='idle';f.cd=d.cd[T]*rr(.8,1.1)}}});
    const tg=nearest(p.x,p.y,reach);if(tg)w.ang=Math.atan2(tg.y-w.hy,tg.x-w.hx);return true}
  }
  return false}
function weaponBusy(w,d){return d.kind=='mine'&&(w.mines||[]).length>=d.max[w.tier]}
function tickMines(w,d,dt){const T=w.tier,ms=w.mines||(w.mines=[]);
  for(let i=ms.length-1;i>=0;i--){const m=ms[i];m.t-=dt;m.arm-=dt;let boom=m.t<=0;
    if(!boom&&m.arm<=0)query(m.x,m.y,d.trig+30,e=>{if(!boom&&!e.dead&&dist2(m.x,m.y,e.x,e.y)<(d.trig+e.r)**2)boom=true});
    if(boom){ms.splice(i,1);jamBurst(w,d,m)}}}
function jamBurst(w,d,m){const T=w.tier,rad=d.rad[T]+R.s.range*.1;let n=0;
  query(m.x,m.y,rad+40,e=>{if(e.dead)return;const dd=Math.hypot(e.x-m.x,e.y-m.y);if(dd<rad+e.r){n++;hitW(w,e,dd<rad*.5?1:.7);knock(e,(e.x-m.x)/(dd||1),(e.y-m.y)/(dd||1),220);if(!e.d.boss)e.stun=Math.max(e.stun,.25)}});
  const pz=R.zones.filter(z=>z.k=='pslow');if(pz.length>=16)R.zones.splice(R.zones.indexOf(pz[0]),1);R.zones.push({k:'pslow',x:m.x,y:m.y,r:rad*.7,t:2.8,slow:.45,seed:Math.random()*9,jam:true});
  decal(m.x,m.y,rad*.7,'#b54e8c');shards(m.x,m.y,'#b54e8c',8+T*2,230,6,5);shards(m.x,m.y,'#e7a1ff',4,200,4,4);spark(m.x,m.y,'#fff',5,200,.3,3);
  addFx({k:'shock',x:m.x,y:m.y,r:rad,t:.28,max:.28,col:'#b54e8c',tier:T});shake(.08,2+T);sfx('squish');
  if(n&&d.heal[T]>0)heal(d.heal[T])}
function startAttack2(w,d,tgt,range,ang){const p=R.p,T=w.tier,k=TIER_SCALE[T];
  switch(d.kind){
  case'pulse':w.atk={kind:'pulse',t:0,dur:.5,maxR:range,hitset:new Set()};addFx({k:'sonic',x:p.x,y:p.y,r:range,t:.5,max:.5,col:TIER_COL[T],tier:T});addText(p.x,p.y-48,'BEEP!','#FFD400',15);break;
  case'glitchshot':{const h=weaponDamage(w);R.pb.push({cust:true,k:'glitch',x:w.hx,y:w.hy,dx:Math.cos(ang),dy:Math.sin(ang),sp:d.spd,dmg:h.v,crit:h.crit,life:range/d.spd+.05,hop:0,pierce:d.pierce[T],hits:new Set(),r:9*k,tier:T,tr:[]});
    w.atk={kind:'recoil',t:0,dur:.14,ang};spark(w.hx+Math.cos(ang)*16,w.hy+Math.sin(ang)*16,'#00f0ff',3,150,.25,2.5);spark(w.hx+Math.cos(ang)*16,w.hy+Math.sin(ang)*16,'#ff00c8',3,150,.25,2.5);break}
  case'rc':{const h=weaponDamage(w);R.pb.push({cust:true,k:'rc',x:p.x,y:p.y,dx:Math.cos(ang),dy:Math.sin(ang),sp:d.spd,dmg:h.v,crit:h.crit,len:range*1.05+80,trav:0,dir:1,pass:d.passes[T],hits:new Set(),r:22+T*2,tier:T,dust:0});
    w.atk={kind:'recoil',t:0,dur:.2,ang};break}
  case'lob':{const h=weaponDamage(w),dd=Math.min(range,Math.hypot(tgt.x-p.x,tgt.y-p.y));
    R.pb.push({cust:true,k:'lob',sx:w.hx,sy:w.hy,tx:p.x+Math.cos(ang)*dd,ty:p.y+Math.sin(ang)*dd,x:w.hx,y:w.hy,t:0,T:.35+dd/900,h:0,dmg:h.v,crit:h.crit,tier:T,rot:0,r:11});
    w.atk={kind:'recoil',t:0,dur:.18,ang};break}
  case'mine':{const ms=w.mines||(w.mines=[]),dd=Math.min(Math.hypot(tgt.x-p.x,tgt.y-p.y)*.7,150)+20;
    const x=clamp(p.x+Math.cos(ang)*dd+rr(-14,14),24,WORLD_W-24),y=clamp(p.y+Math.sin(ang)*dd+rr(-14,14),24,WORLD_H-24);ms.push({x,y,arm:.6,t:d.life,ph:Math.random()*9,tier:T});
    w.atk={kind:'recoil',t:0,dur:.14,ang};spark(x,y,'#e7a1ff',5,120,.3,3);addFx({k:'ring',x,y,r:26,t:.2,col:'#b54e8c',w:3});break}
  }}
function stepAttack2(w,d,a,dt,u){const p=R.p,T=w.tier;
  if(a.kind=='pulse'){const cur=u*a.maxR;w.hx+=rr(-1.2,1.2);w.hy+=rr(-1.2,1.2);
    query(p.x,p.y,cur+60,e=>{if(e.dead||a.hitset.has(e))return;const dd=Math.hypot(e.x-p.x,e.y-p.y);if(Math.abs(dd-cur)<e.r+26){a.hitset.add(e);hitW(w,e);if(!e.d.boss){e.stun=Math.max(e.stun,d.stun[T]);knock(e,(e.x-p.x)/(dd||1),(e.y-p.y)/(dd||1),90)}
      spark(e.x,e.y,'#FFD400',4,170,.3,3);addFx({k:'ring',x:e.x,y:e.y,r:24,t:.16,col:'#fff3c4',w:2})}})}}
// custom player projectiles. return true to remove
function stepPB2(b,dt){const T=b.tier;
  if(b.k=='glitch'){b.life-=dt;b.hop-=dt;for(const t of b.tr)t.t-=dt;if(b.tr.length&&b.tr[0].t<=0)b.tr.shift();
    if(b.hop<=0){b.hop=.085;const st=b.sp*.085,ox=b.x,oy=b.y;b.tr.push({x:ox,y:oy,t:.28});
      for(let s=1;s<=3;s++){const x=ox+b.dx*st*s/3,y=oy+b.dy*st*s/3;
        query(x,y,b.r+40,e=>{if(b.pierce<=0||e.dead||b.hits.has(e)||dist2(x,y,e.x,e.y)>(b.r+e.r)**2)return;b.hits.add(e);b.pierce--;hitEnemy(e,b.dmg,b.crit);
          addFx({k:'slice',x:e.x,y:e.y,t:.24,max:.24,w:54,sl:[[-26,-9,38,3],[-12,0,44,3],[-20,9,32,2],[-6,-16,28,2]]});spark(e.x,e.y,'#00f0ff',3,210,.3,3);spark(e.x,e.y,'#ff00c8',3,210,.3,3);shake(.04,1.5)})}
      b.x=ox+b.dx*st;b.y=oy+b.dy*st;if(Math.random()<.5)addFx({k:'p',x:b.x,y:b.y,vx:rr(-40,40),vy:rr(-40,40),t:.3,col:pick(['#00f0ff','#ff00c8','#fff']),s:rr(2,4)})}
    return b.life<=0||b.pierce<=0||b.x<-10||b.y<-10||b.x>WORLD_W+10||b.y>WORLD_H+10}
  if(b.k=='rc'){const mv=b.sp*dt*b.dir;b.x+=b.dx*mv;b.y+=b.dy*mv;b.trav+=b.sp*dt;b.dust-=dt;
    if(b.dust<=0){b.dust=.045;decal(b.x-b.dx*b.dir*20,b.y+8,8,'#1a1410','sear');addFx({k:'p',x:b.x-b.dx*b.dir*30,y:b.y+10,vx:rr(-30,30),vy:-rr(10,50),t:.35,col:pick(['#9a8a74','#d7dbe3','#ffb627']),s:rr(2,4)})}
    query(b.x,b.y,b.r+40,e=>{if(e.dead||b.hits.has(e)||dist2(b.x,b.y,e.x,e.y)>(b.r+e.r)**2)return;b.hits.add(e);hitEnemy(e,b.dmg,b.crit);knock(e,b.dx*b.dir,b.dy*b.dir,WEAPONS.rctruck.kb);
      addFx({k:'shock',x:e.x,y:e.y,r:44,t:.22,max:.22,col:TIER_COL[T],tier:T});shards(e.x,e.y,'#d7dbe3',3,200,5,3);spark(e.x,e.y,'#FFD400',4,190,.25,3);shake(.05,2)});
    const out=b.x<12||b.y<12||b.x>WORLD_W-12||b.y>WORLD_H-12;
    if(b.trav>=b.len||out){if(b.pass>0){b.pass--;b.dir=-b.dir;b.trav=0;b.hits.clear();sfx('honk')}else{spark(b.x,b.y,'#9a8a74',7,150,.5,4);spark(b.x,b.y,'#FFD400',4,150,.3,3);return true}}return false}
  if(b.k=='lob'){b.t+=dt;const u=Math.min(1,b.t/b.T);b.x=b.sx+(b.tx-b.sx)*u;b.y=b.sy+(b.ty-b.sy)*u;b.h=Math.sin(u*3.1416)*(70+b.T*60);b.rot+=dt*11;
    if(Math.random()<.5)addFx({k:'ember',x:b.x,y:b.y-b.h,vx:rr(-20,20),vy:rr(-10,20),t:.3,col:'#ff7a1a',s:rr(2,3.5)});
    if(u>=1){const d=WEAPONS.sauce,rad=d.rad[T]+R.s.range*.1,x=b.tx,y=b.ty;
      query(x,y,rad+40,e=>{if(e.dead)return;if(dist2(x,y,e.x,e.y)<(rad+e.r)**2){hitEnemy(e,b.dmg,b.crit);e.burn=Math.max(e.burn,2+R.s.elem*.3);e.burnT=2.5}});
      const sz=R.zones.filter(z=>z.k=='sauce');if(sz.length>=9)R.zones.splice(R.zones.indexOf(sz[0]),1);
      R.zones.push({k:'sauce',x,y,r:d.pool[T]+R.s.range*.08,t:d.dur[T],max:d.dur[T],tk:.15,dmg:Math.max(1,Math.round(b.dmg*.28)),seed:Math.random()*9,tier:T});
      shards(x,y,'#ffb86b',8,260,5,4);shards(x,y,'#f4f1e8',4,220,4,3);spark(x,y,'#ff5a00',10,260,.5,4);spark(x,y,'#FFD400',6,200,.4,3);
      addFx({k:'shock',x,y,r:rad,t:.3,max:.3,col:'#ff5a00',tier:T});sfx('shatter');shake(.1,3);return true}
    return false}
  return true}
function tickZones2(dt){for(const z of R.zones){if(z.k!='sauce')continue;z.tk-=dt;
    if(Math.random()<dt*14)addFx({k:'ember',x:z.x+rr(-z.r,z.r)*.7,y:z.y+rr(-z.r,z.r)*.3,vx:rr(-12,12),vy:-rr(30,70),t:rr(.4,.8),col:pick(['#ff7a1a','#ffb627','#ff4a1c']),s:rr(2,3.5)});
    if(z.tk<=0){z.tk=.4;query(z.x,z.y,z.r+40,e=>{if(!e.dead&&dist2(z.x,z.y,e.x,e.y)<(z.r+e.r*.5)**2){e.burn=Math.max(e.burn,2+R.s.elem*.3);e.burnT=2;hitEnemy(e,z.dmg,false)}})}}}
function resetW2(){if(!R)return;for(const w of R.weapons){w.mines=[];w.fam=null;w.tethers=[];if(w.hit)w.hit.clear()}}

// ---------------------------- visuals ----------------------------
function tinted(src,col){const c=mk(64,64),g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,64,64);return c}
let FAMT=null;
function drawToast(x,y,s,rot,T,al){const g=cx2d;g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(rot);g.fillStyle='#05070d';g.beginPath();g.roundRect(-s-2,-s-2,s*2+4,s*2+4,4);g.fill();g.fillStyle='#c8862a';g.beginPath();g.roundRect(-s,-s,s*2,s*2,3);g.fill();g.fillStyle='#f3c56c';g.fillRect(-s+3,-s+3,s*2-6,s*2-6);if(T==3){g.fillStyle='#3a2410';g.fillRect(-s+3,-s+3,s*2-6,3)}g.restore()}
// under the weapon icon: slices, cables, familiars
function drawW2(w,d,T,k,a,q){const g=cx2d;
  if(d.kind=='orbit'&&w.sl){const sr=d.sr*k;for(const [x,y,an,rad] of w.sl){
      if(q.glow)glow(x,y,24*k,'#ff9a3c',.4);
      for(let i=3;i>=1;i--){const aa=an-i*.11,tx=R.p.x+Math.cos(aa)*rad,ty=R.p.y+Math.sin(aa)*rad*.86-6;drawToast(tx,ty,sr*(1-i*.1),aa+1.57,T,.22-i*.04)}
      drawToast(x,y,sr,an+1.57,T,1)}}
  if(d.kind=='tether'&&w.tethers){g.lineCap='round';for(const t of w.tethers){const e=t.e;if(e.dead)continue;const x1=w.hx,y1=w.hy,x2=e.x,y2=e.y-e.r*.2,dd=Math.hypot(x2-x1,y2-y1),mx=(x1+x2)/2,my=(y1+y2)/2+Math.min(46,dd*.28)+Math.sin(G.t*14+t.ph)*3;
      const path=()=>{g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(mx,my,x2,y2)};
      if(q.glow){g.globalCompositeOperation='lighter';g.globalAlpha=.3;g.strokeStyle='#00f0ff';g.lineWidth=11;path();g.stroke();g.globalCompositeOperation='source-over';g.globalAlpha=1}
      g.strokeStyle='#05070d';g.lineWidth=7;path();g.stroke();g.strokeStyle='#ff9a1a';g.lineWidth=4;path();g.stroke();
      g.strokeStyle='#FFD400';g.lineWidth=1.5;g.setLineDash([5,6]);g.lineDashOffset=-G.t*70;path();g.stroke();g.setLineDash([]);
      const ch=Math.min(1,.25+t.t/2.5);g.strokeStyle=pick(['#00f0ff','#ff00c8','#fff']);g.globalAlpha=.4+.6*ch;g.lineWidth=2;g.beginPath();g.moveTo(x2,y2);for(let i=1;i<4;i++)g.lineTo(x2+rr(-14,14)*ch,y2+rr(-14,14)*ch);g.stroke();g.globalAlpha=1;
      g.fillStyle='#05070d';g.fillRect(x2-8,y2-6,16,12);g.fillStyle='#d7dbe3';g.fillRect(x2-6,y2-4,12,8);g.fillStyle='#fff';g.fillRect(x2-3,y2-9,2,5);g.fillRect(x2+2,y2-9,2,5);
      g.strokeStyle='rgba(0,240,255,.6)';g.lineWidth=2;g.beginPath();g.ellipse(e.x,e.y+e.r*.8,e.r*.9,e.r*.3,0,0,7);g.stroke()}g.lineCap='butt'}
  if(d.kind=='familiar'&&w.fam){    for(const f of w.fam){for(const t of f.tr){g.globalAlpha=Math.max(0,t.t/.22)*.45;g.drawImage(FAMT.m,t.x-13+4,t.y-13,26,26);g.drawImage(FAMT.c,t.x-13-4,t.y-13,26,26)}g.globalAlpha=1;
      const dash=f.st=='dash',s=dash?38:34,bob=dash?0:Math.sin(G.t*5+f.a)*2;
      if(q.glow)glow(f.x,f.y+bob,26*k,T>=2?'#FFD400':'#00f0ff',.35+(dash?.3:0));
      g.globalAlpha=dash?.8:.5;g.drawImage(FAMT.m,f.x-s/2+3,f.y-s/2+bob,s,s);g.drawImage(FAMT.c,f.x-s/2-3,f.y-s/2+bob,s,s);g.globalAlpha=1;
      shadowAt(f.x,f.y+14,10,.25);g.drawImage(SPR.chrome,f.x-s/2,f.y-s/2+bob,s,s);
      if(T>=2){g.globalAlpha=T==3?.55:.35;g.drawImage(FAMT.g,f.x-s/2,f.y-s/2+bob,s,s);g.globalAlpha=1}
      if(T==3&&Math.random()<.2)addFx({k:'ember',x:f.x+rr(-8,8),y:f.y,vx:rr(-15,15),vy:-rr(30,60),t:.5,col:'#ffd400',s:2.5})}}}
// jam mines + hot-sauce puddles sit on the ground under the units
function drawGround2(){const g=cx2d,q=Q();
  for(const w of R.weapons){if(!w.mines)continue;for(const m of w.mines){const armed=m.arm<=0,ic=SPR.w.jam,sz=30+m.tier*2;shadowAt(m.x,m.y+6,12,.35);
      if(armed){const bl=.5+.5*Math.sin(G.t*8+m.ph);if(q.glow)glow(m.x,m.y,26,'#ff00c8',.15+.3*bl);g.strokeStyle='rgba(231,161,255,'+(.15+.2*bl)+')';g.lineWidth=2;g.beginPath();g.ellipse(m.x,m.y+4,WEAPONS.jam.trig+8,(WEAPONS.jam.trig+8)*.66,0,0,7);g.stroke()}
      g.globalAlpha=armed?1:.55;g.drawImage(ic,m.x-sz/2,m.y-sz/2-2-(armed?0:4*(m.arm/.6)),sz,sz);g.globalAlpha=1;
      if(m.t<2.5&&((G.t*10)|0)%2){g.fillStyle='#fff';g.fillRect(m.x-2,m.y-sz/2-8,4,4)}}}}
function drawSauce(z){const g=cx2d,q=Q(),a=Math.min(1,z.t/.6),u=.85+.15*Math.sin(G.t*9+z.seed);
  g.globalAlpha=.8*a;g.fillStyle='#2a0f08';g.beginPath();g.ellipse(z.x,z.y,z.r,z.r*.66,0,0,7);g.fill();
  g.globalAlpha=.55*a*u;g.fillStyle='#ff5a00';g.beginPath();g.ellipse(z.x,z.y,z.r*.88,z.r*.58,0,0,7);g.fill();
  g.globalAlpha=.5*a;g.fillStyle='#ffb627';g.beginPath();g.ellipse(z.x-z.r*.1,z.y-z.r*.05,z.r*.5,z.r*.3,0,0,7);g.fill();
  if(q.glow)glow(z.x,z.y,z.r*1.5,'#ff5a00',.35*a);
  for(let i=0;i<6;i++){const an=z.seed+i*1.05,fx=z.x+Math.cos(an)*z.r*.55,fy=z.y+Math.sin(an)*z.r*.3,h=9+8*Math.abs(Math.sin(G.t*8+i*1.9+z.seed));
    g.globalAlpha=.85*a;g.fillStyle='#ff7a1a';g.beginPath();g.moveTo(fx-5,fy);g.lineTo(fx,fy-h);g.lineTo(fx+5,fy);g.fill();g.fillStyle='#fff3c4';g.beginPath();g.moveTo(fx-2,fy);g.lineTo(fx,fy-h*.55);g.lineTo(fx+2,fy);g.fill()}
  g.globalAlpha=1}
function drawPB2(b){const g=cx2d,q=Q(),T=b.tier,k=TIER_SCALE[T];
  if(b.k=='glitch'){const r=b.r;for(const t of b.tr){const al=Math.max(0,t.t/.28);g.globalAlpha=al*.5;g.fillStyle='#ff00c8';g.fillRect(t.x-r+3,t.y-r,r*2,r*2);g.fillStyle='#00f0ff';g.fillRect(t.x-r-3,t.y-r,r*2,r*2)}g.globalAlpha=1;
    if(q.glow)glow(b.x,b.y,r*3,'#00f0ff',.45);
    g.fillStyle='#05070d';g.fillRect(b.x-r-3,b.y-r-3,r*2+6,r*2+6);g.fillStyle='#ff00c8';g.fillRect(b.x-r-3,b.y-r,r*2,r*2);g.fillStyle='#00f0ff';g.fillRect(b.x-r+3,b.y-r,r*2,r*2);g.fillStyle='#fff';g.fillRect(b.x-r+2,b.y-r+2,r*2-4,r*2-4);
    g.fillStyle='#05070d';for(let i=0;i<3;i++)g.fillRect(b.x-r-4,b.y-r+i*(r*.75)+rr(0,3),r*2+8,2);}
  else if(b.k=='rc'){const sx=b.dx*b.dir,sy=b.dy*b.dir,ang=Math.atan2(sy,sx);if(q.glow)glow(b.x-sx*30,b.y-sy*30,48,'#ff7a1a',.4);shadowAt(b.x,b.y+10,26,.35);
    g.save();g.translate(b.x,b.y-4);const bump=Math.sin(G.t*50)*1.2;g.translate(0,bump);
    if(IMG.truck&&IMG.truck.width){if(sx>=0){g.rotate(ang);g.scale(-1,1)}else g.rotate(ang+3.1416);const W=100+T*6,H=W*415/900;g.drawImage(IMG.truck,-W/2,-H/2,W,H)}
    else{g.rotate(ang);g.fillStyle='#d7dbe3';g.fillRect(-26,-10,52,20)}
    g.restore()}
  else if(b.k=='lob'){const y=b.y-b.h;g.globalAlpha=.3;g.fillStyle='#000';g.beginPath();g.ellipse(b.x,b.y+4,10*(1-b.h/260),4,0,0,7);g.fill();g.globalAlpha=1;
    if(q.glow)glow(b.x,y,24,'#ff7a1a',.45);g.save();g.translate(b.x,y);g.rotate(b.rot);g.drawImage(SPR.w.sauce,-17*k*.7,-17*k*.7,34*k*.7,34*k*.7);g.restore()}}
function drawFx2(f,al,q){const g=cx2d;
  switch(f.k){
  case'sonic':{const u=1-al,e=1-(1-u)*(1-u),cx=R.p.x,cy=R.p.y;g.lineWidth=6;
    for(let i=0;i<3;i++){const r=f.r*Math.max(0,e-i*.09);if(r<4)continue;const aa=al*(1-i*.25);g.globalAlpha=Math.max(0,aa);g.strokeStyle='#05070d';g.lineWidth=9-i*2;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();g.strokeStyle=i==0?'#fff3c4':'#FFD400';g.lineWidth=5-i;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke()}
    if(q.glow){g.globalCompositeOperation='lighter';g.globalAlpha=al*.12;g.fillStyle='#FFD400';g.beginPath();g.arc(cx,cy,f.r*e,0,7);g.fill();g.globalCompositeOperation='source-over'}break}
  case'slice':{const j=(1-al);for(let i=0;i<f.sl.length;i++){const [dx,dy,w,h]=f.sl[i];const o=(i%2?-1:1)*(4+j*10);
      g.fillStyle='#ff00c8';g.fillRect(f.x+dx+o,f.y+dy,w*(1-j*.4),h);g.fillStyle='#00f0ff';g.fillRect(f.x+dx-o,f.y+dy+1,w*(1-j*.4),h);g.fillStyle='#fff';g.fillRect(f.x+dx,f.y+dy+1,w*.6*(1-j*.4),Math.max(1,h-2))}break}
  }}
