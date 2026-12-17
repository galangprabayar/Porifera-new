/* Neon Lane: game runner 3D memakai Three.js. */

(function(){
"use strict";
var $=function(s){return document.querySelector(s)};
if(typeof THREE==="undefined"){
  var t=$("#gameCardText");if(t)t.textContent="Mesin 3D gagal dimuat di browser ini. Coba muat ulang halamannya ya.";
  return;
}
function makeRenderer(stage){
  var r=new THREE.WebGLRenderer({antialias:true});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
  r.outputEncoding=THREE.sRGBEncoding;
  r.domElement.style.position="absolute";r.domElement.style.inset="0";
  r.domElement.style.touchAction="pan-y";
  stage.insertBefore(r.domElement,stage.firstChild);
  return r;
}
function fit(renderer,camera,stage){
  var w=stage.clientWidth||800,h=stage.clientHeight||420;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();
}
function watchVisibility(stage,cb){
  var visible=true;
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(en){visible=en[0].isIntersecting;cb(visible)},{threshold:.04}).observe(stage);
  }
  return function(){return visible};
}

/* ================= GAME: NEON LANE ================= */
(function(){
  var stage=$("#gameStage");
  var renderer=makeRenderer(stage);
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x10142e);
  scene.fog=new THREE.Fog(0x10142e,26,78);
  var camera=new THREE.PerspectiveCamera(62,1.6,.1,160);
  camera.position.set(0,5.4,9.2);camera.lookAt(0,1.1,-7);

  scene.add(new THREE.HemisphereLight(0xbfc8ff,0x1a1c33,.85));
  var sun=new THREE.DirectionalLight(0xffffff,1.05);
  sun.position.set(6,12,6);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.camera.left=-12;sun.shadow.camera.right=12;sun.shadow.camera.top=14;sun.shadow.camera.bottom=-14;
  scene.add(sun);
  var glow=new THREE.PointLight(0xff4a1c,1.1,26);glow.position.set(0,4,3);scene.add(glow);

  function mat(c,r,e){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?.55:r,metalness:.05,emissive:e||0x000000,emissiveIntensity:e?.55:0})}
  /* ground + track */
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(90,120),mat(0x141736,.95));
  ground.rotation.x=-Math.PI/2;ground.position.z=-34;ground.receiveShadow=true;scene.add(ground);
  var track=new THREE.Mesh(new THREE.PlaneGeometry(8.6,120),mat(0x252a57,.8));
  track.rotation.x=-Math.PI/2;track.position.set(0,.02,-34);track.receiveShadow=true;scene.add(track);
  [-4.45,4.45].forEach(function(x){
    var rail=new THREE.Mesh(new THREE.BoxGeometry(.28,.34,120),mat(0x2438ff,.3,0x2438ff));
    rail.position.set(x,.18,-34);scene.add(rail);
  });
  /* lane dashes */
  var dashes=[];
  [-1.13,1.13].forEach(function(x){
    for(var i=0;i<22;i++){
      var d=new THREE.Mesh(new THREE.BoxGeometry(.15,.04,1.7),mat(0xffd23d,.4,0x8a6a00));
      d.position.set(x,.05,8-i*4.4);scene.add(d);dashes.push(d);
    }
  });
  /* buildings */
  var buildings=[];
  var bColors=[0x2b3170,0x3a2b63,0x1f4d5a,0x54304e,0x2e4a7a];
  for(var bi=0;bi<34;bi++){
    var side=bi%2?1:-1,h=3+Math.random()*8;
    var b=new THREE.Mesh(new THREE.BoxGeometry(2.6+Math.random()*2,h,2.6+Math.random()*2),
      mat(bColors[bi%bColors.length],.85));
    b.position.set(side*(8.5+Math.random()*5),h/2,10-Math.floor(bi/2)*5.6-Math.random()*2);
    scene.add(b);buildings.push(b);
    var win=new THREE.Mesh(new THREE.BoxGeometry(.12,h*.72,1.4),mat(0xffd23d,.3,0xffc700));
    win.position.set(side>0?-1.35:1.35,0,0);b.add(win);
  }
  /* stars */
  var starGeo=new THREE.BufferGeometry(),starPos=[];
  for(var si=0;si<260;si++){starPos.push((Math.random()-.5)*110,9+Math.random()*26,-20-Math.random()*55)}
  starGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
  var cv=document.createElement("canvas");cv.width=cv.height=64;
  var cx=cv.getContext("2d"),grad=cx.createRadialGradient(32,32,2,32,32,30);
  grad.addColorStop(0,"rgba(255,255,255,1)");grad.addColorStop(1,"rgba(255,255,255,0)");
  cx.fillStyle=grad;cx.fillRect(0,0,64,64);
  var stars=new THREE.Points(starGeo,new THREE.PointsMaterial({size:.55,map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));
  scene.add(stars);
  var moon=new THREE.Mesh(new THREE.SphereGeometry(2.4,24,24),mat(0xfff3c4,.6,0xaa8a2a));
  moon.position.set(-15,15,-52);scene.add(moon);

  /* player */
  var player=new THREE.Group();
  var body=new THREE.Mesh(new THREE.BoxGeometry(.98,.98,.98),mat(0xff4a1c,.38));
  body.castShadow=true;player.add(body);
  var face=new THREE.Mesh(new THREE.BoxGeometry(.8,.52,.06),mat(0xfff6e8,.5));
  face.position.set(0,.08,.5);player.add(face);
  [-.19,.19].forEach(function(x){
    var eye=new THREE.Mesh(new THREE.SphereGeometry(.085,14,14),mat(0x16150f,.3));
    eye.position.set(x,.16,.55);player.add(eye);
  });
  var mouth=new THREE.Mesh(new THREE.BoxGeometry(.3,.06,.04),mat(0x16150f,.3));
  mouth.position.set(0,-.08,.55);player.add(mouth);
  var ant=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.55,8),mat(0x16150f,.4));
  ant.position.y=.75;player.add(ant);
  var antBall=new THREE.Mesh(new THREE.SphereGeometry(.14,16,16),mat(0xffc700,.3,0xcc9600));
  antBall.position.y=1.08;player.add(antBall);
  var wheels=[];
  [-.52,.52].forEach(function(x){
    var w=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.2,20),mat(0x16150f,.5));
    w.rotation.z=Math.PI/2;w.position.set(x,-.55,0);w.castShadow=true;player.add(w);wheels.push(w);
    var hub=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.22,14),mat(0xffc700,.35));
    hub.rotation.z=Math.PI/2;hub.position.copy(w.position);player.add(hub);wheels.push(hub);
  });
  var GROUND_Y=.98;
  player.scale.set(1.16,1.16,1.16);
  player.position.set(0,GROUND_Y,0);scene.add(player);

  var LANES=[-2.25,0,2.25];
  var state="idle",lane=1,vy=0,grounded=true,speed=0,score=0,coins=0,lives=3,invincible=0,shake=0,spawnT=0,elapsed=0;
  var entities=[];
  function updateHUD(){
    $("#scoreVal").textContent=Math.floor(score);
    $("#coinVal").textContent=coins;
    var dots=$("#livesBox").children;
    for(var i=0;i<dots.length;i++)dots[i].className=i<lives?"":"off";
  }
  function spawnCoin(l,z){
    var m=new THREE.Mesh(new THREE.TorusGeometry(.42,.16,12,26),mat(0xffc700,.25,0xa87900));
    m.position.set(LANES[l],1.05,z);m.castShadow=true;scene.add(m);
    entities.push({mesh:m,lane:l,type:"coin"});
  }
  function spawnObstacle(l,z){
    var g=new THREE.Group();
    var box=new THREE.Mesh(new THREE.BoxGeometry(1.55,1.35,.55),mat(0xd92b2b,.5));
    box.castShadow=true;g.add(box);
    var stripe=new THREE.Mesh(new THREE.BoxGeometry(1.57,.3,.57),mat(0xffffff,.5));
    stripe.position.y=.22;g.add(stripe);
    var stripe2=stripe.clone();stripe2.position.y=-.3;g.add(stripe2);
    g.position.set(LANES[l],.72,z);scene.add(g);
    entities.push({mesh:g,lane:l,type:"block"});
  }
  function clearEntities(){
    entities.forEach(function(e){scene.remove(e.mesh)});entities=[];
  }
  function resetGame(){
    clearEntities();
    lane=1;vy=0;grounded=true;score=0;coins=0;lives=3;invincible=0;shake=0;spawnT=.7;elapsed=0;
    player.position.set(0,GROUND_Y,0);player.rotation.set(0,0,0);player.visible=true;
    updateHUD();
  }
  function startGame(){
    resetGame();state="playing";speed=14;
    $("#gameOverlay").classList.add("hidden");
    $("#pauseBtn").textContent="⏸ Jeda";
    if(window.__beep)window.__beep(660,.16,"triangle",.16);
  }
  function gameOver(){
    state="over";
    $("#gameCardTitle").textContent="GAME OVER";
    $("#gameCardText").textContent=coins>=8?"Refleksmu lumayan juga! Koin terkumpul "+coins+". Sekali lagi buat mecahin skor?":"Nabrak tiga kali. Santai, kubus oranye ini memang bandel. Coba lagi?";
    $("#finalScore").textContent=Math.floor(score);
    $("#finalScore").classList.remove("hidden");
    $("#finalLabel").classList.remove("hidden");
    $("#startBtn").textContent="↺ Main lagi";
    $("#gameOverlay").classList.remove("hidden");
    if(window.__beep)window.__beep(196,.5,"sawtooth",.12);
  }
  function move(dir){
    if(state!=="playing")return;
    lane=Math.max(0,Math.min(2,lane+dir));
    if(window.__beep)window.__beep(440,.07,"sine",.05);
  }
  function jump(){
    if(state!=="playing"||!grounded)return;
    vy=10.5;grounded=false;
    if(window.__beep)window.__beep(520,.14,"triangle",.12);
  }
  $("#startBtn").addEventListener("click",startGame);
  $("#leftBtn").addEventListener("click",function(){move(-1)});
  $("#rightBtn").addEventListener("click",function(){move(1)});
  $("#jumpBtn").addEventListener("click",jump);
  $("#pauseBtn").addEventListener("click",function(){
    if(state==="playing"){state="paused";this.textContent="▶ Lanjut"}
    else if(state==="paused"){state="playing";this.textContent="⏸ Jeda"}
  });
  $("#resetBtn").addEventListener("click",function(){
    state="idle";resetGame();
    $("#gameCardTitle").textContent="NEON LANE";
    $("#gameCardText").textContent="Kamu kubus oranye yang ngebut di kota neon. Ambil koin emas (+10), hindari atau lompat di atas balok merah. Kecepatan naik terus!";
    $("#finalScore").classList.add("hidden");$("#finalLabel").classList.add("hidden");
    $("#startBtn").textContent="▶ Mulai main";
    $("#gameOverlay").classList.remove("hidden");
    $("#pauseBtn").textContent="⏸ Jeda";
  });
  document.addEventListener("keydown",function(e){
    var r=stage.getBoundingClientRect();
    var inView=r.top<window.innerHeight&&r.bottom>0;
    if(!inView)return;
    if(e.key==="ArrowLeft"){move(-1);if(state==="playing")e.preventDefault()}
    else if(e.key==="ArrowRight"){move(1);if(state==="playing")e.preventDefault()}
    else if(e.key==="ArrowUp"||e.key===" "){jump();if(state==="playing")e.preventDefault()}
  });
  var touchX=null,touchY=null;
  renderer.domElement.addEventListener("pointerdown",function(e){touchX=e.clientX;touchY=e.clientY});
  renderer.domElement.addEventListener("pointerup",function(e){
    if(touchX===null)return;
    var dx=e.clientX-touchX,dy=e.clientY-touchY;
    if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1);
    else if(dy<-32)jump();
    touchX=touchY=null;
  });

  var isVisible=watchVisibility(stage,function(){});
  function resize(){fit(renderer,camera,stage)}
  window.addEventListener("resize",resize);resize();updateHUD();

  var last=performance.now(),t=0;
  function frame(now){
    requestAnimationFrame(frame);
    var dt=Math.min(.05,(now-last)/1000);last=now;
    if(!isVisible())return;
    t+=dt;
    var worldSpeed=state==="playing"?speed:(state==="idle"||state==="over"?3.2:0);
    if(state==="playing"){
      elapsed+=dt;
      speed=Math.min(30,14+elapsed*.45);
      score+=dt*speed*.85;
      spawnT-=dt;
      if(spawnT<=0){
        spawnT=Math.max(.55,1.15-elapsed*.012)*(0.85+Math.random()*.4);
        var roll=Math.random();
        if(roll<.42){
          var cl=Math.floor(Math.random()*3);
          for(var ci=0;ci<3;ci++)spawnCoin(cl,-62-ci*3.2);
        }else if(roll<.86){
          spawnObstacle(Math.floor(Math.random()*3),-62);
        }else{
          var free=Math.floor(Math.random()*3);
          for(var li=0;li<3;li++)if(li!==free)spawnObstacle(li,-62);
          spawnCoin(free,-66);
        }
      }
      /* jump physics */
      if(!grounded){
        vy-=27*dt;
        player.position.y+=vy*dt;
        player.rotation.x-=dt*3.4;
        if(player.position.y<=GROUND_Y){
          player.position.y=GROUND_Y;vy=0;grounded=true;player.rotation.x=0;
        }
      }
      if(invincible>0){invincible-=dt;player.visible=Math.floor(t*14)%2===0}
      else player.visible=true;
      updateHUD();
    }
    /* world scroll */
    dashes.forEach(function(d){d.position.z+=worldSpeed*dt;if(d.position.z>10)d.position.z-=96.8});
    buildings.forEach(function(b){b.position.z+=worldSpeed*dt*.92;if(b.position.z>14)b.position.z-=96});
    /* player lane + idle bob */
    var targetX=LANES[lane];
    var dx=targetX-player.position.x;
    player.position.x+=dx*Math.min(1,dt*11);
    player.rotation.z=-dx*.16;
    if(grounded&&state!=="paused")player.position.y=GROUND_Y+Math.abs(Math.sin(t*9))*.07;
    wheels.forEach(function(w){w.rotation.x+=worldSpeed*dt*2.6});
    antBall.position.y=1.08+Math.sin(t*5)*.05;
    /* entities */
    for(var i=entities.length-1;i>=0;i--){
      var e=entities[i];
      e.mesh.position.z+=worldSpeed*dt;
      if(e.type==="coin"){e.mesh.rotation.y+=dt*4.5;e.mesh.position.y=1.05+Math.sin(t*4+i)*.1}
      var z=e.mesh.position.z;
      var sameLane=Math.abs(player.position.x-LANES[e.lane])<.92;
      if(state==="playing"&&z>-.75&&z<.95&&sameLane){
        if(e.type==="coin"){
          coins++;score+=10;scene.remove(e.mesh);entities.splice(i,1);
          if(window.__beep)window.__beep(1180,.16,"sine",.16);
          continue;
        }
        if(e.type==="block"&&player.position.y<1.5&&invincible<=0){
          lives--;invincible=1.3;shake=.5;
          scene.remove(e.mesh);entities.splice(i,1);
          updateHUD();
          if(window.__beep)window.__beep(150,.3,"sawtooth",.16);
          if(lives<=0){gameOver()}
          continue;
        }
      }
      if(z>11){scene.remove(e.mesh);entities.splice(i,1)}
    }
    /* camera */
    shake=Math.max(0,shake-dt*1.6);
    var sway=state==="idle"?Math.sin(t*.6)*1.1:player.position.x*.34;
    camera.position.x=sway+(shake?(Math.random()-.5)*shake*.7:0);
    camera.position.y=5.4+(shake?(Math.random()-.5)*shake*.5:0);
    camera.lookAt(player.position.x*.55,1.1,-7);
    renderer.render(scene,camera);
  }
  requestAnimationFrame(frame);
})();

})();
