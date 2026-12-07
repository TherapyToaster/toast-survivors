// ===================================================================
// RENDER — arena, lighting, shadows, units, weapons, fx, HUD, glitch.
// ===================================================================
function drawFrame(f,x,y,w,h,flip,flash){if(!f.im||!f.im.width)return false;const g=cx2d;g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(f.im,f.sx,f.sy,f.sw,f.sh,-w/2,-h/2,w,h);
  if(flash>0){g.globalAlpha=Math.min(1,flash*10)*.8;g.drawImage(whiteOf(f.im,f.sx,f.sy,f.sw,f.sh),-w/2,-h/2,w,h)}g.restore();return true}
function drawSpr(c,x,y,w,h,flip,flash){const g=cx2d;g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(c,-w/2,-h/2,w,h);
  if(flash>0){g.globalAlpha=Math.min(1,flash*10)*.8;g.drawImage(whiteOf(c),-w/2,-h/2,w,h)}g.restore()}
// soft shadow cast away from the lot's overhead light (top-centre of the view)
function shadowAt(x,y,r,a=.38){const g=cx2d,ox=(x-(camX+VIEW_W/2))*.035,oy=(y-(camY-200))*.012;g.fillStyle='rgba(0,0,0,'+a+')';g.beginPath();g.ellipse(x+ox,y+r*.85+oy,r*1.05+Math.abs(ox)*.4,r*.36,ox*.004,0,7);g.fill()}
let lastRender=0;
function render(){const g=cx2d;const now=performance.now(),rdt=Math.min(.05,(now-lastRender)/1000||0);lastRender=now;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#05070d';g.fillRect(0,0,VIEW_W,VIEW_H);
  if(!R||!['play','feast','shop','levelup','over'].includes(G.state)){renderBackdrop(rdt);return}
  if(!ARENA||(!ARENA.ok&&IMG.bg&&IMG.bg.width))buildArena();if(!AMB.length)ambInit();
  const p=R.p,q=Q();camX=clamp(p.x-VIEW_W/2,0,WORLD_W-VIEW_W);camY=clamp(p.y-VIEW_H/2,0,WORLD_H-VIEW_H);
  let sx=0,sy=0;if(G.shake>0&&SET.shake){const a=G.shakeAmp*Math.min(1,G.shake*6);sx=rr(-a,a);sy=rr(-a,a)}
  g.setTransform(1,0,0,1,Math.round(-camX+sx),Math.round(-camY+sy));g.imageSmoothingEnabled=false;
  // arena (prerendered) + flickering lamp light
  g.drawImage(ARENA,0,0);
  if(q.glow)for(let i=0;i<LAMPS.length;i++){const [x,y]=LAMPS[i];glow(x,y,170,'#ffb040',.1+.03*Math.sin(G.t*7+i*2)+(Math.sin(G.t*23+i)>.97?-.06:0))}
  // decals: butter splats, sear marks
  if(R.decals)for(const d of R.decals){g.globalAlpha=Math.min(1,d.t/2)*(d.kind=='sear'?.5:.75);g.fillStyle=d.col;g.beginPath();for(const [bx,by,br] of d.blobs){g.moveTo(d.x+bx+br,d.y+by);g.arc(d.x+bx,d.y+by,br,0,7)}g.fill();
    if(d.kind=='splat'){g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.arc(d.x-d.r*.2,d.y-d.r*.15,d.r*.12,0,7);g.fill()}}g.globalAlpha=1;
  // zones: glossy butter puddles
  for(const z of R.zones){if(z.k=='sauce'){drawSauce(z);continue}const a=Math.min(1,z.t)*(z.k=='slow'?.65:.55);g.globalAlpha=a;g.fillStyle=z.k=='slow'?'#e9c64a':'#ffe27a';g.beginPath();g.ellipse(z.x,z.y,z.r,z.r*.66,0,0,7);g.fill();
    g.fillStyle='#fff6c8';g.globalAlpha=a*.7;g.beginPath();g.ellipse(z.x-z.r*.3,z.y-z.r*.2,z.r*.28,z.r*.12,-.3,0,7);g.fill();g.globalAlpha=1}
  drawGround2();
  for(const t of R.tele){const el=ENEMIES[t.type].elite;g.strokeStyle=el?'#ff00c8':'#ff2045';g.lineWidth=3;const s=10+(1-t.t)*6;g.beginPath();g.moveTo(t.x-s,t.y-s);g.lineTo(t.x+s,t.y+s);g.moveTo(t.x+s,t.y-s);g.lineTo(t.x-s,t.y+s);g.stroke();if(q.glow)glow(t.x,t.y,22,el?'#ff00c8':'#ff2045',.4)}
  drawPickups();
  // units, depth-sorted by y so overlaps read right
  const units=[];for(const e of R.enemies)if(!e.dead)units.push(e);
  for(const e of units)shadowAt(e.x,e.y,e.d.boss&&e.type=='tt'?90:e.r,.35);shadowAt(p.x,p.y,p.r*1.1,.42);
  units.push(p);units.sort((a,b)=>a.y-b.y);
  for(const u of units)if(u===p)drawPlayer();else drawEnemy(u);
  drawPB();
  for(const b of R.eb){if(b.k=='wave'){g.strokeStyle='#FFD400';g.lineWidth=8;g.globalAlpha=.7;g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.stroke();g.globalAlpha=1;continue}
    const col={toast:'#c8862a',shard:'#ff00c8',rgb:pick(['#ff00c8','#00f0ff','#fff'])}[b.k]||'#00f0ff';if(q.glow)glow(b.x,b.y,b.r*2.4,col=='#c8862a'?'#ff7a1a':col,.5);
    g.fillStyle=col;g.beginPath();if(b.k=='toast'){g.fillRect(b.x-b.r,b.y-b.r,b.r*2,b.r*2)}else{g.arc(b.x,b.y,b.r,0,7);g.fill()}g.strokeStyle='#05070d';g.lineWidth=2;g.stroke()}
  drawFx();
  drawTexts();
  g.setTransform(1,0,0,1,0,0);
  if(q.glow||SET.quality!='low')drawAmbient(rdt);
  if(q.vignette&&VIGN)g.drawImage(VIGN,0,0);
  if(G.flash>0){g.fillStyle='rgba(255,32,69,'+G.flash*2+')';g.fillRect(0,0,VIEW_W,VIEW_H)}
  if(G.trans>0)glitchTrans(G.trans/.55);
  if(G.state=='feast')drawFeast();
  if(G.state=='play'||G.state=='feast')drawHUD();
}
// RGB-split slice glitch used between waves
function glitchTrans(k){const g=cx2d;const n=Math.round(6+k*8);
  for(let i=0;i<n;i++){const y=(Math.random()*VIEW_H)|0,h=(rr(4,36)*k+2)|0,dx=rr(-80,80)*k;g.drawImage(cv,0,y,VIEW_W,h,dx,y,VIEW_W,h)}
  g.globalCompositeOperation='lighter';for(let i=0;i<4;i++){g.fillStyle=i%2?'rgba(255,0,200,'+(.25*k)+')':'rgba(0,240,255,'+(.25*k)+')';g.fillRect(0,Math.random()*VIEW_H,VIEW_W,rr(2,10))}g.globalCompositeOperation='source-over';
  if(k>.75){g.fillStyle='rgba(5,7,13,'+((k-.75)*3)+')';g.fillRect(0,0,VIEW_W,VIEW_H)}}
