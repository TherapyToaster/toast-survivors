// ===================================================================
// ART — loads Coty's sprite sheets and builds code-drawn 64x64 sprites.
// Mr. Toasty / skull helpers are ported from Mr. Toasty's No Signal Skullz.
// ===================================================================
let _seed=1337;function rnd(){_seed=(_seed*16807)%2147483647;return (_seed-1)/2147483646}
const IMG={};
function loadImages(list,done){let left=list.length;if(!left)return done();
  for(const [k,src] of list){const im=new Image();im.onload=im.onerror=()=>{if(--left===0)done()};im.src=src;IMG[k]=im}}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function spr(fn,w=64,h=64){const c=mk(w,h);fn(c.getContext('2d'),c);return c}
// --- ported helpers (Skullz) ---
function drips(g,x0,x1,y,col){g.fillStyle=col;for(let x=x0;x<x1;x+=3){const l=2+((rnd()*9)|0);g.fillRect(x,y,2,l);if(l>6)g.fillRect(x,y+l+1,2,2)}}
function halo(g,x,y,rx){g.strokeStyle='#FFD400';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,rx,rx/4,0,0,7);g.stroke();g.fillStyle='#fff7a0';g.fillRect(x-rx+2,y-1,2,1)}
function sparkle(g,x,y,s,col){g.fillStyle=col;g.fillRect(x-s,y,2*s+1,1);g.fillRect(x,y-s,1,2*s+1);g.fillRect(x-1,y-1,3,3)}
function glitchRows(g,n){for(let i=0;i<n;i++){const y=(rnd()*60)|0,h=1+((rnd()*3)|0),dx=((rnd()-.5)*14)|0;const d=g.getImageData(0,y,64,h);g.putImageData(d,dx,y)}}
function cap(g,x,y,w,col,txt,brim='#0a1430'){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,w*.62,0,Math.PI,0);g.fill();g.fillRect(x-w,y-1,w*2,3);g.fillStyle=brim;g.fillRect(x-w-1,y+1,w*2+10,4);
  if(txt){g.fillStyle='#fff';g.font='bold 7px monospace';g.fillText(txt,x-txt.length*2.1,y-3)}}
function shades(g,y,col='#d8ab59',w=34){g.fillStyle='#111';g.fillRect(32-w/2,y,w,2);g.fillStyle=col;g.beginPath();g.roundRect(32-w/2,y,w/2-2,8,3);g.roundRect(34,y,w/2-2,8,3);g.fill();g.fillStyle='#fff8';g.fillRect(32-w/2+2,y+1,4,2);g.fillRect(36,y+1,4,2)}
function skullFace(g,bone,crack){g.fillStyle=bone;g.beginPath();g.ellipse(32,30,17,16,0,0,7);g.fill();g.fillRect(20,36,24,13);
  g.fillStyle='#111';g.beginPath();g.moveTo(32,36);g.lineTo(29,41);g.lineTo(35,41);g.fill();for(let x=22;x<43;x+=4)g.fillRect(x,45,2,5);g.fillRect(21,44,23,1);
  if(crack){g.strokeStyle=crack;g.lineWidth=1;g.beginPath();g.moveTo(18,24);g.lineTo(26,20);g.lineTo(30,28);g.stroke()}}
function mrToasty(g){halo(g,32,8,15);cap(g,32,20,17,'#0a1430','ACID');skullFace(g,'#ecfdff','#00f0ff');shades(g,25,'#e3b303',32);
  drips(g,20,44,49,'#e3b303');sparkle(g,54,14,3,'#fff');sparkle(g,9,40,2,'#00f0ff')}
