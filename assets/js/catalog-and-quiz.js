/* Katalog & interaksi umum: tema, jam WIB, marquee, stiker, filter project, kuis ngakak, dan timer fokus. */

(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var toastEl=$("#toast"),toastTimer=null;
function toast(msg){toastEl.textContent=msg;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){toastEl.classList.remove("show")},2600)}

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
$("#marqueeTrack").innerHTML=half+half;

/* rotating word */
var rotWords=["hidup.","aneh.","berguna.","bisa dimainkan.","nggak ngebosenin."],rotIdx=0,rotEl=$("#rotator");
setInterval(function(){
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

/* ============ QUIZ ============ */
var quizData={
  ngakak:[
    {q:"Kenapa pohon kelapa di depan rumah harus ditebang?",opts:["Biar nggak ada yang manjat","Soalnya kalau dicabut, berat","Karena kelapanya sudah tua"],a:1,why:"Logikanya sederhana: pohon sebesar itu kalau dicabut ya berat banget. Makanya ditebang aja."},
    {q:"Apa bedanya sarung sama kotak?",opts:["Sarung bisa kotak-kotak, kotak nggak bisa sarung-sarung","Sarung lebih mahal dari kotak","Kotak bisa dipakai tidur, sarung nggak"],a:0,why:"Sarung motifnya bisa kotak-kotak. Tapi kotak motif sarung-sarung? Nggak pernah ada."},
    {q:"Kenapa ayam kalau berkokok matanya merem?",opts:["Silau kena matahari pagi","Masih ngantuk berat","Karena sudah hafal teksnya"],a:2,why:"Ayam itu profesional. Teks kokoknya sudah di luar kepala, nggak perlu baca lagi."},
    {q:"Buah apa yang paling durhaka?",opts:["Pisang raja","Melon kundang","Apel malang"],a:1,why:"Melon kundang — plesetan Malin Kundang, anak yang durhaka sama ibunya. Buahnya ikut-ikutan."},
    {q:"Kota apa yang rasanya paling pahit?",opts:["Parepare","Salatiga","Singkawang"],a:0,why:"Parepare. Satu pare aja sudah pahit, ini parenya dobel."},
    {q:"Kenapa ban mobil bentuknya bulat, bukan kotak?",opts:["Biar gampang dipompa","Karena pabriknya cuma bisa bikin bulat","Kalau kotak, naik mobil rasanya kayak naik tangga"],a:2,why:"Ban kotak bakal jedug-jedug tiap sudutnya nyentuh jalan. Penumpangnya yang protes duluan."},
    {q:"Ikan apa yang matanya paling banyak?",opts:["Ikan lele","Ikan teri sekilo","Ikan koi"],a:1,why:"Ikan teri sekilo isinya ratusan ekor. Matanya tinggal dikali dua — menang telak."},
    {q:"Benda apa yang makin diisi malah makin ringan?",opts:["Galon air","Koper liburan","Balon"],a:2,why:"Balon diisi udara malah melayang naik. Beda sama koper liburan, diisi dikit aja langsung nggak bisa ditutup."}
  ],
  umum:[
    {q:"Planet apa yang paling dekat dengan Matahari?",opts:["Venus","Merkurius","Mars"],a:1,why:"Merkurius adalah planet terdekat dari Matahari, makanya suhu siangnya bisa sangat panas."},
    {q:"Ibu kota negara Australia itu apa?",opts:["Canberra","Sydney","Melbourne"],a:0,why:"Banyak yang jawab Sydney karena paling terkenal, tapi ibu kota resminya Canberra."},
    {q:"Organ tubuh apa yang bertugas memompa darah ke seluruh badan?",opts:["Paru-paru","Hati","Jantung"],a:2,why:"Jantung memompa darah tanpa henti, sekitar 100 ribu kali sehari."},
    {q:"Benua apa yang paling besar di dunia?",opts:["Afrika","Asia","Amerika"],a:1,why:"Asia adalah benua terbesar, baik dari luas wilayah maupun jumlah penduduknya — Indonesia ada di dalamnya."},
    {q:"Gas apa yang diserap tumbuhan dari udara untuk fotosintesis?",opts:["Karbon dioksida","Oksigen","Nitrogen"],a:0,why:"Tumbuhan menyerap karbon dioksida dan melepaskan oksigen. Makanya pohon itu paru-paru gratis buat kita."},
    {q:"Di permukaan laut, air mendidih pada suhu berapa?",opts:["90°C","80°C","100°C"],a:2,why:"Air mendidih di 100°C pada tekanan udara permukaan laut. Di pegunungan tinggi, titik didihnya lebih rendah."}
  ],
  indo:[
    {q:"Ibu kota Provinsi Jawa Tengah itu kota apa?",opts:["Solo","Semarang","Yogyakarta"],a:1,why:"Semarang — kota tempat portofolio ini dibuat. Lumpia dan bandeng prestonya jangan sampai kelewat."},
    {q:"Rendang, masakan yang terkenal sampai ke luar negeri, berasal dari mana?",opts:["Sumatera Barat","Jawa Timur","Sulawesi Selatan"],a:0,why:"Rendang berasal dari Minangkabau, Sumatera Barat, dan pernah dinobatkan sebagai salah satu makanan terenak di dunia."},
    {q:"Sila ketiga Pancasila bunyinya apa?",opts:["Kemanusiaan yang adil dan beradab","Keadilan sosial bagi seluruh rakyat Indonesia","Persatuan Indonesia"],a:2,why:"Sila ketiga adalah Persatuan Indonesia, dilambangkan pohon beringin."},
    {q:"Gunung tertinggi di Indonesia namanya apa?",opts:["Gunung Semeru","Puncak Jaya","Gunung Kerinci"],a:1,why:"Puncak Jaya di Papua tingginya sekitar 4.884 meter, bahkan puncaknya diselimuti salju abadi."},
    {q:"Alat musik angklung yang digoyang itu berasal dari daerah mana?",opts:["Jawa Barat","Bali","Kalimantan Selatan"],a:0,why:"Angklung berasal dari masyarakat Sunda di Jawa Barat dan terbuat dari bambu."},
    {q:"Dua setengah jam itu berapa menit?",opts:["120 menit","250 menit","150 menit"],a:2,why:"Satu jam 60 menit, jadi 2,5 × 60 = 150 menit. Lumayan buat satu film plus iklan."}
  ]
};
var quizTopic="ngakak",quizIdx=0,quizScore=0,quizAnswered=false;
function renderQuiz(){
  var items=quizData[quizTopic],item=items[quizIdx];
  quizAnswered=false;
  $("#quizStep").textContent="Soal "+(quizIdx+1)+"/"+items.length;
  $("#quizProgress").style.width=(quizIdx/items.length*100)+"%";
  $("#quizQ").textContent=item.q;
  $("#quizFeedback").classList.add("hidden");
  $("#quizNext").classList.add("hidden");
  $("#quizRestart").classList.add("hidden");
  var box=$("#quizOpts");box.innerHTML="";
  item.opts.forEach(function(opt,i){
    var b=document.createElement("button");
    b.type="button";b.className="opt";b.textContent=String.fromCharCode(65+i)+". "+opt;
    b.addEventListener("click",function(){answerQuiz(i,b)});
    box.appendChild(b);
  });
}
function answerQuiz(i,btn){
  if(quizAnswered)return;quizAnswered=true;
  var item=quizData[quizTopic][quizIdx],correct=i===item.a;
  $$("#quizOpts .opt").forEach(function(b,j){
    b.disabled=true;
    if(j===item.a)b.classList.add("correct");
    else if(j===i)b.classList.add("wrong");
  });
  if(correct){quizScore+=10;$("#quizScore").textContent=quizScore}
  var fb=$("#quizFeedback");
  var praise=quizTopic==="ngakak"?"<b>Nah, itu dia! +10 poin.</b> ":"<b>Betul! +10 poin.</b> ";
  var tease=quizTopic==="ngakak"?"<b>Mikirnya kejauhan…</b> ":"<b>Belum tepat.</b> ";
  fb.innerHTML=(correct?praise:tease)+item.why;
  fb.classList.remove("hidden");
  $("#quizProgress").style.width=((quizIdx+1)/quizData[quizTopic].length*100)+"%";
  if(quizIdx<quizData[quizTopic].length-1){$("#quizNext").classList.remove("hidden")}
  else{
    $("#quizRestart").classList.remove("hidden");
    toast("Selesai! Skor total kamu: "+quizScore+" — jangan lupa napas, kebanyakan mikir santai.");
  }
}
$("#quizNext").addEventListener("click",function(){quizIdx++;renderQuiz()});
$("#quizRestart").addEventListener("click",function(){quizIdx=0;renderQuiz()});
$$("[data-topic]").forEach(function(btn){
  btn.addEventListener("click",function(){
    $$("[data-topic]").forEach(function(b){b.classList.remove("active")});
    btn.classList.add("active");
    quizTopic=btn.getAttribute("data-topic");quizIdx=0;renderQuiz();
  });
});
renderQuiz();

/* ============ TIMER ============ */
var timerTotal=25*60,timerLeft=timerTotal,timerInt=null;
function fmt(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function renderTimer(){
  $("#timerFace").textContent=fmt(timerLeft);
  var frac=timerTotal?timerLeft/timerTotal:0;
  $("#timerRing").style.strokeDashoffset=String(402*(1-frac));
}
function stopTimer(label){
  clearInterval(timerInt);timerInt=null;
  $("#timerToggle").textContent="▶ Mulai fokus";
  $("#timerState").textContent=label||"SIAP";
}
$("#timerToggle").addEventListener("click",function(){
  if(timerInt){stopTimer("JEDA");return}
  if(timerLeft<=0)timerLeft=timerTotal;
  $("#timerState").textContent="FOKUS…";
  this.textContent="⏸ Jeda";
  timerInt=setInterval(function(){
    timerLeft--;renderTimer();
    if(timerLeft<=0){
      stopTimer("SELESAI ✓");timerLeft=0;renderTimer();
      beep(880,.35);setTimeout(function(){beep(1174,.45)},220);
      toast("Sesi fokus selesai. Istirahat sebentar, kamu hebat 🎉");
    }
  },1000);
});
$("#timerReset").addEventListener("click",function(){stopTimer("SIAP");timerLeft=timerTotal;renderTimer()});
$$("[data-min]").forEach(function(btn){
  btn.addEventListener("click",function(){
    $$("[data-min]").forEach(function(b){b.classList.remove("active")});
    btn.classList.add("active");
    timerTotal=parseInt(btn.getAttribute("data-min"),10)*60;
    timerLeft=timerTotal;stopTimer("SIAP");renderTimer();
  });
});
renderTimer();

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
(function(){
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

$("#topBtn").addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});
})();
