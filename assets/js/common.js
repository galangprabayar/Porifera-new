/* Interaksi umum semua halaman: toast, tema, jam WIB, kursor, reveal, stiker.
   Bagian khusus katalog (marquee, kata berputar, filter, statement) otomatis
   dilewati bila elemennya tidak ada di halaman project. */

(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var toastEl=$("#toast"),toastTimer=null;
function toast(msg){toastEl.textContent=msg;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){toastEl.classList.remove("show")},2600)}

window.__toast=toast;

/* theme */
var themeBtn=$("#themeBtn");
function syncThemeBtn(){themeBtn.textContent=document.documentElement.getAttribute("data-theme")==="dark"?"☀ Terang":"☾ Gelap"}
syncThemeBtn();
themeBtn.addEventListener("click",function(){
  var dark=document.documentElement.getAttribute("data-theme")==="dark";
  if(dark){document.documentElement.removeAttribute("data-theme")}else{document.documentElement.setAttribute("data-theme","dark")}
  syncThemeBtn();toast(dark?"Mode terang aktif ☀":"Mode gelap aktif ☾");
});

/* clock Asia/Jakarta */
function tickClock(){
  try{
    var t=new Date().toLocaleTimeString("id-ID",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false});
    $("#clock").textContent=t.replace(/\./g,":")+" WIB";
  }catch(e){}
}
tickClock();setInterval(tickClock,1000);

/* marquee content */
var words=["KATALOG PROJECT","MAIN SEKARANG","VISION CAM","GAME 3D","KUIS NGAKAK","VIRTUAL PET BIM","MINI PIANO","SEMARANG"];
var half=words.map(function(w){return "<span>"+w+"</span><span class='star'>✦</span>"}).join("");
var marqueeTrack=$("#marqueeTrack");if(marqueeTrack)marqueeTrack.innerHTML=half+half;

/* rotating word */
var rotWords=["hidup.","aneh.","berguna.","bisa dimainkan.","nggak ngebosenin."],rotIdx=0,rotEl=$("#rotator");
if(rotEl)setInterval(function(){
  rotIdx=(rotIdx+1)%rotWords.length;
  rotEl.textContent=rotWords[rotIdx];
  rotEl.classList.remove("flip");void rotEl.offsetWidth;rotEl.classList.add("flip");
},2400);

/* cursor ring + scroll progress */
var cursor=$("#cursor");
document.addEventListener("pointermove",function(e){cursor.style.left=e.clientX+"px";cursor.style.top=e.clientY+"px"});
$$("a,button,.sticker,input[type=range]").forEach(function(el){
  el.addEventListener("pointerenter",function(){cursor.classList.add("big")});
  el.addEventListener("pointerleave",function(){cursor.classList.remove("big")});
});
window.addEventListener("scroll",function(){
  var h=document.documentElement;
  var p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight);
  $("#progress").style.width=(p*100)+"%";
},{passive:true});

/* reveal on scroll */
var io=new IntersectionObserver(function(entries){
  entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}});
},{threshold:.12});
$$(".reveal").forEach(function(el){io.observe(el)});

/* draggable stickers */
$$("[data-drag]").forEach(function(el){
  var sx,sy,ox,oy,dragging=false;
  el.addEventListener("pointerdown",function(e){
    dragging=true;sx=e.clientX;sy=e.clientY;
    var m=/translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(el.style.transform||"");
    ox=m?parseFloat(m[1]):0;oy=m?parseFloat(m[2]):0;
    el.setPointerCapture(e.pointerId);el.style.zIndex=10;
  });
  el.addEventListener("pointermove",function(e){
    if(!dragging)return;
    var base=el.classList.contains("s1")?"rotate(-7deg)":el.classList.contains("s2")?"rotate(5deg)":"rotate(-3deg)";
    el.style.transform="translate("+(ox+e.clientX-sx)+"px,"+(oy+e.clientY-sy)+"px) "+base;
  });
  el.addEventListener("pointerup",function(){dragging=false});
  el.addEventListener("pointercancel",function(){dragging=false});
});

/* project filter */
$$("[data-filter]").forEach(function(btn){
  btn.addEventListener("click",function(){
    $$("[data-filter]").forEach(function(b){b.classList.remove("active")});
    btn.classList.add("active");
    var f=btn.getAttribute("data-filter"),shown=0;
    $$("#indexList .index-row").forEach(function(row){
      var show=f==="all"||row.getAttribute("data-cat")===f;
      row.classList.toggle("hide",!show);if(show)shown++;
    });
    toast(shown+" project ditampilkan");
  });
});

/* ============ AUDIO + SYNTH PADS ============ */
var audioCtx=null;
function ensureAudio(){
  if(!audioCtx){try{audioCtx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}
  if(audioCtx&&audioCtx.state==="suspended")audioCtx.resume();
  return audioCtx;
}
function beep(freq,dur,type,vol){
  var ctx=ensureAudio();if(!ctx)return;
  var o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type||"sine";o.frequency.value=freq;
  g.gain.setValueAtTime(vol||.18,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+(dur||.3));
  o.connect(g);g.connect(ctx.destination);
  o.start();o.stop(ctx.currentTime+(dur||.3));
}
window.__beep=beep;
/* ============ STATEMENT + SKILLS ============ */
var statement=$("#statement");
if(statement)(function(){
  var nodes=Array.prototype.slice.call(statement.childNodes);
  statement.innerHTML="";
  nodes.forEach(function(node){
    if(node.nodeType===3){
      node.textContent.split(/(\s+)/).forEach(function(part){
        if(!part)return;
        if(/^\s+$/.test(part)){statement.appendChild(document.createTextNode(" "))}
        else{var s=document.createElement("span");s.className="w";s.textContent=part;statement.appendChild(s)}
      });
    }else{
      var s=document.createElement("span");s.className="w";
      s.appendChild(node.cloneNode(true));statement.appendChild(s);
    }
  });
})();
function paintStatement(){
  if(!statement)return;
  var words=$$("#statement .w");if(!words.length)return;
  var rect=statement.getBoundingClientRect();
  var vh=window.innerHeight;
  var p=(vh-rect.top)/(vh*.75);
  p=Math.max(0,Math.min(1,p));
  var onCount=Math.floor(p*words.length);
  words.forEach(function(w,i){w.classList.toggle("on",i<onCount)});
}
window.addEventListener("scroll",paintStatement,{passive:true});
paintStatement();

var topBtn=$("#topBtn");if(topBtn)topBtn.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});
})();