function drawPickups(){const g=cx2d,q=Q();
  for(const c of R.pick){if(c.k=='crumb'){const ph=G.t*5+c.x*.05,b=Math.sin(ph)*2.5,y=c.y+b;
      if(q.glow)glow(c.x,y,c.pull?22:16+Math.sin(ph)*3,'#ffbe2e',.55);
      g.fillStyle='#05070d';g.beginPath();g.moveTo(c.x,y-8);g.lineTo(c.x+7,y);g.lineTo(c.x,y+8);g.lineTo(c.x-7,y);g.fill();
      g.fillStyle='#FFD400';g.beginPath();g.moveTo(c.x,y-6);g.lineTo(c.x+5,y);g.lineTo(c.x,y+6);g.lineTo(c.x-5,y);g.fill();
      g.fillStyle='#fff3a0';g.beginPath();g.moveTo(c.x,y-6);g.lineTo(c.x+5,y);g.lineTo(c.x,y);g.fill();
      if(Math.sin(ph*1.7)>.93){g.fillStyle='#fff';g.fillRect(c.x+3,y-9,2,6);g.fillRect(c.x+1,y-7,6,2)}}
    else if(c.k=='snack'){const b=Math.sin(G.t*4+c.x)*3;if(q.glow)glow(c.x,c.y+b,26,'#ff2d8a',.35);const im=IMG['food'+(c.f%6)];if(im&&im.width)g.drawImage(im,c.x-15,c.y-15+b,30,30);else{g.fillStyle='#ff2d8a';g.beginPath();g.arc(c.x,c.y,9,0,7);g.fill()}}
    else if(c.k=='crate'){glow(c.x,c.y,60,'#ff00c8',.5+.2*Math.sin(G.t*6));g.fillStyle='#05070d';g.fillRect(c.x-18,c.y-16,36,32);g.fillStyle='#ff00c8';g.fillRect(c.x-16,c.y-14,32,28);g.strokeStyle='#FFD400';g.lineWidth=3;g.strokeRect(c.x-16,c.y-14,32,28);g.fillStyle='#FFD400';g.font='bold 11px monospace';g.fillText('IV',c.x-7,c.y+4)}}}
