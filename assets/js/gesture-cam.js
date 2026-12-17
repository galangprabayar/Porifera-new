/* Gesture Cam — logika halaman project ini. */

/* ================= GESTURE CAM ================= */
(function(){
  var stage=$("#gestureStage"),video=$("#gestureVideo"),
      drawCanvas=$("#gestureDraw"),handCanvas=$("#gestureHand"),
      empty=$("#gestureEmpty"),statusEl=$("#gestureStatus"),hintEl=$("#gestureHint"),
      startBtn=$("#gestureStartBtn"),stopBtn=$("#gestureStopBtn"),fallbackBtn=$("#gestureFallbackBtn");
  if(!stage)return;
  var dctx=drawCanvas.getContext("2d"),hctx=handCanvas.getContext("2d");
  var stream=null,hands=null,handsLoading=null,running=false,sending=false,mode=null;
  var color="#ffc700",brush=9,drawMode="pinch",lastPoint=null,pointerDown=false,lastHandSeen=0;
  var HAND_CONNECTIONS=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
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
  function resizeCanvases(){
    var rect=stage.getBoundingClientRect();
    if(rect.width<10)return;
    var dpr=Math.min(window.devicePixelRatio||1,2);
    var w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
    if(drawCanvas.width===w&&drawCanvas.height===h)return;
    var copy=document.createElement("canvas");
    copy.width=drawCanvas.width;copy.height=drawCanvas.height;
    if(copy.width)copy.getContext("2d").drawImage(drawCanvas,0,0);
    [drawCanvas,handCanvas].forEach(function(c){c.width=w;c.height=h});
    if(copy.width)dctx.drawImage(copy,0,0,w,h);
    dctx.lineCap="round";dctx.lineJoin="round";
  }
  window.addEventListener("resize",function(){setTimeout(resizeCanvases,80)});
  function strokeTo(point){
    var dpr=Math.min(window.devicePixelRatio||1,2);
    dctx.strokeStyle=color;dctx.fillStyle=color;
    dctx.lineWidth=brush*dpr;dctx.lineCap="round";dctx.lineJoin="round";
    if(!lastPoint){
      dctx.beginPath();dctx.arc(point.x,point.y,brush*dpr/2,0,Math.PI*2);dctx.fill();
    }else{
      dctx.beginPath();dctx.moveTo(lastPoint.x,lastPoint.y);dctx.lineTo(point.x,point.y);dctx.stroke();
    }
    lastPoint=point;
  }
  function drawHand(landmarks){
    hctx.clearRect(0,0,handCanvas.width,handCanvas.height);
    if(!landmarks)return;
    var pts=landmarks.map(function(p){return{x:(1-p.x)*handCanvas.width,y:p.y*handCanvas.height}});
    hctx.strokeStyle="rgba(127,212,247,.9)";
    hctx.lineWidth=Math.max(2,handCanvas.width/320);
    HAND_CONNECTIONS.forEach(function(pair){
      hctx.beginPath();hctx.moveTo(pts[pair[0]].x,pts[pair[0]].y);hctx.lineTo(pts[pair[1]].x,pts[pair[1]].y);hctx.stroke();
    });
    pts.forEach(function(p,i){
      hctx.beginPath();
      hctx.arc(p.x,p.y,i===8?Math.max(7,handCanvas.width/90):Math.max(3,handCanvas.width/220),0,Math.PI*2);
      hctx.fillStyle=i===8?color:"#ffffff";hctx.fill();
      hctx.strokeStyle="#16150f";hctx.lineWidth=2;hctx.stroke();
    });
  }
  function onResults(results){
    if(mode!=="camera")return;
    resizeCanvases();
    var landmarks=results&&results.multiHandLandmarks&&results.multiHandLandmarks[0];
    if(!landmarks){
      drawHand(null);lastPoint=null;
      if(Date.now()-lastHandSeen>900){
        setStatus("LIVE — TUNJUKKAN TANGANMU",true);
        hintEl.textContent="Kamera nyala, tapi tanganmu belum kelihatan. Angkat satu tangan ke depan kamera ya.";
      }
      return;
    }
    lastHandSeen=Date.now();
    drawHand(landmarks);
    var index=landmarks[8],thumb=landmarks[4];
    var pinchDist=Math.hypot(index.x-thumb.x,index.y-thumb.y);
    var drawing=drawMode==="always"||pinchDist<0.055;
    var point={x:(1-index.x)*drawCanvas.width,y:index.y*drawCanvas.height};
    if(drawing){
      strokeTo(point);
      setStatus("LIVE — MENGGAMBAR",true);
      hintEl.textContent=drawMode==="pinch"?"Cubitan terdeteksi, coretannya jalan. Lepaskan cubitan untuk berhenti.":"Ujung telunjukmu lagi jadi kuas. Gerakkan pelan-pelan ya.";
    }else{
      lastPoint=null;
      setStatus("LIVE — TANGAN TERLACAK",true);
      hintEl.textContent="Tanganmu terlacak. Cubit telunjuk dan ibu jari untuk mulai menggambar.";
    }
  }
  function ensureHands(){
    if(hands)return Promise.resolve(hands);
    if(handsLoading)return handsLoading;
    setStatus("MEMUAT MODEL TANGAN…",false);
    handsLoading=loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js")
      .then(function(){
        hands=new window.Hands({locateFile:function(file){
          return "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/"+file;
        }});
        hands.setOptions({maxNumHands:1,modelComplexity:1,minDetectionConfidence:.6,minTrackingConfidence:.6});
        hands.onResults(onResults);
        return hands;
      });
    handsLoading.catch(function(){handsLoading=null});
    return handsLoading;
  }
  function sendLoop(){
    if(!running||mode!=="camera")return;
    if(video.readyState>=2&&hands&&!sending){
      sending=true;
      hands.send({image:video}).then(function(){
        sending=false;requestAnimationFrame(sendLoop);
      }).catch(function(){
        sending=false;setTimeout(sendLoop,350);
      });
    }else{
      requestAnimationFrame(sendLoop);
    }
  }
  function enableFallback(message){
    stopCamera(true);
    mode="fallback";lastPoint=null;
    stage.classList.add("fallback");
    empty.style.display="none";
    video.style.display="none";
    startBtn.classList.remove("hidden");
    stopBtn.classList.add("hidden");
    resizeCanvases();
    setStatus("MODE TANPA KAMERA",false);
    hintEl.textContent=message||"Mode tanpa kamera aktif. Gambar langsung di kotak ini pakai mouse atau sentuhan — jujur-jujuran, ini bukan pelacakan tangan.";
  }
  function stopCamera(silent){
    running=false;lastPoint=null;
    if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}
    video.srcObject=null;video.style.display="none";
    hctx.clearRect(0,0,handCanvas.width,handCanvas.height);
    if(mode==="camera"){
      mode=null;empty.style.display="grid";
      startBtn.classList.remove("hidden");stopBtn.classList.add("hidden");
      if(!silent)setStatus("KAMERA MATI",false);
    }
  }
  window.__stopGesture=function(){stopCamera(true)};
  video.addEventListener("loadedmetadata",function(){
    if(video.videoWidth&&video.videoHeight){
      stage.style.aspectRatio=video.videoWidth+" / "+video.videoHeight;
      stage.style.maxWidth="calc(74vh * "+(video.videoWidth/video.videoHeight)+")";
      setTimeout(resizeCanvases,60);
    }
  });
  startBtn.addEventListener("click",function(){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
      enableFallback("Browser ini tidak mendukung akses kamera, jadi Gesture Cam masuk mode tanpa kamera. Corat-coret pakai mouse atau sentuhan tetap bisa.");
      return;
    }
    startBtn.disabled=true;
    ensureHands().then(function(){
      setStatus("MINTA IZIN KAMERA…",false);
      return navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});
    }).then(function(s){
      stream=s;mode="camera";running=true;lastHandSeen=Date.now();
      stage.classList.remove("fallback");
      video.srcObject=s;video.style.display="block";empty.style.display="none";
      startBtn.classList.add("hidden");stopBtn.classList.remove("hidden");
      setStatus("LIVE — TUNJUKKAN TANGANMU",true);
      hintEl.textContent="Kamera nyala dan diproses lokal. Angkat tanganmu, lalu cubit untuk menggambar.";
      return video.play();
    }).then(function(){
      resizeCanvases();sendLoop();
    }).catch(function(err){
      stopCamera(true);
      if(err&&(err.name==="NotAllowedError"||err.name==="SecurityError")){
        enableFallback("Izin kamera ditolak, jadi pelacakan tangan belum bisa jalan. Nggak apa-apa — mode tanpa kamera ini tetap bisa buat corat-coret pakai mouse atau sentuhan.");
      }else if(err&&err.name==="NotFoundError"){
        enableFallback("Tidak ada kamera yang terdeteksi di perangkat ini. Mode tanpa kamera aktif, gambar pakai mouse atau sentuhan ya.");
      }else{
        enableFallback("Model pelacakan tangan gagal dimuat (mungkin koneksi lagi lambat). Sementara ini mode tanpa kamera dulu ya.");
      }
    }).then(function(){startBtn.disabled=false});
  });
  stopBtn.addEventListener("click",function(){
    stopCamera(false);
    hintEl.textContent="Kamera dimatikan. Videomu tadi diproses lokal dan tidak pernah meninggalkan perangkat ini.";
  });
  fallbackBtn.addEventListener("click",function(){enableFallback()});
  $("#gestureClearBtn").addEventListener("click",function(){
    resizeCanvases();
    dctx.clearRect(0,0,drawCanvas.width,drawCanvas.height);
    lastPoint=null;
    hintEl.textContent="Coretan dibersihkan. Kanvasnya siap buat karya berikutnya.";
  });
  $("#gestureSaveBtn").addEventListener("click",function(){
    resizeCanvases();
    var out=document.createElement("canvas");
    out.width=drawCanvas.width;out.height=drawCanvas.height;
    var octx=out.getContext("2d");
    octx.fillStyle="#10142e";octx.fillRect(0,0,out.width,out.height);
    octx.drawImage(drawCanvas,0,0);
    var a=document.createElement("a");
    a.href=out.toDataURL("image/png");
    a.download="coretan-gesture-cam.png";
    document.body.appendChild(a);a.click();a.remove();
  });
  $$("[data-gesture-color]").forEach(function(btn){
    btn.addEventListener("click",function(){
      color=btn.getAttribute("data-gesture-color");
      $$("[data-gesture-color]").forEach(function(b){b.classList.toggle("active",b===btn)});
    });
  });
  $("#gestureBrush").addEventListener("input",function(){brush=+this.value});
  $$("[data-gesture-mode]").forEach(function(btn){
    btn.addEventListener("click",function(){
      drawMode=btn.getAttribute("data-gesture-mode");lastPoint=null;
      $$("[data-gesture-mode]").forEach(function(b){b.classList.toggle("active",b===btn)});
      hintEl.textContent=drawMode==="pinch"?"Mode cubit aktif: cubit telunjuk dan ibu jari untuk menggambar.":"Mode selalu menggambar aktif: ujung telunjukmu jadi kuas terus-menerus.";
    });
  });
  function pointerPoint(e){
    var rect=drawCanvas.getBoundingClientRect();
    return{x:(e.clientX-rect.left)/rect.width*drawCanvas.width,y:(e.clientY-rect.top)/rect.height*drawCanvas.height};
  }
  drawCanvas.addEventListener("pointerdown",function(e){
    if(mode!=="fallback")return;
    e.preventDefault();resizeCanvases();
    pointerDown=true;lastPoint=null;
    drawCanvas.setPointerCapture(e.pointerId);
    strokeTo(pointerPoint(e));
  });
  drawCanvas.addEventListener("pointermove",function(e){
    if(mode!=="fallback"||!pointerDown)return;
    strokeTo(pointerPoint(e));
  });
  ["pointerup","pointercancel"].forEach(function(ev){
    drawCanvas.addEventListener(ev,function(){pointerDown=false;lastPoint=null});
  });
  setTimeout(resizeCanvases,120);
})();
