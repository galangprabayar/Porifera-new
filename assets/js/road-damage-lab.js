/* Road Damage Lab (Simulasi) — logika halaman project ini. */

/* ================= ROAD DAMAGE LAB (SIMULASI) ================= */
(function(){
  var stage=$("#roadStage"),boxesEl=$("#roadBoxes"),listEl=$("#roadList");
  if(!stage)return;
  var loss="baseline",threshold=.5,selectedId=null,photoURL=null;
  var classInfo={
    D00:"D00 — retak memanjang (longitudinal crack)",
    D10:"D10 — retak melintang (transverse crack)",
    D20:"D20 — retak kulit buaya (alligator crack)",
    D40:"D40 — lubang jalan (pothole)"
  };
  var lossDesc={
    baseline:"Baseline adalah skenario pembanding dengan loss bawaan arsitektur. Di lab ini, profil kotaknya dibuat sebagai ilustrasi.",
    inner:"Inner-IoU menghitung IoU pada kotak bantu yang diperkecil atau diperbesar untuk membantu regresi kotak. Profil simulasi ini menggeser kotak dan confidence-nya sedikit.",
    nwd:"NWD Loss memodelkan kotak sebagai distribusi Gaussian, gagasan yang menarik untuk objek kecil. Profil simulasi ini mengubah sensitivitas kotak kecilnya.",
    piou:"PIoU Loss memberi penalti berdasarkan kualitas anchor dan jarak sudut kotak. Profil simulasi ini membuat kotaknya terlihat lebih rapat."
  };
  /* Angka dan posisi berikut murni ilustrasi antarmuka, bukan hasil model. */
  var detections=[
    {id:"d20-a",cls:"D20",x:23,y:43,w:19,h:17,conf:{baseline:.82,inner:.86,nwd:.80,piou:.88},shift:{baseline:[0,0,0,0],inner:[-.6,-.4,1.2,.8],nwd:[.8,.5,-1.4,-1],piou:[-1,-.7,2,1.4]}},
    {id:"d40-a",cls:"D40",x:57,y:69,w:23,h:20,conf:{baseline:.91,inner:.93,nwd:.89,piou:.94},shift:{baseline:[0,0,0,0],inner:[-.5,-.5,1,1],nwd:[.7,.4,-1.2,-.8],piou:[-1.2,-.8,2.4,1.6]}},
    {id:"d00-a",cls:"D00",x:29,y:72,w:24,h:13,conf:{baseline:.76,inner:.81,nwd:.73,piou:.84},shift:{baseline:[0,0,0,0],inner:[-.7,-.3,1.4,.6],nwd:[.9,.6,-1.6,-1],piou:[-1,-.6,2,1.2]}},
    {id:"d10-a",cls:"D10",x:41,y:34,w:15,h:10,conf:{baseline:.68,inner:.72,nwd:.75,piou:.74},shift:{baseline:[0,0,0,0],inner:[-.5,-.4,1,.8],nwd:[-1,-.6,2,1.2],piou:[-.8,-.5,1.6,1]}},
    {id:"d10-b",cls:"D10",x:61,y:52,w:17,h:14,conf:{baseline:.63,inner:.67,nwd:.70,piou:.69},shift:{baseline:[0,0,0,0],inner:[-.6,-.4,1.2,.8],nwd:[-1,-.6,2,1.2],piou:[-.8,-.5,1.6,1]}},
    {id:"d00-b",cls:"D00",x:63,y:37,w:11,h:8,conf:{baseline:.47,inner:.52,nwd:.58,piou:.55},shift:{baseline:[0,0,0,0],inner:[-.5,-.4,1,.8],nwd:[-1.2,-.7,2.4,1.4],piou:[-.8,-.5,1.6,1]}}
  ];
  function confOf(d){return d.conf[loss]}
  function selectDetection(d){
    selectedId=d.id;
    $("#roadDetail").textContent=classInfo[d.cls]+" · confidence simulasi "+confOf(d).toFixed(2)+" pada profil "+loss+".";
    render(false);
  }
  function render(pop){
    boxesEl.innerHTML="";listEl.innerHTML="";
    var shown=detections.filter(function(d){return confOf(d)>=threshold});
    detections.forEach(function(d,i){
      var s=d.shift[loss],conf=confOf(d),visible=conf>=threshold;
      var b=document.createElement("button");
      b.type="button";
      b.className="road-box"+(d.cls==="D40"?" warn":"")+(visible?"":" filtered")+(selectedId===d.id?" selected":"")+(pop&&visible?" pop":"");
      b.style.left=(d.x+s[0])+"%";b.style.top=(d.y+s[1])+"%";
      b.style.width=(d.w+s[2])+"%";b.style.height=(d.h+s[3])+"%";
      b.style.animationDelay=(i*90)+"ms";
      b.setAttribute("aria-label",classInfo[d.cls]+", confidence simulasi "+conf.toFixed(2));
      b.innerHTML="<small>"+d.cls+" "+conf.toFixed(2)+"</small>";
      b.addEventListener("click",function(){selectDetection(d)});
      boxesEl.appendChild(b);
    });
    shown.forEach(function(d){
      var chip=document.createElement("button");
      chip.type="button";
      chip.className="detect-chip"+(selectedId===d.id?" selected":"");
      chip.innerHTML=d.cls+" <b>"+confOf(d).toFixed(2)+"</b>";
      chip.addEventListener("click",function(){selectDetection(d)});
      listEl.appendChild(chip);
    });
    if(!shown.length){
      listEl.innerHTML="<span class='note'>Tidak ada kotak di atas ambang confidence ini. Turunkan slidernya sedikit.</span>";
    }
    $("#roadShownStat").textContent=shown.length+" / "+detections.length;
    $("#roadAvgStat").textContent=shown.length?
      (shown.reduce(function(sum,d){return sum+confOf(d)},0)/shown.length).toFixed(2):"—";
  }
  function scan(){
    var line=$("#roadScan");
    line.classList.remove("run");void line.offsetWidth;line.classList.add("run");
    render(true);
    $("#roadStatus").innerHTML="<i></i>SIMULASI SELESAI — "+detections.filter(function(d){return confOf(d)>=threshold}).length+" KOTAK TAMPIL";
  }
  $$("[data-road-loss]").forEach(function(btn){
    btn.addEventListener("click",function(){
      loss=btn.getAttribute("data-road-loss");
      $$("[data-road-loss]").forEach(function(b){b.classList.toggle("active",b===btn)});
      $("#roadLossDesc").textContent=lossDesc[loss];
      scan();
    });
  });
  $("#roadConf").addEventListener("input",function(){
    threshold=+this.value/100;
    $("#roadConfVal").textContent=threshold.toFixed(2);
    render(false);
  });
  $("#roadScanBtn").addEventListener("click",scan);
  $("#roadPhotoInput").addEventListener("change",function(){
    var file=this.files&&this.files[0];
    this.value="";
    if(!file)return;
    if(photoURL)URL.revokeObjectURL(photoURL);
    photoURL=URL.createObjectURL(file);
    var img=$("#roadPhoto");
    img.src=photoURL;img.style.display="block";
    $("#roadExample").style.display="none";
    $("#roadStatus").innerHTML="<i></i>FOTOMU — SIMULASI VISUAL";
    $("#roadDetail").textContent="Foto diterima dan hanya ditampilkan lokal. Kotak di atasnya tetap ilustrasi posisi, bukan deteksi asli dari foto ini.";
    scan();
  });
  $("#roadExampleBtn").addEventListener("click",function(){
    $("#roadPhoto").style.display="none";
    $("#roadExample").style.display="block";
    $("#roadStatus").innerHTML="<i></i>CONTOH BAWAAN";
    $("#roadDetail").textContent="Klik kotak atau chip untuk melihat kelas kerusakannya.";
    scan();
  });
  render(false);
})();
