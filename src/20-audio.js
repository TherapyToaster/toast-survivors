// ===================================================================
// AUDIO — procedural WebAudio only (no files). Bass loop from Final Bite.
// ===================================================================
const AU={ctx:null,master:null,on:true,music:true,last:{},mus:null,step:0,next:0};
function auInit(){if(AU.ctx)return;try{AU.ctx=new (window.AudioContext||window.webkitAudioContext)();AU.master=AU.ctx.createGain();AU.master.gain.value=.35;AU.master.connect(AU.ctx.destination)}catch(e){AU.ctx=null}}
function tone(f,d,type='square',v=.2,slide=0,delay=0){const c=AU.ctx;if(!c||!AU.on)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+d+.02)}
function noise(d,v=.2,hp=800,delay=0){const c=AU.ctx;if(!c||!AU.on)return;const t=c.currentTime+delay,n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
  const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=c.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(AU.master);s.start(t)}
function sfx(k){if(!AU.ctx||!AU.on)return;const now=AU.ctx.currentTime;const gap={hit:.04,shoot:.06,crumb:.03,zap:.08,thrust:.06}[k]||0;if(gap&&AU.last[k]&&now-AU.last[k]<gap)return;AU.last[k]=now;
  switch(k){
  case'shoot':tone(660,.06,'square',.06,.5);break;
  case'thrust':noise(.06,.08,2500);break;
  case'hit':noise(.05,.12,1200);break;
  case'kill':tone(220,.12,'square',.1,.4);break;
  case'crumb':tone(880+Math.random()*200,.05,'sine',.08,1.5);break;
  case'zap':tone(1200,.08,'sawtooth',.06,.3);break;
  case'boom':noise(.3,.25,200);tone(90,.3,'sine',.25,.4);break;
  case'hurt':tone(300,.18,'sawtooth',.18,.4);break;
  case'dodge':tone(1400,.05,'triangle',.08,2);break;
  case'level':[523,659,784,1047].forEach((f,i)=>tone(f,.12,'square',.1,1,i*.07));break;
  case'buy':tone(988,.06,'square',.1);tone(1319,.1,'square',.1,1,.06);break;
  case'no':tone(150,.15,'square',.12);break;
  case'horn':tone(196,.5,'sawtooth',.18);tone(233,.5,'sawtooth',.14);break;
  case'chomp':noise(.08,.2,400);tone(120,.1,'square',.15,.6,.04);break;
  case'win':[523,659,784,1047].forEach((f,i)=>tone(f,.25,'square',.14,1,i*.18));break;
  case'lose':[392,330,262,196].forEach((f,i)=>tone(f,.3,'triangle',.14,1,i*.2));break;
  case'wave':tone(440,.08,'square',.1);tone(660,.12,'square',.1,1,.09);break;
  case'click':tone(1000,.03,'square',.05);break;}}
// music: looping square bass (55,55,82,55,49,73,55,65 Hz, a note every .24s) + hats
const BASS=[55,55,82,55,49,73,55,65];
function musicTick(playing){const c=AU.ctx;if(!c||!AU.on||!AU.music||!playing)return;
  if(AU.next<c.currentTime)AU.next=c.currentTime+.05;
  while(AU.next<c.currentTime+.3){const i=AU.step%8,t=AU.next-c.currentTime;tone(BASS[i]*(AU.step%32>=16?1.5:1),.2,'square',.05,1,t);if(AU.step%2)noise(.03,.03,6000,t);AU.step++;AU.next+=.24}}
