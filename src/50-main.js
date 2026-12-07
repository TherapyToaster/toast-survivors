// ===================================================================
// MAIN — boot, scaling, input, test hooks.
// ===================================================================
let SCALE=1;
function fit(){const w=innerWidth,h=innerHeight;SCALE=Math.min(w/VIEW_W,h/VIEW_H);const el=document.getElementById('wrap');el.style.transform=`scale(${SCALE})`;el.style.left=((w-VIEW_W*SCALE)/2)+'px';el.style.top=((h-VIEW_H*SCALE)/2)+'px';
  document.getElementById('rotate').style.display=(h>w*1.15)?'block':'none'}
function toLogical(e){const r=document.getElementById('wrap').getBoundingClientRect();return [(e.clientX-r.left)/SCALE,(e.clientY-r.top)/SCALE]}
function boot(){cv=document.getElementById('cv');cx2d=cv.getContext('2d');uiEl=document.getElementById('ui');toastEl=document.getElementById('toast');
  fit();addEventListener('resize',fit);
  addEventListener('keydown',e=>{keys[e.code]=true;auInit();if((e.code=='Escape'||e.code=='KeyP')&&G.state=='play')UI.pause(!G.paused)});
  addEventListener('keyup',e=>{keys[e.code]=false});
  addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(G.state=='play'&&!G.paused)UI.pause(true)});
  document.addEventListener('click',onUI);
  const wrap=document.getElementById('wrap');
  wrap.addEventListener('pointerdown',e=>{if(G.state!='play'||G.paused||e.target.closest('[data-act]'))return;auInit();const [x,y]=toLogical(e);stick.on=true;stick.id=e.pointerId;stick.ox=stick.x=x;stick.oy=stick.y=y;try{wrap.setPointerCapture(e.pointerId)}catch(_){}});
  wrap.addEventListener('pointermove',e=>{if(!stick.on||e.pointerId!==stick.id)return;const [x,y]=toLogical(e);stick.x=x;stick.y=y});
  const up=e=>{if(e.pointerId===stick.id){stick.on=false;stick.id=null}};wrap.addEventListener('pointerup',up);wrap.addEventListener('pointercancel',up);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.state=='play'&&!G.paused)UI.pause(true)});
  const list=[['atlas','assets/atlas.png'],['truck','assets/truck.png'],['bg','assets/bg-lot.jpg'],['crumb','assets/crumb-enemies.png']];for(let i=0;i<6;i++)list.push(['food'+i,'assets/food-'+(i+1)+'.png']);
  loadImages(list,()=>{buildSprites();UI.title();requestAnimationFrame(frame)});
}
// test hooks (used by the headless smoke test)
window.__ts={G,get R(){return R},UI,start:(c='fatcoty',b=0,l=10)=>{newRun(c,b,l);ui('')},speed:n=>{G.speed=n},auto:on=>{G.auto=on},god:on=>{G.god=on},
  endWave:()=>{if(R){R.t=0}},buy,openShop,nextWave,takeFirstUpgrade:()=>{const b=document.querySelector('[data-act=up]');if(b)b.click()},state:()=>G.state,kill:e=>killEnemy(e),bossTest:(c='fatcoty')=>{newRun(c,0,10);ui('');startWave(10)},
  arm:(list)=>{R.weapons=list.map(([id,tier])=>({id,tier,cd:Math.random()*.5,anim:0,ang:0}));calcStats()},
  fps:()=>{const s=FPS.samples.slice().sort((a,b)=>a-b);return {ema:Math.round(FPS.ema),p5:Math.round(s[Math.floor(s.length*.05)]||0),median:Math.round(s[s.length>>1]||0),n:s.length,quality:Q().name}},
  fpsReset:()=>{FPS.samples.length=0},set:SET,setQ:q=>{SET.quality=q}};
addEventListener('load',boot);
