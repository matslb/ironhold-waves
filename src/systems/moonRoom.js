import { setPromptText } from "./gamepadPrompts.js";
import { charts, chartGuide, traceLight, turnLens, slantsDown, stars, newFlight, steerFlight, landFlight, flightGoal, flightLength } from "./moonwake.js";
import { skyVoyage } from "./moonArt.js";

const crests = [
  "M41 47Q61 8 127 37L165 13L153 49L165 86L127 64Q70 97 41 47ZM42 47L118 44L92 25M73 42L89 62L118 44L128 64M67 34L73 42L60 53L84 74L89 62L100 72M128 37L118 44L153 49",
  "M12 18L84 34L103 16L122 34L194 18L146 58L116 66L103 94L90 66L60 58ZM12 18L90 66L84 34L103 54L122 34L116 66L194 18M90 66L103 54L116 66M103 16V54",
  "M9 46Q29 11 86 21L142 47L169 37L179 10L197 16L190 52L170 68L95 72L80 92L56 67L25 63ZM9 46L66 43L86 21L113 56L142 47L170 68L169 37L190 52M25 63L66 43L56 67L95 72L113 56L66 43L80 92"
];

function crest(index) {
  return '<svg viewBox="0 0 205 104" aria-hidden="true"><path d="'+crests[index]+'"/></svg>';
}

function sky() {
  let s = "";
  for(let i=1;i<190;i++) s+='<circle cx="'+(i*379.23%1000)+'" cy="'+(i*i*13.75%600)+'" r="'+(.4+i%4*.3)+'" opacity="'+(.25+i%6*.13)+'"/>';
  for(let j=0;j<3;j++){
    let path="M-10 650";
    for(let i=0;i<55;i++) path+="L"+i*20+" "+(435+j*61+51*Math.sin(i*.36+j)+31*Math.cos(i*3.34)+11*Math.sin(i*.9));
    s+='<path fill="'+["#244161","#122f4d","#091c36"][j]+'" d="'+path+'V650Z"/>';
  }
  return '<svg class="mw-sky" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" fill="#ffebbb" aria-hidden="true">'+s+'</svg>';
}

const sparkle="M0-25 5-6 21-16 9-3 25 0 7 5 15 17 4 9 0 25-5 7-17 16-9 3-25 0-7-4-14-16-5-7Z";
const at=i=>(i%7*100+50)+" "+(Math.floor(i/7)*100+50);

function drawPlate(chart, light) {
  let etching="", fixtures="", beams="";
  for(const r of [95,106,192,200,216,307]) etching+='<circle cx="350" cy="250" r="'+r+'"/>';
  for(let i=0;i<60;i++) etching+='<path transform="rotate('+6*i+' 350 250)" d="M350 34v'+(i%5?8:20)+'"/>';
  for(let i=0;i<35;i++){
    const c=chart.cells[i];
    if (c===".") etching+='<path transform="translate('+at(i)+')" d="M0-5V5M-5 0H5"/>';
    if(c===">") fixtures+='<g class="mw-source" transform="translate('+at(i)+')"><circle r="31"/><circle r="24"/><path d="M-16-15 3 0-16 15 24 0Z"/></g>';
    if(c==="*") fixtures+='<g class="mw-star '+(light.lit.has(i)?"on":"")+'" transform="translate('+at(i)+')"><circle r="33"/><circle r="28"/><path d="'+sparkle+'"/></g>';
    if(c==="#") fixtures+='<g transform="translate('+at(i)+')"><path fill="#0a1530" stroke="#526789" stroke-width="2" d="M0-20 20 0 0 20-20 0Z"/><path stroke="#526789" stroke-width="2" d="M-6-6 6 6M-6 6 6-6"/></g>';
  }
  for(const [i,x,y,short] of light.rays){
    const end=short?mixEdge(i,x,y):[100*x+50,100*y+50];
    beams+="M"+at(i)+"L"+end.join(" ");
  }
  return '<svg viewBox="0 0 700 500" class="mw-plate" aria-hidden="true"><g fill="none" stroke="#79bed8" stroke-width="1.4" opacity=".24">'+etching+'</g>'+
    '<path class="mw-halo" d="'+beams+'"/><path class="mw-rail" d="'+beams+'"/><path class="mw-light" d="'+beams+'"/>'+fixtures+'</svg>';
}