function drawEnemy(e){const g=cx2d,t=e.type,fr=((e.f*6)|0)%4,flip=e.face<0,fl=e.flash;
  if(e.st=='tele'&&(e.d.ai=='charger'||e.d.ai=='rage')){g.strokeStyle='rgba(255,32,69,.8)';g.lineWidth=3;g.setLineDash([10,8]);g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.x+e.dx*200,e.y+e.dy*200);g.stroke();g.setLineDash([])}
  if(e.d.elite)glow(e.x,e.y,e.r*2.6,'#ff00c8',.35+.15*Math.sin(G.t*5));
  const s=e.r*3,sq=1+Math.sin(e.f*12)*.04; // tiny squash bob
  if(t=='punk')drawFrame(atlasFrame(5,fr),e.x,e.y-10,s*1.6,s*1.6*sq,!flip,fl);
  else if(t=='butter')drawFrame(atlasFrame(6,fr),e.x,e.y-12,s*1.45,s*1.45*sq,!flip,fl);
  else if(t=='burnt')drawSpr(SPR.burnt[fr%2],e.x,e.y,s,s*sq,flip,fl);
  else if(t=='rage')drawSpr(SPR.rage[e.st=='tele'?1:0],e.x,e.y,s,s,flip,fl);
  else if(t=='antenna')drawSpr(SPR.antenna,e.x,e.y,s,s*sq,flip,fl);
  else if(t=='bomber')drawSpr(SPR.bomber[fr%2],e.x,e.y,s,s*sq,flip,fl);
  else if(t=='screamer')drawFrame(crumbFrame(5,fr),e.x,e.y,s*1.1,s*1.1,flip,fl);
  else if(t=='hive')drawFrame(crumbFrame(6,fr),e.x,e.y,s*1.1,s*1.1,flip,fl);
  else if(t=='quartz')drawSpr(SPR.quartz,e.x,e.y,s,s,flip,fl);
  else if(t=='glitchboss'){glow(e.x,e.y,e.r*3,'#00f0ff',.3);drawSpr(SPR.glitchboss,e.x+rr(-2,2),e.y,s*1.2,s*1.2,false,fl>.05?fl*.4:0)}
  else if(t=='tt'){if(e.st=='tele'){g.strokeStyle='rgba(255,32,69,.45)';g.lineWidth=60;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.x+e.dx*900,e.y+e.dy*900);g.stroke()}
    if(IMG.truck&&IMG.truck.width){if(e.st=='charge')glow(e.x-e.dx*80,e.y,90,'#ff7a1a',.5);g.save();g.translate(e.x,e.y);if(e.face>0)g.scale(-1,1);if(e.st=='charge')g.rotate(Math.sin(G.t*40)*.03);g.drawImage(IMG.truck,-150,-70,300,138);
      if(fl>.04){g.globalAlpha=.35;g.drawImage(whiteOf(IMG.truck),-150,-70,300,138)}g.restore()}}
  if(e.burn>0){glow(e.x,e.y-e.r*.2,e.r*1.4,'#ff5a00',.35+.15*Math.sin(G.t*20+e.x));if(Math.random()<.15)addFx({k:'ember',x:e.x+rr(-e.r,e.r)*.6,y:e.y,vx:rr(-15,15),vy:-rr(40,80),t:.5,col:'#ff7a1a',s:2.5})}
  if(e.stun>0){g.fillStyle='#FFD400';for(let i=0;i<3;i++){const a=G.t*6+i*2.1;g.fillRect(e.x+Math.cos(a)*e.r*.8-2,e.y-e.r-6+Math.sin(a)*4-2,4,4)}}
  if(e.d.elite||(!e.d.boss&&e.hp<e.maxhp)){const w=e.d.elite?60:e.r*1.6;g.fillStyle='#000';g.fillRect(e.x-w/2-1,e.y-e.r-9,w+2,6);g.fillStyle=e.d.elite?'#ff00c8':'#ff2045';g.fillRect(e.x-w/2,e.y-e.r-8,w*Math.max(0,e.hp/e.maxhp),4)}}
