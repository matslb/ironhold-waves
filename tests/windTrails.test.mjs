import test from "node:test";
import assert from "node:assert/strict";
import {trails,valleyRadius,readRecords,beginRun,advanceRun,finishRun,roadBonus} from "../src/systems/windTrails.js";
import {survey} from "../src/systems/atlas.js";
import {townSite,formerTown} from "../src/systems/townSites.js";
import {beacons,ridgeRoads} from "../src/systems/beacons.js";

test("all eight settlements are farther apart, with arrivals for old saves",()=>{
  const old=[[125,-92],[-133,96],[224,135],[-197,-157],[-211,164],[222,-108],[14,135],[161,51]];
  const towns=old.map(([x,z],i)=>{
    const id=i<6?"village-"+i:i===6?"crownford":"crownring";
    const site=townSite(id,x,z);
    return {id,localX:site.x,localZ:site.z,radius:23};
  });
  for(const [i,t] of towns.entries()) {
    const [x,z]=old[i];
    assert.equal(formerTown(towns,x,z),t);
    assert.ok(Math.hypot(t.localX,t.localZ)+40<valleyRadius);
    for(const [j,other] of towns.slice(0,i).entries()) {
      const before=Math.hypot(old[j][0]-x,old[j][1]-z);
      const after=Math.hypot(other.localX-t.localX,other.localZ-t.localZ);
      assert.ok(after>before+12,t.id+" to "+other.id);
    }
  }
  assert.equal(formerTown(towns,5.6,-7),undefined);
});

test("survey keeps old tile ids and can reach 100% without wrapping at the edge",()=>{
  const atlas=survey({tiles:[5050,8550],seed:"vale"},"vale");
  assert.ok(atlas.known(0,0) && atlas.known(350,0));
  atlas.uncover(0,450,100);
  assert.ok(!atlas.known(10,-460));
  assert.ok(atlas.known(0,460));
  atlas.uncover(0,0,valleyRadius);
  assert.equal(atlas.percent(),100);
  assert.equal(survey(atlas.save(),"vale").percent(),100);
});

test("each course branches off a beacon road and reaches new ground",()=>{
  const seen=new Set();
  for (const t of trails) {
    assert.ok(beacons.some(b=>b.id===t.from));
    assert.ok(ridgeRoads.flat().some(([x,z])=>x===t.road[0][0] && z===t.road[0][1]));
    assert.ok(Math.hypot(t.x,t.z)>350);
    assert.ok(Math.hypot(t.chime.x-t.x,t.chime.z-t.z)>80);
    for(const p of [...t.gates,t.chime]) assert.ok(Math.hypot(p.x,p.z)<valleyRadius-30);
    for(const id of [t.id,t.chime.id]) {
      assert.ok(!seen.has(id));
      seen.add(id);
    }
  }
  assert.equal(roadBonus(seen),20);
  assert.equal(roadBonus(new Set(["mill"])),0);
});

test("gates require an ordered crossing, reward the centre line and allow recovery",()=>{
  const t=trails[0],run=beginRun(t);
  const [,a,b]=t.gates;
  assert.equal(advanceRun(run,5,b.x,b.z),"");
  assert.equal(run.next,1);
  assert.equal(run.boost,0);
  assert.equal(advanceRun(run,1,a.x+2.7*Math.cos(a.yaw),a.z-2.7*Math.sin(a.yaw)),"edge");
  assert.equal(run.boost,2);
  assert.equal(advanceRun(run,1,b.x,b.z),"centre");
  assert.equal(run.boost,6);
  assert.equal(advanceRun(run,1,0,0),"left");
});

test("record improvements, sight and gold rewards survive a save without farming",()=>{
  for (const t of trails) {
    const saved=readRecords({harp:-1,tree:Infinity,stars:"12",forged:1});
    assert.deepEqual(saved,{});
    function race(seconds,records) {
      const run=beginRun(t);
      for (const [i,g] of t.gates.slice(1).entries()) {
        const event=advanceRun(run,seconds/(t.gates.length-1),g.x,g.z);
        assert.equal(event,i===t.gates.length-2?"finish":"centre");
      }
      return finishRun(run,records);
    }
    assert.deepEqual(race(37,saved),{first:true,star:false,best:true,time:37});
    assert.deepEqual(race(t.gold,saved),{first:false,star:true,best:true,time:t.gold});
    const reload=readRecords(saved);
    assert.deepEqual(race(t.gold-1,reload),{first:false,star:false,best:true,time:t.gold-1});
    assert.equal(race(t.gold+1,reload).best,false);
    assert.equal(reload[t.id],t.gold-1);
  }
});
