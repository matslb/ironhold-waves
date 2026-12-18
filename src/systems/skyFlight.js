import { mounts } from "./mounts.js";
import { cloudArt } from "./skyArt.js";
import { summits, takeOff, cloudLine, valleyClearance, fly, fight, distance, islandWatch, walkDeck, recoverChime, windways, catchWind } from "./skyIsles.js";
import { stepTrial, trialTarget } from "./skyTrials.js";
import { islandCombat } from "./skyCombat.js";
import { flightPanel } from "./skyPanel.js";

export function createSkyFlight({parent, player, ground, safe, obstacleTop, chimes, reward, impact, weaponHit, sound, daylight, effect=()=>{}, damage, banner, quiet=()=>false, level=()=>1, difficulty}) {
  const origin=parent.position, sites=summits.map(islandWatch), gates=windways();
  const panel=flightPanel();
  let air=null, art=null, combat=null, yaw=0;
  const localX=()=>player.position.x-origin.x, localZ=()=>player.position.z-origin.z;
  const floor=()=>ground(player.position.x,player.position.z);
  function at(name,point,gain) {
    const pan=((point.x-air.x)*Math.cos(yaw)-(point.z-air.z)*Math.sin(yaw))/Math.max(6,distance(air,point));
    const range=Math.min(1,distance(air,point)/74);
    effect(name,gain*(1-.56*range),pan*.8,range);
  }
  function chords(hz,ratios,gain=.035) {
    ratios.forEach((f,i)=>sound(hz*f,.64,{gain,delay:.115*i,attack:.015}));
  }
  const events={
    gust(gate) {
      art.burst(gate,0x8efffc,6);
      effect("evade",.55);
      chords(523,[1,1.25,1.5]);
    },
    deflect(bolt) {
      impact(bolt,14,0x76fff2);
      art.burst(bolt,0x80ffff,2.4);
      panel.hit(bolt,"Parry",true);
      effect("parry",.56);
    },
    breakGuard(foe) {
      panel.hit(foe,"Interrupted",true);
      at("guardBreak",foe,.74);
    },
    warn(foe) {
      if (foe.move) {
        const cue=foe.type==="brute" ? "frostCall" : foe.type==="ram" ? "rootCharge" : "hiss";
        at(cue,foe,.61);
      } else {
        at(foe.type==="ray"?"wispHum":"bowDraw",foe,.48);
        sound(foe.type==="eye"?155:247,.37,{type:"triangle",endFrequency:494,gain:.023});
      }
    },
    launch(foe) {
      const spit=foe.mode==="spit";
      const cue=spit?"spit":foe.type==="ram"?"sweep":foe.type==="brute"?"mireSwing":"spiderLunge";
      at(cue,foe,.65);
      if (!spit) impact({...foe,y:foe.y+.12},8,foe.type==="brute"?0x94deff:0xffc75b);
    },
    volley(foe) {
      at(foe.type==="eye" ? "lightning" : "burst",foe,.65);
      art.burst(foe,0xff7184,3);
    },
    strike(foe) {
      const ram=foe.type==="ram", heavy=foe.type==="brute";
      const point={...(ram ? foe : foe.aim),y:foe.y+.28};
      const tint=heavy ? 0x9aeaff : ram ? 0xff8045 : 0xbaff5e;
      at(heavy?"mireSlam":ram?"bash":"venomImpact",point,.85);
      impact(point,heavy?26:15,tint);
      art.burst(point,tint,foe.radius,true);
    },
    hit(beast,amount,reward) {
      const point={...beast,y:beast.y+beast.lift+(beast.type==="brute"?2.1:1.2)};
      const kill=beast.hp<=0;
      if (kill && air.target===beast) air.target=null;
      weaponHit(point,kill,reward);
      panel.hit(point,amount,kill || !!reward?.precise);
      impact(point,kill ? 25 : 9,kill ? 0xffbc5b : 0xffe19b);
      if (kill) art.burst(point,0xffb666,4);
      at(kill?"shellHit":"hit",point,kill ? .9 : .48);
    },
    shot(target,whale,close,power,chain) {
      air.buffer=0;
      art.fire(air,target,whale,close,chain);
      const color=chain ? 0xffed8c : whale ? 0x80fff2 : 0xff962f;
      const point=target;
      impact(point,target.hp ? 8 : 28,color);
      panel.hit(point,power,chain);
      if (!target.hp || chain) {
        art.burst(point,color,chain?4:6);
        at(target.hp ? "guardBreak" : "shellHit",target,.8);
      }
      at(whale?"frostbind":"dragonFire",target,.42);
      const pitch=whale?622:close?220:294;
      sound(pitch*(1+air.combo*.12),.24,{gain:.034,endFrequency:chain?1046:pitch*(whale?1.72:.66),type:whale?"sine":"triangle"});
    },
    clear(plan) {
      chords(392,[1,1.25,1.5,2]);
      effect("resolve",.73);
      banner(plan.pack ? "Spring restored · Step into its light" : plan.name+" safe · Land and solve the seal",3);
    },
    hurt(shot) {
      damage(shot);
      return player.health<=0;
    }
  };
  function cue(kind,hz,point) {
    if (kind==="open") {
      chords(hz/2,[1,1.5,2,2.5]);
      art.burst(point,0xffdd65,10,true);
      banner("Seal open · Return to the chime",2);
    } else {
      if (kind==="mirror" || kind==="tide") at(kind==="mirror"?"rune":"bottle",point,.6);
      sound(hz,.8,{gain:.061,endFrequency:kind==="miss"?92:hz});
      sound(hz*2.01,.49,{gain:.016});
      if (kind==="miss") panel.hit({...point,y:air.y+1},"Listen again",false);
    }
  }
  function reset() {
    air=combat=null;
    art?.hide();
    panel.reset();
  }
  function controls(dt,axis,fire) {
    for (const key of ["cooldown","evade","grace","dodge","buffer","tap","chainTime"]) {
      air[key]=Math.max(0,air[key]-dt);
    }
    if (!air.chainTime) air.combo=0;
    if (axis && (air.press || axis!==air.lastAxis)) {
      const dash=air.foot ? axis>0 && air.deck.pack && !sites.find(s=>s.plan===air.deck).clear : air.tap && axis===air.tapAxis && air.y>=cloudLine;
      if (dash && !air.dodge && !air.rising) {
        air.evade=.33;
        air.dodge=1.55;
        air.dashAxis=axis;
        if (air.foot) {
          const {x,z}=player.velocity, speed=Math.hypot(x,z);
          air.stepX=speed>.3 ? x/speed : Math.cos(yaw);
          air.stepZ=speed>.3 ? z/speed : -Math.sin(yaw);
        }
        effect("evade",.7);
        art.burst({...air,y:air.y+1},0x65fafa,3.5);
      }
      air.tap=.35;
      air.tapAxis=axis;
    }
    air.press=0;
    air.lastAxis=axis;
    if (fire && !air.held) air.buffer=.18;
    air.held=fire;
  }
  function explore(dt) {
    const site=sites.find(s=>s.plan===air.deck);
    if (air.evade>0) {
      const length=dt*18*air.evade/.33;
      air.x+=length*air.stepX;
      air.z+=length*air.stepZ;
    }
    walkDeck(air);
    player.position.x=origin.x+air.x;
    player.position.z=origin.z+air.z;
    const p=site.plan;
    if (p.pack) {
      if (!site.clear || site.harvested || distance(air,p)>2.9) return;
      site.harvested=true;
      const healed=Math.min(player.maxHealth-player.health,Math.ceil(player.maxHealth*.32));
      player.health+=healed;
      reward(p);
      chords(440,[1,1.25,1.5]);
      art.burst(p,0x6dffe1,5,true);
      banner("Cloud spring · +"+Math.round(healed)+" health · +"+p.xp+" XP",3);
    } else if (!chimes().includes(p.id)) {
      stepTrial(site,air,dt,cue);
      if (recoverChime(air,site,chimes())) {
        reward(p);
        const complete=chimes().length===3;
        const root={bell:523,tide:659,crown:784}[p.id];
        chords(complete?392:root,complete?[1,1.25,1.5,2,2.5,3,4]:[1,1.5,2]);
        effect("bellSurge",.67);
        art.burst(p,0xffcd57,8,true);
        const count=complete?"All three chimes sing":chimes().length+"/3";
        banner(p.relic+" · "+count+" · +"+p.crowns+" crowns · +"+p.xp+" XP",4);
      }
    }
  }
  function move(dt,horse,axis,fire,heading) {
    yaw=heading;
    if (!air && axis>0 && horse?.mounted && !horse.vault && mounts[horse.mountId].airSpeed) {
      air=takeOff(localX(),floor(),localZ());
      air.departure=player.position.clone();
      art ||= cloudArt(parent,sites,gates,daylight);
      sound(392,.6,{gain:.06});
    }
    if (air) {
      const mount=mounts[horse?.mountId];
      const clearance=mount && !air.foot && air.y<cloudLine
        ? valleyClearance(air,player.position,origin,mount.radius,safe,obstacleTop) : null;
      air.x=localX(); air.z=localZ();
      air.target=null;
      axis=air.press || axis;
      controls(dt,axis,fire);
      // Complete the first impulse even when a tap ends between two frames.
      if (!axis && air.evade>.14) axis=air.dashAxis;
      if (air.foot) explore(dt);
      else {
        const y=floor(), previous=air.y;
        if (fly(air,mount,dt,axis,y,clearance?.canLand ?? true,clearance?.top)) reset();
        else if (previous<cloudLine && air.y>=cloudLine) {
          effect("dragonFlap",.45);
          chords(294,[1,1.5,2,2.5]);
          if (!air.arrived) banner("The Hidden Mountains · Follow the wind rings",3);
          air.arrived=true;
        }
      }
      if (air) catchWind(air,gates,dt,events);
    }
    const riderLevel=air ? level() : 1;
    for (const site of sites) {
      if (air || site.active || site.reset>0) fight(site,air,dt,yaw,!air?.foot && (fire || air?.buffer>0),horse?.mountId==="starwhale",events,riderLevel,difficulty?.healthRate);
    }
    combat?.update(dt);
  }
  function board(horse) {
    const site=sites.find(s=>s.plan===air.deck);
    if (!site || (!site.clear && !site.plan.pack)) {
      banner(site ? "Defeat the guardians before dismounting" : "Land on clear ground or an island first",2);
      return;
    }
    horse.mounted=air.foot;
    air.foot=!horse.mounted;
    combat=air.foot ? islandCombat(site,origin,events) : null;
    air.cooldown=air.dodge=0;
    air.evade=air.buffer=air.combo=air.press=air.tap=0;
    air.target=air.lock=null;
    if (air.foot) {
      // Leave the player on the landing spot. Park the wings to the side
      // with the most room, even when we landed right next to the rim.
      let room=-1;
      for (const side of [-6,6]) {
        const spot={deck:air.deck,x:air.x+side*Math.cos(yaw),z:air.z-side*Math.sin(yaw)};
        walkDeck(spot);
        const gap=distance(spot,air);
        if (gap>room) {
          room=gap;
          horse.position.set(origin.x+spot.x,player.position.y,origin.z+spot.z);
        }
      }
      sound(330,.38,{gain:.04});
    } else {
      horse.position.copy(player.position);
      for (const beast of site.foes) beast.slow=beast.burning=beast.marked=beast.open=false;
      if (site.trial) site.trial.touching=-1;
      sound(440,.4,{gain:.04});
    }
    player.velocity.set(0,0,0);
    horse.velocity.set(0,0,0);
  }
  function destination() {
    const current=sites.find(s=>s.plan===air.deck) || sites.find(s=>s.active &&
      (s.plan.pack ? distance(air,s.plan)<s.plan.radius+16 : !s.clear || !chimes().includes(s.plan.id)));
    if (current) return current;
    const targets=sites.filter(s=>!s.plan.pack && !chimes().includes(s.plan.id));
    return (targets.length ? targets : sites).reduce((a,b)=>distance(air,a.plan)<distance(air,b.plan)?a:b);
  }
  function route() {
    if (!air || air.y<cloudLine || air.rising) return null;
    const site=destination(),p=site.plan;
    let target=p,name=p.name;
    if (air.foot && site.trial && !chimes().includes(p.id)) {
      target=trialTarget(site);
      if (!target) return null;
      name=target.number ? "Plate "+target.number : site.trial.solved ? p.relic : "Listen";
    } else if (site.active && !site.clear && (!p.pack || air.foot)) {
      target=air.target || site.foes.find(f=>f.hp>0);
      name=target.name;
    } else if (air.foot && p.pack && site.clear) name="Cloud spring";
    return {target,name,meters:Math.round(distance(air,target))};
  }
  function hud(visible,handheld,horse,pad) {
    panel.update(visible,handheld,horse,pad,air,air && destination(),chimes(),yaw);
  }
  function render(t,dt,camera,horse) {
    document.body.classList.toggle("above-clouds",!!air && air.y>=cloudLine);
    const reduced=quiet();
    art?.render(air,t,dt,camera,chimes(),reduced,horse,air ? level() : 1);
    const site=air && air.y>=cloudLine && !air.rising ? destination() : null;
    panel.render({air,dt,camera,origin,quiet:reduced,site,sites,gates,yaw,chimes:chimes()});
  }
  return {move,board,render,route,hud,reset,sites,gates,get air(){return air;},
    get combat(){return combat;},
    trigger(){ if (air && !air.foot) air.buffer=.21; },
    pressAxis(axis){ if (air) air.press=axis; },
    dispose(){reset(); art?.dispose(); panel.dispose();}};
}
