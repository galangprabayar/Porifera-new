/* Interaksi umum semua halaman: toast, tema, jam WIB, navbar, filter katalog. */

(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var toastEl=$("#toast"),toastTimer=null;
function toast(msg){toastEl.textContent=msg;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){toastEl.classList.remove("show")},2600)}

window.__toast=toast;

/* theme */
var themeBtn=$("#themeBtn");
function syncThemeBtn(){themeBtn.innerHTML=document.documentElement.getAttribute("data-theme")==="dark"?"☀ <span class=\"theme-word\">Terang</span>":"☾ <span class=\"theme-word\">Gelap</span>"}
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
var words=["9 PROJECT","MAIN SEKARANG","VISION CAM","NEON LANE","KUIS NGAKAK","PATHFINDING","GESTURE CAM","ROAD DAMAGE LAB","SORTING","TYPING RACE","MINI PIANO","SEMARANG"];
var half=words.map(function(w){return "<span>"+w+"</span><span class='star'>✦</span>"}).join("");
var marqueeTrack=$("#marqueeTrack");if(marqueeTrack)marqueeTrack.innerHTML=half+half;

/* rotating word */
var rotWords=["hidup.","aneh.","berguna.","bisa dimainkan.","nggak ngebosenin."],rotIdx=0,rotEl=$("#rotator");
if(rotEl)setInterval(function(){
  rotIdx=(rotIdx+1)%rotWords.length;
  rotEl.textContent=rotWords[rotIdx];
  rotEl.classList.remove("flip");void rotEl.offsetWidth;rotEl.classList.add("flip");
},2400);

/* cursor ring + scroll progress: transform saja, digabung per frame
   supaya tidak memicu layout/repaint di tengah scroll */
var cursor=$("#cursor"),cursorX=-100,cursorY=-100,cursorQueued=false;
document.addEventListener("pointermove",function(e){
  cursorX=e.clientX;cursorY=e.clientY;
  if(cursorQueued)return;cursorQueued=true;
  requestAnimationFrame(function(){
    cursorQueued=false;
    cursor.style.transform="translate("+cursorX+"px,"+cursorY+"px) translate(-50%,-50%)";
  });
},{passive:true});
$$("a,button,.sticker,input[type=range]").forEach(function(el){
  el.addEventListener("pointerenter",function(){cursor.classList.add("big")});
  el.addEventListener("pointerleave",function(){cursor.classList.remove("big")});
});
var progressEl=$("#progress"),progressQueued=false;
function paintProgress(){
  progressQueued=false;
  var h=document.documentElement;
  var p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight);
  progressEl.style.transform="scaleX("+Math.min(1,Math.max(0,p))+")";
}
window.addEventListener("scroll",function(){
  if(progressQueued)return;progressQueued=true;
  requestAnimationFrame(paintProgress);
},{passive:true});
paintProgress();

/* jeda animasi dekoratif (preview, marquee, collage) saat di luar layar,
   biar GPU/CPU fokus ke scroll — terutama di HP */
if("IntersectionObserver" in window){
  var animIO=new IntersectionObserver(function(entries){
    entries.forEach(function(en){en.target.classList.toggle("anim-off",!en.isIntersecting)});
  },{rootMargin:"120px 0px"});
  $$(".preview,.tile-preview,.marquee,.collage").forEach(function(el){animIO.observe(el)});
}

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
    var base=el.classList.contains("s1")?"rotate(-7deg)":el.classList.contains("s2")?"rotate(-4deg)":"rotate(-3deg)";
    el.style.transform="translate("+(ox+e.clientX-sx)+"px,"+(oy+e.clientY-sy)+"px) "+base;
  });
  el.addEventListener("pointerup",function(){dragging=false});
  el.addEventListener("pointercancel",function(){dragging=false});
});

/* navbar ringkas: dropdown daftar project */
(function(){
  var btn=$("#navMenuBtn"),menu=$("#navMenu");
  if(!btn||!menu)return;
  function setOpen(open){
    menu.classList.toggle("open",open);
    btn.setAttribute("aria-expanded",open?"true":"false");
  }
  btn.addEventListener("click",function(e){
    e.stopPropagation();
    setOpen(!menu.classList.contains("open"));
  });
  menu.addEventListener("click",function(e){
    if(e.target.closest&&e.target.closest("a"))setOpen(false);
  });
  document.addEventListener("click",function(e){
    if(menu.classList.contains("open")&&!menu.contains(e.target)&&e.target!==btn)setOpen(false);
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&menu.classList.contains("open")){setOpen(false);btn.focus()}
  });
})();

