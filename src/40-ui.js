// ===================================================================
// UI — DOM screens over the canvas: title, select, shop, level-up, pause, credits.
// ===================================================================
const UI={};let uiEl,toastEl,selChar='fatcoty',selBurn=0,selLen=10;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function artDiv(a,size,extra=''){return `<div class="art ${extra}" style="--w:${size}px;width:${size}px;height:${size}px;background-image:url('${a.f}');background-size:${size*a.n}px ${size}px;animation-duration:${a.n*.12}s" title="${esc(a.t)} — ${esc(a.by)}"></div>`}
function ui(html,cls=''){if(toastEl)toastEl.classList.toggle('menu',G.state=='shop'||G.state=='levelup');uiEl.className=cls;uiEl.innerHTML=html;document.getElementById('pausebtn').style.display=(G.state=='play')?'block':'none'}
UI.toast=m=>{toastEl.classList.toggle('menu',G.state=='shop'||G.state=='levelup'); // shop/level-up: toast sits at the bottom edge instead of over the cards
  toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(UI._tt);UI._tt=setTimeout(()=>toastEl.classList.remove('on'),1400)};
UI.title=()=>{G.state='title';R=null;const s=loadSave(),b=s.best;
  const wall=ART.map(a=>artDiv(a,88)).join('');
  ui(`<div class="title-wall top">${wall}</div>
  <div class="title-box"><div class="glitch big" data-t="TOAST SURVIVORS">TOAST SURVIVORS</div><div class="sub">THERAPY HOURS</div>
  <p class="tag">Survive the waves. Feed the CRUMB-O-MAT. Eat the truck.</p>
  <div class="row"><button class="btn big" data-act="select">PLAY</button><button class="btn" data-act="credits">CREDITS</button></div>
  <p class="best">${b?`BEST: ${b.won?'WON':'wave '+b.wave} · ${esc(CHARS[b.char]?.name||'')} · Burn ${b.burn} · ${b.len} waves`:'No runs yet'}</p>
  <p class="hint">Move: WASD / arrows · Phone: drag anywhere for the stick · Weapons fire on their own · P / Esc to pause</p></div>
  <div class="title-wall bot">${wall}</div>`,'scr title')};
UI.select=()=>{G.state='select';
  const cards=Object.entries(CHARS).map(([id,c])=>`<div class="card char ${id==selChar?'sel':''}" data-act="char" data-id="${id}" style="--c:${c.col}">
    <div class="port" data-port="${id}"></div><h3>${esc(c.name)}</h3><div class="csub">${esc(c.sub)}</div>
    <ul>${c.rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ul><div class="start"><img src="${iconURL(SPR.w[c.start])}"> ${esc(WEAPONS[c.start].name)}</div></div>`).join('');
  ui(`<h2 class="hdr">PICK YOUR SURVIVOR</h2><div class="chars">${cards}</div>
   <div class="opts"><div><b>BURN LEVEL</b> ${BURN.map((b,i)=>`<button class="chip ${i==selBurn?'on':''}" data-act="burn" data-id="${i}" title="${esc(b.desc)}">${i}</button>`).join('')} <span class="small">${esc(BURN[selBurn].desc)}</span></div>
   <div><b>RUN</b> <button class="chip ${selLen==10?'on':''}" data-act="len" data-id="10">10 waves</button><button class="chip ${selLen==20?'on':''}" data-act="len" data-id="20">20 waves</button></div><div><b>FX</b> <button class="chip" data-act="qual">Quality: ${SET.quality}</button><button class="chip ${SET.shake?'on':''}" data-act="shk">Shake ${SET.shake?'on':'off'}</button></div></div>
   <div class="row"><button class="btn" data-act="title">BACK</button><button class="btn big" data-act="go">START</button></div>`,'scr select');
  uiEl.querySelectorAll('[data-port]').forEach(d=>{const c=portraitCanvas(d.dataset.port,110);d.appendChild(c)})};