function mixEdge(i,x,y) {
  return [i%7*100+50+(x-i%7)*49,Math.floor(i/7)*100+50+(y-Math.floor(i/7))*49];
}

function device(c) {
  const prism=c.toLowerCase()==="p", gear=c.toLowerCase()==="g";
  let teeth="";
  if(gear) for(let i=0;i<12;i++) teeth+='<path d="M-4 -32V-42H4V-32" transform="rotate('+30*i+')" fill="currentColor"/>';
  return '<svg viewBox="-50 -50 100 100" aria-hidden="true">'+teeth+
    '<circle r="35" fill="#102c4b" stroke="currentColor" stroke-width="3"/><circle r="29" fill="#061629" stroke="currentColor" opacity=".65"/>'+
    '<g class="mw-face">'+(prism?'<path d="M-32 0 0-30 32 0 0 30Z" fill="#36bcaa" stroke="#adfff3" stroke-width="2"/><path fill="#00516f" d="M-31 0H31L0 30Z"/>':'')+
    '<path d="M-23 16 16-23 24-16-16 24Z" fill="currentColor"/><path d="M-20 18 17-20" stroke="#fffde7" stroke-width="4"/></g></svg>';
}

export function createMoonwake({progress, save, award, leave, tone, print, keys, reveal, unlockWhale}) {
  const root=document.getElementById("moonwake");
  root.innerHTML=sky()+
    '<header><strong>Moonwake Observatory</strong><button data-action="leave">Leave</button></header>'+
    '<div class="mw-room"><div class="mw-story">'+
      '<nav aria-label="Star charts"></nav><div class="mw-crest"></div><small></small><h2></h2>'+
      '<p class="mw-storyline"></p><div class="mw-status" role="status"></div>'+
      '<div class="mw-controls"><button data-action="hint">Hint</button><button data-action="reset">Reset</button>'+
      '<button data-action="next"></button></div></div>'+
      '<div class="mw-board" role="group" aria-label="Star chart"><div class="mw-path"></div><div class="mw-devices"></div></div>'+
    '</div><div class="mw-sail"><div class="mw-score"></div><div class="mw-track"><div></div></div>'+
      '<div class="mw-guide"></div><div class="mw-port"><small>Moonwake</small><h2></h2><p></p>'+
      '<div class="mw-controls"><button data-action="charts">Charts</button><button data-action="launch">Take flight</button></div></div></div>';
  const $=s=>root.querySelector(s), action=name=>$('[data-action="'+name+'"]');
  const nav=$("nav"), devices=$(".mw-devices"), summary=$(".mw-status");
  const port=$(".mw-port"), score=$(".mw-score"), guide=$(".mw-guide"), track=$(".mw-track div");
  let index, mask, moves, done, mode, voyage, run, drag, message, until, arrival;
  const input={x:0,y:0};
  function screen(next) {
    mode=next;
    root.dataset.mode=mode;
    keys.clear();
    drag=null;
    action("leave").textContent=mode==="flying"?"End flight":"Leave";
  }
  function setChart(i) {
    screen("chart");
    const state=progress(), draft=state.draft?.index===i ? state.draft : null;
    index=i; mask=draft?.mask || 0; moves=draft?.moves || 0;
    const chart=charts[i];
    root.style.setProperty("--star",chart.color);
    $(".mw-crest").innerHTML=crest(i);
    $(".mw-story h2").textContent=chart.name;
    nav.replaceChildren();
    charts.forEach((c,j)=>{
      const b=document.createElement("button");
      b.dataset.chart=j;
      b.setAttribute("aria-label",c.name);
      b.setAttribute("aria-pressed",j===i);
      b.disabled=j>state.best.length;
      b.textContent=(state.best[j]?"✦ ":"")+["I","II","III"][j];
      nav.append(b);
    });
    devices.replaceChildren();
    chart.bits.forEach((bit,j)=>{
      if (!bit) return;
      const b=document.createElement("button"), c=chart.cells[j];
      b.dataset.cell=j;
      b.className=c.toLowerCase()==="g"?"mw-gear":c.toLowerCase()==="p"?"mw-prism":"mw-mirror";
      b.style.gridArea=(Math.floor(j/7)+1)+" / "+(j%7+1);
      b.innerHTML=device(c);
      devices.append(b);
    });
    draw();
  }
  function draw(first=false) {
    const state=progress(), chart=charts[index], light=traceLight(chart,mask);
    done=light.solved;
    const par=chart.par;
    $(".mw-path").innerHTML=drawPlate(chart,light);
    for(const b of devices.children){
      const i=+b.dataset.cell, down=slantsDown(chart,mask,i);
      b.disabled=done;
      b.classList.remove("mw-hint");
      b.classList.toggle("mw-down",down);
      b.setAttribute("aria-label","Turn "+b.classList[0].slice(3)+", row "+(1+Math.floor(i/7))+", column "+(i%7+1)+", slopes "+(down?"down":"up"));
    }
    root.classList.toggle("mw-complete",done);
    $(".mw-story small").textContent=done?"Constellation restored":"Star chart "+(index+1)+" / 3";
    $(".mw-storyline").textContent=done
      ? ["The sunfish swim above the ridge again.","The ray has returned to the northern sky.","The starwhale has come home. Ride the current through the stars."][index]
        +(first?"  +"+chart.crowns+" crowns · +"+chart.xp+" XP":"")
      : chart.lesson;
    summary.textContent=light.lit.size+"/"+chart.stars+" lit  ·  "+moves+" turns  ·  Par "+par+(state.best[index]?"  ·  Best "+state.best[index]:"");
    action("hint").hidden=done;
    action("reset").textContent=done?"Replay":"Reset";
    action("next").hidden=!done && state.best.length<3;
    action("next").textContent=done && index<2?"Next chart":"Ride";
    for(const b of nav.children) {
      b.disabled=+b.dataset.chart>state.best.length;
      if(+b.dataset.chart===index && done) b.textContent="✦ "+["I","II","III"][index];
    }
  }
  function turn(cell) {
    if(done) return;
    const result=turnLens(progress(),index,cell);
    if(!result) return;
    mask=result.mask; moves=result.moves;
    draw(result.first);
    tone(result.solved?523:294+index*38,.28,{gain:.045});
    if(!result.solved) { save(); return; }
    arrival=-.9;
    [659,784,1047].forEach((n,j)=>tone(n,1.2,{delay:.13*(j+1),gain:.045}));
    if(result.first) award(charts[index].xp, charts[index].crowns);
    save();
    action("next").focus({preventScroll:true});
  }
  function harbor(finished=false) {
    screen("port");
    if(!voyage) voyage=skyVoyage();
    port.hidden=false;
    const earned=finished && run.score===stars.length && progress().record<stars.length;
    const result=finished && landFlight(progress(),run);
    if(result) {
      if(earned) unlockWhale();
      if(result.first) award(105,35);
      save();
    }
    port.querySelector("h2").textContent=finished ? run.score+" / "+stars.length+" stars" : "Ride the starwhale";
    const prize=earned ? "Starwhale mount unlocked! Ride it outside to fly above the clouds. " :
      progress().record===stars.length ? "Starwhale mount earned. " : "Catch all 20 in one flight to unlock the Starwhale mount. ";
    port.querySelector("p").textContent=prize+(result?.first ? "+35 crowns · +105 XP. " :
      progress().record<flightGoal ? "14 stars earns 35 crowns and 105 XP. " : "")+
      "Use the left stick, drag or use WASD or arrows. Blue stars widen your reach for 6s. Best "+progress().record+"/"+stars.length+".";
    action("launch").textContent=finished?"Fly again":"Take flight";
    action("launch").focus({preventScroll:true});
    run=newFlight();
  }
  function chartsOnly() {
    voyage?.dispose(); voyage=null;
    setChart(progress().draft?.index ?? Math.min(charts.length-1,progress().best.length));
  }
  function doAction(name) {
    if(name==="leave") {
      if(mode==="flying") harbor();
      else leave();
    } else if(name==="launch") {
      screen("flying");
      input.x=input.y=until=0;
      port.hidden=true;
      tone(392,.8,{gain:.06});
    } else if(name==="charts") chartsOnly();
    else if(name==="next") {
      if(done && index<2) setChart(index+1);
      else if(progress().best.length===3) harbor();
    } else if(name==="reset"){
      if(progress().draft?.index===index) { progress().draft=null; save(); }
      setChart(index);
    } else if(name==="hint"){
      const {next}=chartGuide(charts[index],mask);
      const b=devices.querySelector('[data-cell="'+next+'"]');
      b?.classList.add("mw-hint");
      b?.focus({preventScroll:true});
      summary.textContent="Turn the highlighted lens.";
    }
  }
  root.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b || b.disabled) return;
    if(b.dataset.cell!==undefined) turn(+b.dataset.cell);
    else if(b.dataset.chart!==undefined) setChart(+b.dataset.chart);
    else doAction(b.dataset.action);
  });
  root.addEventListener("pointerdown",e=>{
    if(mode!=="flying" || e.target.closest("button") || drag) return;
    drag={id:e.pointerId, x:e.clientX, y:e.clientY, startX:run.x, startY:run.y};
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener("pointermove",e=>{
    if(e.pointerId!==drag?.id) return;
    const scale=22/root.clientHeight;
    input.x=Math.max(-7,Math.min(7,drag.startX+(e.clientX-drag.x)*scale));
    input.y=Math.max(-3.7,Math.min(3.7,drag.startY-(e.clientY-drag.y)*scale));
  });
  root.addEventListener("lostpointercapture",e=>{ if(drag?.id===e.pointerId) drag=null; });
  function key(e) {
    if(root.hidden) return false;
    if(e.code==="Tab"){
      e.preventDefault();
      const focus=[...root.querySelectorAll("button:enabled")].filter(b=>b.offsetWidth);
      const i=focus.indexOf(document.activeElement);
      focus[(i+(e.shiftKey?-1:1)+focus.length)%focus.length]?.focus();
    } else if(["Enter","Space"].includes(e.code) && root.contains(e.target) && e.target.closest("button")){
      if(e.repeat) e.preventDefault();
    } else {
      e.preventDefault();
      if(e.repeat) return true;
      if(e.code==="Escape") doAction("leave");
      else if(mode==="flying") keys.add(e.code);
      else if(mode==="port" && e.code==="Enter") doAction("launch");
    }
    return true;
  }
  function tick(dt, aspect, quiet, stick, pad) {
    if(mode==="chart" && done) {
      arrival+=dt;
      if(arrival>=0) screen("release");
    }
    if(mode==="release") {
      if(!quiet) arrival+=dt;
      reveal(index,arrival,aspect);
      return;
    }
    if(!voyage) return;
    if(mode==="flying"){
      const down=(a,b)=>Number(keys.has(a)||keys.has(b));
      const dx=stick?.x || down("KeyD","ArrowRight")-down("KeyA","ArrowLeft");
      const dy=-stick?.z || down("KeyW","ArrowUp")-down("KeyS","ArrowDown");
      if(!drag) {
        if(dx) input.x=run.x+dx*8*dt;
        if(dy) input.y=run.y+dy*6*dt;
      }
      const result=steerFlight(run,dt,input);
      if(result){
        message=result.tide?"Wide tide":result.hit?(run.chain>1?run.chain+" in a row":"Star caught"):"Missed";
        until=run.time+.84;
        tone(result.hit ? 392*2**(Math.min(12,run.chain)/12) : 171,.48,{gain:.055});
      }
      score.textContent="✦ "+run.score+" / "+stars.length+"   ·   "+Math.ceil(flightLength-run.time)+"s";
      setPromptText(guide, run.time<3.5?(pad?"Left stick to steer into the ring · "+pad.B+" to land":"Drag or use arrows to steer into the ring"):run.time<until?message:
        run.tide>0?"Wide tide · "+Math.ceil(run.tide)+"s":"");
      track.style.width=100*run.time/flightLength+"%";
      if(run.time>=flightLength) harbor(true);
    }
    voyage.render(run,aspect,quiet,print);
  }
  return {
    open() {
      root.hidden=false;
      document.body.classList.add("indoors");
      chartsOnly();
      action("leave").focus({preventScroll:true});
      tone(329,.74,{gain:.05});
    },
    close() {
      root.hidden=true; drag=null; keys.clear();
      document.body.classList.remove("indoors");
      voyage?.dispose(); voyage=null;
    },
    key,tick,get active(){return !root.hidden;}
  };
}
