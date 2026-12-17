/* Sorting Visualizer — logika halaman project ini. */

/* ================= SORTING VISUALIZER ================= */
(function(){
  var barsEl=$("#sortBars");
  if(!barsEl)return;
  var algo="bubble",values=[],count=32,speed=5;
  var running=false,paused=false,runToken=0,comparisons=0,swaps=0,soundOn=false,audioCtx=null,lastBeep=0;
  var names={bubble:"Bubble",selection:"Selection",insertion:"Insertion",quick:"Quick"};
  var desc={
    bubble:"Bubble sort membandingkan pasangan bersebelahan dan menukar yang urutannya salah, berulang-ulang seperti gelembung naik.",
    selection:"Selection sort mencari nilai terkecil dari sisa balok, lalu menaruhnya di posisi paling depan yang belum rapi.",
    insertion:"Insertion sort mengambil satu balok lalu menyisipkannya ke tempat yang tepat di bagian yang sudah rapi, mirip menyusun kartu.",
    quick:"Quick sort memilih pivot, membagi balok jadi yang lebih kecil dan lebih besar, lalu mengurutkan kedua sisi secara rekursif."
  };
  function shuffle(){
    runToken++;running=false;paused=false;
    values=[];
    for(var i=0;i<count;i++)values.push(8+Math.round(Math.random()*92));
    comparisons=0;swaps=0;renderStats();renderBars();
    $("#sortStartBtn").textContent="▶ Urutkan";
    $("#sortLive").textContent="● SIAP";
    $("#sortStatusHud").textContent="acak";
    $("#sortStatus").textContent="Baloknya masih acak. Tekan “Urutkan” buat mulai pertunjukan.";
  }
  function renderBars(states){
    states=states||{};
    barsEl.innerHTML="";
    values.forEach(function(v,i){
      var bar=document.createElement("div");
      bar.className="sort-bar"+(states[i]?" "+states[i]:"");
      bar.style.height=v+"%";
      bar.title=String(v);
      barsEl.appendChild(bar);
    });
  }
  function renderStats(){
    $("#sortCompareStat").textContent=comparisons;
    $("#sortSwapStat").textContent=swaps;
  }
  function beep(value){
    if(!soundOn)return;
    var now=performance.now();
    if(now-lastBeep<45)return;
    lastBeep=now;
    try{
      if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      if(audioCtx.state==="suspended")audioCtx.resume();
      var o=audioCtx.createOscillator(),g=audioCtx.createGain();
      o.type="sine";o.frequency.value=180+value*7;
      g.gain.setValueAtTime(.12,audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.12);
      o.connect(g);g.connect(audioCtx.destination);
      o.start();o.stop(audioCtx.currentTime+.13);
    }catch(e){}
  }
  function delay(){
    var ms=Math.max(6,230-speed*22);
    return new Promise(function(resolve){setTimeout(resolve,ms)});
  }
  function waitWhilePaused(token){
    return new Promise(function(resolve){
      (function check(){
        if(token!==runToken||!paused){resolve();return}
        setTimeout(check,90);
      })();
    });
  }
  function makeEvents(){
    var a=values.slice(),events=[];
    function cmp(i,j){events.push({type:"compare",i:i,j:j})}
    function swap(i,j){
      if(i===j)return;
      var t=a[i];a[i]=a[j];a[j]=t;
      events.push({type:"swap",i:i,j:j,values:a.slice()});
    }
    function write(i,v){
      a[i]=v;events.push({type:"write",i:i,values:a.slice()});
    }
    var i,j;
    if(algo==="bubble"){
      for(i=0;i<a.length;i++){
        var swapped=false;
        for(j=0;j<a.length-i-1;j++){
          cmp(j,j+1);
          if(a[j]>a[j+1]){swap(j,j+1);swapped=true}
        }
        events.push({type:"sorted",i:a.length-i-1});
        if(!swapped)break;
      }
    }else if(algo==="selection"){
      for(i=0;i<a.length;i++){
        var min=i;
        for(j=i+1;j<a.length;j++){cmp(min,j);if(a[j]<a[min])min=j}
        swap(i,min);
        events.push({type:"sorted",i:i});
      }
    }else if(algo==="insertion"){
      events.push({type:"sorted",i:0});
      for(i=1;i<a.length;i++){
        var keyVal=a[i];j=i-1;
        while(j>=0){
          cmp(j,j+1);
          if(a[j]<=keyVal)break;
          write(j+1,a[j]);j--;
        }
        write(j+1,keyVal);
      }
    }else{
      (function quick(lo,hi){
        if(lo>hi)return;
        if(lo===hi){events.push({type:"sorted",i:lo});return}
        var pivot=a[hi],store=lo;
        events.push({type:"pivot",i:hi});
        for(var k=lo;k<hi;k++){
          cmp(k,hi);
          if(a[k]<pivot){swap(k,store);store++}
        }
        swap(store,hi);
        events.push({type:"sorted",i:store});
        quick(lo,store-1);quick(store+1,hi);
      })(0,a.length-1);
    }
    return events;
  }
  function run(){
    var token=++runToken;
    var events=makeEvents(),sortedSet={},idx=0;
    running=true;paused=false;comparisons=0;swaps=0;renderStats();
    $("#sortStartBtn").textContent="⏸ Jeda";
    $("#sortLive").textContent="● MENGURUTKAN";
    $("#sortStatusHud").textContent="jalan";
    $("#sortStatus").textContent=names[algo]+" sort lagi bekerja. Tonton balok kuning dan oranyenya.";
    function step(){
      if(token!==runToken)return;
      if(paused){
        $("#sortStartBtn").textContent="▶ Lanjut";
        $("#sortLive").textContent="● JEDA";
        $("#sortStatusHud").textContent="jeda";
        waitWhilePaused(token).then(function(){
          if(token!==runToken)return;
          $("#sortStartBtn").textContent="⏸ Jeda";
          $("#sortLive").textContent="● MENGURUTKAN";
          $("#sortStatusHud").textContent="jalan";
          step();
        });
        return;
      }
      if(idx>=events.length){
        running=false;
        var all={};values.forEach(function(_,i){all[i]="sorted"});
        renderBars(all);
        $("#sortStartBtn").textContent="↺ Urutkan lagi";
        $("#sortLive").textContent="● RAPI ✓";
        $("#sortStatusHud").textContent="rapi";
        $("#sortStatus").textContent="Rapi! "+names[algo]+" sort butuh "+comparisons+" perbandingan dan "+swaps+" pertukaran/geseran untuk "+count+" balok.";
        beep(100);
        return;
      }
      var ev=events[idx++],states={};
      Object.keys(sortedSet).forEach(function(k){states[k]="sorted"});
      if(ev.type==="compare"){
        comparisons++;states[ev.i]="compare";states[ev.j]="compare";
        beep(values[ev.j]);
      }else if(ev.type==="swap"){
        swaps++;values=ev.values;states[ev.i]="swap";states[ev.j]="swap";
        beep(values[ev.i]);
      }else if(ev.type==="write"){
        swaps++;values=ev.values;states[ev.i]="swap";
        beep(values[ev.i]);
      }else if(ev.type==="pivot"){
        states[ev.i]="pivot";
      }else if(ev.type==="sorted"){
        sortedSet[ev.i]=true;states[ev.i]="sorted";
      }
      renderStats();renderBars(states);
      delay().then(step);
    }
    step();
  }
  $("#sortStartBtn").addEventListener("click",function(){
    if(running){paused=!paused;return}
    run();
  });
  $("#sortShuffleBtn").addEventListener("click",shuffle);
  $("#sortSoundBtn").addEventListener("click",function(){
    soundOn=!soundOn;
    this.textContent=soundOn?"🔊 Bunyi: nyala":"🔇 Bunyi: mati";
    this.setAttribute("aria-pressed",String(soundOn));
    if(soundOn)beep(72);
  });
  $$("[data-sort-algo]").forEach(function(btn){
    btn.addEventListener("click",function(){
      algo=btn.getAttribute("data-sort-algo");
      $$("[data-sort-algo]").forEach(function(b){b.classList.toggle("active",b===btn)});
      $("#sortAlgoDesc").textContent=desc[algo];
      $("#sortAlgoHud").textContent=names[algo];
      shuffle();
    });
  });
  $("#sortCount").addEventListener("input",function(){
    count=+this.value;$("#sortCountVal").textContent=count;shuffle();
  });
  $("#sortSpeed").addEventListener("input",function(){
    speed=+this.value;$("#sortSpeedVal").textContent=speed;
  });
  window.__stopSorting=function(){
    if(running)paused=true;
  };
  shuffle();
})();
