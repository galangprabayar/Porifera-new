/* Pathfinding Visualizer — logika halaman project ini. */

/* ================= PATHFINDING VISUALIZER ================= */
(function(){
  var board=$("#pathBoard");
  if(!board)return;
  var COLS=25,ROWS=15;
  var cells=[],walls={},mud={},start={x:2,y:7},goal={x:22,y:7};
  var tool="wall",algo="astar",painting=false,runToken=0,cursor={x:2,y:7};
  var desc={
    astar:"A* memakai tebakan jarak (heuristik Manhattan) supaya pencarian mengarah ke tujuan, bukan menyebar ke mana-mana.",
    bfs:"BFS menyebar selapis demi selapis dan menemukan langkah paling sedikit, tapi ia mengabaikan biaya lumpur.",
    dijkstra:"Dijkstra selalu mengembangkan sel berbiaya termurah lebih dulu, jadi jalur akhirnya termurah — termasuk menghindari lumpur bila perlu."
  };
  function key(x,y){return x+","+y}
  function inBounds(x,y){return x>=0&&y>=0&&x<COLS&&y<ROWS}
  function buildBoard(){
    board.innerHTML="";cells=[];
    for(var y=0;y<ROWS;y++)for(var x=0;x<COLS;x++){
      var b=document.createElement("div");
      b.className="path-cell";
      b.dataset.x=x;b.dataset.y=y;
      board.appendChild(b);cells.push(b);
    }
    render();
  }
  function render(visited,path){
    var vSet={},pSet={};
    (visited||[]).forEach(function(p){vSet[key(p.x,p.y)]=true});
    (path||[]).forEach(function(p){pSet[key(p.x,p.y)]=true});
    cells.forEach(function(cell){
      var x=+cell.dataset.x,y=+cell.dataset.y,k=key(x,y);
      cell.className="path-cell"+
        (walls[k]?" wall":mud[k]?" mud":"")+
        (vSet[k]?" visited":"")+(pSet[k]?" path":"")+
        (x===start.x&&y===start.y?" start":"")+
        (x===goal.x&&y===goal.y?" goal":"")+(x===cursor.x&&y===cursor.y?" cursor":"");
    });
  }
  function defaultMaze(){
    walls={};mud={};start={x:2,y:7};goal={x:22,y:7};
    var x,y;
    for(y=0;y<10;y++)walls[key(8,y)]=true;
    for(y=5;y<ROWS;y++)walls[key(16,y)]=true;
    for(x=11;x<16;x++)walls[key(x,3)]=true;
    for(x=4;x<8;x++)mud[key(x,11)]=true;
    for(x=18;x<22;x++)mud[key(x,3)]=true;
    delete walls[key(start.x,start.y)];delete walls[key(goal.x,goal.y)];
    render();setStats(null);
    $("#pathStatus").textContent="Gambar temboknya, lalu tekan “Jalankan pencarian”.";
    $("#pathLive").textContent="● SIAP";
  }
  function setStats(result,ms){
    $("#pathVisitedStat").textContent=result?result.visited.length:"—";
    $("#pathLengthStat").textContent=result&&result.path?Math.max(0,result.path.length-1)+" langkah":"—";
    $("#pathCostStat").textContent=result&&result.path?result.cost:"—";
    $("#pathTimeStat").textContent=result?ms.toFixed(2)+" ms":"—";
  }
  function neighbors(p){
    return [{x:p.x+1,y:p.y},{x:p.x-1,y:p.y},{x:p.x,y:p.y+1},{x:p.x,y:p.y-1}]
      .filter(function(n){return inBounds(n.x,n.y)&&!walls[key(n.x,n.y)]});
  }
  function stepCost(p){return mud[key(p.x,p.y)]?5:1}
  function heuristic(p){return Math.abs(p.x-goal.x)+Math.abs(p.y-goal.y)}
  function reconstruct(came,end){
    var path=[end],k=key(end.x,end.y);
    while(came[k]){path.unshift(came[k]);k=key(came[k].x,came[k].y)}
    return path;
  }
  function search(){
    var came={},visited=[],seen={},dist={},open=[];
    var startKey=key(start.x,start.y),goalKey=key(goal.x,goal.y);
    dist[startKey]=0;open.push({x:start.x,y:start.y,g:0,f:heuristic(start),order:0});
    var order=1,found=null;
    while(open.length){
      var bestIdx=0;
      for(var i=1;i<open.length;i++){
        var a=open[i],b=open[bestIdx];
        var better=false;
        if(algo==="bfs")better=a.order<b.order;
        else if(algo==="dijkstra")better=a.g<b.g||(a.g===b.g&&a.order<b.order);
        else better=a.f<b.f||(a.f===b.f&&(a.g<b.g||(a.g===b.g&&a.order<b.order)));
        if(better)bestIdx=i;
      }
      var cur=open.splice(bestIdx,1)[0],ck=key(cur.x,cur.y);
      if(seen[ck])continue;
      if(dist[ck]!==undefined&&cur.g>dist[ck])continue;
      seen[ck]=true;visited.push({x:cur.x,y:cur.y});
      if(ck===goalKey){found=cur;break}
      neighbors(cur).forEach(function(n){
        var nk=key(n.x,n.y);
        var ng=cur.g+(algo==="bfs"?1:stepCost(n));
        if(dist[nk]===undefined||ng<dist[nk]){
          dist[nk]=ng;came[nk]={x:cur.x,y:cur.y};
          open.push({x:n.x,y:n.y,g:ng,f:ng+heuristic(n),order:order++});
        }
      });
    }
    if(!found)return{visited:visited,path:null,cost:null};
    var path=reconstruct(came,goal),cost=0;
    for(var j=1;j<path.length;j++)cost+=stepCost(path[j]);
    return{visited:visited,path:path,cost:cost};
  }
  function animate(result,ms){
    var token=++runToken,visited=result.visited,path=result.path||[];
    var total=visited.length,shown=0,pathShown=0;
    $("#pathLive").textContent="● MENCARI…";
    $("#pathStatus").textContent="Algoritma lagi menjelajahi grid…";
    function frame(){
      if(token!==runToken)return;
      if(shown<total){
        shown=Math.min(total,shown+Math.max(2,Math.ceil(total/55)));
        render(visited.slice(0,shown),[]);
        setTimeout(frame,24);return;
      }
      if(pathShown<path.length){
        pathShown=Math.min(path.length,pathShown+2);
        render(visited,path.slice(0,pathShown));
        setTimeout(frame,42);return;
      }
      render(visited,path);setStats(result,ms);
      if(result.path){
        $("#pathLive").textContent="● JALAN KETEMU";
        $("#pathStatus").textContent="Ketemu! "+(path.length-1)+" langkah, total biaya "+result.cost+", setelah menjelajahi "+visited.length+" sel.";
      }else{
        $("#pathLive").textContent="● BUNTU";
        $("#pathStatus").textContent="Nggak ada jalan — tujuannya kekurung tembok. Hapus satu tembok lalu coba lagi.";
      }
    }
    frame();
  }
  function applyTool(cell){
    var x=+cell.dataset.x,y=+cell.dataset.y,k=key(x,y);
    if(tool==="start"){
      if(x===goal.x&&y===goal.y)return;
      start={x:x,y:y};delete walls[k];delete mud[k];
    }else if(tool==="goal"){
      if(x===start.x&&y===start.y)return;
      goal={x:x,y:y};delete walls[k];delete mud[k];
    }else{
      if((x===start.x&&y===start.y)||(x===goal.x&&y===goal.y))return;
      if(tool==="wall"){walls[k]=true;delete mud[k]}
      else if(tool==="mud"){mud[k]=true;delete walls[k]}
      else{delete walls[k];delete mud[k]}
    }
    runToken++;render();setStats(null);
    $("#pathLive").textContent="● SIAP";
    $("#pathStatus").textContent="Papan berubah. Tekan “Jalankan pencarian” buat menghitung ulang.";
  }
  board.addEventListener("keydown",function(e){
    var moved=true;
    if(e.key==="ArrowLeft")cursor.x=Math.max(0,cursor.x-1);
    else if(e.key==="ArrowRight")cursor.x=Math.min(COLS-1,cursor.x+1);
    else if(e.key==="ArrowUp")cursor.y=Math.max(0,cursor.y-1);
    else if(e.key==="ArrowDown")cursor.y=Math.min(ROWS-1,cursor.y+1);
    else if(e.key==="Enter"||e.key===" "){
      applyTool(cells[cursor.y*COLS+cursor.x]);
    }else moved=false;
    if(moved){e.preventDefault();render()}
  });
  board.addEventListener("pointerdown",function(e){
    var cell=e.target.closest(".path-cell");if(!cell)return;
    e.preventDefault();painting=true;applyTool(cell);
  });
  board.addEventListener("pointerover",function(e){
    if(!painting||(tool!=="wall"&&tool!=="mud"&&tool!=="erase"))return;
    var cell=e.target.closest(".path-cell");if(cell)applyTool(cell);
  });
  document.addEventListener("pointerup",function(){painting=false});
  $$("[data-path-tool]").forEach(function(btn){
    btn.addEventListener("click",function(){
      tool=btn.getAttribute("data-path-tool");
      $$("[data-path-tool]").forEach(function(b){b.classList.toggle("active",b===btn)});
    });
  });
  $$("[data-path-algo]").forEach(function(btn){
    btn.addEventListener("click",function(){
      algo=btn.getAttribute("data-path-algo");
      $$("[data-path-algo]").forEach(function(b){b.classList.toggle("active",b===btn)});
      $("#pathAlgoDesc").textContent=desc[algo];
      runToken++;render();setStats(null);
      $("#pathStatus").textContent="Algoritma diganti. Tekan “Jalankan pencarian” buat membandingkan hasilnya.";
    });
  });
  $("#pathRunBtn").addEventListener("click",function(){
    var t0=performance.now(),result=search(),ms=performance.now()-t0;
    animate(result,ms);
  });
  $("#pathMazeBtn").addEventListener("click",function(){
    walls={};mud={};
    for(var y=0;y<ROWS;y++)for(var x=0;x<COLS;x++){
      if((x===start.x&&y===start.y)||(x===goal.x&&y===goal.y))continue;
      var r=Math.random();
      if(r<.22)walls[key(x,y)]=true;
      else if(r<.30)mud[key(x,y)]=true;
    }
    runToken++;render();setStats(null);
    $("#pathStatus").textContent="Tembok acak siap. Kadang jalannya ada, kadang buntu — namanya juga acak.";
    $("#pathLive").textContent="● SIAP";
  });
  $("#pathClearPathBtn").addEventListener("click",function(){
    runToken++;render();setStats(null);
    $("#pathStatus").textContent="Jalur dibersihkan, tembok dan lumpurnya tetap.";
    $("#pathLive").textContent="● SIAP";
  });
  $("#pathResetBtn").addEventListener("click",function(){runToken++;defaultMaze()});
  window.__stopPathfinding=function(){runToken++};
  buildBoard();defaultMaze();
})();
