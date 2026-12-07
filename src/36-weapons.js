// ===================================================================
// WEAPONS — each weapon hovers in a slot around the player and plays a
// real attack: knife slash arcs, fork jabs, mitt punches, chomp bites,
// spinning toast, butter streams, coil chain-zaps, the lightbar sweep.
// Tier (Pale > Golden > Dark > Charcoal) scales size, glow and embers.
// ===================================================================
function aspdMul(){const s=R.s;return s.aspd>=0?1+s.aspd/100:1/(1-s.aspd/100)}
function wRange(d){return d.range+(d.melee?R.s.range/2:R.s.range)}
function wHome(w,i,n){const p=R.p,a=i/n*6.283-1.9+Math.sin(G.t*1.3+i)*.06,rad=p.r+30;
  return [p.x+Math.cos(a)*rad,p.y-4+Math.sin(a)*(rad*.7)+Math.sin(G.t*3+i*1.7)*3]}
function angDiff(a,b){let d=a-b;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;return d}
function hitW(w,e,extra){const h=weaponDamage(w);hitEnemy(e,Math.max(1,Math.round(h.v*(extra||1))),h.crit,null);return h}

function updateWeapons(dt){const p=R.p,n=R.weapons.length,am=aspdMul();tickZones2(dt);
  R.weapons.forEach((w,i)=>{const d=WEAPONS[w.id],T=w.tier;const [hx,hy]=wHome(w,i,n);
    if(w.hx===undefined){w.hx=hx;w.hy=hy}
    // hover easing; during an attack the weapon travels instead
    const a=w.atk;
    if(a){a.t+=dt;stepAttack(w,d,a,dt);if(a.t>=a.dur)w.atk=null}
    if(!w.atk){w.hx+=(hx-w.hx)*Math.min(1,dt*14);w.hy+=(hy-w.hy)*Math.min(1,dt*14)}
    w.ax=w.hx;w.ay=w.hy; // legacy fields (UI)
    if(T==3&&Math.random()<dt*10)addFx({k:'ember',x:w.hx+rr(-8,8),y:w.hy+rr(-6,6),vx:rr(-20,20),vy:-rr(30,70),t:rr(.4,.8),col:pick(['#ff4a1c','#ffb627','#ff7a1a']),s:rr(2,3.5)});
    if(d.persist){persistStep(w,d,i,dt);return}
    if(d.kind=='mine')tickMines(w,d,dt);
    w.cd-=dt*am;const range=wRange(d);
    const tgt=nearest(p.x,p.y,range);
    if(tgt&&!w.atk)w.ang=Math.atan2(tgt.y-w.hy,tgt.x-w.hx);
    if(w.cd>0||!tgt||w.atk||weaponBusy(w,d))return;
    w.cd=d.cd[T];startAttack(w,d,tgt,range)})}