function drawPlayer(){const g=cx2d,p=R.p,flick=p.iframe>0&&((G.t*20)|0)%2;
  const back=[],front=[];for(const w of R.weapons)(w.hy<p.y-6&&!w.atk?back:front).push(w);
  for(const w of back)drawWeapon(w);
  if(!flick){if(R.char=='fatcoty'){const fr=p.moving?((p.anim*8)|0)%4:((G.t*3)|0)%4;drawFrame(atlasFrame(p.moving?1:0,fr),p.x,p.y-14,96,96,p.face<0)}
    else{const s=R.char=='truck'?96:70,b=p.moving?Math.sin(p.anim*14)*3:Math.sin(G.t*2.5)*1.2;drawSpr(SPR[R.char],p.x,p.y-6+b,s,s,p.face<0)}}
  for(const w of front)drawWeapon(w)}
// beam sprite: a cone of light, prerendered once
let BEAM=null;function beamSpr(){if(BEAM)return BEAM;const c=mk(256,64),g=c.getContext('2d');const gr=g.createLinearGradient(0,0,256,0);gr.addColorStop(0,'rgba(255,250,220,.95)');gr.addColorStop(.4,'rgba(255,212,0,.55)');gr.addColorStop(1,'rgba(255,140,0,0)');
  g.fillStyle=gr;g.beginPath();g.moveTo(0,28);g.lineTo(256,0);g.lineTo(256,64);g.lineTo(0,36);g.fill();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,255,240,.6)';g.beginPath();g.moveTo(0,31);g.lineTo(256,24);g.lineTo(256,40);g.lineTo(0,33);g.fill();return BEAM=c}
function drawJaws(x,y,open,s,col){const g=cx2d;g.save();g.translate(x,y);g.scale(s,s);
  for(const dir of[-1,1]){const oy=dir*open*14;g.fillStyle='#05070d';g.beginPath();g.ellipse(0,oy+dir*6,22,10,0,0,7);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(0,oy+dir*6,20,8,0,0,7);g.fill();
    g.fillStyle='#fff';for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*5.5-2.6,oy);g.lineTo(i*5.5,oy-dir*8);g.lineTo(i*5.5+2.6,oy);g.fill()}}g.restore()}
function drawWeapon(w){const g=cx2d,d=WEAPONS[w.id],T=w.tier,k=TIER_SCALE[T],a=w.atk,q=Q();const ic=SPR.w[w.id];drawW2(w,d,T,k,a,q);
  if(T>0&&q.glow)glow(w.hx,w.hy,(16+6*T)*k,TIER_GLOW[T],.18+.1*T);
  if(d.kind=='chain')glow(w.hx,w.hy,(20+6*T)*k,'#ff5a00',(a?.75:.35+.15*Math.sin(G.t*8))+.05*T);
  if(d.kind=='beam'&&a&&a.kind=='beam'){const g2=g;g2.save();g2.translate(w.hx,w.hy);g2.rotate(a.cur);g2.globalCompositeOperation='lighter';g2.globalAlpha=Math.min(1,(1-a.t/a.dur)*4)*(.75+.1*T);
    g2.drawImage(beamSpr(),0,-(26+8*T)*k,a.len,(52+16*T)*k);g2.restore();g.globalAlpha=1;g.globalCompositeOperation='source-over';glow(w.hx,w.hy,40*k,'#FFD400',.8)}
  if(d.kind=='bite'&&a&&a.kind=='bite'){const u=a.t/a.dur,open=u<.55?Math.min(1,u*3):Math.max(0,1-(u-.55)*6);drawJaws(w.hx,w.hy,open,.9*k,TIER_COL[T]);return}
  if(d.kind=='punch'&&a&&a.kind=='punch'){g.globalAlpha=.25;for(let i=1;i<=2;i++){const tx=w.hx-(a.tx-a.sx)*.12*i,ty=w.hy-(a.ty-a.sy)*.12*i;g.drawImage(ic,tx-20*k,ty-20*k,40*k,40*k)}g.globalAlpha=1}
  const diag=d.kind=='slash'||d.kind=='jab';let sz=(d.kind=='beam'?40:34)*k;if(a&&(a.kind=='punch'))sz*=1.35;if(a&&a.kind=='recoil')sz*=1-.12*Math.sin(a.t/a.dur*Math.PI);
  g.save();g.translate(w.hx,w.hy);
  if(d.kind=='beam'){g.rotate(a&&a.kind=='beam'?a.cur:0);}else if(diag)g.rotate(w.ang+.78);else if(!d.noRot){g.rotate(w.ang);if(Math.cos(w.ang)<0)g.scale(1,-1)}
  if(d.kind=='chain'&&a)g.translate(rr(-1.5,1.5),rr(-1.5,1.5));
  g.drawImage(ic,-sz/2,-sz/2,sz,sz);g.restore();
  if(T>0){g.fillStyle='#05070d';g.fillRect(w.hx-8,w.hy+sz/2-1,16,5);g.fillStyle=TIER_COL[T];for(let i=0;i<T;i++)g.fillRect(w.hx-7+i*5,w.hy+sz/2,4,3)}}