/* navbar pill melayang + indikator menu aktif yang meluncur.
   Murni vanilla: tetap jalan walau CDN GSAP/Motion gagal dimuat. */
(function(){
  var header=document.querySelector("header");
  var nav=header?header.querySelector("nav"):null;
  if(!header||!nav)return;
  var indicator=document.createElement("span");
  indicator.className="nav-indicator";
  indicator.setAttribute("aria-hidden","true");
  nav.insertBefore(indicator,nav.firstChild);
  var links={
    katalog:nav.querySelector('a[href="#project"]'),
    project:$("#navMenuBtn"),
    tentang:nav.querySelector('a[href="#tentang"]'),
    kontak:nav.querySelector('a[href="#kontak"]')
  };
  var current=undefined;
  function setActive(key){
    current=key;
    Object.keys(links).forEach(function(k){
      if(links[k])links[k].classList.toggle("active",k===key);
    });
    var el=key?links[key]:null;
    if(!el||!el.offsetWidth){indicator.classList.remove("on");return}
    indicator.style.width=el.offsetWidth+"px";
    indicator.style.transform="translate("+el.offsetLeft+"px,-50%)";
    indicator.classList.add("on");
  }
  var wasScrolled=false;
  function spy(){
    var scrolled=window.scrollY>120;
    header.classList.toggle("scrolled",scrolled);
    if(scrolled!==wasScrolled){
      wasScrolled=scrolled;
      /* posisi tautan berubah selama pill menyusut; luruskan
         indikator sekali lagi setelah transisinya selesai */
      setTimeout(spy,500);
    }
    var key=null;
    if(location.hash.indexOf("#/")===0&&location.hash!=="#/"){
      key="project"; /* sedang di halaman project */
    }else{
      var mark=window.innerHeight*0.38;
      var order=[["kontak","#kontak"],["tentang","#tentang"],["katalog","#project"]];
      for(var i=0;i<order.length;i++){
        var sec=$(order[i][1]);
        if(sec&&sec.getBoundingClientRect().top<=mark){key=order[i][0];break}
      }
    }
    if(key!==current)setActive(key);
    else if(key)setActive(key); /* posisi bisa bergeser saat pill menyusut/font termuat */
  }
  var queued=false;
  function queue(){
    if(queued)return;queued=true;
    requestAnimationFrame(function(){queued=false;spy()});
  }
  window.addEventListener("scroll",queue,{passive:true});
  window.addEventListener("resize",queue,{passive:true});
  window.addEventListener("hashchange",queue);
  window.addEventListener("load",queue);
  ["katalog","tentang","kontak"].forEach(function(k){
    if(links[k])links[k].addEventListener("click",function(){setActive(k)});
  });
  spy();
  setTimeout(spy,400); /* setelah font termuat, lebar tautan final */
})();

/* tumpukan kartu katalog: kartu yang tertimpa mengecil, berputar
   sedikit, dan meredup mengikuti seberapa jauh kartu berikutnya
   sudah naik. Transform+filter saja, digabung per frame scroll. */
var stackCards=$$("#indexList .index-row");
var stackCountEl=$("#stackCount");
var stackReduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function stackVisible(){
  return stackCards.filter(function(c){return !c.classList.contains("hide")});
}
function stackLayout(){
  /* urutan tampil menentukan jarak intip + urutan tumpukan */
  stackVisible().forEach(function(card,i){
    card.style.setProperty("--stack-i",i);
  });
  stackPaint();
}
var stackQueued=false;
function stackPaint(){
  stackQueued=false;
  var vis=stackVisible();
  if(!vis.length)return;
  var active=0,topIdx=0;
  for(var i=0;i<vis.length;i++){
    var rect=vis[i].getBoundingClientRect();
    if(rect.top<=window.innerHeight*0.55)active=i;
    /* kartu teratas = kartu terakhir yang sudah masuk layar;
       hanya dia yang terangkat saat hover */
    if(rect.top<window.innerHeight*0.95)topIdx=i;
    if(stackReduced)continue;
    var next=vis[i+1];
    if(!next){vis[i].style.transform="";vis[i].style.filter="";continue}
    var nextTop=next.getBoundingClientRect().top;
    /* 0 saat kartu berikutnya baru menyentuh bawah kartu ini,
       1 saat sudah menimpanya penuh */
    var p=1-(nextTop-rect.top)/Math.max(1,rect.height);
    p=Math.min(1,Math.max(0,p));
    if(p<=0.001){vis[i].style.transform="";vis[i].style.filter=""}
    else{
      var dir=i%2?1:-1;
      vis[i].style.transform="translateY("+(-8*p).toFixed(1)+"px) scale("+(1-0.055*p).toFixed(4)+
        ") rotate("+(dir*1.15*p).toFixed(3)+"deg)";
      vis[i].style.filter="brightness("+(1-0.16*p).toFixed(3)+") saturate("+(1-0.25*p).toFixed(3)+")";
    }
  }
  vis.forEach(function(card,i){card.classList.toggle("is-top",i===topIdx)});
  if(stackCountEl){
    var label="Kartu "+String(active+1).padStart(2,"0")+" / "+String(vis.length).padStart(2,"0");
    if(stackCountEl.textContent!==label)stackCountEl.textContent=label;
  }
}
function stackQueue(){
  if(stackQueued)return;stackQueued=true;
  requestAnimationFrame(stackPaint);
}
window.addEventListener("scroll",stackQueue,{passive:true});
window.addEventListener("resize",stackQueue,{passive:true});
window.__stackLayout=stackLayout;
stackLayout();