function skull(g,m){const bad=m=='bad'||m=='king',king=m=='king',chrome=m=='chrome';
  if(king){g.fillStyle='#ff00c8';g.beginPath();g.moveTo(14,12);g.lineTo(16,0);g.lineTo(23,8);g.lineTo(32,-1);g.lineTo(41,8);g.lineTo(48,0);g.lineTo(50,12);g.closePath();g.fill();g.fillStyle='#00f0ff';g.fillRect(31,3,3,3);g.fillRect(17,5,2,2);g.fillRect(46,5,2,2)}
  else if(!chrome)halo(g,32,6,bad?12:14);
  const bone=chrome?'#dfe7ee':bad?'#cbbcd9':'#bff7ff';
  if(chrome){const gr=g.createLinearGradient(14,8,50,48);gr.addColorStop(0,'#ffffff');gr.addColorStop(.45,'#8f9aa6');gr.addColorStop(.6,'#f4f8fb');gr.addColorStop(1,'#5a6470');g.fillStyle=gr}else g.fillStyle=bone;
  g.beginPath();g.ellipse(32,25,18,17,0,0,7);g.fill();g.fillRect(19,32,26,16);
  g.strokeStyle=bad?'#ff0040':chrome?'#00f0ff':'#ff4fd8';g.lineWidth=1;g.beginPath();g.moveTo(16,18);g.lineTo(30,10);g.lineTo(46,20);g.moveTo(26,12);g.lineTo(34,28);g.lineTo(48,26);g.stroke();
  g.fillStyle='#111';g.beginPath();g.moveTo(32,31);g.lineTo(29,37);g.lineTo(35,37);g.fill();
  for(let x=21;x<44;x+=4)g.fillRect(x,42,2,7);g.fillRect(20,41,25,1);
  if(chrome){g.fillStyle='#05070d';g.beginPath();g.ellipse(25,25,5,5,0,0,7);g.ellipse(39,25,5,5,0,0,7);g.fill();g.fillStyle='#00f0ff';g.fillRect(24,24,2,2);g.fillStyle='#ff00c8';g.fillRect(39,24,2,2);sparkle(g,50,10,3,'#fff')}
  else{const band='#FFD400';g.fillStyle=band;g.fillRect(11,22,42,8);drips(g,12,52,30,band);
    if(bad){g.fillStyle='#ff0040';g.fillRect(22,23,5,4);g.fillRect(38,23,5,4)}else{g.fillStyle='#fff';g.fillRect(24,23,2,2);g.fillRect(40,23,2,2)}}
  if(bad)glitchRows(g,king?3:4)}
// --- new code-drawn sprites in the same house style ---
function acidGuy(g){ // ACID: gold shades, yellow headphones, ACID cap, beige jacket, red shirt (no cigarette)
  g.fillStyle='#c9b48a';g.fillRect(14,44,36,20);g.fillStyle='#c8142a';g.fillRect(27,44,10,20);g.fillStyle='#a8946c';g.fillRect(14,44,4,20);g.fillRect(46,44,4,20);
  g.fillStyle='#e8c39e';g.beginPath();g.ellipse(32,30,14,15,0,0,7);g.fill();g.fillRect(27,40,10,6);
  g.fillStyle='#3a2a1c';g.fillRect(25,40,14,3);
  g.fillStyle='#FFD400';g.fillRect(14,24,6,12);g.fillRect(44,24,6,12);g.strokeStyle='#FFD400';g.lineWidth=3;g.beginPath();g.arc(32,24,16,Math.PI,0);g.stroke();
  cap(g,32,18,15,'#05070d','ACID','#05070d');shades(g,26,'#d7c36a',28);
  g.fillStyle='#d7c36a';g.fillRect(31,46,2,8);g.fillRect(28,49,8,2)}
