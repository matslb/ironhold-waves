import test from "node:test";
import assert from "node:assert/strict";
import { indexScenery, sceneryTop } from "../src/systems/sightlines.js";
import { Box3, Vector3, Group, PerspectiveCamera } from "../src/vendor/three-0.160.0.module.min.js";
import { mounts, mountUnlocked } from "../src/systems/mounts.js";
import { landFlight, newFlight, readMoonwake, flightLength } from "../src/systems/moonwake.js";
import { advanceMount } from "../src/systems/valleyMotion.js";
import {
  islands, islandWatch, takeOff, valleyClearance, fly, ceiling, cloudLine, fight, walkDeck, distance,
  recoverChime, readChimes
} from "../src/systems/skyIsles.js";
import { sentinel } from "../src/systems/skyCreatures.js";
import { cloudArt, starwhaleMount } from "../src/systems/skyArt.js";

const dt=1/30;
const events={shot(){},clear(){},hurt(){}};

test("only a single completed 20/20 flight unlocks the Starwhale",()=>{
  const save={moonwake:readMoonwake({best:[3,4,6]})};
  const finish=score=>landFlight(save.moonwake,{...newFlight(),time:flightLength,score});
  assert.equal(finish(14).first,true);
  assert.equal(finish(19).first,false);
  assert.ok(!mountUnlocked(save,"starwhale"));
  landFlight(save.moonwake,{...newFlight(),time:flightLength-.1,score:20});
  assert.ok(!mountUnlocked(save,"starwhale"));
  assert.equal(finish(20).first,false);
  finish(4);
  assert.ok(mountUnlocked(save,"starwhale"));
  assert.ok(!mountUnlocked({starwhaleUnlocked:true},"starwhale"));
  assert.ok(!mountUnlocked({moonwake:readMoonwake({best:[3],record:20})},"starwhale"));
});

test("both flying mounts climb, hover at absolute height and descend only onto clear terrain",()=>{
  assert.deepEqual(Object.keys(mounts).filter(k=>mounts[k].airSpeed),["drake","starwhale"]);
  assert.ok(mounts.drake.climb>mounts.starwhale.climb);
  assert.ok(mounts.drake.airSpeed<mounts.starwhale.airSpeed);
  for (const mount of [mounts.drake,mounts.starwhale]) {
    const air=takeOff(0,5,0);
    for(let i=0;i<450;i++) assert.equal(fly(air,mount,dt,1,5,true),false);
    assert.equal(air.y,ceiling);
    for(let i=0;i<120;i++) fly(air,mount,dt,-1,6,true);
    const y=air.y;
    assert.ok(y<ceiling && y>cloudLine);
    for(let i=0;i<60;i++) fly(air,mount,dt,0,i/3,true);
    assert.equal(air.y,y);
    for(let i=0;i<400;i++) assert.ok(!fly(air,mount,dt,-1,4,false));
    assert.ok(air.blocked && air.y>4);
    let landed=false;
    for(let i=0;i<50 && !landed;i++) landed=fly(air,mount,dt,-1,4,true);
    assert.ok(landed);
  }
});

test("crossing blocked landing spots at low altitude never lifts either flying mount",()=>{
  for(const mount of [mounts.drake,mounts.starwhale]) {
    for(const hz of [30,60,120]) {
      const air=takeOff(5,5,-7);
      for(const clear of [true,false,true,false]) {
        fly(air,mount,1/hz,0,1,clear);
        assert.equal(air.y,5);
        assert.equal(air.blocked,false);
      }
      for(let i=0;i<hz;i++) {
        const before=air.y;
        assert.equal(fly(air,mount,1/hz,-1,1,false),false);
        assert.ok(air.y<=before);
      }
      assert.equal(air.y,3.5);
      assert.equal(air.vy,0);
      assert.equal(air.blocked,true);
      let landed=false;
      for(let i=0;i<hz && !landed;i++) landed=fly(air,mount,1/hz,-1,1,true);
      assert.ok(landed);
    }
  }
});

test("a low rider clears small props, slides along tall walls and can descend onto neither",()=>{
  const origin={x:180,z:-10};
  const grid=indexScenery(new Group(),[],[
    new Box3(new Vector3(181,1,-12),new Vector3(182,2,-8)),
    new Box3(new Vector3(190,1,-12),new Vector3(193,7,-8))
  ]);
  const air=takeOff(0,5,0), mount=mounts.drake;
  const top=(x,z,radius)=>sceneryTop(grid,x,z,radius);
  const step=(position,axis)=>{
    const {canLand,top:roof}=valleyClearance(air,position,origin,mount.radius,()=>false,top);
    air.x=position.x-origin.x;
    air.z=position.z-origin.z;
    assert.equal(fly(air,mount,dt,axis,1,canLand,roof),false);
  };
  step({x:181,z:-10},0);
  assert.equal(air.x,1);
  assert.equal(air.y,5);
  step({x:189,z:-10},0);
  step({x:189.5,z:-9.5},0);
  assert.equal(air.x,9);
  assert.equal(air.z,.5);
  assert.equal(air.y,5);
  for(let i=0;i<8;i++) step({x:189,z:-9.5},1);
  for(let i=0;i<12;i++) step({x:191,z:-9.5},-1);
  assert.equal(air.x,11);
  assert.equal(air.y,7);
  assert.equal(air.blocked,true);
});

