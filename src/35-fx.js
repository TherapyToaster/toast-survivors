// ===================================================================
// FX — settings, quality scaling, juice (shake / hit-stop), cached glow
// sprites, white hit-flash silhouettes, particles, decals, ambient.
// Rules for Android perf: no ctx.filter, no shadowBlur in the loop;
// glows are prerendered gradients drawn with 'lighter'.
// ===================================================================
const SET_KEY='toast-survivors-settings';
const SET=Object.assign({quality:'auto',shake:true},(()=>{try{const v=JSON.parse(localStorage.getItem(SET_KEY));return (v&&typeof v=='object'&&!Array.isArray(v))?v:{}}catch(e){return {}}})());
if(!['auto','high','low'].includes(SET.quality))SET.quality='auto';SET.shake=!!SET.shake;
function saveSet(){try{localStorage.setItem(SET_KEY,JSON.stringify(SET))}catch(e){}}
const QP={high:{name:'high',maxFx:420,maxTexts:70,glow:true,amb:46,decals:40,vignette:true,shards:1},
          low:{name:'low',maxFx:160,maxTexts:40,glow:false,amb:12,decals:14,vignette:true,shards:.5}};
let autoLow=false;
function Q(){return QP[SET.quality=='low'||(SET.quality=='auto'&&autoLow)?'low':'high']}
// FPS monitor: exponential average of real frame time; auto-quality drops below 48 fps, recovers above 57
const FPS={ema:60,lowT:0,highT:0,min:999,samples:[]};
function fpsTick(rawDt){if(rawDt<=0||rawDt>.5)return;const f=1/rawDt;FPS.ema+=(f-FPS.ema)*.05;G.fps=FPS.ema;
  if(G.state=='play'&&!G.paused){FPS.samples.push(f);if(FPS.samples.length>600)FPS.samples.shift()}
  if(SET.quality!='auto')return;
  if(FPS.ema<48){FPS.lowT+=rawDt;FPS.highT=0;if(FPS.lowT>2&&!autoLow){autoLow=true;UI.toast('Quality: auto-lowered for smooth play')}}
  else if(FPS.ema>57){FPS.highT+=rawDt;FPS.lowT=0;if(FPS.highT>8&&autoLow)autoLow=false}else{FPS.lowT=0}}
function shake(t,amp=6){if(!SET.shake)return;G.shake=Math.max(G.shake,t);G.shakeAmp=Math.max(G.shake>0?G.shakeAmp*.6:0,amp)}
let lastHS=-9;
function hitStop(t){if(!SET.shake||G.t-lastHS<.35)return;lastHS=G.t;G.hitstop=Math.max(G.hitstop,t)}

// ---- cached glow sprites (radial gradient, drawn additively) ----
const GLOW={};
function glowSpr(col){let c=GLOW[col];if(c)return c;const key=col;if(col.length==4)col='#'+col[1]+col[1]+col[2]+col[2]+col[3]+col[3]; // '#fff' + '88' is not a colour
  c=mk(64,64);const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,col);gr.addColorStop(.35,col+'88');gr.addColorStop(1,col+'00');g.fillStyle=gr;g.fillRect(0,0,64,64);return GLOW[key]=c}
function glow(x,y,r,col,a=1){if(!Q().glow&&r<60)return;const g=cx2d;g.globalCompositeOperation='lighter';g.globalAlpha=a;g.drawImage(glowSpr(col),x-r,y-r,r*2,r*2);g.globalAlpha=1;g.globalCompositeOperation='source-over'}

// ---- white silhouettes for hit flash (cache per source canvas / atlas cell) ----
const WHITE=new Map();
function whiteOf(src,sx=0,sy=0,sw=src.width,sh=src.height){const key=src;let m=WHITE.get(key);if(!m)WHITE.set(key,m=new Map());const k=sx+','+sy;let c=m.get(k);
  if(!c){c=mk(sw,sh);const g=c.getContext('2d');g.drawImage(src,sx,sy,sw,sh,0,0,sw,sh);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,sw,sh);m.set(k,c)}return c}

// ---- particles ----
// kinds: 'p' square spark, 'sh' spinning shard w/ fake height (bounces), 'ring', 'bolt', 'arc', 'jab', 'shock', 'jaws', 'beam', 'ember', 'drip'
function spark(x,y,col,n=6,sp=200,life=.4,size=3){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=rr(sp*.3,sp);addFx({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:rr(life*.6,life),col,s:rr(size*.6,size*1.4)})}}
function shards(x,y,col,n,sp=220,w=7,h=4){n=Math.max(1,Math.round(n*Q().shards));for(let i=0;i<n;i++){const a=Math.random()*6.28,v=rr(sp*.3,sp);
  addFx({k:'sh',x,y,z:rr(4,14),vz:rr(120,320),vx:Math.cos(a)*v,vy:Math.sin(a)*v,rot:Math.random()*6.28,vr:rr(-14,14),t:rr(.6,1.1),col,w:rr(w*.6,w*1.3),h:rr(h*.7,h*1.2)})}}
