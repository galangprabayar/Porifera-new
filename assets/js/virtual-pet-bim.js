/* Virtual Pet Bim: maskot yang bisa dikasih makan, diajak main, dielus, dan tidur siang. */

/* ================= VIRTUAL PET BIM ================= */
(function(){
  var wrap=$("#petWrap"),speech=$("#petSpeech"),mouth=$("#petMouth"),moodEl=$("#petMood");
  if(!wrap)return;
  var full=70,energy=80,happy=75,sleeping=false;
  var lines={
    feed:["Nyam nyam! Makasih, ini enak banget.","Perut kenyang, hati senang. Kamu terbaik!","Hmm, rasa favoritku! Lagi dong… eh, cukup deh.","Makan sambil mikir skripsi Aden. Produktif!"],
    play:["Yey, main bola! Lempar lagi, lempar lagi!","Aku cepat kan? Latihan tiap hari nih.","Gol! Eh, ini bukan sepak bola ya? Tetap seru!","Main sama kamu itu favoritku."],
    pet:["Hehe, geli… tapi enak. Lagi dong.","Elusanmu bikin aku ngantuk senang.","Aku sayang kamu juga. Beneran.","Purrr… eh, aku bukan kucing. Tetap lanjut!"],
    sleep:["Hoaaam… tidur siang dulu ya. Jaga portofolionya.","Zzz… bangunkan aku kalau ada makanan."],
    wake:["Aku bangun! Segar banget. Ada camilan?","Tidur nyenyak! Energi penuh lagi nih."],
    hungry:["Perutku bunyi… kasih makan dong.","Lapar nih. Mie ayam kedengarannya enak."],
    tired:["Mataku berat… butuh tidur siang.","Energiku habis. Rebahan sebentar ya."],
    sad:["Aku agak kesepian. Main yuk?","Elus aku dong, biar semangat lagi."],
    idle:["Hari ini mau ngapain? Main piano di sebelah juga seru.","Aden lagi ngerjain skripsi. Aku bantu doa dari sini.","Kamu sudah minum air belum? Jangan lupa ya.","Portofolio ini lucu kan? Aku yang jaga.","Kalau bosan, kuis ngakaknya lucu tuh."]
  };
  function pick(arr){return arr[Math.floor(Math.random()*arr.length)]}
  function clamp(v){return Math.max(0,Math.min(100,v))}
  function say(text){speech.textContent=text}
  function floaty(emoji){
    var stage=$("#petStage");
    for(var i=0;i<5;i++){
      var s=document.createElement("span");
      s.className="floaty";s.textContent=emoji;
      s.style.left=(38+Math.random()*26)+"%";
      s.style.top=(34+Math.random()*16)+"%";
      s.style.animationDelay=(i*0.13)+"s";
      stage.appendChild(s);
      (function(el){setTimeout(function(){el.remove()},2200)})(s);
    }
  }
  function render(){
    $("#statFull").style.width=full+"%";$("#statFullVal").textContent=Math.round(full)+"%";
    $("#statEnergy").style.width=energy+"%";$("#statEnergyVal").textContent=Math.round(energy)+"%";
    $("#statHappy").style.width=happy+"%";$("#statHappyVal").textContent=Math.round(happy)+"%";
    var mood,mouthD;
    if(sleeping){mood="tidur nyenyak";mouthD="M146 196 q14 8 28 0"}
    else if(full<28){mood="lapar berat";mouthD="M140 202 q20 -14 40 0"}
    else if(energy<28){mood="ngantuk";mouthD="M146 198 q14 6 28 0"}
    else if(happy<35){mood="agak sedih";mouthD="M140 204 q20 -16 40 0"}
    else if(happy>82&&full>55){mood="bahagia banget";mouthD="M132 188 q28 30 56 0"}
    else{mood="senang";mouthD="M136 192 q24 20 48 0"}
    moodEl.textContent="mood: "+mood;
    mouth.setAttribute("d",mouthD);
    wrap.classList.toggle("sleeping",sleeping);
    $("#sleepBtn").textContent=sleeping?"☀ Bangunkan Bim":"🌙 Tidur siang";
  }
  function wakeIfSleeping(){
    if(sleeping){sleeping=false;say(pick(lines.wake));render();return true}
    return false;
  }
  $("#feedBtn").addEventListener("click",function(){
    wakeIfSleeping();
    full=clamp(full+26);happy=clamp(happy+7);
    say(pick(lines.feed));floaty("🍜");
    wrap.classList.remove("eating");void wrap.offsetWidth;wrap.classList.add("eating");
    if(window.__beep){window.__beep(523,.14,"triangle",.14);setTimeout(function(){window.__beep(659,.16,"triangle",.14)},140)}
    render();
  });
  $("#playBtn").addEventListener("click",function(){
    wakeIfSleeping();
    if(energy<14){say("Aku capek banget… tidur dulu ya, baru main lagi.");render();return}
    happy=clamp(happy+18);energy=clamp(energy-13);full=clamp(full-7);
    say(pick(lines.play));floaty("⭐");
    wrap.classList.remove("playing");void wrap.offsetWidth;wrap.classList.add("playing");
    var ball=$("#petBall");
    ball.classList.remove("roll");void ball.offsetWidth;ball.classList.add("roll");
    if(window.__beep)window.__beep(784,.18,"triangle",.15);
    render();
  });
  function doPet(){
    if(sleeping){say("Zzz… (Bim lagi tidur, elus pelan-pelan aja)");happy=clamp(happy+4);render();return}
    happy=clamp(happy+11);
    say(pick(lines.pet));floaty("💛");
    if(window.__beep)window.__beep(880,.2,"sine",.1);
    render();
  }
  $("#petPetBtn").addEventListener("click",doPet);
  $("#petBtn").addEventListener("click",doPet);
  $("#sleepBtn").addEventListener("click",function(){
    sleeping=!sleeping;
    say(sleeping?pick(lines.sleep):pick(lines.wake));
    if(sleeping)floaty("💤");
    render();
  });
  /* waktu berjalan: statistik berubah pelan-pelan */
  var tick=0;
  setInterval(function(){
    if(window.__currentView&&window.__currentView()!=="view-virtual-pet-bim")return;
    tick++;
    if(sleeping){
      energy=clamp(energy+3.2);full=clamp(full-.5);
      if(energy>=99){sleeping=false;say(pick(lines.wake))}
    }else{
      full=clamp(full-1.1);energy=clamp(energy-.8);happy=clamp(happy-.7);
      if(tick%3===0){
        if(full<28)say(pick(lines.hungry));
        else if(energy<28)say(pick(lines.tired));
        else if(happy<35)say(pick(lines.sad));
        else if(Math.random()<.4)say(pick(lines.idle));
      }
    }
    render();
  },6000);
  render();
})();
