/* Toast Survivors: Therapy Hours: arcade card + overlay player for therapytoaster.com/arcade.
   Load with one tag: <script src="https://therapytoaster.github.io/toast-survivors/arcade-card.js"></script>
   Same pattern as tag-wall/ (and summer/ / toasty-bros/): inserts a featured .tt-ns card AFTER the
   Toaster Tag Wall card (fallbacks: after Toasty Bros, Toaster Summer, Prize Floor, Crumb Dungeon,
   Burnt Offerings, Kart, Toaster Pit, Crypt, Skullz, any .tt-ns, then before .ta-grid) once,
   re-checks under Squarespace soft navigation, and opens the game in a .tt-ns-ov overlay
   (iframe of the standalone page). Does not modify any other game's arcade-card.js. */
(function(){
if(window.__ttToastSurvivorsCard)return;window.__ttToastSurvivorsCard=1;
var NAME="Toast Survivors: Therapy Hours",NAME_UP="TOAST SURVIVORS: THERAPY HOURS";
var LIVE="https://therapytoaster.github.io/toast-survivors/";
var ART_V="001";
var U=(function(){
  var s=document.currentScript&&document.currentScript.src;
  if(s){var u=s.replace(/arcade-card\.js(?:\?.*)?$/i,"");if(u)return u}
  return LIVE;
})();
/* Skullz injects `#tt-arc .tt-ns:not([data-sk-card]){display:none}`. Re-assert ours with higher
   specificity and re-append the tag so it wins the cascade after that script runs. */
function showStyle(){
  var st=document.getElementById("tt-tsth-show");
  if(!st){st=document.createElement("style");st.id="tt-tsth-show"}
  st.textContent="#tt-arc div.tt-ns[data-tsth-card]{display:grid!important}";
  (document.head||document.documentElement).appendChild(st);
}
showStyle();
(function(){
  if(document.getElementById("tt-tsth-ovcss"))return;
  var st=document.createElement("style");st.id="tt-tsth-ovcss";
  st.textContent="@media (max-height:500px){#tt-tsth-ov .tt-ns-ov-bar{padding:2px 8px;font-size:10px;gap:8px;border-bottom-width:1px}#tt-tsth-ov .tt-ns-ov-bar a{font-size:10px}#tt-tsth-ov .tt-ns-ov-x{width:26px;height:26px;font-size:15px}}";
  (document.head||document.documentElement).appendChild(st);
})();
var THUMB=U+"arcade-thumb.jpg?v="+ART_V;
var CARD='<button type="button" class="tt-ns-shot" data-tsth-play aria-label="Play '+NAME+'" style="background-image:url('+THUMB+')"><span class="tt-ns-new">NEW</span></button>'+
 '<div><p class="tt-ns-k">// new machine</p><h2 class="tt-ns-t">'+NAME+'</h2>'+
 '<p class="tt-ns-d">A Brotato-style arena roguelite: survive timed waves as Fat Coty, Mr. Toasty, Chrome Skull, ACID or the Therapy Toaster Cybertruck, spend Golden Crumbs in the CRUMB-O-MAT shop, and eat the Therapy Toaster truck boss at the end.</p>'+
 '<button type="button" class="tt-ns-play" data-tsth-play>&#9654; PLAY</button>'+
 '<a class="tt-ns-new-tab" href="'+LIVE+'" target="_blank" rel="noopener">open in new tab &#8599;</a>'+
 '<p class="tt-ns-keys">WASD MOVE &middot; PHONES: TOUCH STICK &middot; BEST HELD SIDEWAYS</p></div>';

function anchor(root){
  var tw=root.querySelector("[data-tagwall-card]");
  if(tw)return{parent:tw.parentNode,ref:tw.nextSibling};
  var tb=root.querySelector("[data-tb-card]");
  if(tb)return{parent:tb.parentNode,ref:tb.nextSibling};
  var summer=root.querySelector("[data-summer-card]");
  if(summer)return{parent:summer.parentNode,ref:summer.nextSibling};
  var pf=root.querySelector("[data-pf-card]");
  if(pf)return{parent:pf.parentNode,ref:pf.nextSibling};
  var crumb=root.querySelector("[data-crumb-card]");
  if(crumb)return{parent:crumb.parentNode,ref:crumb.nextSibling};
  var bo=root.querySelector("[data-bo-card]");
  if(bo)return{parent:bo.parentNode,ref:bo.nextSibling};
  var kart=root.querySelector("[data-kart-card]");
  if(kart)return{parent:kart.parentNode,ref:kart.nextSibling};
  var pit=root.querySelector("[data-pit-card]");
  if(pit)return{parent:pit.parentNode,ref:pit.nextSibling};
  var crypt=root.querySelector("[data-crypt-card]");
  if(crypt)return{parent:crypt.parentNode,ref:crypt.nextSibling};
  var sk=root.querySelector("[data-sk-card]");
  if(sk)return{parent:sk.parentNode,ref:sk.nextSibling};
  var ns=root.querySelector(".tt-ns:not([data-sk-card]):not([data-crypt-card]):not([data-pit-card]):not([data-kart-card]):not([data-bo-card]):not([data-crumb-card]):not([data-pf-card]):not([data-summer-card]):not([data-tb-card]):not([data-tagwall-card]):not([data-tsth-card])");
  if(ns)return{parent:ns.parentNode,ref:ns.nextSibling};
  var grid=root.querySelector(".ta-grid");
  if(grid)return{parent:grid.parentNode,ref:grid};
  return null;
}
function place(node,root){
  var a=anchor(root);if(!a)return false;
  /* a.ref === node means we are already sitting in the right spot.
     insertBefore(node, node) would retrigger the observer and hang the page. */
  if(a.ref===node||(node.parentNode===a.parent&&node.nextSibling===a.ref))return true;
  a.parent.insertBefore(node,a.ref);
  return true;
}
function insert(){
  showStyle();
  var root=document.getElementById("tt-arc");if(!root)return;
  var existing=root.querySelector("[data-tsth-card]");
  if(existing){place(existing,root);return}
  var a=anchor(root);if(!a)return;
  var d=document.createElement("div");
  d.className="tt-ns";
  d.setAttribute("data-tsth-card","");
  d.setAttribute("aria-label","Featured game: "+NAME);
  d.innerHTML=CARD;
  a.parent.insertBefore(d,a.ref);
}

function close(){
  var o=document.getElementById("tt-tsth-ov");if(o)o.remove();
  if(!document.getElementById("tt-sk-ov")&&!document.getElementById("tt-crypt-ov")&&!document.getElementById("tt-pit-ov")&&!document.getElementById("tt-kart-ov")&&!document.getElementById("tt-bo-ov")&&!document.getElementById("tt-crumb-ov")&&!document.getElementById("tt-pf-ov")&&!document.getElementById("tt-summer-ov")&&!document.getElementById("tt-tb-ov")&&!document.getElementById("tt-tw-ov")&&!document.getElementById("tt-ns-ov"))
    document.documentElement.classList.remove("tt-ns-lock");
}
function focusFrame(f){
  try{if(f&&f.contentWindow)f.contentWindow.focus();else if(f)f.focus()}catch(e){try{f.focus()}catch(e2){}}
}
function open(){
  close();
  var o=document.createElement("div");o.id="tt-tsth-ov";o.className="tt-ns-ov";
  o.setAttribute("role","dialog");o.setAttribute("aria-label",NAME);
  o.innerHTML='<div class="tt-ns-ov-bar"><span>'+NAME_UP+'</span><a href="'+LIVE+'" target="_blank" rel="noopener">open in new tab &#8599;</a><button type="button" class="tt-ns-ov-x" aria-label="Close game">&times;</button></div>';
  var f=document.createElement("iframe");f.src=LIVE;f.title=NAME;
  f.setAttribute("allow","fullscreen; pointer-lock; autoplay; gamepad");
  f.setAttribute("allowfullscreen","");
  f.setAttribute("tabindex","0");
  o.appendChild(f);document.body.appendChild(o);
  document.documentElement.classList.add("tt-ns-lock");
  o.querySelector(".tt-ns-ov-x").onclick=close;
  /* Focus the iframe so clicks and keys go to the game, not the page. */
  setTimeout(function(){focusFrame(f)},50);
  f.addEventListener("load",function(){setTimeout(function(){focusFrame(f)},30)});
}

document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-tsth-play]");
  if(b){e.preventDefault();open()}
});
document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});