function drawPB(){const g=cx2d,q=Q();
  for(const b of R.pb){
    if(b.cust){drawPB2(b);continue}
    if(b.k=='toast'){const k=TIER_SCALE[b.tier||0];if(q.glow)glow(b.x,b.y,22*k,'#ff9a3c',.45);g.save();g.translate(b.x,b.y);g.rotate(b.rot);const s=b.r;
      g.fillStyle='#05070d';g.beginPath();g.roundRect(-s-2,-s-2,s*2+4,s*2+4,4);g.fill();g.fillStyle='#c8862a';g.beginPath();g.roundRect(-s,-s,s*2,s*2,3);g.fill();g.fillStyle='#f3c56c';g.fillRect(-s+3,-s+3,s*2-6,s*2-6);
      if(b.tier==3){g.fillStyle='#3a2410';g.fillRect(-s+3,-s+3,s*2-6,3)}g.restore()}
    else if(b.k=='shard'){g.save();g.translate(b.x,b.y);g.rotate(b.rot);g.fillStyle='#8a5a2b';g.fillRect(-4,-3,8,6);g.fillStyle='#e0b060';g.fillRect(-3,-2,4,2);g.restore()}
    else if(b.k=='butter'){if(q.glow)glow(b.x,b.y,b.r*2.4,'#ffe27a',.5);g.fillStyle='#d9b23a';g.beginPath();g.arc(b.x,b.y,b.r+1.5,0,7);g.fill();g.fillStyle='#ffe27a';g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill();g.fillStyle='#fffbe0';g.beginPath();g.arc(b.x-b.r*.3,b.y-b.r*.35,b.r*.35,0,7);g.fill()}
    else{g.fillStyle=b.k=='crumb'?'#c8862a':'#ffe27a';g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill()}}}