UI.credits=()=>{G.state='credits';
  const own=ART.filter(a=>a.own),oth=ART.filter(a=>!a.own);
  const li=a=>`<div class="cr">${artDiv(a,56)}<div><b>${esc(a.t)}</b><br><span>${esc(a.col)}</span><br><i>${a.own?'Art by Coty Lake':'by '+esc(a.by)}</i></div></div>`;
  ui(`<h2 class="hdr">CREDITS</h2><div class="credits">
   <p><b>Game</b>: Toast Survivors: Therapy Hours, a Therapy Toaster game by Coty Lake (@TherapyToaster). Prototype.</p>
   <p><b>Characters &amp; sprites</b>: Fat Coty, Punk, Butter and the Therapy Toaster truck from <i>Fat Coty: Final Bite</i>. Chrome Screamer and Hive Skull from <i>Skullz: Crumb Dungeon</i>. Mr. Toasty and skull art adapted from <i>Mr. Toasty's No Signal Skullz</i>. Snacks from <i>Feed Fat Coty</i>. Toaster Lot backdrop from <i>Final Bite</i>.</p>
   <h3>Coty Lake's own art</h3><div class="crgrid">${own.map(li).join('')}</div>
   <h3>Guest artists (used with permission, thank you)</h3><div class="crgrid">${oth.map(li).join('')}</div>
   <p class="small">Where an artist's name isn't published, the piece is credited to its collection. Full list in CREDITS.md.</p></div>
   <div class="row"><button class="btn" data-act="title">BACK</button></div>`,'scr credits')};
function statsPanel(){const s=R.s;return `<div class="stats"><h4>STATS · LV ${R.level}</h4>${STATS.map(k=>{const v=Math.round(s[k]*10)/10;return `<div class="st ${v>0&&k!='maxhp'?'pos':v<0?'neg':''}"><span>${STAT_LABEL[k]}</span><b>${v}</b></div>`}).join('')}</div>`}
function classLine(){const e=Object.entries(R.classLv||{});return e.length?e.map(([c,lv])=>`<span class="cls" style="--c:${CLASSES[c].col}">${CLASSES[c].name} ${lv+1}: ${esc(CLASSES[c].desc(lv))}</span>`).join(''):'<span class="small">Hold 2+ weapons of a class for a set bonus.</span>'}
function offerCard(o,i){if(!o)return '<div class="card offer"></div>';const p=priceOf(o),d=o.w?WEAPONS[o.id]:ITEMS[o.id];
  const icon=iconURL(o.w?SPR.w[o.id]:SPR.i[o.id]);
  const tags=o.w?d.cls.map(c=>`<span class="cls" style="--c:${CLASSES[c].col}">${CLASSES[c].name}</span>`).join(''):'<span class="cls" style="--c:#fff">Item</span>';
  const tierTxt=o.w?`<span class="tier" style="color:${TIER_COL[o.tier]}">${TIER_NAME[o.tier]} (${['I','II','III','IV'][o.tier]})</span>`:(R.items[o.id]?`<span class="small">owned x${R.items[o.id]}</span>`:'');
  let stat='';if(o.w){const dmg=d.dmg[o.tier];stat=`<div class="small">DMG ${dmg} · CD ${d.cd[o.tier]}s · RNG ${d.range}</div>`}
  return `<div class="card offer ${o.w?'t'+o.tier:'item'} ${o.sold?'sold':''} ${R.locks[i]?'locked':''}" style="--c:${o.w?TIER_COL[o.tier]:'#e8e0c8'};--g:${o.w?TIER_GLOW[o.tier]:'#fff3c4'}"><i class="fr"></i>
   <div class="oicon"><img src="${icon}"></div><h3>${esc(d.name)}</h3>${tierTxt}<div class="tags">${tags}</div><p>${esc(d.desc)}</p>${stat}
   ${o.sold?'<div class="soldtag">SOLD</div>':`<button class="btn buy ${R.crumbs<p?'poor':''}" data-act="buy" data-id="${i}">BUY ◆ ${p}</button>
   <button class="chip lock ${R.locks[i]?'on':''}" data-act="lock" data-id="${i}">${R.locks[i]?'TIED':'BREAD TIE'}</button>`}</div>`}
