/* Router katalog <-> halaman full tiap project (hash routing). */

(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

/* ================= ROUTER: katalog vs halaman project ================= */
var routes={
  "":"view-catalog","/":"view-catalog",
  "/vision-cam":"view-vision-cam",
  "/neon-lane":"view-neon-lane",
  "/kuis":"view-kuis",
  "/virtual-pet-bim":"view-virtual-pet-bim",
  "/mini-piano":"view-mini-piano"
};
var legacy={"#yolo":"#/vision-cam","#game":"#/neon-lane","#peta":"#/virtual-pet-bim","#belajar":"#/kuis","#lab":"#/mini-piano"};
var titles={"view-catalog":"Aden — Portofolio Interaktif","view-vision-cam":"Vision Cam — Aden","view-neon-lane":"Neon Lane — Aden","view-kuis":"Kuis Ngakak & Umum — Aden","view-virtual-pet-bim":"Virtual Pet Bim — Aden","view-mini-piano":"Mini Piano — Aden"};
var currentView="view-catalog";
function applyRoute(hashOverride){
  var hash=(typeof hashOverride==="string"?hashOverride:window.location.hash)||"";
  if(legacy[hash])hash=legacy[hash];
  var key=hash.replace(/^#/,"");
  var viewId=routes[key];
  var anchor=null;
  if(!viewId){ /* anchor di katalog: #project, #tentang, #indeks, #kontak, #home */
    viewId="view-catalog";
    anchor=key?document.getElementById(key):null;
  }
  if(currentView==="view-vision-cam"&&viewId!=="view-vision-cam"&&window.__stopVision)window.__stopVision();
  currentView=viewId;
  $$(".view").forEach(function(v){v.classList.toggle("active",v.id===viewId)});
  document.title=titles[viewId]||titles["view-catalog"];
  if(anchor){anchor.scrollIntoView({behavior:"smooth"})}
  else{try{window.scrollTo({top:0,behavior:"instant"})}catch(e){window.scrollTo(0,0)}}
  /* canvas 3D menyesuaikan ukuran halaman barunya */
  setTimeout(function(){window.dispatchEvent(new Event("resize"))},60);
}
window.addEventListener("hashchange",function(){applyRoute()});
window.addEventListener("popstate",function(){applyRoute()});
window.__currentView=function(){return currentView};
/* Di webview HP / iframe, klik tautan hash (#/vision-cam) kadang tidak
   memicu hashchange sama sekali, jadi tombol "Main sekarang" terasa mati.
   Tangkap kliknya dan pindahkan halaman secara manual; URL diperbarui
   lewat pushState bila diizinkan, tapi perpindahan tidak bergantung padanya. */
document.addEventListener("click",function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var link=e.target&&e.target.closest?e.target.closest('a[href^="#"]'):null;
  if(!link)return;
  var href=link.getAttribute("href");
  if(!href||href==="#")return;
  e.preventDefault();
  try{
    if(window.location.hash!==href)history.pushState(null,"",href);
  }catch(err){/* URL tidak bisa diubah di webview ini — abaikan, halaman tetap pindah */}
  applyRoute(href);
});
  applyRoute();
})();