function decal(x,y,r,col,kind='splat'){if(!R)return;R.decals=R.decals||[];if(R.decals.length>=Q().decals)R.decals.shift();
  const blobs=[];for(let i=0;i<7;i++){const a=Math.random()*6.28,d=rr(.2,1)*r;blobs.push([Math.cos(a)*d,Math.sin(a)*d*.7,rr(r*.18,r*.42)])}
  R.decals.push({x,y,r,col,kind,t:7,blobs})}
// per-enemy death bursts: crumbs, toast shards, butter splats, skull sparks. No gore.
function deathBurst(e){const x=e.x,y=e.y,big=e.d.boss?3:e.d.elite?2:1;
  switch(e.type){
  case'butter':case'bomber':decal(x,y+e.r*.5,e.r*1.3*big,'#ffe27a');shards(x,y,'#ffe27a',8*big,200,5,5);spark(x,y,'#fff8d0',5*big,160);sfx('splat');break;
  case'burnt':case'rage':shards(x,y,'#8a5a2b',7*big,240);shards(x,y,'#c8862a',5*big,200);spark(x,y,'#ffb627',5*big,180);break;
  case'antenna':spark(x,y,'#00f0ff',10*big,260,.35,3);shards(x,y,'#9aa3ad',5*big,220,5,3);break;
  case'punk':shards(x,y,'#c8862a',6,200,5,4);spark(x,y,pick(['#ff00c8','#00f0ff']),7,220);break;
  case'tt':case'glitchboss':shards(x,y,'#c8862a',40,420);shards(x,y,'#FFD400',24,380);spark(x,y,'#ff00c8',24,420,.6,5);decal(x,y,90,'#ffe27a');break;
  default:shards(x,y,'#c8862a',6*big,220);spark(x,y,'#FFD400',6*big,220);}
  addFx({k:'ring',x,y,r:e.r*(1.6+big*.6),t:.22,col:e.d.elite||e.d.boss?'#ff00c8':'#fff3c4',w:3+big})}
function updateFx(dt){for(const f of R.fx){f.t-=dt;
    if(f.k=='p'||f.k=='ember'||f.k=='drip'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92;if(f.k=='ember')f.vy-=40*dt}
    else if(f.k=='sh'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=f.vr*dt;f.vz-=900*dt;f.z+=f.vz*dt;if(f.z<0){f.z=0;f.vz=-f.vz*.35;f.vx*=.5;f.vy*=.5;f.vr*=.5}f.vx*=.97;f.vy*=.97}}
  R.fx=R.fx.filter(f=>f.t>0);
  if(R.decals){for(const d of R.decals)d.t-=dt;R.decals=R.decals.filter(d=>d.t>0)}}

// ---- ambient: falling crumbs, rising steam & embers, with parallax ----
const AMB=[];
function ambInit(){AMB.length=0;for(let i=0;i<46;i++)AMB.push(ambNew(true))}
function ambNew(any){const k=Math.random();const kind=k<.45?'crumb':k<.8?'steam':'ember';
  return {kind,x:Math.random()*VIEW_W,y:any?Math.random()*VIEW_H:(kind=='crumb'?-10:VIEW_H+10),z:rr(.25,1),s:rr(1.5,3.5),ph:Math.random()*6.28,
    vy:kind=='crumb'?rr(12,30):-rr(10,28),col:kind=='ember'?pick(['#ff7a1a','#ffb627']):kind=='crumb'?pick(['#c8862a','#e0b060','#8a5a2b']):'#fff3c4'}}
function drawAmbient(dt){const g=cx2d,n=Math.min(AMB.length,Q().amb);
  for(let i=0;i<n;i++){const a=AMB[i];a.y+=a.vy*dt;a.ph+=dt;if(a.y<-20||a.y>VIEW_H+20)AMB[i]=ambNew(false);
    let x=(a.x-camX*a.z*.35+Math.sin(a.ph*.8)*10)%VIEW_W;if(x<0)x+=VIEW_W;const y=a.y-camY*a.z*.2;
    if(a.kind=='steam'){g.globalAlpha=.05+.05*a.z;g.drawImage(glowSpr('#fff3c4'),x-14*a.z-6,y-14*a.z-6,28*a.z+12,28*a.z+12)}
    else if(a.kind=='ember'){g.globalAlpha=.5+.4*Math.sin(a.ph*5);g.fillStyle=a.col;g.fillRect(x,y,a.s*.8,a.s*.8)}
    else{g.globalAlpha=.55*a.z;g.fillStyle=a.col;g.fillRect(x,y,a.s*a.z+1,a.s*a.z+1)}}
  g.globalAlpha=1}

