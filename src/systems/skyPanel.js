import { setPromptText } from "./gamepadPrompts.js";
import { Vector3 } from "../vendor/three-0.160.0.module.min.js";
import { cloudLine, distance } from "./skyIsles.js";
import { skyChart } from "./skyChart.js";
import { trialHint } from "./skyTrials.js";
import { attacking } from "./skyWilds.js";

// Show the attack's source, even when it is outside the camera frustum.
// Keep the bearing stable as the creature leaps or charges past the hero.
function warning(b,air,yaw) {
  const x=(b.startX ?? b.x)-air.x,z=(b.startZ ?? b.z)-air.z;
  const forward=-x*Math.sin(yaw)-z*Math.cos(yaw);
  const side=x*Math.cos(yaw)-z*Math.sin(yaw);
  if (Math.hypot(x,z)<.6 || forward>Math.abs(side)*1.3) return b.attack;
  if (forward<-Math.abs(side)) return b.attack+" · Behind";
  return b.attack+(side>0 ? " · Right" : " · Left");
}

function instructions(air,site,claimed,whale,handheld,pad,yaw) {
  const up=pad?pad.A:handheld?"Rise":"Space", down=pad?pad.B:handheld?"Dive":"Shift";
  const fire=pad?pad.RT:handheld?"Fire":"J / LMB", ride=pad?pad.Y:handheld?"Ride":"R";
  const p=site.plan, d=distance(air,p), got=claimed.includes(p.id);
  if (air.blocked) return ["Landing blocked","Move to open ground"];
  if (air.rising) return ["Thermal","Rising through the clouds"];
  if (air.y<cloudLine) return [air.vy<0?"Descending to the valley":"Climb above the clouds",up+" to climb · "+down+" to dive"];
  if (p.pack && (air.foot || air.deck)) {
    if (!air.foot) return [p.name,(handheld&&!pad?"Tap Dismount":ride+" to explore")+" · "+(site.clear?"Safe spring":"Wild beasts")];
    if (site.clear) return [p.name,site.harvested?ride+" to fly again":"Enter the spring to heal"];
    const danger=site.foes.find(b=>b.hp && attacking(b));
    const count=site.foes.filter(b=>b.hp).length;
    const title=danger ? warning(danger,air,yaw) : (air.target?.name || p.name)+" · "+count+" left";
    // The touch button itself shows the remaining dodge cooldown.
    if (handheld && !pad) return [title,"",!!danger];
    const dodge=air.dodge ? "Dodge "+air.dodge.toFixed(1)+" s" : (pad?.A || "Space")+" to dodge";
    return [title,dodge+" · "+ride+" to ride",!!danger];
  }
  if (air.foot) return got?[p.relic+" found",ride+" to fly again"]:trialHint(site.trial);
  if (site.active && !site.clear && !p.pack) {
    const foe=air.target || site.foes.find(f=>f.hp);
    const count=site.foes.filter(f=>f.hp).length;
    const danger=site.foes.find(f=>f.hp && f.wait<=.8);
    const height=Math.round(foe.y-air.y);
    const range=Math.ceil(Math.hypot(distance(air,foe),height));
    const approach=Math.abs(height)>18 ? (height>0?"Climb ":"Dive ")+Math.abs(height)+" m" : "Face the arrow";
    const title=air.target ? foe.name+" · "+Math.ceil(foe.hp)+" HP" : count+" guarding · "+approach;
    if (danger) {
      const split=danger.type==="ray" && danger.volley%2===1;
      const column=danger.type==="eye" && danger.volley%2===1;
      const tip=split ? "Stay in the gap" : column ? "Strafe sideways" : danger.type==="kite" ?
        "Break left or right" : "Climb or dive";
      return [warning(danger,air,yaw),tip,true];
    }
    if (!air.target) return [title,"Close in · Hold "+fire];
    const perk=air.combo===3?"Power shot":whale?"Song parries":range<=17?"Hot breath":"Close to 17 m";
    return [title,fire+" · "+perk+" · "+(air.combo+1)+"/4"];
  }
  if (air.deck) return [p.name,got?"Chime claimed · Fly past the rim":(handheld&&!pad?"Tap Dismount":ride+" to dismount")];
  if (p.pack) return [p.name,"Wild roost · "+down+" to land at "+p.y+" m"];
  if (site.clear && d<p.radius+7) return [p.name,d<p.radius-2?down+" to land · "+p.y+" m":"Aim inside the ring"];
  if (air.boost>0) return ["Tailwind · "+air.boost.toFixed(1)+" s",p.name+" · "+p.y+" m"];
  return [p.name,"Deck "+p.y+" m · "+claimed.length+"/3 chimes"];
}