function cybertruck(g){ // stainless wedge pickup, yellow plate THERAPY TOASTER (no logos)
  g.fillStyle='#000a';g.beginPath();g.ellipse(32,54,30,6,0,0,7);g.fill();
  g.fillStyle='#9aa3a8';g.beginPath();g.moveTo(2,44);g.lineTo(26,20);g.lineTo(62,34);g.lineTo(62,46);g.lineTo(2,48);g.closePath();g.fill();
  g.fillStyle='#d4dbe0';g.beginPath();g.moveTo(2,44);g.lineTo(26,20);g.lineTo(31,22);g.lineTo(9,44);g.fill();
  g.fillStyle='#1b2430';g.beginPath();g.moveTo(14,34);g.lineTo(26,23);g.lineTo(42,29);g.lineTo(38,34);g.fill();
  g.fillStyle='#fff';g.fillRect(2,40,14,2);g.fillStyle='#ff2045';g.fillRect(58,38,4,3);
  g.fillStyle='#111';g.beginPath();g.arc(14,48,7,0,7);g.arc(50,48,7,0,7);g.fill();g.fillStyle='#777';g.beginPath();g.arc(14,48,3,0,7);g.arc(50,48,3,0,7);g.fill();
  g.fillStyle='#FFD400';g.fillRect(23,40,18,6);g.fillStyle='#000';g.font='bold 3px monospace';g.fillText('THERAPY',25,43);g.fillText('TOASTER',25,45.6);
  g.fillStyle='#FFD400';g.fillRect(16,18,22,2)}
function burntToast(g,f){ // charred slice, angry, smoking
  g.fillStyle='#000a';g.beginPath();g.ellipse(32,58,16,4,0,0,7);g.fill();
  g.fillStyle='#3a2410';g.beginPath();g.roundRect(14,14,36,40,6);g.fill();g.beginPath();g.arc(22,18,10,0,7);g.arc(42,18,10,0,7);g.fill();
  g.fillStyle='#22140a';g.beginPath();g.roundRect(18,20,28,30,4);g.fill();
  g.fillStyle='#ff5a00';g.fillRect(22,28,7,4);g.fillRect(35,28,7,4);g.fillStyle='#111';g.fillRect(21,25,9,2);g.fillRect(34,25,9,2);
  g.fillStyle='#ff5a00';g.fillRect(25,40,14,2);
  g.fillStyle='#8886';g.beginPath();g.arc(20+f*3,8,4,0,7);g.arc(40-f*2,6,3,0,7);g.fill()}
function rageToaster(g,f){ // chrome toaster, red eyes, toast popping
  g.fillStyle='#000a';g.beginPath();g.ellipse(32,58,22,4,0,0,7);g.fill();
  g.fillStyle='#c8862a';g.fillRect(20,8-f*3,10,14);g.fillRect(34,10-f*2,10,12);
  const gr=g.createLinearGradient(8,0,56,0);gr.addColorStop(0,'#6b7480');gr.addColorStop(.4,'#e9eef2');gr.addColorStop(1,'#59626c');g.fillStyle=gr;
  g.beginPath();g.roundRect(8,18,48,36,8);g.fill();g.fillStyle='#111';g.fillRect(18,20,14,3);g.fillRect(34,20,14,3);
  g.fillStyle='#ff2045';g.beginPath();g.moveTo(16,32);g.lineTo(28,36);g.lineTo(16,38);g.fill();g.beginPath();g.moveTo(48,32);g.lineTo(36,36);g.lineTo(48,38);g.fill();
  g.fillStyle='#111';g.fillRect(22,44,20,3);g.fillStyle='#222';g.fillRect(56,30,5,10)}