test("riders can ascend through each hidden island, walk its rim and fly away",()=>{
  for(const deck of islands) {
    assert.ok(Math.hypot(deck.x,deck.z)+deck.radius<460);
    assert.ok(deck.y>cloudLine && deck.y<ceiling);
    const air=takeOff(deck.x,0,deck.z);
    for(let i=0;i<500;i++) fly(air,mounts.drake,dt,1,0,true);
    for(let i=0;i<400;i++) assert.ok(!fly(air,mounts.drake,dt,-1,0,true));
    assert.equal(air.deck,deck);
    assert.equal(air.y,deck.y);
    air.foot=true;
    air.x+=100;
    walkDeck(air);
    assert.ok(distance(air,deck)<deck.radius);
    air.foot=false;
    air.x+=15;
    fly(air,mounts.drake,dt,-1,0,true);
    assert.equal(air.deck,null);
    assert.ok(air.y<deck.y);
  }
});

test("hidden guards never shoot at the valley, both mount attacks can defeat every watch",()=>{
  for(const whale of [false,true]) for(const plan of islands) {
    const site=islandWatch(plan);
    const air=takeOff(plan.x,1,plan.z+22);
    for(let i=0;i<160;i++) fight(site,air,dt,0,true,whale,events);
    assert.equal(site.active,false);
    assert.equal(site.shots.length,0);
    assert.ok(site.foes.every(f=>f.hp===f.health));
    air.y=plan.y+10;
    let cleared=0;
    for(let i=0;i<750 && !site.clear;i++) {
      air.cooldown-=dt;
      fight(site,air,dt,0,true,whale,{...events,clear(){cleared++;}});
    }
    assert.equal(cleared,1);
    assert.ok(site.foes.every(f=>f.hp===0));
    assert.equal(site.shots.length,0);
    air.deck=plan;
    air.foot=true;
    for(let i=0;i<2000;i++) fight(site,air,dt,0,false,whale,events);
    assert.ok(site.clear,"a player still exploring must be able to remount");
    for(let i=0;i<1780;i++) fight(site,null,dt,0,false,whale,events);
    assert.ok(site.clear);
    for(let i=0;i<30;i++) fight(site,null,dt,0,false,whale,events);
    assert.ok(!site.clear);
    assert.ok(site.foes.every(f=>f.hp===f.health));
  }
});

test("sky attacks telegraph, lock on release and can be dodged by changing altitude",()=>{
  const plan=islands[0];
  function encounter(dodge) {
    const site=islandWatch(plan), air=takeOff(plan.x,plan.y+8,plan.z+30);
    site.foes.length=1;
    let hits=0,warning=false;
    for(let i=0;i<120;i++) {
      const foe=site.foes[0];
      if (foe.wait<.8 && !site.shots.length) warning=true;
      if (dodge && site.shots.length) fly(air,mounts.drake,dt,1,0,true);
      fight(site,air,dt,0,false,false,{...events,hurt(s){hits++;assert.ok(s.power>0);}});
    }
    assert.ok(warning);
    return hits;
  }
  assert.equal(encounter(false),1);
  assert.equal(encounter(true),0);
});

import { stepTrial } from "../src/systems/skyTrials.js";

function solve(site,air) {
  const {plan,trial}=site;
  const where=(x,z)=>{air.x=x;air.z=z;stepTrial(site,air,dt,()=>{});};
  if (plan.id==="bell") {
    where(plan.x,plan.z);
    for(let i=0;i<105;i++)stepTrial(site,air,dt,()=>{});
  }
  const steps={bell:[1,3,0,2],tide:[0,1,2],crown:[0,0,1,2,2,2]};
  for(const i of steps[plan.id]) {
    where(plan.x+4,plan.z+4);
    where(trial.pads[i].x,trial.pads[i].z);
  }
  assert.equal(trial.solved,true,plan.name);
}

test("chimes require a solved seal after victory, then a visit to the centre on foot, once per player",()=>{
  const me=[],other=[];
  for(const plan of islands) {
    const site=islandWatch(plan), air=takeOff(plan.x,plan.y,plan.z);
    air.deck=plan;
    assert.ok(!recoverChime(air,site,me));
    site.clear=true;
    assert.ok(!recoverChime(air,site,me));
    air.foot=true;
    assert.ok(!recoverChime(air,site,me),"landing at the centre cannot skip the puzzle");
    solve(site,air);
    air.x=plan.x+10;
    air.z=plan.z;
    assert.ok(!recoverChime(air,site,me));
    air.x=plan.x;
    assert.ok(recoverChime(air,site,me));
    assert.ok(!recoverChime(air,site,readChimes(me)));
    const separate=islandWatch(plan);
    separate.clear=true;
    assert.ok(!recoverChime(air,separate,other));
    solve(separate,air);
    air.x=plan.x;
    air.z=plan.z;
    assert.ok(recoverChime(air,separate,other));
  }
  assert.deepEqual(readChimes([...me,...me,"unknown"]),other);
  assert.deepEqual(readChimes(),[]);
});