// ---- prerendered arena + vignette ----
let ARENA=null,VIGN=null;
const LAMPS=[[260,170],[1240,170],[750,450],[260,740],[1240,740]];
function buildArena(){const c=mk(WORLD_W,WORLD_H),g=c.getContext('2d');
  g.fillStyle='#0b0c12';g.fillRect(0,0,WORLD_W,WORLD_H);
  if(IMG.bg&&IMG.bg.width){g.globalAlpha=.55;g.drawImage(IMG.bg,0,0,WORLD_W,WORLD_H);g.globalAlpha=1}
  g.fillStyle='rgba(5,7,13,.6)';g.fillRect(0,0,WORLD_W,WORLD_H);
  // asphalt speckle
  _seed=4242;for(let i=0;i<2600;i++){g.fillStyle=rnd()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.18)';g.fillRect(rnd()*WORLD_W,rnd()*WORLD_H,2,2)}
  // faded parking-stall paint (the Toaster Lot)
  g.strokeStyle='rgba(255,212,0,.13)';g.lineWidth=5;g.beginPath();
  for(let x=120;x<WORLD_W-100;x+=110){g.moveTo(x,40);g.lineTo(x,170);g.moveTo(x,WORLD_H-40);g.lineTo(x,WORLD_H-170)}g.stroke();
  g.fillStyle='rgba(255,212,0,.06)';g.font='bold 120px "Arial Black",Impact,sans-serif';g.textAlign='center';g.fillText('TOASTER LOT',WORLD_W/2,WORLD_H/2+40);
  g.font='bold 28px "Arial Black",Impact,sans-serif';g.fillStyle='rgba(255,0,200,.08)';g.fillText('THERAPY HOURS · NO REFUNDS',WORLD_W/2,WORLD_H/2+90);g.textAlign='left';
  // oil stains shaped like toast
  for(let i=0;i<9;i++){const x=rnd()*WORLD_W,y=rnd()*WORLD_H,s=30+rnd()*40;g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.roundRect(x-s/2,y-s/3,s,s*.8,6);g.arc(x-s/4,y-s/3,s/4,0,7);g.arc(x+s/4,y-s/3,s/4,0,7);g.fill()}
  // warm lamp pools baked in
  for(const [x,y] of LAMPS){const gr=g.createRadialGradient(x,y,0,x,y,260);gr.addColorStop(0,'rgba(255,190,80,.22)');gr.addColorStop(.5,'rgba(255,150,40,.07)');gr.addColorStop(1,'rgba(255,150,40,0)');g.fillStyle=gr;g.fillRect(x-260,y-260,520,520)}
  // grid
  g.strokeStyle='rgba(255,212,0,.045)';g.lineWidth=1;g.beginPath();for(let x=0;x<=WORLD_W;x+=60){g.moveTo(x,0);g.lineTo(x,WORLD_H)}for(let y=0;y<=WORLD_H;y+=60){g.moveTo(0,y);g.lineTo(WORLD_W,y)}g.stroke();
  // hazard border w/ inner shadow
  for(let i=0;i<WORLD_W;i+=40){g.fillStyle=(i/40)%2?'#FFD400':'#111';g.fillRect(i,0,40,8);g.fillRect(i,WORLD_H-8,40,8)}
  for(let i=0;i<WORLD_H;i+=40){g.fillStyle=(i/40)%2?'#FFD400':'#111';g.fillRect(0,i,8,40);g.fillRect(WORLD_W-8,i,8,40)}
  const sh=(x0,y0,x1,y1)=>{const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');return gr};
  g.fillStyle=sh(0,8,0,60);g.fillRect(8,8,WORLD_W-16,52);g.fillStyle=sh(8,0,60,0);g.fillRect(8,8,52,WORLD_H-16);
  g.fillStyle=sh(0,WORLD_H-8,0,WORLD_H-60);g.fillRect(8,WORLD_H-60,WORLD_W-16,52);g.fillStyle=sh(WORLD_W-8,0,WORLD_W-60,0);g.fillRect(WORLD_W-60,8,52,WORLD_H-16);
  ARENA=c;ARENA.ok=!!(IMG.bg&&IMG.bg.width);
  const v=mk(VIEW_W,VIEW_H),vg=v.getContext('2d'),gr=vg.createRadialGradient(VIEW_W/2,VIEW_H/2,VIEW_H*.35,VIEW_W/2,VIEW_H/2,VIEW_W*.68);
  gr.addColorStop(0,'rgba(5,7,13,0)');gr.addColorStop(1,'rgba(5,7,13,.78)');vg.fillStyle=gr;vg.fillRect(0,0,VIEW_W,VIEW_H);
  vg.fillStyle='rgba(0,0,0,.08)';for(let y=0;y<VIEW_H;y+=3)vg.fillRect(0,y,VIEW_W,1); // faint scanlines
  VIGN=v}