function antennaSkull(g){skull(g,'bad');g.strokeStyle='#ddd';g.lineWidth=2;g.beginPath();g.moveTo(24,10);g.lineTo(14,0);g.moveTo(40,10);g.lineTo(50,0);g.stroke();g.fillStyle='#00f0ff';g.fillRect(12,0,4,3);g.fillRect(48,0,4,3)}
function butterBomber(g,f){ // butter pat with a lit fuse and little wings
  g.fillStyle='#000a';g.beginPath();g.ellipse(32,58,14,3,0,0,7);g.fill();
  g.fillStyle='#fff6';g.beginPath();g.ellipse(14,28+f*3,10,5,-.4,0,7);g.ellipse(50,28+f*3,10,5,.4,0,7);g.fill();
  g.fillStyle='#ffe27a';g.beginPath();g.roundRect(16,22,32,26,5);g.fill();g.fillStyle='#fff2b0';g.fillRect(18,24,28,5);
  g.fillStyle='#111';g.fillRect(24,33,4,4);g.fillRect(36,33,4,4);g.fillRect(28,41,8,2);
  g.strokeStyle='#555';g.lineWidth=2;g.beginPath();g.moveTo(32,22);g.quadraticCurveTo(36,12,42,10);g.stroke();g.fillStyle=f?'#ff5a00':'#FFD400';g.beginPath();g.arc(43,9,3+f,0,7);g.fill()}
function glitchBoss(g){g.fillStyle='#05070d';g.fillRect(4,4,56,56);for(let i=0;i<90;i++){g.fillStyle=['#fff','#888','#00f0ff','#ff00c8','#FFD400'][i%5];g.fillRect((rnd()*56+4)|0,(rnd()*56+4)|0,3,1)}
  skull(g,'bad');g.fillStyle='#FFD400';g.font='bold 7px monospace';g.fillText('NO SIGNAL',13,62)}
