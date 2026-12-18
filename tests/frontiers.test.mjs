import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { buildWildSites } from "../src/systems/wildSites.js";
import { wildQuestDefs,createWildQuests } from "../src/systems/wildQuests.js";
import { frontiers } from "../src/systems/frontiers.js";
import { raidSites } from "../src/systems/caverns.js";
const journeys=()=>{
  const group=new THREE.Group();
  group.position.x=180;
  const sites=buildWildSites(group,{ground:(x,z)=>Math.cos(z/7),blocked:(x,z)=>Math.cos(x)>.7});
  const quests=wildQuestDefs.map(d=>({...d,state:"available",progress:0}));
  const tasks=createWildQuests(sites,quests);
  return {quests,sites,tasks,group};
};

test("fifteen grounded stations stream in and out with the hero in all five regions",()=>{
  const {sites,group}=journeys();
  const idle=sites.root.children.length;
  for(const def of frontiers) {
    assert.equal(sites[def.id].length,3);
    for (const p of sites[def.id]) {
      assert.equal(p.y,Math.cos(p.z/7));
      assert.ok(sites.reserved(p.x-group.position.x,p.z));
      sites.update(1,{player:p});
      assert.ok(sites.root.children.length>=idle+2);
      assert.ok(sites.root.children.length<=idle+6);
      sites.update(1,{player:group.position});
      assert.equal(sites.root.children.length,idle);
    }
  }
  sites.dispose();
  assert.equal(group.children.length,0);
});
for(const {id,title} of frontiers) test(title+" uses its own controls, survives resumption and pays only once",()=>{
  const {sites,quests}=journeys();
  const quest=quests.find(q=>q.id===id);
  let tasks=createWildQuests(sites,quests);
  const path=sites[id];
  assert.equal(tasks.update(.1,path[0],{}).discovered,true);
  for (const [i,p] of path.entries()) {
    if (i===1) tasks=createWildQuests(sites,quests);
    if (id==="relay" && i===1) {
      assert.equal(tasks.target(quest),path[0]);
      tasks.interact(path[0]);
      tasks.update(90,p,{});
      assert.equal(tasks.target(quest),path[0]);
      tasks.interact(path[0]);
    }
    assert.equal(tasks.target(quest),p);
    let event;
    if (id==="relay") {
      event=tasks.interact(p);
    } else if (id==="prism") {
      tasks.update(.01,p,{yaw:0});
      assert.ok(!tasks.interact(p).changed);
      tasks.update(.01,p,{yaw:-(i+1)*Math.PI/2});
      event=tasks.interact(p);
    } else {
      const context={vaults:{rise:.1},graft:{attacking:true},vigil:{threat:true}}[id];
      tasks.update(5,p,context);
      assert.equal(quest.progress,i);
      event=tasks.update(4,p,{rise:id==="vaults" ? .6 : 0});
    }
    assert.ok(event.changed);
    assert.equal(quest.progress,i+1);
    assert.equal(!!event.completed,i===2);
  }
  assert.equal(quest.state,"done");
  assert.equal(tasks.interact(path.at(-1)),undefined);
  assert.equal(tasks.update(5,path[0],{}),undefined);
});

test("the five crowns follow personal claims in any order and survive reload",()=>{
  const {sites,quests,tasks}=journeys();
  const quest=quests.find(q=>q.id==="deepGates");
  const caves=raidSites.filter(s=>s.raid).map(plan=>({plan,entry:{x:plan.x,z:plan.z}}));
  const clears={};
  assert.equal(tasks.recordGates(caves,clears),undefined);
  assert.equal(tasks.recordGates(caves,clears,true).discovered,true);
  for(const i of [4,1,3,2,0]) {
    const reloaded=createWildQuests(sites,quests);
    reloaded.recordGates(caves,clears);
    assert.equal(reloaded.target(quest),caves[0].entry);
    clears[caves[i].plan.id]=true;
    const event=reloaded.recordGates(caves,clears);
    assert.equal(!!event?.completed,i===0);
    assert.equal(quest.progress,Object.keys(clears).length);
    assert.equal(reloaded.recordGates(caves,clears),undefined);
  }
});