function check(){close();showStyle();insert()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",insert);else insert();
window.addEventListener("mercury:load",check);
window.addEventListener("load",insert);
/* soft-nav safety net + wait for the Tag Wall (or Toasty Bros / Summer / Prize Floor /
   Crumb Dungeon / Burnt Offerings / Kart / Toaster Pit / Crypt / Skullz) card so order stays
   Skullz, Crypt, Toaster Pit, CyberToaster Kart, Burnt Offerings, Skullz: Crumb Dungeon,
   Toasty's Prize Floor, Toaster Summer, Mr. Toasty: Toasty Bros, Toaster Tag Wall,
   Toast Survivors: Therapy Hours */
try{
  new MutationObserver(function(){
    var root=document.getElementById("tt-arc");if(!root)return;
    insert();
  }).observe(document.body||document.documentElement,{childList:true,subtree:true});
}catch(e){}
var waits=0,waitTimer=setInterval(function(){
  waits++;insert();
  var root=document.getElementById("tt-arc");
  if((root&&root.querySelector("[data-tsth-card]")&&(root.querySelector("[data-tagwall-card]")||root.querySelector("[data-tb-card]")||root.querySelector("[data-summer-card]")||root.querySelector("[data-pf-card]")||root.querySelector("[data-crumb-card]")||root.querySelector("[data-bo-card]")||root.querySelector("[data-kart-card]")||root.querySelector("[data-pit-card]")||root.querySelector("[data-crypt-card]")||root.querySelector("[data-sk-card]")))||waits>20){
    clearInterval(waitTimer);
  }
},50);
})();
