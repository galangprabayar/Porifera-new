/* Vision Cam: deteksi objek real-time dari kamera / unggahan foto (COCO-SSD, diproses lokal). */

/* ================= VISION CAM ================= */
(function(){
  var video=$("#visionVideo"),photo=$("#visionPhoto"),canvas=$("#visionCanvas"),
      empty=$("#visionEmpty"),statusEl=$("#visionStatus"),
      startBtn=$("#camStartBtn"),stopBtn=$("#camStopBtn"),
      listEl=$("#detectList"),hintEl=$("#visionHint");
  if(!video)return;
  var ctx=canvas.getContext("2d");
  var model=null,modelLoading=null,stream=null,running=false,mode=null,photoURL=null;
  var labelsID={
    person:"orang",bicycle:"sepeda",car:"mobil",motorcycle:"motor",airplane:"pesawat",bus:"bus",
    train:"kereta",truck:"truk",boat:"perahu","traffic light":"lampu lalu lintas","fire hydrant":"hidran",
    "stop sign":"rambu stop","parking meter":"meteran parkir",bench:"bangku",bird:"burung",cat:"kucing",
    dog:"anjing",horse:"kuda",sheep:"domba",cow:"sapi",elephant:"gajah",bear:"beruang",zebra:"zebra",
    giraffe:"jerapah",backpack:"tas ransel",umbrella:"payung",handbag:"tas tangan",tie:"dasi",
    suitcase:"koper",frisbee:"frisbee",skis:"ski",snowboard:"snowboard","sports ball":"bola olahraga",
    kite:"layang-layang","baseball bat":"tongkat bisbol","baseball glove":"sarung bisbol",skateboard:"skateboard",
    surfboard:"papan selancar","tennis racket":"raket tenis",bottle:"botol","wine glass":"gelas anggur",
    cup:"cangkir",fork:"garpu",knife:"pisau",spoon:"sendok",bowl:"mangkuk",banana:"pisang",apple:"apel",
    sandwich:"sandwich",orange:"jeruk",broccoli:"brokoli",carrot:"wortel","hot dog":"hot dog",pizza:"pizza",
    donut:"donat",cake:"kue",chair:"kursi",couch:"sofa","potted plant":"tanaman pot",bed:"tempat tidur",
    "dining table":"meja makan",toilet:"toilet",tv:"televisi",laptop:"laptop",mouse:"mouse komputer",
    remote:"remote",keyboard:"keyboard","cell phone":"ponsel",microwave:"microwave",oven:"oven",
    toaster:"pemanggang roti",sink:"wastafel",refrigerator:"kulkas",book:"buku",clock:"jam",
    vase:"vas bunga",scissors:"gunting","teddy bear":"boneka beruang","hair drier":"pengering rambut",
    toothbrush:"sikat gigi"
  };
  var boxColors=["#a8d92e","#ffc700","#ff9ec4","#7fd4f7","#ff8a5c","#c4a8ff"];
  function fitStage(w,h){
    if(!w||!h)return;
    var stage=$("#visionStage"),ratio=w/h;
    stage.style.aspectRatio=w+" / "+h;
    stage.style.maxWidth="calc(72vh * "+ratio+")";
  }
  video.addEventListener("loadedmetadata",function(){fitStage(video.videoWidth,video.videoHeight)});
  function setStatus(text,on){
    statusEl.innerHTML="<i></i>"+text;
    statusEl.classList.toggle("on",!!on);
  }
  function loadScript(src){
    return new Promise(function(resolve,reject){
      var s=document.createElement("script");
      s.src=src;s.onload=resolve;
      s.onerror=function(){reject(new Error("gagal memuat "+src))};
      document.head.appendChild(s);
    });
  }
  function ensureModel(){
    if(model)return Promise.resolve(model);
    if(modelLoading)return modelLoading;
    setStatus("MEMUAT MODEL AI…",false);
    modelLoading=loadScript("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.17.0/dist/tf.min.js")
      .then(function(){return loadScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js")})
      .then(function(){return window.cocoSsd.load({base:"lite_mobilenet_v2"})})
      .then(function(m){model=m;return m});
    modelLoading.catch(function(){modelLoading=null});
    return modelLoading;
  }
  function drawPredictions(preds,w,h){
    canvas.width=w;canvas.height=h;
    ctx.clearRect(0,0,w,h);
    var lw=Math.max(3,Math.round(w/220));
    ctx.lineWidth=lw;
    ctx.font="700 "+Math.max(15,Math.round(w/34))+"px 'IBM Plex Mono',monospace";
    preds.forEach(function(p,i){
      var color=boxColors[i%boxColors.length];
      var x=p.bbox[0],y=p.bbox[1],bw=p.bbox[2],bh=p.bbox[3];
      var name=labelsID[p.class]||p.class;
      var label=name+" "+Math.round(p.score*100)+"%";
      ctx.strokeStyle=color;
      ctx.strokeRect(x,y,bw,bh);
      var tw=ctx.measureText(label).width+16;
      var th=Math.max(24,Math.round(w/26));
      var ly=Math.max(0,y-th);
      ctx.fillStyle=color;
      ctx.fillRect(x-lw/2,ly,tw,th);
      ctx.fillStyle="#16150f";
      ctx.fillText(label,x+8,ly+th-7);
    });
    /* daftar chip */
    var counts={};
    preds.forEach(function(p){
      var name=labelsID[p.class]||p.class;
      if(!counts[name])counts[name]={n:0,best:0};
      counts[name].n++;
      counts[name].best=Math.max(counts[name].best,p.score);
    });
    var names=Object.keys(counts);
    listEl.innerHTML="";
    names.forEach(function(name){
      var chip=document.createElement("span");
      chip.className="detect-chip";
      chip.innerHTML=name+(counts[name].n>1?" ×"+counts[name].n:"")+" <b>"+Math.round(counts[name].best*100)+"%</b>";
      listEl.appendChild(chip);
    });
    hintEl.textContent=preds.length?
      "AI lagi melihat "+preds.length+" benda. Gerakkan kameranya pelan-pelan, kotaknya ngikutin kok.":
      "Belum ada benda yang dikenali. Coba arahkan ke orang, botol, kursi, atau hewan peliharaanmu.";
  }
  function detectLoop(){
    if(!running||mode!=="camera")return;
    if(video.readyState>=2&&model){
      model.detect(video).then(function(preds){
        if(running&&mode==="camera")drawPredictions(preds,video.videoWidth,video.videoHeight);
        setTimeout(detectLoop,90);
      }).catch(function(){setTimeout(detectLoop,400)});
    }else{
      setTimeout(detectLoop,200);
    }
  }
  function stopCamera(silent){
    running=false;
    if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}
    video.srcObject=null;
    video.style.display="none";
    if(mode==="camera"){
      mode=null;
      empty.style.display="grid";
      startBtn.classList.remove("hidden");
      stopBtn.classList.add("hidden");
      ctx.clearRect(0,0,canvas.width,canvas.height);
      listEl.innerHTML="";
      if(!silent)setStatus("KAMERA MATI",false);
    }
  }
  window.__stopVision=function(){stopCamera(true)};
  startBtn.addEventListener("click",function(){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
      setStatus("KAMERA TIDAK DIDUKUNG",false);
      hintEl.textContent="Browser ini tidak mendukung akses kamera. Coba unggah foto saja ya.";
      return;
    }
    startBtn.disabled=true;
    ensureModel().then(function(){
      setStatus("MINTA IZIN KAMERA…",false);
      return navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});
    }).then(function(s){
      stream=s;mode="camera";running=true;
      photo.style.display="none";
      video.srcObject=s;
      video.style.display="block";
      empty.style.display="none";
      startBtn.classList.add("hidden");
      stopBtn.classList.remove("hidden");
      setStatus("LIVE — DETEKSI REAL-TIME",true);
      hintEl.textContent="Kamera nyala! Arahkan ke benda-benda di sekitarmu.";
      return video.play();
    }).then(function(){
      detectLoop();
    }).catch(function(err){
      startBtn.disabled=false;
      stopCamera(true);
      if(err&&(err.name==="NotAllowedError"||err.name==="SecurityError")){
        setStatus("IZIN KAMERA DITOLAK",false);
        hintEl.textContent="Izin kamera ditolak, jadi Vision Cam belum bisa jalan. Kalau berubah pikiran, izinkan lewat pengaturan browser lalu coba lagi — atau unggah foto saja.";
      }else if(err&&err.name==="NotFoundError"){
        setStatus("KAMERA TIDAK DITEMUKAN",false);
        hintEl.textContent="Tidak ada kamera yang terdeteksi di perangkat ini. Unggah foto tetap bisa kok.";
      }else{
        setStatus("GAGAL MEMUAT MODEL",false);
        hintEl.textContent="Model AI-nya gagal dimuat (mungkin koneksi lagi lambat). Coba lagi sebentar lagi ya.";
      }
    }).then(function(){startBtn.disabled=false});
  });
  stopBtn.addEventListener("click",function(){
    stopCamera(false);
    hintEl.textContent="Kamera dimatikan. Terima kasih sudah mencoba — videomu tadi tidak pernah meninggalkan perangkat ini.";
  });
  $("#photoInput").addEventListener("change",function(){
    var file=this.files&&this.files[0];
    this.value="";
    if(!file)return;
    stopCamera(true);
    mode="photo";
    if(photoURL)URL.revokeObjectURL(photoURL);
    photoURL=URL.createObjectURL(file);
    photo.src=photoURL;
    photo.style.display="block";
    empty.style.display="none";
    setStatus("MEMUAT MODEL AI…",false);
    hintEl.textContent="Foto diterima. AI lagi mengamati…";
    ensureModel().then(function(){
      return new Promise(function(resolve){
        if(photo.complete&&photo.naturalWidth)resolve();
        else photo.onload=resolve;
      });
    }).then(function(){
      fitStage(photo.naturalWidth,photo.naturalHeight);
      return model.detect(photo);
    }).then(function(preds){
      if(mode!=="photo")return;
      drawPredictions(preds,photo.naturalWidth,photo.naturalHeight);
      setStatus("FOTO — "+preds.length+" BENDA TERDETEKSI",false);
      if(preds.length)hintEl.textContent="Dari fotomu, AI menemukan "+preds.length+" benda. Kotaknya ada di atas foto.";
    }).catch(function(){
      setStatus("GAGAL MEMUAT MODEL",false);
      hintEl.textContent="Model AI-nya gagal dimuat (mungkin koneksi lagi lambat). Coba lagi sebentar lagi ya.";
    });
  });
})();
