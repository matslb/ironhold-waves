import test from "node:test";
import assert from "node:assert/strict";
import { createBrood, raceLimit, ventRadius, warmup } from "../src/systems/drakeQuest.js";
import { drakeTrials } from "../src/content/localHelp.js";
import { waypointFor } from "../src/systems/wayfinding.js";

function trial(progress) {
  const quest = {id:"skyDrake",state:"active",progress,objective:drakeTrials[progress].objective,giver:"Brunna"};
  const brood = createBrood(quest,{x:180,z:0});
  const step = (point,dt=.05,mounted=false,grounded=true)=>brood.tick(dt,point,mounted,grounded);
  const walk = (from,to,speed=5.7)=>{
    const n = Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/speed/.05);
    for (let i=1;i<=n;i++) {
      const event = step({x:from.x+(to.x-from.x)*i/n,z:from.z+(to.z-from.z)*i/n});
      if (event?.complete || event?.message) return event;
    }
  };
  return {quest,brood,step,walk,points:brood.points};
}

test("the egg needs three separate breaths, with a grounded retreat after each flare",()=>{
  const {brood,step,points:[fire]} = trial(2);
  const out = {...fire,x:fire.x+ventRadius+.2};
  step(fire,1,true);
  step(fire,1,false,false);
  assert.equal(brood.heat,0);
  step(fire,.4);
  step(out);
  assert.equal(brood.breaths,0);
  for (let i=0;i<3;i++) {
    step(fire,warmup);
    assert.equal(brood.guide().back,true);
    step(out,.1,false,false);
    assert.equal(brood.breaths,i);
    assert.equal(step(out).complete,i===2);
    if (i===0) {
      step(fire,warmup);
      assert.match(step(fire,2).message,/hot/);
      assert.equal(brood.breaths,1);
      assert.equal(step(out,1.1),undefined);
    }
  }
});

test("a lost hatchling waits on the pass and each feather requires both travellers",()=>{
  const {brood,step,points:[start,a,b,end],walk} = trial(3);
  step(end);
  assert.equal(brood.target(),brood.chick);
  step(start);
  step(a,.1,true);
  assert.equal(brood.target(),a);
  step(a);
  assert.match(brood.guide().label,/Wait/);
  step(start);
  for (const [from,to] of [[start,a],[a,b],[b,end]]) {
    assert.equal(brood.target(),to);
    walk(from,to);
    let result;
    for (let j=0;j<60 && !result;j++) result=step(to);
    assert.equal(result?.complete,to===end);
  }
});

test("a missed feather, mounting and a failed race cannot bank a partial lap",()=>{
  const {brood,step,points:[nest,a,b,start],quest,walk} = trial(4);
  step(nest);
  assert.equal(brood.target(),start);
  step(start);
  step(start,30);
  assert.equal(brood.racing,false);
  step(a);
  assert.equal(brood.target(),b);
  step(nest);
  assert.match(step(nest,raceLimit).message,/retry/);
  assert.equal(brood.target(),start);
  step(start);
  step(b);
  assert.equal(brood.target(),a);
  assert.match(step(a,.01,true).message,/foot/);
  assert.equal(brood.target(),start);
  step(start);
  step(b);
  brood.interrupt();
  assert.equal(brood.target(),start);
  assert.equal(quest.progress,4);
  step(start);
  walk(start,b);
  assert.ok(brood.racing && brood.chick.x>start.x && brood.chick.x<b.x);
  walk(b,a);
  assert.equal(walk(a,nest).complete,true);
});

test("tracking after an egg save ignores other nests and sends a successful runner to Brunna",()=>{
  for (let progress=1;progress<=4;progress++) {
    const {brood,quest,points} = trial(progress);
    const from = {x:0,z:0}, npc = {x:410,z:141}, dragon = {x:390,z:188};
    const world = {quests:[quest],questItems:[{questId:quest.id,position:from}],
      npcs:[{questId:quest.id,group:{position:npc}}]};
    const waypoint = ()=>waypointFor({questId:quest.id},from,world,()=>[progress===1 ? dragon : brood.target()]);
    const expected = [null,dragon,points[0],points[1],points[3]][progress];
    assert.deepEqual(waypoint(),{...expected,label:quest.objective});
    quest.state="ready";
    assert.deepEqual(waypoint(),{...npc,label:"Return to Brunna"});
    quest.state="done";
    assert.equal(waypoint(),null);
  }
});
