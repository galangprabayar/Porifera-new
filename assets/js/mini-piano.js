/* Mini Piano: tuts C4-C6, Web Audio, keyboard komputer, dan contoh melodi. */

/* ================= MINI PIANO ================= */
(function(){
  var keysBox=$("#pianoKeys"),nowNote=$("#nowNote");
  if(!keysBox)return;
  var audioCtx=null,master=null,volume=.7;
  var baseOctave=4; /* C4..C6 */
  var noteNames=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
  var voices={};
  function ensureAudio(){
    if(!audioCtx){
      try{
        audioCtx=new (window.AudioContext||window.webkitAudioContext)();
        master=audioCtx.createGain();
        master.gain.value=volume;
        var comp=audioCtx.createDynamicsCompressor();
        master.connect(comp);comp.connect(audioCtx.destination);
      }catch(e){}
    }
    if(audioCtx&&audioCtx.state==="suspended")audioCtx.resume();
    return audioCtx;
  }
  function freqOf(midi){return 440*Math.pow(2,(midi-69)/12)}
  function nameOf(midi){return noteNames[midi%12]+(Math.floor(midi/12)-1)}
  function playNote(midi){
    var ctx=ensureAudio();if(!ctx)return;
    stopNote(midi,true);
    var t=ctx.currentTime,f=freqOf(midi);
    var gain=ctx.createGain();
    var filter=ctx.createBiquadFilter();
    filter.type="lowpass";filter.frequency.value=Math.min(6500,900+f*3.2);filter.Q.value=.4;
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.5,t+.006);
    gain.gain.exponentialRampToValueAtTime(.16,t+.28);
    gain.gain.exponentialRampToValueAtTime(.0001,t+2.4);
    filter.connect(gain);gain.connect(master);
    var partials=[[1,"triangle",1],[2,"sine",.42],[3,"sine",.16],[4,"sine",.06]];
    var oscs=partials.map(function(p){
      var o=ctx.createOscillator(),g=ctx.createGain();
      o.type=p[1];o.frequency.value=f*p[0];
      g.gain.value=p[2];
      o.connect(g);g.connect(filter);
      o.start(t);o.stop(t+2.5);
      return o;
    });
    voices[midi]={gain:gain,oscs:oscs};
    nowNote.textContent=nameOf(midi)+" ♪";
  }
  function stopNote(midi,instant){
    var v=voices[midi];if(!v)return;
    delete voices[midi];
    if(!audioCtx)return;
    var t=audioCtx.currentTime;
    try{
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(Math.max(v.gain.gain.value,.0001),t);
      v.gain.gain.exponentialRampToValueAtTime(.0001,t+(instant?.03:.22));
      v.oscs.forEach(function(o){try{o.stop(t+.3)}catch(e){}});
    }catch(e){}
  }
  var keyEls={};
  function buildKeys(){
    keysBox.innerHTML="";keyEls={};
    var startMidi=(baseOctave+1)*12; /* C{baseOctave} */
    var totalSemis=24; /* dua oktaf + C penutup */
    var whites=[];
    for(var i=0;i<=totalSemis;i++){
      var midi=startMidi+i;
      if(noteNames[midi%12].indexOf("#")===-1)whites.push(midi);
    }
    var whiteW=100/whites.length;
    var hintBySemi={0:"A",2:"S",4:"D",5:"F",7:"G",9:"H",11:"J",12:"K",14:"L",16:";",17:"'",19:"",21:"",23:"",24:""};
    whites.forEach(function(midi){
      var b=document.createElement("button");
      b.type="button";b.className="key-white";
      b.setAttribute("aria-label","Tuts "+nameOf(midi));
      var semi=midi-startMidi;
      b.innerHTML=(hintBySemi[semi]?"<span class='khint'>"+hintBySemi[semi]+"</span>":"")+
                  "<span class='klabel'>"+nameOf(midi)+"</span>";
      keysBox.appendChild(b);
      keyEls[midi]=b;
      bindKey(b,midi);
    });
    /* tuts hitam di atas sambungan tuts putih */
    var whiteIndex=-1;
    for(var j=0;j<=totalSemis;j++){
      var m2=startMidi+j;
      var isBlack=noteNames[m2%12].indexOf("#")>-1;
      if(!isBlack){whiteIndex++;continue}
      var bb=document.createElement("button");
      bb.type="button";bb.className="key-black";
      bb.setAttribute("aria-label","Tuts "+nameOf(m2));
      bb.style.width=(whiteW*.6)+"%";
      bb.style.left=((whiteIndex+1)*whiteW-whiteW*.3)+"%";
      bb.innerHTML="<span class='klabel'>"+nameOf(m2)+"</span>";
      keysBox.appendChild(bb);
      keyEls[m2]=bb;
      bindKey(bb,m2);
    }
    $("#octaveLabel").textContent="C"+baseOctave+" – C"+(baseOctave+2);
  }
  function pressKey(midi){
    var el=keyEls[midi];
    if(el)el.classList.add("down");
    playNote(midi);
  }
  function releaseKey(midi){
    var el=keyEls[midi];
    if(el)el.classList.remove("down");
    stopNote(midi,false);
  }
  function bindKey(el,midi){
    el.addEventListener("pointerdown",function(e){
      e.preventDefault();
      pressKey(midi);
    });
    el.addEventListener("pointerenter",function(e){
      if(e.buttons>0)pressKey(midi);
    });
    el.addEventListener("pointerup",function(){releaseKey(midi)});
    el.addEventListener("pointerleave",function(e){
      if(e.buttons>0)releaseKey(midi);
    });
    el.addEventListener("pointercancel",function(){releaseKey(midi)});
    el.addEventListener("contextmenu",function(e){e.preventDefault()});
  }
  document.addEventListener("pointerup",function(){
    Object.keys(keyEls).forEach(function(m){
      if(keyEls[m].classList.contains("down"))releaseKey(parseInt(m,10));
    });
  });
  /* keyboard komputer */
  var keyMap={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12,o:13,l:14,p:15,";":16,"'":17};
  var heldKeys={};
  document.addEventListener("keydown",function(e){
    if(window.__currentView&&window.__currentView()!=="view-mini-piano")return;
    if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
    var semi=keyMap[e.key.toLowerCase()];
    if(semi===undefined)return;
    var midi=(baseOctave+1)*12+semi;
    if(heldKeys[e.key.toLowerCase()])return;
    heldKeys[e.key.toLowerCase()]=midi;
    pressKey(midi);
  });
  document.addEventListener("keyup",function(e){
    var midi=heldKeys[e.key.toLowerCase()];
    if(midi===undefined)return;
    delete heldKeys[e.key.toLowerCase()];
    releaseKey(midi);
  });
  /* kontrol */
  $("#octDown").addEventListener("click",function(){
    if(baseOctave>2){baseOctave--;buildKeys()}
  });
  $("#octUp").addEventListener("click",function(){
    if(baseOctave<6){baseOctave++;buildKeys()}
  });
  $("#labelToggle").addEventListener("click",function(){
    var hidden=keysBox.classList.toggle("hide-labels");
    this.textContent=hidden?"Label nada: mati":"Label nada: nyala";
    this.setAttribute("aria-pressed",String(!hidden));
  });
  $("#volSlider").addEventListener("input",function(){
    volume=this.value/100;
    if(master)master.gain.value=volume;
  });
  /* contoh melodi: Twinkle Twinkle Little Star (nada relatif dari C tengah) */
  var demoTimer=null;
  $("#demoBtn").addEventListener("click",function(){
    ensureAudio();
    if(demoTimer){clearTimeout(demoTimer);demoTimer=null;this.textContent="▶ Putar contoh melodi";return}
    var btn=this;
    btn.textContent="■ Berhenti";
    var seq=[[0,1],[0,1],[7,1],[7,1],[9,1],[9,1],[7,2],[5,1],[5,1],[4,1],[4,1],[2,1],[2,1],[0,2],
             [7,1],[7,1],[5,1],[5,1],[4,1],[4,1],[2,2],[7,1],[7,1],[5,1],[5,1],[4,1],[4,1],[2,2],
             [0,1],[0,1],[7,1],[7,1],[9,1],[9,1],[7,2],[5,1],[5,1],[4,1],[4,1],[2,1],[2,1],[0,2]];
    var beat=420,idx=0;
    function step(){
      if(idx>=seq.length){demoTimer=null;btn.textContent="▶ Putar contoh melodi";return}
      var semi=seq[idx][0],len=seq[idx][1];
      var midi=(baseOctave+1)*12+12+semi; /* mulai dari C oktaf atas biar cerah */
      pressKey(midi);
      setTimeout(function(){releaseKey(midi)},beat*len*.92);
      idx++;
      demoTimer=setTimeout(step,beat*len);
    }
    step();
  });
  buildKeys();
})();