function weaponIcon(id){return spr(g=>{g.translate(16,16);g.lineCap='round';
  switch(id){
  case'knife':g.rotate(-.8);g.fillStyle='#d7dbe3';g.fillRect(-2,-14,5,18);g.fillStyle='#ffe27a';g.fillRect(-1,-14,3,6);g.fillStyle='#6b4a32';g.fillRect(-3,4,7,10);break;
  case'fork':g.rotate(-.8);g.fillStyle='#d7dbe3';g.fillRect(-1,-4,3,18);for(let i=-4;i<=4;i+=3)g.fillRect(i,-15,2,11);g.fillRect(-5,-5,11,3);break;
  case'mitts':g.fillStyle='#ff2d8a';g.beginPath();g.roundRect(-10,-10,18,20,7);g.fill();g.beginPath();g.ellipse(9,-2,4,7,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(-10,6,18,4);break;
  case'chomp':g.fillStyle='#f6e7da';g.beginPath();g.arc(0,0,13,0,7);g.fill();g.fillStyle='#ff2d8a';g.beginPath();g.moveTo(0,0);g.arc(0,0,13,-.5,.5);g.fill();g.fillStyle='#111';g.fillRect(-4,-6,3,3);break;
  case'launcher':g.fillStyle='#333';g.fillRect(-13,-5,24,10);g.fillStyle='#FFD400';g.fillRect(-13,-5,6,10);g.fillStyle='#c8862a';g.fillRect(8,-4,7,8);break;
  case'blaster':g.fillStyle='#ffe27a';g.fillRect(-12,-4,20,8);g.fillStyle='#555';g.fillRect(-12,2,6,10);g.fillStyle='#fff2b0';g.fillRect(8,-2,6,4);break;
  case'coil':g.strokeStyle='#c45e28';g.lineWidth=3;g.beginPath();for(let i=0;i<5;i++){g.ellipse(-8+i*4,0,4,9,0,0,7)}g.stroke();g.fillStyle='#00f0ff';g.fillRect(10,-2,5,4);break;
  case'lightbar':g.fillStyle='#222';g.fillRect(-14,-4,28,8);for(let i=0;i<5;i++){g.fillStyle=i%2?'#FFD400':'#fff';g.fillRect(-12+i*5,-2,4,4)}break;}
},32,32)}
function itemIcon(id){return spr(g=>{g.translate(16,16);
  const C={ovenmitt:'#ff2d8a',spring:'#d7dbe3',goldtoast:'#FFD400',cord:'#333',couch:'#b54e8c',tray:'#c8862a',hotsauce:'#ff2045',crt:'#555',alarm:'#eee',jam:'#b54e8c',glitch:'#00f0ff',sourdough:'#e0c894'}[id]||'#fff';
  g.fillStyle=C;
  switch(id){
  case'goldtoast':case'sourdough':g.beginPath();g.roundRect(-10,-6,20,18,3);g.fill();g.beginPath();g.arc(-5,-6,6,0,7);g.arc(5,-6,6,0,7);g.fill();if(id=='goldtoast'){g.fillStyle='#fff';g.fillRect(-2,-4,4,10)}break;
  case'spring':g.strokeStyle=C;g.lineWidth=2;g.beginPath();for(let i=0;i<5;i++)g.ellipse(0,-10+i*5,9,2.5,0,0,7);g.stroke();break;
  case'cord':g.strokeStyle='#888';g.lineWidth=3;g.beginPath();g.moveTo(-12,8);g.bezierCurveTo(-4,-14,4,14,12,-8);g.stroke();g.fillStyle='#FFD400';g.fillRect(10,-12,5,6);break;
  case'couch':g.fillRect(-13,-4,26,12);g.fillRect(-13,-10,6,18);g.fillRect(7,-10,6,18);break;
  case'tray':g.fillRect(-13,2,26,6);g.fillStyle='#FFD400';for(let i=0;i<4;i++)g.fillRect(-9+i*5,-2,3,3);break;
  case'hotsauce':g.fillRect(-5,-6,10,18);g.fillStyle='#222';g.fillRect(-2,-13,4,7);break;
  case'crt':g.fillRect(-12,-10,24,20);g.fillStyle='#9ff';g.fillRect(-9,-7,18,13);break;
  case'alarm':g.beginPath();g.arc(0,0,12,0,7);g.fill();g.fillStyle='#ff2045';g.beginPath();g.arc(0,0,3,0,7);g.fill();break;
  case'jam':g.beginPath();g.roundRect(-10,-8,20,16,3);g.fill();g.fillStyle='#fff';g.fillRect(-6,-3,12,4);break;
  case'glitch':g.fillRect(-12,-8,24,4);g.fillStyle='#ff00c8';g.fillRect(-8,-2,24,4);g.fillStyle='#FFD400';g.fillRect(-12,4,20,4);break;
  default:g.beginPath();g.roundRect(-10,-10,20,22,7);g.fill();}
},32,32)}
const SPR={};
function buildSprites(){
  _seed=99;
  SPR.mrtoasty=spr(mrToasty);SPR.chrome=spr(g=>skull(g,'chrome'));SPR.acid=spr(acidGuy);SPR.truck=spr(cybertruck);
  SPR.burnt=[0,1].map(f=>spr(g=>burntToast(g,f)));SPR.rage=[0,1].map(f=>spr(g=>rageToaster(g,f)));
  SPR.antenna=spr(antennaSkull);SPR.bomber=[0,1].map(f=>spr(g=>butterBomber(g,f)));
  SPR.quartz=spr(g=>skull(g,'king'));SPR.glitchboss=spr(glitchBoss);
  SPR.w={};for(const k in WEAPONS)SPR.w[k]=weaponIcon(k);
  SPR.i={};for(const k in ITEMS)SPR.i[k]=itemIcon(k);
}
// Final Bite atlas: 4 cols x 7 rows of 128px: idle, walk, punch, kick, chomp, punk, butter
function atlasFrame(row,col){return {im:IMG.atlas,sx:col*128,sy:row*128,sw:128,sh:128}}
function crumbFrame(row,col){return {im:IMG.crumb,sx:col*64,sy:row*64,sw:64,sh:64}}
function portraitCanvas(id,size=96){const c=mk(size,size),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  if(id=='fatcoty'&&IMG.atlas&&IMG.atlas.width)g.drawImage(IMG.atlas,0,0,128,128,0,0,size,size);
  else{const s=SPR[id];if(s)g.drawImage(s,0,0,64,64,size*.1,size*.1,size*.8,size*.8)}
  return c}
