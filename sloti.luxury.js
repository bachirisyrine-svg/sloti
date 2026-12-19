(function () {
  "use strict";

  var MEANINGS = [
    { words:["figue","fig"], icon:"🫐", c1:"#7e22ce", c2:"#a21caf" },
    { words:["rose","rosa"], icon:"🌹", c1:"#e11d48", c2:"#fb7185" },
    { words:["king","royal","prince"], icon:"👑", c1:"#f59e0b", c2:"#92400e" },
    { words:["queen","princesse"], icon:"👑", c1:"#ec4899", c2:"#8b5cf6" },
    { words:["cafe","café","coffee"], icon:"☕", c1:"#92400e", c2:"#451a03" },
    { words:["pizza"], icon:"🍕", c1:"#dc2626", c2:"#f97316" },
    { words:["burger","snack","grill"], icon:"🍔", c1:"#f97316", c2:"#facc15" },
    { words:["barber","cut","kings"], icon:"💈", c1:"#ef4444", c2:"#111827" },
    { words:["beauty","salon","nail"], icon:"💅", c1:"#ff4ecd", c2:"#8b5cf6" },
    { words:["clinic","cabinet","chifa","sante","santé"], icon:"🩺", c1:"#06b6d4", c2:"#2563eb" },
    { words:["superette","market","shop"], icon:"🛒", c1:"#22c55e", c2:"#059669" },
    { words:["house","home","dar"], icon:"🏠", c1:"#f59e0b", c2:"#ea580c" },
    { words:["gold","dore","doré"], icon:"✨", c1:"#eab308", c2:"#a16207" },
    { words:["flower","fleur","jasmin"], icon:"🌸", c1:"#f472b6", c2:"#a78bfa" }
  ];

  function getName() {
    var ids = ["cfgName","shop","bizName","name"];
    for (var i=0;i<ids.length;i++) {
      var el=document.getElementById(ids[i]);
      if (el && el.value && el.value.trim()) return el.value.trim();
    }
    var heads=document.querySelectorAll("h1,h2");
    for (var j=0;j<heads.length;j++) {
      var t=heads[j].textContent.trim();
      if (t && t!=="Sloti" && !t.includes("Configuration")) return t;
    }
    return "Sloti";
  }

  function meaningFor(name) {
    var n=name.toLowerCase();
    for (var i=0;i<MEANINGS.length;i++) {
      for (var j=0;j<MEANINGS[i].words.length;j++) {
        if (n.includes(MEANINGS[i].words[j])) return MEANINGS[i];
      }
    }
    return {icon:"✨",c1:"#6366f1",c2:"#ec4899"};
  }

  function hash(s){
    var h=2166136261;
    for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
    return h>>>0;
  }

  function customKey(name){
    return "sloti_custom_logo_"+name.toLowerCase();
  }

  function addUploadButton(canvas, name) {
    if (document.getElementById("sloti-logo-upload")) return;

    var box=document.createElement("div");
    box.id="sloti-logo-upload";
    box.style.cssText="display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap";

    var btn=document.createElement("button");
    btn.type="button";
    btn.textContent="📷 Logo dyali";
    btn.className="text-xs font-bold bg-white text-slate-800 border border-slate-300 rounded-xl px-3 py-2 shadow";

    var remove=document.createElement("button");
    remove.type="button";
    remove.textContent="↩️ Logo automatique";
    remove.className="text-xs font-bold bg-white/80 text-slate-700 border border-slate-300 rounded-xl px-3 py-2 shadow";

    var input=document.createElement("input");
    input.type="file";
    input.accept="image/*";
    input.style.display="none";

    btn.onclick=function(){input.click()};

    input.onchange=function(){
      var file=input.files[0];
      if(!file)return;
      var reader=new FileReader();
      reader.onload=function(){
        localStorage.setItem(customKey(getName()), reader.result);
        last="";
        draw();
      };
      reader.readAsDataURL(file);
    };

    remove.onclick=function(){
      localStorage.removeItem(customKey(getName()));
      last="";
      draw();
    };

    box.appendChild(btn);
    box.appendChild(remove);
    box.appendChild(input);
    canvas.parentNode.appendChild(box);
  }

  var last="";

  function draw() {
    var canvas=document.querySelector("canvas");
    if(!canvas)return;

    var name=getName();
    addUploadButton(canvas,name);

    var custom=localStorage.getItem(customKey(name));
    var key=name+"|"+(custom?"custom":"auto")+"|"+canvas.width;
    if(key===last && canvas.width===512)return;
    last=key;

    canvas.width=canvas.height=512;
    canvas.style.background="transparent";
    canvas.style.filter="drop-shadow(0 16px 24px rgba(0,0,0,.28))";

    var x=canvas.getContext("2d");
    x.clearRect(0,0,512,512);

    if(custom){
      var img=new Image();
      img.onload=function(){
        x.save();
        x.beginPath();
        x.roundRect(28,28,456,456,110);
        x.clip();
        x.drawImage(img,28,28,456,456);
        x.restore();
        x.beginPath();
        x.roundRect(28,28,456,456,110);
        x.strokeStyle="#fff";
        x.lineWidth=12;
        x.stroke();
      };
      img.src=custom;
      return;
    }

    var m=meaningFor(name);
    var seed=hash(name.toLowerCase());
    var shape=seed%3;

    x.beginPath();
    if(shape===0)x.arc(256,256,218,0,Math.PI*2);
    else if(shape===1)x.roundRect(58,58,396,396,110);
    else{
      x.moveTo(256,42);
      x.quadraticCurveTo(470,80,458,300);
      x.quadraticCurveTo(445,462,256,470);
      x.quadraticCurveTo(70,455,58,285);
      x.quadraticCurveTo(48,85,256,42);
      x.closePath();
    }

    var g=x.createLinearGradient(60,40,460,480);
    g.addColorStop(0,m.c1);
    g.addColorStop(1,m.c2);
    x.fillStyle=g;
    x.fill();
    x.strokeStyle="#fff";
    x.lineWidth=12;
    x.stroke();

    x.textAlign="center";
    x.font="150px serif";
    x.fillText(m.icon,256,255);

    var initials=name.split(" ").filter(Boolean)
      .map(function(w){return w[0]})
      .join("").slice(0,2).toUpperCase();

    x.fillStyle="#fff";
    x.font="800 82px Georgia";
    x.shadowColor="rgba(0,0,0,.30)";
    x.shadowBlur=12;
    x.fillText(initials,256,380);

    x.shadowBlur=0;
    x.font="700 30px Arial";
    x.fillText(name.slice(0,22).toUpperCase(),256,435);
  }

  document.addEventListener("DOMContentLoaded",function(){
    setTimeout(function(){
      draw();
      setInterval(draw,700);
    },250);
  });
})();
