// ===================================================================
// AUDIO — procedural WebAudio only (no files). Bass loop from Final Bite.
// ===================================================================
const AU={ctx:null,master:null,on:true,music:true,last:{},mus:null,step:0,next:0};
function auInit(){if(AU.ctx){if(AU.ctx.state=='suspended'||AU.ctx.state=='interrupted'){try{AU.ctx.resume().catch(()=>{})}catch(e){}}return}try{AU.ctx=new (window.AudioContext||window.webkitAudioContext)();AU.master=AU.ctx.createGain();AU.master.gain.value=.35;AU.master.connect(AU.ctx.destination)}catch(e){AU.ctx=null}}
function tone(f,d,type='square',v=.2,slide=0,delay=0){const c=AU.ctx;if(!c||!AU.on)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+d+.02)}
function noise(d,v=.2,hp=800,delay=0,type='highpass',sweep=0){const c=AU.ctx;if(!c||!AU.on)return;const t=c.currentTime+delay,n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
  const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(hp,t);if(sweep)f.frequency.exponentialRampToValueAtTime(Math.max(40,hp*sweep),t+d);const g=c.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(AU.master);s.start(t)}
function sfx(k){if(!AU.ctx||!AU.on)return;const now=AU.ctx.currentTime;const gap={hit:.04,shoot:.06,crumb:.03,zap:.08,thrust:.06,swish:.07,clink:.08,thud:.08,pop:.08,squelch:.07,hum:.15,shard:.05,splat:.05,crit:.06,plug:.12,crackle:.11,halo:.07,beep:.5,blink:.07,glitch:.08,honk:.25,glug:.1,shatter:.08,squish:.07,plop:.08}[k]||0;if(gap&&AU.last[k]&&now-AU.last[k]<gap)return;AU.last[k]=now;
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
  case'click':tone(1000,.03,'square',.05);break;
  // weapon voices
  case'swish':noise(.12,.13,900,0,'bandpass',4);tone(1800,.05,'sine',.03,1.6,.02);break;           // butter knife swing + shine
  case'clink':tone(2400,.09,'triangle',.07,.98);tone(3100,.07,'triangle',.05,.98,.015);tone(1700,.06,'triangle',.04,1,.03);break; // fork prongs
  case'thud':tone(110,.18,'sine',.25,.45);noise(.1,.16,300,0,'lowpass');break;                      // oven mitt punch
  case'pop':tone(320,.09,'square',.08,2.2);noise(.05,.1,1500);break;                                // toast pops out
  case'squelch':noise(.07,.09,700,0,'lowpass',.4);tone(240,.05,'sine',.05,.6);break;                // butter stream
  case'hum':tone(180,.4,'sawtooth',.05,1.5);tone(540,.4,'sine',.05,1.5);break;                      // lightbar sweep
  case'shard':noise(.05,.08,3000);break;
  case'splat':noise(.08,.1,500,0,'lowpass',.5);break;
  case'crit':tone(1568,.06,'square',.06,1.2);break;
  case'trans':noise(.18,.08,4000,0,'highpass',.3);tone(880,.12,'square',.05,.25);break;
  // v3 weapon voices
  case'plug':tone(110,.08,'square',.1,.5);noise(.05,.1,2500);tone(1600,.04,'sawtooth',.04,.4,.03);break;                                   // cord plugs in
  case'crackle':noise(.04,.07,3500,0,'bandpass',2);tone(900+Math.random()*600,.03,'sawtooth',.03,.5);break;                              // current ticks
  case'halo':tone(520+Math.random()*80,.06,'triangle',.06,1.5);noise(.04,.06,2200);break;                                                 // toast tink
  case'beep':[0,.1,.2].forEach(t=>tone(3100,.07,'square',.06,1,t));break;                                                                 // smoke alarm x3
  case'blink':tone(300,.12,'sawtooth',.06,5);noise(.06,.06,5000);tone(1800,.05,'square',.04,.3,.08);break;                                // skull glitch-dash
  case'glitch':[880,1320,660].forEach((f,i)=>tone(f*(.8+Math.random()*.5),.04,'square',.06,.5+Math.random(),i*.035));noise(.08,.06,6000);break; // bit-crushed blips
  case'honk':tone(311,.14,'sawtooth',.1);tone(392,.14,'sawtooth',.08);noise(.1,.05,500,0,'lowpass');break;                                // toy truck horn
  case'glug':noise(.14,.1,500,0,'lowpass',2.5);tone(180,.12,'sine',.08,1.8);break;                                                        // bottle toss
  case'shatter':noise(.2,.14,2500,0,'highpass',.4);tone(2200,.06,'triangle',.05,.5);tone(1400,.08,'triangle',.05,.6,.03);tone(90,.15,'sine',.14,.5);break;
  case'squish':noise(.1,.1,600,0,'lowpass',.4);tone(160,.12,'sine',.12,.4);tone(420,.06,'triangle',.05,1.6,.04);break;                    // jam burst
  case'plop':tone(500,.06,'sine',.08,.5);tone(300,.05,'sine',.05,.7,.04);break;}}
// music: looping square bass (55,55,82,55,49,73,55,65 Hz, a note every .24s) + hats
const BASS=[55,55,82,55,49,73,55,65];
function musicTick(playing){const c=AU.ctx;if(!c||!AU.on||!AU.music||!playing)return;
  if(AU.next<c.currentTime)AU.next=c.currentTime+.05;
  while(AU.next<c.currentTime+.3){const i=AU.step%8,t=AU.next-c.currentTime;tone(BASS[i]*(AU.step%32>=16?1.5:1),.2,'square',.05,1,t);if(AU.step%2)noise(.03,.03,6000,t);AU.step++;AU.next+=.24}}