/* pop masuk kartu stack: sekali saat kartu pertama kali masuk layar,
   stagger 80ms antar kartu yang masuk bersamaan, lalu diam statis.
   Kelas pop-in dilepas setelah animasi selesai supaya hover-lift
   (properti translate) bebas bekerja lagi. Tanpa IO / saat
   reduced-motion kartu tampil biasa saja. */
var popIO=null;
function popCard(card,delay){
  if(stackReduced)return;
  card.classList.remove("pop-in");
  void card.offsetWidth; /* restart animasi */
  card.style.setProperty("--pop-delay",delay+"ms");
  card.classList.add("pop-in");
  setTimeout(function(){
    card.classList.remove("pop-in");
    card.style.removeProperty("--pop-delay");
  },820+delay);
}
window.__popCards=function(cards){
  cards.forEach(function(card,i){popCard(card,Math.min(i*80,320))});
};
window.__armPop=function(cards){
  if(!popIO)return;
  cards.forEach(function(card){
    /* hanya kartu di bawah layar yang dipersenjatai ulang;
       kartu yang sudah terlihat/tertumpuk tidak boleh berkedip */
    if(card.getBoundingClientRect().top>=window.innerHeight)popIO.observe(card);
  });
};
if("IntersectionObserver" in window&&!stackReduced){
  popIO=new IntersectionObserver(function(entries){
    var shown=entries.filter(function(en){return en.isIntersecting});
    shown.forEach(function(en,i){
      popCard(en.target,Math.min(i*80,320));
      popIO.unobserve(en.target);
    });
  },{rootMargin:"0px 0px -10% 0px",threshold:.08});
  stackCards.forEach(function(card){popIO.observe(card)});
}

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
    stackLayout();
    /* kartu hasil filter yang sedang terlihat pop berurutan;
       sisanya dipersenjatai ulang untuk pop saat di-scroll nanti */
    var vis=stackVisible();
    var inView=vis.filter(function(card,i){
      var r=card.getBoundingClientRect();
      var next=vis[i+1];
      var covered=next&&next.getBoundingClientRect().top<r.bottom-90;
      return !covered&&r.top<window.innerHeight*0.92&&r.bottom>0;
    });
    if(window.__popCards)window.__popCards(inView);
    if(window.__armPop)window.__armPop(vis.filter(function(c){return inView.indexOf(c)===-1}));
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
var statementWords=$$("#statement .w"),statementOn=-1,statementQueued=false;
function paintStatement(){
  statementQueued=false;
  if(!statementWords.length)return;
  var rect=statement.getBoundingClientRect();
  var vh=window.innerHeight;
  if(rect.top>vh&&statementOn===0)return;
  if(rect.bottom<0&&statementOn===statementWords.length)return;
  var p=(vh-rect.top)/(vh*.75);
  p=Math.max(0,Math.min(1,p));
  var onCount=Math.floor(p*statementWords.length);
  if(onCount===statementOn)return;
  statementOn=onCount;
  statementWords.forEach(function(w,i){w.classList.toggle("on",i<onCount)});
}
window.addEventListener("scroll",function(){
  if(statementQueued)return;statementQueued=true;
  requestAnimationFrame(paintStatement);
},{passive:true});
paintStatement();

var topBtn=$("#topBtn");if(topBtn)topBtn.addEventListener("click",function(){
  if(window.__lenis)window.__lenis.scrollTo(0,{duration:.8});
  else window.scrollTo({top:0,behavior:"smooth"});
});
})();
