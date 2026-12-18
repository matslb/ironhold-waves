import { setPromptText } from "./gamepadPrompts.js";
import { learnPlace } from "./journal.js";
import { crafts, chartFor, pressChart, sealReach, HOUSE_STAMP_XP, houseStampProgress } from "./lodgings.js";
import { roomArt } from "./roomArt.js";

// The actor's outdoor transform remains the network and save position.
// Only the render pass borrows the rig for the indoor stage.
export function createVisit({ THREE, player, game, keys, art, pose, print, progress, save, sound, award, leave, select }) {
  const ui = document.getElementById("visit");
  const title = ui.querySelector("h2"), place = ui.querySelector("small");
  const actions = [...ui.querySelectorAll("[data-station]")];
  const status = document.getElementById("visitStatus"), summary = document.getElementById("visitSummary");
  const boon = document.getElementById("visitBoon");
  const position = new THREE.Vector3(), outside = new THREE.Vector3(), ray = new THREE.Raycaster();
  const floor = new THREE.Plane(new THREE.Vector3(0,1,0),0);
  let room, door, chart, target, angle, time, beat, messageTime;
  const bounds = (n,r) => Math.max(-r,Math.min(r,n));
  const stations = [-4.43,4.43];
  function refresh() {
    const {stamps,trade} = progress().ledger;
    const craft = crafts[door.trade];
    actions[0].querySelector("strong").textContent = craft.title;
    actions[0].querySelector("span").textContent = "Restore vitals · " + craft.effect;
    const stamped = stamps.includes(door.id);
    actions[1].querySelector("strong").textContent = (stamped ? "Follow road to " : "Chart road to ") + chart.name;
    actions[1].querySelector("span").textContent = stamped ? "House stamped · Set compass" :
      "Reveal the road · +" + HOUSE_STAMP_XP + " XP · 1 house stamp";
    boon.textContent = trade ? "Active boon · " + crafts[trade].boon : "No active boon";
    summary.textContent = houseStampProgress(stamps, game.exploration.doors.length);
  }
  function open(next) {
    door = next;
    chart = chartFor(next,game.exploration);
    room = roomArt(next,art);
    target = null;
    time = beat = messageTime = 0;
    angle = 0;
    keys.clear();
    position.set(0,.153,3.17);
    place.textContent = door.town;
    title.textContent = door.name;
    ui.hidden = false;
    document.body.classList.add("indoors");
    status.textContent = "";
    refresh();
    sound("ui",.8);
  }
  function close() {
    if (!room) return;
    room = target = door = null;
    ui.hidden = true;
    document.body.classList.remove("indoors");
    keys.clear();
  }
  function nearest() {
    if (position.z > .48) return -1;
    return stations.findIndex(x=>Math.abs(position.x-x)<1.95);
  }
  function use(i) {
    const data = progress();
    const ledger = data.ledger;
    if (i===0) {
      ledger.trade = door.trade;
      player.health = player.maxHealth;
      player.guard = player.maxGuard;
      player.mana = player.maxMana;
      const craft = crafts[door.trade];
      status.textContent = "Rested · " + craft.boon + " · " + craft.effect;
      sound("quest",.84);
    } else {
      beat = .55;
      const before = sealReach(ledger.stamps);
      const { xp } = pressChart(ledger,door,game.exploration.atlas,chart.points);
      learnPlace(data, chart.id);
      if (xp) {
        award(xp);
        const bonus = sealReach(ledger.stamps) - before;
        status.textContent = "House stamped · +" + xp + " XP · Road to " + chart.name + " charted" +
          (bonus ? " · +" + bonus + " m map reveal radius" : "");
      } else {
        const {origin} = game.exploration;
        const road=chart.points.map(p=>({x:p.x+origin.x,z:p.z+origin.z}));
        select({label:chart.name,point:road.at(-1),road});
        status.textContent = chart.name+" · Follow the gold trail outside";
      }
      sound("ui",.85);
    }
    save();
    refresh();
    messageTime = 5;
  }
  function walkTo(i) {
    messageTime=0;
    target = { x:stations[i], z:-1.22, action:i };
  }
  function interact() {
    const i=nearest();
    if (i>=0) use(i);
    else if (position.z>2.45 && Math.abs(position.x)<1.85) leave();
  }
  function key(event) {
    if (!room) return false;
    if (event.code==="Tab") {
      event.preventDefault();
      const buttons=[...actions,document.getElementById("visitExit")];
      const current=buttons.indexOf(document.activeElement);
      const next=current===-1 ? (event.shiftKey ? 2 : 0) : (current+(event.shiftKey?2:1))%3;
      buttons[next].focus();
      return true;
    }
    if (["Space","Enter"].includes(event.code) && ui.contains(event.target) && event.target.closest("button")) return true;
    event.preventDefault();
    if (event.repeat) return true;
    if (event.code==="Escape") leave();
    else if (event.code==="Digit1" || event.code==="Digit2") walkTo(+event.code.at(-1)-1);
    else if (event.code==="KeyE" || event.code==="Enter") interact();
    else keys.add(event.code);
    return true;
  }
  function point(event) {
    if (event.target!==ui || !room) return;
    const x=event.clientX/innerWidth*2-1, y=1-event.clientY/innerHeight*2;
    ray.setFromCamera({x,y},room.camera);
    const p = ray.ray.intersectPlane(floor,new THREE.Vector3());
    if (!p) return;
    if (p.z < -2 && Math.abs(p.x)>1.8) walkTo(p.x<0 ? 0 : 1);
    else if (p.z>4.45 && Math.abs(p.x)<1.85) leave();
    else target={ x:bounds(p.x,5.55), z:Math.max(-1.72,Math.min(4.35,p.z)) };
  }
  actions.forEach((button,i)=>button.addEventListener("click",()=>walkTo(i)));
  document.getElementById("visitExit").addEventListener("click",leave);
  ui.addEventListener("click",point);
  function tick(dt,aspect,quiet,stick,pad) {
    if (!room) return;
    time += quiet ? 0 : dt;
    beat = Math.max(0,beat-dt);
    messageTime-=dt;
    const down=(a,b)=>Number(keys.has(a)||keys.has(b));
    let dx=down("KeyD","ArrowRight")-down("KeyA","ArrowLeft");
    let dz=down("KeyS","ArrowDown")-down("KeyW","ArrowUp");
    if (stick?.x || stick?.z) { dx=stick.x; dz=stick.z; }
    if (dx||dz) { target=null; messageTime=0; }
    if (target) {
      dx=target.x-position.x;
      dz=target.z-position.z;
    }
    const distance=Math.hypot(dx,dz), step=Math.min(dt*6.65*(target ? 1 : Math.min(1,distance)),distance);
    const x=position.x, z=position.z;
    if (distance>.001) {
      angle=Math.atan2(-dx,-dz);
      position.x=bounds(x+dx/distance*step,5.55);
      position.z=Math.min(4.38,Math.max(-1.68,z+dz/distance*step));
      if (!target && position.z>=4.37 && dz>0 && Math.abs(position.x)<1.48) { leave(); return; }
    }
    if (target && distance<step+.04) {
      if (target.action !== undefined) { angle=0; use(target.action); }
      target=null;
    }
    const i=nearest();
    actions.forEach((button,k)=>button.classList.toggle("close",i===k));
    if (messageTime<=0) {
      const cue = target?.action!==undefined ? "Walking to "+(target.action ? "map press" : crafts[door.trade].bench)
        : i>=0 ? (pad ? pad.X+" · " : "E · ")+actions[i].querySelector("strong").textContent
        : pad ? "Left stick to walk · D-pad and "+pad.A+" for stations · "+pad.B+" to leave"
        : "Walk or tap to move · 1 or 2 to use a station";
      setPromptText(status, cue);
    }
    room.draw(position,time,Math.sin(beat/.55*Math.PI),aspect);
    const body=player.group, parent=body.parent, yaw=body.rotation.y;
    outside.copy(body.position);
    room.scene.add(body);
    body.position.copy(position);
    body.rotation.y=angle;
    try {
      pose(dt,time,position.x-x,position.z-z);
      print(room.scene,room.camera);
    } finally {
      parent.add(body);
      body.position.copy(outside);
      body.rotation.y=yaw;
    }
  }
  return { open, close, key, interact, tick, get active(){return !!room;} };
}
