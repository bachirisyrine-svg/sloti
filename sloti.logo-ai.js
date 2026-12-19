(function () {
  "use strict";

  function getName() {
    var ids=["cfgName","shop","bizName","name"];
    for(var i=0;i<ids.length;i++){
      var el=document.getElementById(ids[i]);
      if(el&&el.value&&el.value.trim())return el.value.trim();
    }
    var heads=document.querySelectorAll("h1,h2");
    for(var j=0;j<heads.length;j++){
      var t=heads[j].textContent.trim();
      if(t&&t!=="Sloti"&&!t.includes("Configuration"))return t;
    }
    return "Sloti";
  }

  function hash(s){
    var h=2166136261;
    for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
    return h>>>0;
  }

  function meaning(name){
    var n=name.toLowerCase();
    if(n.includes("figue"))return "purple fig fruit with green leaf, elegant beauty salon";
    if(n.includes("fakhir"))return "luxurious black and gold crown above a premium burger, snack restaurant";
    if(n.includes("king")||n.includes("royal"))return "gold crown, luxury royal emblem";
    if(n.includes("rose"))return "red rose flower, elegant beauty";
    if(n.includes("cafe")||n.includes("café"))return "coffee cup with steam, cozy cafe";
    if(n.includes("pizza"))return "delicious pizza slice, Italian restaurant";
    if(n.includes("snack")||n.includes("burger"))return "premium burger, fast food snack";
    if(n.includes("barber")||n.includes("cut"))return "barber scissors, barber shop";
    if(n.includes("beauty")||n.includes("salon"))return "elegant beauty flower, beauty salon";
    if(n.includes("cabinet")||n.includes("clinic"))return "medical cross, clean clinic";
    if(n.includes("superette")||n.includes("market"))return "shopping basket, grocery store";
    return "modern colorful business emblem";
  }

  function customKey(name){
    return "sloti_custom_logo_"+name.toLowerCase();
  }

  var last="";

  function addButtons(canvas){
    if(document.getElementById("sloti-logo-buttons"))return;

    var box=document.createElement("div");
    box.id="sloti-logo-buttons";
    box.style.cssText="display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap";

    var upload=document.createElement("button");
    upload.type="button";
    upload.textContent="📷 Logo dyali";
    upload.className="text-xs font-bold bg-white border rounded-xl px-3 py-2 shadow";

    var ai=document.createElement("button");
    ai.type="button";
    ai.textContent="✨ Logo AI jdid";
    ai.className="text-xs font-bold bg-white border rounded-xl px-3 py-2 shadow";

    var input=document.createElement("input");
    input.type="file";input.accept="image/*";input.style.display="none";

    upload.onclick=function(){input.click()};

    ai.onclick=function(){
      localStorage.removeItem(customKey(getName()));
      var v=parseInt(localStorage.getItem("sloti_ai_variation")||"0")+1;
      localStorage.setItem("sloti_ai_variation",v);
      last="";
      draw();
    };

    input.onchange=function(){
      var f=input.files[0];if(!f)return;
      var r=new FileReader();
      r.onload=function(){
        localStorage.setItem(customKey(getName()),r.result);
        last="";draw();
      };
      r.readAsDataURL(f);
    };

    box.appendChild(upload);
    box.appendChild(ai);
    box.appendChild(input);
    canvas.parentNode.appendChild(box);
  }

  function drawCover(x,img){
    x.save();
    x.beginPath();x.roundRect(28,28,456,456,110);x.clip();
    x.drawImage(img,28,28,456,456);
    x.restore();
    x.beginPath();x.roundRect(28,28,456,456,110);
    x.strokeStyle="#fff";x.lineWidth=12;x.stroke();
  }

  function drawLoading(x,name){
    var g=x.createLinearGradient(60,40,460,480);
    g.addColorStop(0,"#111827");g.addColorStop(1,"#f59e0b");
    x.beginPath();x.roundRect(58,58,396,396,110);
    x.fillStyle=g;x.fill();
    x.strokeStyle="#fff";x.lineWidth=12;x.stroke();
    x.fillStyle="#fff";x.textAlign="center";
    x.font="800 110px Georgia";
    x.fillText(name.slice(0,1).toUpperCase(),256,290);
    x.font="700 32px Arial";
    x.fillText("✨ Logo AI...",256,400);
  }

  function draw(){
    var canvas=document.querySelector("canvas");
    if(!canvas)return;

    var name=getName();
    addButtons(canvas);

    var custom=localStorage.getItem(customKey(name));
    var variation=localStorage.getItem("sloti_ai_variation")||"0";
    var key=name+"|"+(custom?"custom":"ai")+"|"+variation;
    if(key===last&&canvas.width===512)return;
    last=key;

    canvas.width=canvas.height=512;
    canvas.style.background="transparent";
    canvas.style.filter="drop-shadow(0 16px 24px rgba(0,0,0,.28))";

    var x=canvas.getContext("2d");
    x.clearRect(0,0,512,512);
    drawLoading(x,name);

    var img=new Image();
    img.crossOrigin="anonymous";
    img.onload=function(){drawCover(x,img)};

    if(custom){
      img.src=custom;
      return;
    }

    var prompt="professional logo design for \""+name+"\", "+
      meaning(name)+
      ", centered emblem, vibrant colors, premium, clean white background, no mockup";

    var seed=(hash(name.toLowerCase())%100000)+(parseInt(variation)*9973);

    img.src="https://image.pollinations.ai/prompt/"+
      encodeURIComponent(prompt)+
      "?width=512&height=512&seed="+seed+"&model=flux&nologo=true";
  }

  document.addEventListener("DOMContentLoaded",function(){
    setTimeout(function(){
      draw();
      setInterval(draw,1000);
    },300);
  });
})();