function boltPath(f,j){const g=cx2d,n=5;g.beginPath();g.moveTo(f.x1,f.y1);for(let i=1;i<n;i++)g.lineTo(f.x1+(f.x2-f.x1)*i/n+rr(-j,j),f.y1+(f.y2-f.y1)*i/n+rr(-j,j));g.lineTo(f.x2,f.y2)}
function drawFx(){const g=cx2d,q=Q();g.lineCap='round';g.lineJoin='round';
  for(const f of R.fx){const al=f.max?f.t/f.max:Math.min(1,f.t*4);g.globalAlpha=Math.max(0,al);
    switch(f.k){
    case'p':g.fillStyle=f.col;g.fillRect(f.x-f.s/2,f.y-f.s/2,f.s,f.s);break;
    case'sh':g.globalAlpha=Math.min(1,f.t*3);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(f.x-f.w/2,f.y-1,f.w,2);g.save();g.translate(f.x,f.y-f.z);g.rotate(f.rot);g.fillStyle=f.col;g.fillRect(-f.w/2,-f.h/2,f.w,f.h);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-f.w/2,-f.h/2,f.w,1.5);g.restore();break;
    case'ember':case'drip':g.fillStyle=f.col;if(f.k=='ember'){g.globalCompositeOperation='lighter';g.fillRect(f.x,f.y,f.s,f.s);g.globalCompositeOperation='source-over'}else{g.beginPath();g.arc(f.x,f.y,f.s,0,7);g.fill()}break;
    case'ring':g.strokeStyle=f.col;g.lineWidth=f.w||4;g.beginPath();g.arc(f.x,f.y,f.r*(1.1-f.t),0,7);g.stroke();break;
    case'arc':{const u=1-al,prog=Math.min(1,u*2.2+.35),a1=f.a0+(f.a1-f.a0)*prog,cw=f.a1<f.a0;
      if(q.glow){g.globalCompositeOperation='lighter';g.strokeStyle=TIER_GLOW[f.tier];g.globalAlpha=al*.35;g.lineWidth=f.w*2.2;g.beginPath();g.arc(f.x,f.y,f.r,f.a0,a1,cw);g.stroke();g.globalCompositeOperation='source-over'}
      g.globalAlpha=al;g.strokeStyle=f.col;g.lineWidth=f.w;g.beginPath();g.arc(f.x,f.y,f.r,f.a0,a1,cw);g.stroke();
      g.strokeStyle='#fff8d0';g.lineWidth=Math.max(2,f.w*.28);g.beginPath();g.arc(f.x,f.y,f.r+f.w*.22,f.a0+(a1-f.a0)*.35,a1,cw);g.stroke(); // butter shine
      if(f.tier==3){g.fillStyle='#ff4a1c';for(let i=0;i<3;i++){const aa=f.a0+(a1-f.a0)*Math.random();g.fillRect(f.x+Math.cos(aa)*f.r-2,f.y+Math.sin(aa)*f.r-2,4,4)}}break}
    case'jab':{g.save();g.translate(f.x,f.y);g.rotate(f.a);const L=f.len*(1.15-al*.3);
      if(q.glow){g.globalCompositeOperation='lighter';g.fillStyle=TIER_GLOW[f.tier];g.globalAlpha=al*.3;g.beginPath();g.moveTo(16,-f.w*.7);g.lineTo(L,0);g.lineTo(16,f.w*.7);g.fill();g.globalCompositeOperation='source-over'}
      g.globalAlpha=al;g.fillStyle=f.col;for(const o of[-f.w*.32,0,f.w*.32]){g.beginPath();g.moveTo(20,o-2.5);g.lineTo(L,o*.4);g.lineTo(20,o+2.5);g.fill()}g.restore();break}
    case'prong':{g.save();g.translate(f.x,f.y);g.rotate(f.a);g.strokeStyle='#fff';g.lineWidth=3*f.s;const e=(1-al)*14+4;for(const o of[-8,0,8]){g.beginPath();g.moveTo(-4,o*f.s);g.lineTo(e,o*f.s*1.4);g.stroke()}g.strokeStyle=f.col;g.lineWidth=2;g.beginPath();g.arc(0,0,(1-al)*24*f.s+6,0,7);g.stroke();g.restore();break}
    case'shock':{const u=1-al,r=f.r*(.35+u*.75);if(q.glow)glow(f.x,f.y,r*1.2,TIER_GLOW[f.tier],al*.5);g.globalAlpha=al*.18;g.fillStyle=f.col;g.beginPath();g.ellipse(f.x,f.y,r,r*.7,0,0,7);g.fill();
      g.globalAlpha=al;g.strokeStyle='#fff';g.lineWidth=5*al+1;g.beginPath();g.ellipse(f.x,f.y,r,r*.7,0,0,7);g.stroke();g.strokeStyle=f.col;g.lineWidth=3;g.beginPath();g.ellipse(f.x,f.y,r*.7,r*.5,0,0,7);g.stroke();break}
    case'snap':{drawJaws(f.x,f.y,0,f.s*(1+(1-al)*.4),f.col);break}
    case'bolt':{const j=10+f.tier*2;if(q.glow){g.globalCompositeOperation='lighter';g.strokeStyle='#ff5a00';g.globalAlpha=al*.45;g.lineWidth=f.w*4;boltPath(f,j*.5);g.stroke();g.globalCompositeOperation='source-over'}
      g.globalAlpha=al;g.strokeStyle='#ff7a1a';g.lineWidth=f.w;boltPath(f,j);g.stroke();g.strokeStyle='#fff3c4';g.lineWidth=Math.max(1,f.w*.4);boltPath(f,j*.6);g.stroke();break}
    default:drawFx2(f,al,q)}}
  g.globalAlpha=1;g.lineCap='butt'}