test("sky render hides the islands from below, updates threats and disposes its resources",()=>{
  const parent=new Group(), camera=new PerspectiveCamera();
  const sites=islands.map(islandWatch), art=cloudArt(parent,sites);
  const p=islands[0], air=takeOff(p.x,0,p.z);
  art.render(air,1,dt,camera,[]);
  assert.equal(art.root.visible,false);
  air.y=p.y+10;
  fight(sites[0],air,dt,0,true,true,events);
  art.fire(air,sites[0].foes[0],true);
  art.render(air,2,dt,camera,[]);
  assert.equal(art.root.visible,true);
  art.root.updateMatrixWorld();
  const bars=[];
  art.root.traverse(obj=>{
    assert.ok(obj.matrixWorld.elements.every(Number.isFinite));
    assert.equal(obj.userData.levelBadge,undefined);
    if(obj.userData.frame && obj.visible && obj.parent.visible) bars.push(obj);
  });
  assert.ok(bars.length>0);
  for (const bar of bars) {
    const [fill]=bar.children;
    assert.equal(fill.material.color.getHexString(),"ffe349");
    assert.ok(bar.userData.frame.scale.y > fill.scale.y);
  }
  art.render(null,3,dt,camera,[]);
  assert.equal(art.root.visible,false);
  art.dispose();
  assert.equal(parent.children.length,0);
});

test("sky targeting and recovery highlight the rim without masking difficulty or missing health",()=>{
  const air=takeOff(0,0,0), camera=new PerspectiveCamera();
  camera.position.z=20;
  const guard=sentinel("kite");
  const foe={x:0,y:0,z:0,level:12,wait:1,hp:20,health:80};
  guard.animate(foe,0,air,camera,1);
  const bar=guard.root.children.find(c=>c.userData.frame);
  const [fill,rim]=bar.children;
  const initial=fill.material.color.getHexString();
  for (const [target,open,heroLevel,color] of [[null,false,1,null],[foe,false,1,0x74fff0],[foe,true,1,0xffbd41],[null,false,12,null]]) {
    air.target=target;
    foe.open=open;
    guard.animate(foe,0,air,camera,heroLevel);
    assert.equal(rim.visible,color!==null);
    if (color) assert.equal(rim.material.color.getHex(),color);
    assert.equal(fill.scale.x,.25);
    assert.equal(fill.material.color.getHexString(),heroLevel===1?"c474ff":"ffe349");
    assert.equal(fill.material.color.getHexString()===initial,heroLevel===1);
  }
  foe.open=true;
  for (const x of [40,40.01,49.99,50,70,30]) {
    air.x=x;
    guard.animate(foe,0,air,camera,12);
    assert.equal(bar.visible,x<50);
    if (bar.visible) {
      assert.equal(bar.userData.levelBadge,undefined);
      assert.equal(rim.visible,x<=40);
      assert.equal(fill.material.color.getHexString(),"ffe349");
      assert.equal(fill.scale.x,.25);
    }
    assert.ok(guard.root.visible);
  }
});

test("Starwhale animation, coat and fitted armor are independent per mount",()=>{
  const whale=starwhaleMount(), other=starwhaleMount();
  const initial=whale.body.geometry.attributes.color.array.slice();
  const count=whale.group.children.length;
  for (const id of ["scale","plate","briarweave","breakwater","sunhawk","frosthart"]) {
    whale.dress("orchid",id);
    assert.equal(whale.group.children.length,count+1);
    assert.ok(Number.isFinite(advanceMount(whale,23,dt,.52)));
    assert.notDeepEqual(whale.body.geometry.attributes.color.array,initial);
    assert.deepEqual(other.body.geometry.attributes.color.array,initial);
  }
  whale.dress("","");
  assert.equal(whale.group.children.length,count);
  assert.deepEqual(whale.body.geometry.attributes.color.array,initial);
});

test("a Drake rewards closing distance and a Starwhale song deflects only the nearest incoming bolt",()=>{
  const plan=islands[0];
  function shot(whale,offset) {
    const site=islandWatch(plan), air=takeOff(plan.x,plan.y+7,plan.z+offset);
    site.foes.length=1;
    const bolt={x:air.x,y:air.y+2,z:air.z-4,vx:0,vy:0,vz:10,life:3};
    site.shots.push(bolt,{...bolt,z:air.z-5},{...bolt,vz:-10,z:air.z-3});
    fight(site,air,dt,0,true,whale,{...events,deflect:s=>assert.equal(s,bolt)});
    const foe=site.foes[0];
    return [foe.health-foe.hp,site.shots.length];
  }
  assert.deepEqual(shot(false,24),[21,3]);
  assert.deepEqual(shot(false,43),[15,3]);
  assert.deepEqual(shot(true,24),[26,2]);
});