function startAttack(w,d,tgt,range){const p=R.p,T=w.tier,k=TIER_SCALE[T];const ang=Math.atan2(tgt.y-p.y,tgt.x-p.x);w.ang=ang;sfx(d.sfx);
  switch(d.kind){
  case'slash':{ // sweep an arc around the player; damage on the swing
    const arc=d.arc[T]*Math.PI/180,dir=w.flip=!w.flip;const a0=ang+(dir?-arc/2:arc/2),a1=ang+(dir?arc/2:-arc/2);
    w.atk={kind:'slash',t:0,dur:.2,a0,a1,r:range*.82};
    query(p.x,p.y,range+40,e=>{if(e.dead)return;const dd=Math.sqrt(dist2(e.x,e.y,p.x,p.y));if(dd>range+e.r)return;if(Math.abs(angDiff(Math.atan2(e.y-p.y,e.x-p.x),ang))<=arc/2+e.r/Math.max(dd,1)){hitW(w,e);if(!e.d.boss){e.kx+=Math.cos(ang)*120;e.ky+=Math.sin(ang)*120}}});
    addFx({k:'arc',x:p.x,y:p.y,a0,a1,r:range*.8,w:(14+6*T)*k,t:.24,max:.24,col:TIER_COL[T],tier:T});
    for(let i=0;i<3+T*2;i++){const aa=a0+(a1-a0)*Math.random();spark(p.x+Math.cos(aa)*range*.8,p.y+Math.sin(aa)*range*.8,'#ffe27a',1,120,.35,3)}break}
  case'jab':{ // straight triple-prong thrust, pierces a line
    const len=range,dx=Math.cos(ang),dy=Math.sin(ang),wd=d.w*k;w.atk={kind:'jab',t:0,dur:.26,ang,len};
    const hits=[];query(p.x+dx*len/2,p.y+dy*len/2,len/2+40,e=>{if(e.dead)return;const ex=e.x-p.x,ey=e.y-p.y,t=clamp(ex*dx+ey*dy,0,len),px=ex-dx*t,py=ey-dy*t;if(px*px+py*py<(wd/2+e.r)**2)hits.push(e)});
    for(const e of hits){hitW(w,e);addFx({k:'prong',x:e.x,y:e.y,a:ang,t:.22,max:.22,col:TIER_COL[T],s:k});spark(e.x,e.y,'#eef3f7',3,160,.25,2)}
    addFx({k:'jab',x:p.x,y:p.y,a:ang,len,w:wd,t:.18,max:.18,col:TIER_COL[T],tier:T});break}
  case'punch':{ // fist flies to the target, shockwave on impact
    const dd=Math.min(range,Math.sqrt(dist2(p.x,p.y,tgt.x,tgt.y)));w.atk={kind:'punch',t:0,dur:.32,ang,sx:w.hx,sy:w.hy,tx:p.x+Math.cos(ang)*dd,ty:p.y+Math.sin(ang)*dd,hit:false};break}
  case'bite':{w.atk={kind:'bite',t:0,dur:.3,e:tgt,tx:tgt.x,ty:tgt.y,sx:w.hx,sy:w.hy,hit:false};break}
  case'toast':{const h=weaponDamage(w);R.pb.push({x:w.hx,y:w.hy,vx:Math.cos(ang)*d.spd,vy:Math.sin(ang)*d.spd,dmg:h.v,crit:h.crit,r:10*k,life:range/d.spd+.05,k:'toast',rot:0,shards:d.shards[T],tier:T});
    w.atk={kind:'recoil',t:0,dur:.16,ang};spark(w.hx+Math.cos(ang)*18,w.hy+Math.sin(ang)*18,'#ffb627',4,140,.25,3);break}
  case'stream':{const h=weaponDamage(w);const sp=d.spd*rr(.92,1.05),a2=ang+rr(-.06,.06);
    R.pb.push({x:w.hx,y:w.hy,vx:Math.cos(a2)*sp,vy:Math.sin(a2)*sp,dmg:h.v,crit:h.crit,r:7*k,life:range/sp+.04,k:'butter',slick:d.slick[T],tier:T});
    for(let i=0;i<2;i++){const a3=a2+rr(-.15,.15),v=sp*rr(.5,.85);addFx({k:'drip',x:w.hx,y:w.hy,vx:Math.cos(a3)*v,vy:Math.sin(a3)*v,t:.3,col:'#ffe27a',s:rr(3,5)*k})}
    w.atk={kind:'recoil',t:0,dur:.1,ang};break}
  case'chain':{let from={x:w.hx,y:w.hy},cur=tgt;const seen=new Set();
    for(let c=0;c<=d.chains[T]&&cur;c++){seen.add(cur);addFx({k:'bolt',x1:from.x,y1:from.y,x2:cur.x,y2:cur.y,t:.16,max:.16,seed:Math.random()*99,w:(3+T)*k,tier:T});
      cur.burn=Math.max(cur.burn,d.burn[T]+R.s.elem*.5);cur.burnT=3;hitW(w,cur,c?.85:1);spark(cur.x,cur.y,'#ff9a3c',3,150,.3,2.5);from=cur;cur=nearest(cur.x,cur.y,180+20*T,seen)}
    w.atk={kind:'buzz',t:0,dur:.18};break}
  case'beam':{const sw=d.sweep[T],dir=(w.flip=!w.flip)?1:-1;w.atk={kind:'beam',t:0,dur:.55,a0:ang-dir*sw/2,a1:ang+dir*sw/2,len:range,hitset:new Set(),cur:ang-dir*sw/2};break}
  default:startAttack2(w,d,tgt,range,ang)}}

