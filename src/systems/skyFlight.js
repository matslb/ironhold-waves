import { setPromptText } from "./gamepadPrompts.js";
import { mounts } from "./mounts.js";
import { cloudArt } from "./skyArt.js";
import { islands, takeOff, cloudLine, fly, fight, distance, islandWatch, walkDeck, recoverChime } from "./skyIsles.js";

export function createSkyFlight({parent, player, ground, safe, chimes, reward, impact, sound, damage, banner}) {
  const origin=parent.position, sites=islands.map(islandWatch);
  let air=null, art=null;
  const panel=document.getElementById("flightHud");
  const label=panel.querySelector("strong"), tip=panel.querySelector("small");
  const altitude=panel.querySelector("b");
  const localX=()=>player.position.x-origin.x, localZ=()=>player.position.z-origin.z;
  const floor=()=>ground(player.position.x,player.position.z);
  const events={
    deflect(bolt) {
      impact(bolt,14);
      sound(932,.31,{gain:.048});
    },
    shot(target,whale,close) {
      art.fire(air,target,whale,close);
      impact(target,target.hp ? 8 : 32);
      sound(whale ? 622 : close ? 220 : 294,.21,{gain:.046});
    },
    clear(plan) {
      sound(784,.85,{gain:.06});
      banner(plan.name+" safe · Land and dismount for the "+plan.relic,4);
    },
    hurt(shot) {
      damage(shot);
      return player.health<=0;
    }
  };
  function reset() {
    air=null;
    if (art) art.root.visible=false;
    panel.hidden=true;
    document.body.classList.remove("sky-rider","above-clouds","sky-walk");
  }
  function move(dt, horse, axis, fire, yaw) {
    if (!air && axis>0 && horse?.mounted && !horse.vault && mounts[horse.mountId].airSpeed) {
      air=takeOff(localX(),floor(),localZ());
      air.departure=player.position.clone();
      art ||= cloudArt(parent,sites);
      sound(392,.6,{gain:.06});
    }
    if (air) {
      air.x=localX(); air.z=localZ();
      air.cooldown=Math.max(0,air.cooldown-dt);
      air.target=null;
      if (air.foot) {
        walkDeck(air);
        player.position.x=origin.x+air.x;
        player.position.z=origin.z+air.z;
        const site=sites.find(s=>s.plan===air.deck);
        if (recoverChime(air,site,chimes())) {
          const p=site.plan;
          reward(p);
          sound(1046,.85,{gain:.08});
          banner(p.relic+" · "+chimes().length+"/3 · +"+p.crowns+" crowns · +"+p.xp+" XP",4);
        }
      } else {
        const y=floor();
        const canLand=air.y>y+12 || safe(player.position.x,player.position.z,mounts[horse.mountId].radius);
        if (fly(air,mounts[horse.mountId],dt,axis,y,canLand)) reset();
      }
    }
    for (const site of sites) {
      if (air || site.active || site.reset>0) fight(site,air,dt,yaw,fire,horse?.mountId==="starwhale",events);
    }
  }
  function board(horse) {
    const site=sites.find(s=>s.plan===air.deck);
    if (!site?.clear) {
      banner(site ? "Defeat the guardians before dismounting" : "Land on clear ground or an island first",2);
      return;
    }
    horse.mounted=air.foot;
    air.foot=!horse.mounted;
    if (air.foot) {
      // Leave the mount where it touched down. Ride calls it back across the deck.
      horse.position.copy(player.position);
      player.position.x+=1.85;
      sound(330,.38,{gain:.04});
    } else {
      horse.position.copy(player.position);
      sound(440,.4,{gain:.04});
    }
    player.velocity.set(0,0,0);
    horse.velocity.set(0,0,0);
  }
  function destination() {
    const live=sites.find(site=>site.active && !site.clear);
    if (live) return live;
    const targets=sites.filter(s=>!chimes().includes(s.plan.id));
    return (targets.length ? targets : sites).reduce((a,b)=>distance(air,a.plan)<distance(air,b.plan)?a:b);
  }
  function route() {
    if (!air || air.y<cloudLine || air.rising) return null;
    const site=destination();
    const target=air.target || site.foes.find(f=>site.active && f.hp>0) || site.plan;
    return {target,name:target.name,meters:Math.round(distance(air,target))};
  }
  function hud(visible,handheld,horse,pad) {
    const shown=visible && !!air;
    document.body.classList.toggle("sky-rider",shown);
    document.body.classList.toggle("sky-walk",shown && !!air?.foot);
    if (panel.hidden===shown) panel.hidden=!shown;
    if (!shown) return;
    const up=pad?pad.A:handheld?"Rise":"Space", down=pad?pad.B:handheld?"Dive":"Shift";
    const fire=pad?pad.RT:handheld?"Fire":"LMB or J", ride=pad?pad.Y:handheld?"Tap Ride":"R";
    let title=mounts[horse.mountId].name, detail=up+" to climb · "+down+" to descend";
    if (air) {
      const site=destination(), plan=site.plan, d=distance(air,plan);
      title="Climb above the clouds";
      if (air.blocked) { title="Landing blocked"; detail="Move to open ground"; }
      else if (air.rising) { title="Thermal"; detail="Rising through the clouds"; }
      else if (air.foot) {
        title=air.deck.name;
        detail=chimes().includes(air.deck.id) ? ride+" to fly again" : "Walk to the golden chime";
      } else if (air.y>=cloudLine) {
        title=plan.name;
        if (site.active && !site.clear) {
          const left=site.foes.filter(f=>f.hp).length;
          const foe=air.target || site.foes.find(f=>f.hp);
          const height=Math.round(foe.y-air.y);
          const direction=Math.abs(height)>18 ? (height>0 ? "Climb " : "Dive ")+Math.abs(height)+" m" : "Face the arrow";
          const range = Math.ceil(Math.hypot(foe.x-air.x, foe.y-air.y, foe.z-air.z));
          title=left+" guarding · "+(air.target ? air.target.name+" · "+range+" m" : direction);
          detail=air.target ? "Hold "+fire+" · "+(horse.mountId === "starwhale" ? "Song turns aside a bolt"
            : range<=17 ? "Fierce breath +40%" : "Stronger within 17 m") : "Close in · Dodge with "+up+" / "+down;
        } else if (air.deck && chimes().includes(air.deck.id)) detail="Chime claimed · Fly past the rim";
        else if (air.deck) detail=pad?pad.Y+" to dismount":handheld?"Tap Dismount":"R to dismount";
        else if (site.clear && d<plan.radius-2 && !chimes().includes(plan.id)) detail=down+" to land · "+plan.y+" m";
        else if (d<plan.radius+7 && !chimes().includes(plan.id)) detail="Aim for the golden circle";
        else detail="Deck "+plan.y+" m · "+chimes().length+"/3 chimes";
      } else if (air.vy<0) title="Descending to the valley";
    }
    const height=air ? Math.round(air.y)+" m" : "↑";
    if (altitude.textContent!==height) altitude.textContent=height;
    if (label.textContent!==title) label.textContent=title;
    setPromptText(tip, detail);
  }
  function render(t,dt,camera) {
    document.body.classList.toggle("above-clouds",!!air && air.y>=cloudLine);
    art?.render(air,t,dt,camera,chimes());
  }
  return {move,board,render,route,hud,reset,sites,get air(){return air;},
    dispose(){reset(); art?.dispose();}};
}
