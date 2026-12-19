(function () {
  "use strict";

  var TYPES = {
    salon:{icon:"💅",palettes:[["#ff4ecd","#8b5cf6"],["#fb7185","#f59e0b"],["#e879f9","#6366f1"],["#f472b6","#14b8a6"]]},
    barber:{icon:"💈",palettes:[["#ef4444","#111827"],["#f97316","#7c2d12"],["#3b82f6","#111827"],["#eab308","#111827"]]},
    clinic:{icon:"🩺",palettes:[["#06b6d4","#2563eb"],["#14b8a6","#0891b2"],["#38bdf8","#6366f1"],["#22c55e","#0284c7"]]},
    snack:{icon:"🍔",palettes:[["#f97316","#facc15"],["#ef4444","#f97316"],["#eab308","#65a30d"],["#ec4899","#f97316"],["#dc2626","#facc15"],["#fb923c","#db2777"]]},
    superette:{icon:"🛒",palettes:[["#22c55e","#059669"],["#84cc16","#16a34a"],["#14b8a6","#65a30d"],["#f59e0b","#22c55e"]]}
  };
  var SHAPES = ["circle","shield","rounded","burst","leaf","hexagon"];
  var PATTERNS = ["dots","stripes","diagonal","rings","none"];
  var FONTS = ["Arial","Georgia","Verdana","Trebuchet MS"];

  function hash(str){
    var h=2166136261;
    for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}
    return h>>>0;
  }
  function pick(arr,seed,shift){return arr[(seed>>shift)%arr.length]}

  function typeFor(cat){
    cat=(cat||"").toLowerCase();
    if(cat.includes("barber"))return TYPES.barber;
    if(cat.includes("cabinet")||cat.includes("clinique"))return TYPES.clinic;
    if(cat.includes("snack"))return TYPES.snack;
    if(cat.includes("superette"))return TYPES.superette;
    return TYPES.salon;
  }

  function shapePath(x,shape){
    x.beginPath();
    if(shape==="circle")x.arc(256,256,218,0,Math.PI*2);
    else if(shape==="shield"){
      x.moveTo(256,38);x.lineTo(438,105);x.lineTo(438,270);
      x.quadraticCurveTo(438,420,256,478);
      x.quadraticCurveTo(74,420,74,270);x.lineTo(74,105);x.closePath();
    }
    else if(shape==="rounded")x.roundRect(58,58,396,396,96);
    else if(shape==="burst"){
      for(var i=0;i<24;i++){
        var r=i%2?190:232,a=i*Math.PI/12-Math.PI/2;
        var px=256+Math.cos(a)*r,py=256+Math.sin(a)*r;
        i?x.lineTo(px,py):x.moveTo(px,py);
      }x.closePath();
    }
    else if(shape==="leaf"){
      x.moveTo(256,42);x.quadraticCurveTo(470,80,458,300);
      x.quadraticCurveTo(445,462,256,470);
      x.quadraticCurveTo(70,455,58,285);
      x.quadraticCurveTo(48,85,256,42);x.closePath();
    }
    else{
      for(var j=0;j<6;j++){
        var a2=j*Math.PI/3-Math.PI/2;
        var hx=256+Math.cos(a2)*222,hy=256+Math.sin(a2)*222;
        j?x.lineTo(hx,hy):x.moveTo(hx,hy);
      }x.closePath();
    }
  }

  function pattern(x,type){
    x.save();x.globalAlpha=.20;x.fillStyle="#fff";x.strokeStyle="#fff";
    if(type==="dots"){
      for(var i=80;i<470;i+=58)for(var j=80;j<470;j+=58){
        x.beginPath();x.arc(i,j,11,0,Math.PI*2);x.fill();
      }
    }
    if(type==="stripes"){for(var k=40;k<512;k+=64)x.fillRect(k,0,22,512)}
    if(type==="diagonal"){
      x.lineWidth=20;
      for(var d=-512;d<512;d+=72){
        x.beginPath();x.moveTo(d,512);x.lineTo(d+512,0);x.stroke();
      }
    }
    if(type==="rings"){
      x.lineWidth=14;
      [70,125,180].forEach(function(r){
        x.beginPath();x.arc(256,256,r,0,Math.PI*2);x.stroke();
      });
    }
    x.restore();
  }

  var lastKey="";

  function draw(){
    var canvas=document.getElementById("logoCanvas");
    var nameEl=document.getElementById("displayBizName");
    var catEl=document.getElementById("displayCategory");
    var addrEl=document.getElementById("displayAddress");
    var banner=document.getElementById("clientHeaderBanner");
    if(!canvas||!nameEl)return;

    var name=nameEl.textContent.trim()||"Sloti";
    var category=catEl?catEl.textContent.trim():"";
    var address=addrEl?addrEl.textContent.trim():"";
    var key=name+"|"+category+"|"+address;
    if(key===lastKey&&canvas.width===512)return;
    lastKey=key;

    var seed=hash(key.toLowerCase());
    var type=typeFor(category);
    var colors=pick(type.palettes,seed,0);
    var shape=pick(SHAPES,seed,4);
    var pat=pick(PATTERNS,seed,8);
    var font=pick(FONTS,seed,12);
    var angle=(seed%360)*Math.PI/180;

    if(banner)banner.style.background=
      "linear-gradient(135deg,"+colors[0]+","+colors[1]+")";

    canvas.width=canvas.height=512;
    canvas.style.width="104px";canvas.style.height="104px";
    canvas.style.background="transparent";
    canvas.style.filter="drop-shadow(0 16px 24px rgba(0,0,0,.28))";

    var x=canvas.getContext("2d");
    x.clearRect(0,0,512,512);

    shapePath(x,shape);
    var g=x.createLinearGradient(
      256+Math.cos(angle)*240,256+Math.sin(angle)*240,
      256-Math.cos(angle)*240,256-Math.sin(angle)*240
    );
    g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);
    x.fillStyle=g;x.fill();

    x.save();shapePath(x,shape);x.clip();
    pattern(x,pat);
    var glow=x.createRadialGradient(155,105,10,155,105,330);
    glow.addColorStop(0,"rgba(255,255,255,.70)");
    glow.addColorStop(1,"rgba(255,255,255,0)");
    x.fillStyle=glow;x.fillRect(0,0,512,512);
    x.restore();

    shapePath(x,shape);
    x.strokeStyle="rgba(255,255,255,.95)";x.lineWidth=12;x.stroke();

    x.textAlign="center";
    x.font="145px serif";
    x.fillText(type.icon,256,245);

    var initials=name.split(" ").filter(Boolean)
      .map(function(w){return w[0]}).join("").slice(0,2).toUpperCase();

    x.fillStyle="#fff";
    x.font="800 84px '"+font+"'";
    x.shadowColor="rgba(0,0,0,.30)";x.shadowBlur=12;
    x.fillText(initials,256,375);

    x.shadowBlur=0;
    x.font="700 29px '"+font+"'";
    x.fillText(name.slice(0,22).toUpperCase(),256,432);
  }

  document.addEventListener("DOMContentLoaded",function(){
    setTimeout(function(){draw();setInterval(draw,700)},200);
  });
})();