UI.shop=()=>{const rc=rerollCost(R.rerollN);
  const ws=R.weapons.map((w,i)=>{const dup=w.tier<3&&R.weapons.some((x,k)=>k!=i&&x.id==w.id&&x.tier==w.tier);
    return `<div class="wslot" style="--c:${TIER_COL[w.tier]}" data-act="wsel" data-id="${i}" title="${esc(WEAPONS[w.id].name)}"><img src="${iconURL(SPR.w[w.id])}"><span>${['I','II','III','IV'][w.tier]}</span>${dup?'<em>MERGE</em>':''}</div>`}).join('')+Array(Math.max(0,R.ch.slots-R.weapons.length)).fill('<div class="wslot empty"></div>').join('');
  const its=Object.entries(R.items).map(([id,n])=>`<div class="islot" title="${esc(ITEMS[id].name)}: ${esc(ITEMS[id].desc)}"><img src="${iconURL(SPR.i[id])}">${n>1?`<span>${n}</span>`:''}</div>`).join('');
  const nw=R.wave+1,radar=[nw,nw+1,nw+2].filter(x=>x<=R.run.len).map(x=>`<span class="${x==R.run.len?'boss':R.eliteWaves.includes(x)?'elite':''}">W${x}${x==R.run.len?' BOSS':R.eliteWaves.includes(x)?' ELITE':''}</span>`).join('');
  const wall=ART.slice((R.wave*3)%ART.length).concat(ART).slice(0,7).map(a=>artDiv(a,52)).join('');
  ui(`<div class="shoptop"><div class="glitch mid" data-t="CRUMB-O-MAT">CRUMB-O-MAT</div><div class="wall">${wall}</div><div class="crumbs">◆ ${R.crumbs}</div></div>
   <div class="shopmid"><div class="offers">${R.offers.map(offerCard).join('')}</div>${statsPanel()}</div>
   <div class="shopbot"><div><div class="lbl">WEAPONS ${R.weapons.length}/${R.ch.slots} <span class="small">(tap to merge / recycle)</span></div><div class="wrow">${ws}</div>
     <div class="lbl">ITEMS</div><div class="irow">${its||'<span class="small">none yet</span>'}</div><div class="clsline">${classLine()}</div></div>
   <div class="shopbtns"><button class="btn" data-act="reroll">${R.freeRoll?'RATTLE (FREE)':'RATTLE ◆ '+rc}</button><div class="radar">${radar}</div><button class="btn big" data-act="next">${nw==R.run.len?'FACE THE TRUCK':'NEXT WAVE '+nw} ▶</button></div></div>
   <div id="wmenu"></div>`,'scr shop');
  document.getElementById('pausebtn').style.display='none'};
UI.levelUp=()=>{G.state='levelup';R.lvOffers=rollUpgrades();UI.lvDraw()};
UI.lvDraw=()=>{const rc=rerollCost(R.lvRerollN);
  ui(`<h2 class="hdr">LEVEL UP <span class="small">(${R.pending} to pick)</span></h2><div class="ups">${R.lvOffers.map((u,i)=>`<div class="card up t${u.t}" style="--c:${TIER_COL[u.t]};--g:${TIER_GLOW[u.t]}" data-act="up" data-id="${i}"><i class="fr"></i><div class="tier" style="color:${TIER_COL[u.t]}">${TIER_NAME[u.t]} ${['I','II','III','IV'][u.t]}</div><img class="sticon" src="${iconURL(SPR.st[u.k])}"><h3>${esc(UP_NAME[u.k])}</h3><div class="upv">+${u.v} ${esc(STAT_LABEL[u.k])}</div><div class="small">now ${Math.round(R.s[u.k]*10)/10}</div></div>`).join('')}</div>
   <div class="row"><button class="btn" data-act="lvreroll">REROLL ◆ ${rc}</button><span class="crumbs">◆ ${R.crumbs}</span></div>${statsPanel()}`,'scr levelup')};
UI.over=()=>{const won=R.won,ch=R.ch;
  ui(`<div class="glitch big" data-t="${won?'YOU SURVIVED':'TOASTED'}">${won?'YOU SURVIVED':'TOASTED'}</div><div class="sub">${won?(R.char=='fatcoty'?'He ate the truck.':'Therapy hours are over.'):'You hit the floor.'}</div>
   <div class="summary"><div>${esc(ch.name)} · Burn ${R.burn} · ${R.len}-wave run</div><div>Reached wave <b>${R.wave}</b> · Level <b>${R.level}</b> · Kills <b>${R.kills}</b></div>
   <div class="wrow">${R.weapons.map(w=>`<div class="wslot" style="--c:${TIER_COL[w.tier]}"><img src="${iconURL(SPR.w[w.id])}"><span>${['I','II','III','IV'][w.tier]}</span></div>`).join('')}</div>${R.newBest?'<div class="newbest">NEW BEST RUN</div>':''}</div>
   <div class="row"><button class="btn big" data-act="retry">RUN IT BACK</button><button class="btn" data-act="title">TITLE</button></div>`,'scr over')};