export function flightPanel() {
  const hud=document.getElementById("flightHud");
  const title=hud.querySelector("strong"), detail=hud.querySelector("small"), altitude=hud.querySelector("b");
  const layer=document.createElement("div");
  layer.className="sky-effects";
  layer.setAttribute("aria-hidden","true");
  hud.after(layer);
  const chart=skyChart(layer);
  const items=Array.from({length:6},()=>{
    const node=document.createElement("span");
    layer.append(node);
    node.hidden=true;
    return {node,life:0};
  });
  let index=0;
  function hit(p,value,strong) {
    const it=items[index++%items.length];
    it.x=p.x; it.y=p.y; it.z=p.z;
    it.life=.57;
    it.node.textContent=value;
    it.node.className=strong?"power":"";
  }
  const vec=new Vector3();
  function render({air,dt,camera,origin,quiet,site,sites,gates,yaw,chimes}) {
    if (!layer.hidden) chart(air,site,sites,gates,yaw,chimes,dt);
    camera.updateMatrixWorld();
    for (const it of items) {
      if (it.life<=0) continue;
      it.life=Math.max(0,it.life-dt);
      vec.set(it.x,it.y+1.6,it.z).add(origin).project(camera);
      it.node.hidden=it.life<=0 || vec.z>1 || vec.z< -1;
      if (it.node.hidden) continue;
      const u=1-it.life/.57;
      it.node.style.left=(50+vec.x*50)+"%";
      it.node.style.top=(50-vec.y*50-(quiet?0:u*7))+"%";
      it.node.style.opacity=Math.min(1,it.life*5);
    }
  }
  function mode(shown,foot,wild) {
    document.body.classList.toggle("sky-rider",shown);
    document.body.classList.toggle("sky-walk",foot);
    document.body.classList.toggle("sky-hunt",wild);
    if (hud.hidden===shown) hud.hidden=layer.hidden=!shown;
  }
  function update(visible,handheld,horse,pad,air,site,chimes,yaw=0) {
    const shown=visible && !!air, foot=shown && air.foot;
    mode(shown,foot,!!(foot && site.plan.pack && !site.clear));
    if (!shown) {
      if (air) air.press=air.buffer=0;
      return;
    }
    const [heading,tip,incoming]=instructions(air,site,chimes,horse.mountId==="starwhale",handheld,pad,yaw);
    hud.classList.toggle("incoming",!!incoming);
    const height=Math.round(air.y)+" m";
    if (altitude.textContent!==height) altitude.textContent=height;
    if (title.textContent!==heading) title.textContent=heading;
    setPromptText(detail,tip);
    hud.classList.toggle("locked",!foot && !!air.target);
    if (!foot && air.target) {
      const period=horse.mountId==="starwhale" ? .41 : .245;
      hud.style.setProperty("--charge",Math.max(0,1-air.cooldown/period));
    }
  }
  function reset() {
    mode(false,false,false);
    for(const it of items){it.life=0;it.node.hidden=true;}
    document.body.classList.remove("above-clouds");
  }
  return {update,render,hit,reset,dispose:()=>layer.remove()};
}
