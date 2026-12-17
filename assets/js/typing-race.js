/* Typing Race Receh — logika halaman project ini. */

/* ================= TYPING RACE RECEH ================= */
(function(){
  var sentenceEl=$("#typeSentence"),input=$("#typeInput");
  if(!sentenceEl)return;
  var sentences=[
    "kucing tetangga naik genteng sambil membawa kerupuk dan pura pura tidak kenal",
    "wifi kos mati saat deadline datang membuat semua orang mendadak jadi filsuf",
    "nasi padang tanpa sambal itu seperti konser tanpa penonton tetap enak tapi sepi",
    "ayam kampung lari pagi keliling sawah lalu pulang minta sarapan dua kali",
    "dompet tipis bukan masalah besar selama masih ada mie instan dan telur dadar",
    "hujan deras di semarang membuat sandal jepit berlayar lebih jauh dari pemiliknya",
    "teman yang bilang otw biasanya masih memilih baju sambil ngaca tiga kali",
    "kopi pahit mengajarkan bahwa hidup tidak selalu perlu ditambah gula dan drama"
  ];
  var sentence="",duration=30,timeLeft=30,startedAt=null,timer=null,finished=false;
  var totalKeys=0,correctKeys=0,lastLength=0,sentenceIdx=-1;
  function pickSentence(){
    var next;
    do{next=Math.floor(Math.random()*sentences.length)}while(next===sentenceIdx&&sentences.length>1);
    sentenceIdx=next;sentence=sentences[next];
  }
  function correctCount(){
    var typed=input.value,n=0;
    for(var i=0;i<Math.min(typed.length,sentence.length);i++){
      if(typed[i]===sentence[i])n++;
    }
    return n;
  }
  function elapsedSeconds(){
    if(!startedAt)return 0;
    return Math.min(duration,(Date.now()-startedAt)/1000);
  }
  function currentWpm(){
    var mins=elapsedSeconds()/60;
    if(mins<=0)return 0;
    return Math.round((correctCount()/5)/mins);
  }
  function accuracy(){
    return totalKeys?Math.round(correctKeys/totalKeys*100):100;
  }
  function render(){
    var typed=input.value;
    sentenceEl.innerHTML="";
    sentence.split("").forEach(function(ch,i){
      var s=document.createElement("span");
      s.className="ch"+(i<typed.length?(typed[i]===ch?" ok":" bad"):"")+(i===typed.length&&!finished?" current":"");
      s.textContent=ch;
      sentenceEl.appendChild(s);
    });
    var youPct=sentence.length?Math.round(correctCount()/sentence.length*100):0;
    var botChars=28*5*(elapsedSeconds()/60);
    var botPct=sentence.length?Math.min(100,Math.round(botChars/sentence.length*100)):0;
    $("#typeYouBar").style.width=youPct+"%";
    $("#typeBotBar").style.width=botPct+"%";
    $("#typeYouPct").textContent=youPct+"%";
    $("#typeBotPct").textContent=botPct+"%";
    $("#typeTimeStat").textContent=Math.max(0,timeLeft).toFixed(1);
    $("#typeWpmStat").textContent=currentWpm();
    $("#typeAccStat").textContent=accuracy()+"%";
    $("#typeCorrectStat").textContent=correctCount();
  }
  function reset(newSentence){
    clearInterval(timer);timer=null;
    if(newSentence||!sentence)pickSentence();
    timeLeft=duration;startedAt=null;finished=false;
    totalKeys=0;correctKeys=0;lastLength=0;
    input.value="";input.disabled=false;
    $("#typeResult").classList.add("hidden");
    $("#typeLive").textContent="● SIAP";
    $("#typeStatus").textContent="Siap di garis start. Ketik huruf pertamamu untuk mulai.";
    render();
  }
  function finish(reason){
    if(finished)return;
    finished=true;clearInterval(timer);timer=null;
    input.disabled=true;
    var wpm=currentWpm(),acc=accuracy(),correct=correctCount();
    var botPct=sentence.length?Math.min(100,Math.round((28*5*(elapsedSeconds()/60))/sentence.length*100)):0;
    var youPct=sentence.length?Math.round(correct/sentence.length*100):0;
    var verdict;
    if(reason==="complete"&&wpm>=45)verdict="Jarimu ngebut parah. BimBot sampai minta rematch.";
    else if(youPct>botPct)verdict="Kamu menang dari BimBot. Bot receh itu lagi pura-pura sibuk.";
    else if(youPct===botPct)verdict="Seri melawan BimBot. Kurang satu huruf lagi buat drama.";
    else verdict="BimBot menang kali ini. Jarimu butuh pemanasan dan mungkin kerupuk.";
    var result=$("#typeResult");
    result.innerHTML="<div class='big-wpm'>"+wpm+" WPM</div>"+
      "<p style='margin:10px 0 0;line-height:1.6'><strong>"+verdict+"</strong><br>"+
      "Akurasi "+acc+"% · "+correct+" karakter benar · progres kamu "+youPct+"% vs BimBot "+botPct+"%.</p>";
    result.classList.remove("hidden");
    $("#typeLive").textContent="● FINISH";
    $("#typeStatus").textContent=reason==="complete"?"Kalimat selesai sebelum timer habis. Mantap!":"Waktu habis. Lihat hasilmu, lalu gas main lagi.";
    render();
  }
  function startTimer(){
    if(startedAt||finished)return;
    startedAt=Date.now();
    $("#typeLive").textContent="● BALAPAN";
    $("#typeStatus").textContent="Gas! Kejar BimBot, tapi jangan asal pencet.";
    timer=setInterval(function(){
      timeLeft=Math.max(0,duration-elapsedSeconds());
      render();
      if(timeLeft<=0)finish("time");
    },100);
  }
  input.addEventListener("paste",function(e){e.preventDefault()});
  input.addEventListener("input",function(){
    if(finished)return;
    if(input.value.length>sentence.length)input.value=input.value.slice(0,sentence.length);
    startTimer();
    if(input.value.length>lastLength){
      for(var i=lastLength;i<input.value.length;i++){
        totalKeys++;
        if(input.value[i]===sentence[i])correctKeys++;
      }
    }
    lastLength=input.value.length;
    render();
    if(input.value===sentence)finish("complete");
  });
  $$("[data-type-seconds]").forEach(function(btn){
    btn.addEventListener("click",function(){
      duration=+btn.getAttribute("data-type-seconds");
      $$("[data-type-seconds]").forEach(function(b){b.classList.toggle("active",b===btn)});
      reset(false);
    });
  });
  $("#typeRestartBtn").addEventListener("click",function(){reset(false);input.focus()});
  $("#typeNewBtn").addEventListener("click",function(){reset(true);input.focus()});
  window.__stopTyping=function(){
    if(startedAt&&!finished){
      clearInterval(timer);timer=null;
      /* jeda jujur: geser titik mulai saat kembali tidak dihitung,
         jadi balapan yang ditinggal dianggap berhenti di tempat */
      startedAt=null;finished=true;input.disabled=true;
      $("#typeLive").textContent="● BERHENTI";
      $("#typeStatus").textContent="Balapan berhenti karena kamu pindah halaman. Tekan “Main lagi” buat start ulang.";
      render();
    }
  };
  reset(true);
})();
