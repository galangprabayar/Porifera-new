/* Animasi etalase katalog: GSAP + ScrollTrigger, Lenis smooth scroll, Motion. */

/* ===== Etalase motion: GSAP + ScrollTrigger + Lenis + Motion =====
   Prinsipnya sederhana: satu signature (preview miring mengikuti kursor),
   sisanya reveal yang tenang. Semua mati total saat reduced-motion,
   dan halaman tetap utuh kalau CDN gagal dimuat. */
(function(){
"use strict";
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduced)return;
/* hanya perangkat mouse/trackpad asli; layar sentuh (HP/tablet) selalu
   pakai scroll native yang sudah paling responsif */
var fine=window.matchMedia&&window.matchMedia("(pointer: fine) and (hover: hover)").matches;
var hasGsap=typeof window.gsap!=="undefined";
var hasST=hasGsap&&typeof window.ScrollTrigger!=="undefined";
var hasMotion=typeof window.Motion!=="undefined"&&typeof window.Motion.animate==="function";
var lenis=null;

/* --- Lenis smooth scroll (desktop saja; HP pakai scroll native) ---
   Pakai lerp, BUKAN duration: mode duration menganimasikan tiap gerakan
   roda mouse selama >1 detik sehingga scroll terasa lambat/tertinggal.
   lerp 0.15 mengikuti input dengan rapat tapi tetap halus, dan multiplier
   1 berarti jarak scroll sama persis dengan scroll native. */
if(fine&&typeof window.Lenis!=="undefined"){
  try{
    lenis=new window.Lenis({
      lerp:0.15,
      smoothWheel:true,
      wheelMultiplier:1,
      touchMultiplier:1,
      syncTouch:false
    });
    window.__lenis=lenis;
    if(hasST){
      lenis.on("scroll",window.ScrollTrigger.update);
      window.gsap.ticker.add(function(time){lenis.raf(time*1000)});
      window.gsap.ticker.lagSmoothing(0);
    }else{
      var rafLoop=function(time){lenis.raf(time);requestAnimationFrame(rafLoop)};
      requestAnimationFrame(rafLoop);
    }
  }catch(e){lenis=null;window.__lenis=null}
}
/* perpindahan halaman/anchor ditangani router (memakai __lenis bila ada);
   di sini cukup segarkan posisi ScrollTrigger saat balik ke katalog,
   dan itu pun ditunda supaya tidak memblokir klik/scroll */
document.addEventListener("click",function(e){
  if(!hasST)return;
  var link=e.target&&e.target.closest?e.target.closest('a[href^="#"]'):null;
  if(!link)return;
  var href=link.getAttribute("href")||"";
  if(href.indexOf("#/")===0&&href!=="#/")return; /* masuk halaman project */
  setTimeout(function(){window.ScrollTrigger.refresh()},450);
});

/* --- GSAP: intro hero + reveal etalase --- */
if(hasGsap){
  var gsap=window.gsap;
  document.documentElement.classList.add("motion-on");
  if(hasST){
    gsap.registerPlugin(window.ScrollTrigger);
    /* bilah alamat HP yang muncul/hilang tidak perlu memicu refresh
       (refresh = hitung ulang layout, sumber jank saat scroll) */
    window.ScrollTrigger.config({ignoreMobileResize:true});
  }

  var intro=gsap.timeline({defaults:{ease:"power3.out"}});
  intro
    .from(".hero .kicker",{y:18,opacity:0,duration:.55})
    .from(".hero h1 .ltr",{y:64,opacity:0,rotate:-4,duration:.7,stagger:.055,clearProps:"transform,opacity"},"-=.25")
    .from(".hero-sub",{y:26,opacity:0,duration:.6},"-=.4")
    .from(".hero p.lead",{y:22,opacity:0,duration:.6},"-=.42")
    .from(".hero .cta-row .btn",{y:18,opacity:0,duration:.5,stagger:.08,clearProps:"transform,opacity"},"-=.4")
    .from(".collage .window",{y:36,opacity:0,rotate:4,duration:.75,clearProps:"opacity"},"-=.55")
    .from(".pull-phone",{y:48,opacity:0,rotate:7,duration:.85,clearProps:"transform,opacity"},"-=.62")
    .from(".collage .sticker",{scale:.6,opacity:0,duration:.5,stagger:.09,ease:"back.out(1.8)",clearProps:"opacity"},"-=.45")
    .from(".catalog-strip",{y:30,opacity:0,duration:.65,clearProps:"opacity"},"-=.35");

  /* angka strip statistik menghitung naik */
  document.querySelectorAll(".catalog-stat b").forEach(function(el){
    var end=parseInt(el.textContent,10);
    if(isNaN(end))return;
    var obj={v:0};
    gsap.to(obj,{
      v:end,duration:1.1,delay:.55,ease:"power2.out",
      onUpdate:function(){el.textContent=String(Math.round(obj.v)).padStart(2,"0")}
    });
  });

  if(hasST){
    /* kepala section + deskripsi */
    gsap.utils.toArray("#view-catalog .sec-head").forEach(function(head){
      gsap.from(head.children,{
        y:30,opacity:0,duration:.75,stagger:.09,ease:"power3.out",
        scrollTrigger:{trigger:head,start:"top 86%",once:true}
      });
    });
    gsap.utils.toArray("#view-catalog .sec-desc, #view-catalog .filters").forEach(function(el){
      gsap.from(el,{
        y:22,opacity:0,duration:.7,ease:"power3.out",
        scrollTrigger:{trigger:el,start:"top 90%",once:true}
      });
    });

    /* baris katalog: nomor, judul, preview (clip reveal), tombol */
    gsap.utils.toArray("#indexList .index-row").forEach(function(row){
      var tl=gsap.timeline({
        scrollTrigger:{trigger:row,start:"top 88%",once:true},
        defaults:{ease:"power3.out"}
      });
      /* transform+opacity saja (compositor); clip-path memaksa repaint
         tiap frame dan bikin scroll tersendat saat baris masuk layar */
      tl.from(row.querySelector(".no"),{x:-16,opacity:0,duration:.45})
        .from(row.children[1],{y:24,opacity:0,duration:.55},"-=.3")
        .from(row.querySelector(".preview"),{
          y:26,opacity:0,scale:.97,duration:.6,clearProps:"transform,opacity"
        },"-=.4")
        .from(row.querySelector(".row-cta"),{x:18,opacity:0,duration:.5,clearProps:"transform,opacity"},"-=.5");
    });

    /* tentang: statement, skill, toolbox */
    gsap.utils.toArray("#tentang .big-statement, #tentang .skills, #tentang .toolbox").forEach(function(el){
      gsap.from(el,{
        y:34,opacity:0,duration:.8,ease:"power3.out",
        scrollTrigger:{trigger:el,start:"top 86%",once:true}
      });
    });

    /* indeks 01-09: stagger tenang, preview ikut membesar sedikit */
    gsap.from(".catalog-index .index-tile",{
      y:38,opacity:0,rotate:function(i){return i%2?1.1:-1.1},
      duration:.7,stagger:.07,ease:"power3.out",clearProps:"transform,opacity",
      scrollTrigger:{trigger:".catalog-index",start:"top 86%",once:true}
    });

    /* marquee miring halus mengikuti kecepatan scroll — desktop saja,
       di HP efek per-frame ini tidak sebanding dengan beban repaint-nya */
    if(fine){
      var skewTo=gsap.quickTo(".marquee","skewX",{duration:.35,ease:"power2.out"});
      window.ScrollTrigger.create({
        onUpdate:function(self){
          var v=gsap.utils.clamp(-2.4,2.4,self.getVelocity()/-420);
          skewTo(v);
        }
      });
    }

    window.addEventListener("load",function(){window.ScrollTrigger.refresh()});
  }
}

/* --- Motion: micro-interaction etalase --- */
if(hasMotion){
  var animate=window.Motion.animate;
  var spring=[0.22,1,0.36,1];

  /* filter: baris yang tampil masuk berurutan */
  document.querySelectorAll("[data-filter]").forEach(function(btn){
    btn.addEventListener("click",function(){
      setTimeout(function(){
        var rows=Array.prototype.filter.call(
          document.querySelectorAll("#indexList .index-row"),
          function(r){return !r.classList.contains("hide")}
        );
        rows.forEach(function(row,i){
          animate(row,{opacity:[0,1],transform:["translateY(16px)","translateY(0px)"]},
            {duration:.45,delay:i*.05,easing:spring});
        });
        if(hasST)window.ScrollTrigger.refresh();
      },0);
    });
  });

  if(fine){
    /* signature: preview miring mengikuti kursor + tombol sedikit magnetik */
    document.querySelectorAll("#indexList .index-row").forEach(function(row){
      var preview=row.querySelector(".preview");
      var play=row.querySelector(".play-btn");
      if(!preview)return;
      /* gabungkan gerakan kursor per frame: pointermove bisa datang jauh
         lebih sering dari refresh layar dan tiap animate() itu mahal */
      var tiltQueued=false,tiltX=0,tiltY=0;
      row.addEventListener("pointermove",function(e){
        tiltX=e.clientX;tiltY=e.clientY;
        if(tiltQueued)return;tiltQueued=true;
        requestAnimationFrame(function(){
          tiltQueued=false;
          var r=row.getBoundingClientRect();
          var px=(tiltX-r.left)/r.width-.5;
          var py=(tiltY-r.top)/r.height-.5;
          animate(preview,{
            transform:"rotateY("+(px*7).toFixed(2)+"deg) rotateX("+(-py*6).toFixed(2)+
                      "deg) translateY(-3px) scale(1.02)"
          },{duration:.4,easing:spring});
          if(play){
            animate(play,{
              transform:"translate("+(-2+px*7).toFixed(1)+"px,"+(-2+py*5).toFixed(1)+
                        "px) rotate(-1.5deg)"
            },{duration:.4,easing:spring});
          }
        });
      },{passive:true});
      row.addEventListener("pointerleave",function(){
        animate(preview,{transform:"rotateY(0deg) rotateX(0deg) translateY(0px) scale(1)"},
          {duration:.5,easing:spring}).finished.then(function(){preview.style.transform=""});
        if(play){
          animate(play,{transform:"translate(0px,0px) rotate(0deg)"},
            {duration:.5,easing:spring}).finished.then(function(){play.style.transform=""});
        }
      });
    });

    /* tile indeks: naik sedikit saat hover, tekan terasa membal */
    document.querySelectorAll(".index-tile").forEach(function(tile){
      tile.addEventListener("pointerenter",function(){
        animate(tile,{transform:"translateY(-6px) rotate(-.6deg)"},{duration:.35,easing:spring});
      });
      tile.addEventListener("pointerleave",function(){
        animate(tile,{transform:"translateY(0px) rotate(0deg)"},
          {duration:.45,easing:spring}).finished.then(function(){tile.style.transform=""});
      });
    });
  }
}
})();