function stepAttack(w,d,a,dt){const p=R.p,T=w.tier,k=TIER_SCALE[T];const u=a.t/a.dur;
  switch(a.kind){
  case'slash':{const cur=a.a0+(a.a1-a.a0)*Math.min(1,u*1.15);w.hx=p.x+Math.cos(cur)*a.r*.6;w.hy=p.y+Math.sin(cur)*a.r*.6;w.ang=cur+(a.a1>a.a0?1.57:-1.57);break}
  case'jab':{const e=u<.4?u/.4:1-(u-.4)/.6,ext=e*a.len*.75;w.hx=p.x+Math.cos(a.ang)*(20+ext);w.hy=p.y+Math.sin(a.ang)*(20+ext);w.ang=a.ang;break}
  case'punch':{const e=u<.5?(u/.5)**2:1-(u-.5)/.5;w.hx=a.sx+(a.tx-a.sx)*e;w.hy=a.sy+(a.ty-a.sy)*e;w.ang=a.ang;
    if(!a.hit&&u>=.5){a.hit=true;const sr=d.shock[T]+R.s.range*.15;
      query(a.tx,a.ty,sr+40,e=>{if(e.dead)return;const dd=Math.sqrt(dist2(e.x,e.y,a.tx,a.ty));if(dd<sr+e.r){hitW(w,e,dd<e.r+12?1:.7);if(!e.d.boss){const ux=(e.x-a.tx)/(dd||1),uy=(e.y-a.ty)/(dd||1);e.kx+=ux*d.kb*9;e.ky+=uy*d.kb*9}}});
      addFx({k:'shock',x:a.tx,y:a.ty,r:sr,t:.3,max:.3,col:TIER_COL[T],tier:T});shards(a.tx,a.ty,'#9a8a74',4+T*2,200,4,3);shake(.07,2+T)}break}
  case'bite':{if(a.e&&!a.e.dead){a.tx=a.e.x;a.ty=a.e.y}const e=Math.min(1,u*2.2);w.hx=a.sx+(a.tx-a.sx)*e;w.hy=a.sy+(a.ty-a.sy)*e;
    if(!a.hit&&u>=.55){a.hit=true;if(a.e&&!a.e.dead){const h=weaponDamage(w);hitEnemy(a.e,h.v,h.crit,null);if(Math.random()<.6)heal(d.heal[T])}
      addFx({k:'snap',x:a.tx,y:a.ty,t:.16,max:.16,s:k,col:TIER_COL[T]});spark(a.tx,a.ty,'#fff',4,180,.25,2.5);spark(a.tx,a.ty,'#9dff6a',3,90,.4,2)}break}
  case'beam':{const prev=a.cur;a.cur=a.a0+(a.a1-a.a0)*u;w.ang=a.cur;const lo=Math.min(prev,a.cur)-.1,hi=Math.max(prev,a.cur)+.1,mid=(lo+hi)/2,half=(hi-lo)/2;
    query(p.x,p.y,a.len+40,e=>{if(e.dead||a.hitset.has(e))return;const dd=Math.sqrt(dist2(e.x,e.y,p.x,p.y));if(dd>a.len+e.r)return;
      if(Math.abs(angDiff(Math.atan2(e.y-p.y,e.x-p.x),mid))<=half+e.r/Math.max(dd,1)){a.hitset.add(e);hitW(w,e);e.burn=Math.max(e.burn,d.burn[T]+R.s.elem*.3);e.burnT=2.5;if(!e.d.boss)e.stun=Math.max(e.stun,d.stun);
        decal(e.x,e.y+e.r*.6,10+4*T,'#3a2410','sear');spark(e.x,e.y,'#FFD400',2,120,.3,2)}});break}
  default:stepAttack2(w,d,a,dt,u)}}

// projectiles (player): spinning toast pops into crumb shrapnel; butter blobs leave slick puddles
function updatePB(dt){for(let i=R.pb.length-1;i>=0;i--){const b=R.pb[i];if(b.cust){if(stepPB2(b,dt))R.pb.splice(i,1);continue}b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.rot!==undefined)b.rot+=dt*14;let hit=null;
  query(b.x,b.y,b.r+40,e=>{if(!hit&&!e.dead&&e!==b.skip&&dist2(b.x,b.y,e.x,e.y)<(b.r+e.r)*(b.r+e.r))hit=e});
  const out=b.x<0||b.y<0||b.x>WORLD_W||b.y>WORLD_H;
  if(hit||b.life<=0||out){
    if(hit)hitEnemy(hit,b.dmg,b.crit);
    if(b.k=='toast'&&!out){sfx('shard');const n=b.shards;for(let j=0;j<n;j++){const an=j/n*6.283+Math.random()*.4;R.pb.push({x:b.x,y:b.y,vx:Math.cos(an)*430,vy:Math.sin(an)*430,dmg:Math.max(1,Math.round(b.dmg*.4)),r:5,life:.32,k:'shard',rot:Math.random()*6,skip:hit,tier:b.tier})}
      shards(b.x,b.y,'#c8862a',6,200,6,4);spark(b.x,b.y,'#ffb627',5,180,.3,3);addFx({k:'ring',x:b.x,y:b.y,r:34+b.tier*6,t:.2,col:'#ffb627',w:3})}
    else if(b.k=='butter'&&!out){spark(b.x,b.y,'#ffe27a',3,120,.25,3);
      if(Math.random()<b.slick+.25){const pz=R.zones.filter(z=>z.k=='pslow');if(pz.length>=16)R.zones.splice(R.zones.indexOf(pz[0]),1);R.zones.push({k:'pslow',x:b.x+rr(-6,6),y:b.y+rr(-6,6),r:30+b.tier*4,t:3.2,slow:1-b.slick*1.6,seed:Math.random()*9})}}
    else if(b.k=='crumb'&&hit)spark(b.x,b.y,'#c8862a',3,120,.2,2);
    R.pb.splice(i,1)}}}