UI.pause=on=>{G.paused=on;const el=document.getElementById('pausemenu');if(!on){el.style.display='none';return}
  el.style.display='flex';el.innerHTML=`<div class="glitch mid" data-t="PAUSED">PAUSED</div><div class="small">Wave ${R.wave} · ${R.boss?'BOSS WAVE':Math.max(0,Math.ceil(R.t))+'s left'}</div>
  <button class="btn big" data-act="resume">RESUME</button><button class="btn" data-act="snd">SOUND: ${AU.on?'ON':'OFF'}</button><button class="btn" data-act="mus">MUSIC: ${AU.music?'ON':'OFF'}</button><button class="btn" data-act="qual">QUALITY: ${SET.quality.toUpperCase()}${SET.quality=='auto'?' ('+Q().name+')':''}</button><button class="btn" data-act="shk">SHAKE + HIT-STOP: ${SET.shake?'ON':'OFF'}</button><button class="btn" data-act="quit">QUIT RUN</button>`};
function wmenu(i){const w=R.weapons[i],el=document.getElementById('wmenu');const dup=w.tier<3&&R.weapons.some((x,k)=>k!=i&&x.id==w.id&&x.tier==w.tier);const v=Math.max(1,Math.floor(priceOf({w:true,id:w.id,tier:w.tier})*.25));
  el.innerHTML=`<div class="wm"><b>${TIER_NAME[w.tier]} ${esc(WEAPONS[w.id].name)}</b><div class="small">${esc(WEAPONS[w.id].desc)}</div>${dup?`<button class="btn" data-act="merge" data-id="${i}">MERGE → ${TIER_NAME[w.tier+1]}</button>`:''}<button class="btn" data-act="recycle" data-id="${i}">RECYCLE ◆ ${v}</button><button class="chip" data-act="wclose">CLOSE</button></div>`}
function onUI(ev){const b=ev.target.closest('[data-act]');if(!b)return;auInit();const a=b.dataset.act,id=b.dataset.id;if(a!='buy')sfx('click');
  switch(a){
  case'select':UI.select();break;case'credits':UI.credits();break;case'title':UI.title();break;
  case'char':selChar=id;UI.select();break;case'burn':selBurn=+id;UI.select();break;case'len':selLen=+id;UI.select();break;
  case'go':newRun(selChar,selBurn,selLen);ui('');break;
  case'retry':newRun(R.char,R.burn,R.len);ui('');break;
  case'buy':buy(+id);UI.shop();break;
  case'lock':R.locks[+id]=!R.locks[+id];UI.shop();break;
  case'reroll':if(R.freeRoll){R.freeRoll=false;for(let i=0;i<4;i++)if(!R.locks[i])R.offers[i]=rollOffer();sfx('buy')}else reroll();UI.shop();break;
  case'next':nextWave();ui('');break;
  case'wsel':wmenu(+id);break;case'wclose':document.getElementById('wmenu').innerHTML='';break;
  case'merge':mergeWeapon(+id);UI.shop();break;case'recycle':{const v=recycleWeapon(+id);if(v)UI.toast('Recycled for ◆ '+v);else UI.toast('Keep at least one weapon');UI.shop();break}
  case'up':takeUpgrade(R.lvOffers[+id]);if(R.pending>0){R.lvOffers=rollUpgrades();R.lvRerollN=0;UI.lvDraw()}else openShop();break;
  case'lvreroll':{const c=rerollCost(R.lvRerollN);if(R.crumbs>=c){R.crumbs-=c;R.lvRerollN++;R.lvOffers=rollUpgrades();UI.lvDraw()}else sfx('no');break}
  case'pause':if(G.state=='play')UI.pause(true);break;
  case'resume':UI.pause(false);break;case'snd':AU.on=!AU.on;UI.pause(true);break;case'mus':AU.music=!AU.music;UI.pause(true);break;
  case'qual':SET.quality={auto:'high',high:'low',low:'auto'}[SET.quality];saveSet();if(G.paused)UI.pause(true);else UI.select();break;
  case'shk':SET.shake=!SET.shake;saveSet();if(G.paused)UI.pause(true);else UI.select();break;
  case'quit':UI.pause(false);gameOver(false);break;}}