function drawTexts(){const g=cx2d;g.textAlign='center';g.lineJoin='round';
  for(const t of R.texts){const age=.8-t.t,sc=t.crit?(age<.12?1.8-age/.12*.8:1):(age<.08?1.25-age/.08*.25:1);g.globalAlpha=Math.min(1,t.t*2.5);
    g.font='bold '+Math.round(t.size*sc)+'px "Arial Black",Impact,sans-serif';
    if(t.crit){g.strokeStyle='#ff00c8';g.lineWidth=6;g.strokeText(t.txt,t.x,t.y)}
    g.strokeStyle='#05070d';g.lineWidth=t.crit?3:3.5;g.strokeText(t.txt,t.x,t.y);g.fillStyle=t.col;g.fillText(t.txt,t.x,t.y)}
  g.globalAlpha=1;g.textAlign='left'}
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
  glow(26,78,20,'#FFD400',.5+.2*Math.sin(G.t*4));g.fillStyle='#FFD400';g.beginPath();g.moveTo(26,68);g.lineTo(34,78);g.lineTo(26,88);g.lineTo(18,78);g.fill();g.font='bold 20px "Arial Black",Impact,sans-serif';g.fillText(''+R.crumbs,42,86);
  // wave + timer
  g.textAlign='center';g.font='bold 18px "Arial Black",Impact,sans-serif';g.fillStyle='#FFD400';g.fillText('WAVE '+R.wave+' / '+R.run.len,VIEW_W/2,32);
  if(!R.boss||R.t>0){g.font='bold 44px "Arial Black",Impact,sans-serif';const tt=Math.ceil(Math.max(0,R.t));g.fillStyle='#ff00c8';g.fillText(tt,VIEW_W/2+2,78);g.fillStyle=tt<=5?'#ff2045':'#fff';g.fillText(tt,VIEW_W/2,76)}
  if(R.boss){const bs=R.enemies.filter(e=>e.d.boss&&!e.dead);bs.forEach((b,i)=>{const y=VIEW_H-40-i*34;g.fillStyle='#05070d';g.fillRect(VIEW_W/2-300,y,600,22);g.fillStyle='#ff00c8';g.fillRect(VIEW_W/2-297,y+3,594*Math.max(0,b.hp/b.maxhp),16);g.strokeStyle='#FFD400';g.strokeRect(VIEW_W/2-300,y,600,22);g.fillStyle='#fff';g.font='bold 14px "Arial Black",Impact,sans-serif';g.fillText(b.d.name,VIEW_W/2,y+16)})}
  if(BAN.t>0){const a=Math.min(1,BAN.t*2,(BAN.max-BAN.t)*4);g.globalAlpha=a;g.font='bold 40px "Arial Black",Impact,sans-serif';g.fillStyle='#05070d';g.fillRect(0,VIEW_H*.3-40,VIEW_W,60);g.fillStyle='#ff00c8';g.fillText(BAN.txt,VIEW_W/2+3,VIEW_H*.3+3);g.fillStyle='#FFD400';g.fillText(BAN.txt,VIEW_W/2,VIEW_H*.3);g.globalAlpha=1}
  g.textAlign='left';
  // stick
  if(stick.on){g.strokeStyle='rgba(255,212,0,.6)';g.lineWidth=3;g.beginPath();g.arc(stick.ox,stick.oy,70,0,7);g.stroke();const sx=stick.x-stick.ox,sy=stick.y-stick.oy,m=Math.hypot(sx,sy),k=m>70?70/m:1;g.fillStyle='rgba(255,212,0,.7)';g.beginPath();g.arc(stick.ox+sx*k,stick.oy+sy*k,30,0,7);g.fill()}
}
function renderBackdrop(dt){const g=cx2d;g.setTransform(1,0,0,1,0,0);if(IMG.bg&&IMG.bg.width){g.globalAlpha=.35;g.drawImage(IMG.bg,0,0,VIEW_W,VIEW_H);g.globalAlpha=1}g.fillStyle='rgba(5,7,13,.55)';g.fillRect(0,0,VIEW_W,VIEW_H);
  for(let i=0;i<12;i++){g.fillStyle=i%2?'#ff00c8':'#00f0ff';g.globalAlpha=.08;g.fillRect(0,(G.t*120+i*67)%VIEW_H,VIEW_W,2)}g.globalAlpha=1;
  if(!AMB.length)ambInit();camX=camY=0;drawAmbient(dt||0)}
