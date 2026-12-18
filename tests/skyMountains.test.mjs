import test from "node:test";
import assert from "node:assert/strict";
import { islandCombat } from "../src/systems/skyCombat.js";
import { Group, PerspectiveCamera, Vector3 } from "../src/vendor/three-0.160.0.module.min.js";
import { mounts } from "../src/systems/mounts.js";
import {
  islands, summits, takeOff, fly, walkDeck, fight, distance, islandWatch,
  windways, catchWind, recoverChime, readChimes
} from "../src/systems/skyIsles.js";
import { stepTrial, trialHint } from "../src/systems/skyTrials.js";
import { wildIslands, rimRadius } from "../src/systems/skyWilds.js";
import { cloudArt } from "../src/systems/skyArt.js";

const dt=1/60;
const quiet={shot(){},hurt(){},clear(){}};
function landed(p) {
  const a=takeOff(p.x,p.y,p.z);
  a.deck=p;
  a.foot=true;
  return a;
}

test("wind rings lie in free air, work both ways and cool down independently",()=>{
  const gates=windways();
  assert.ok(gates.length>=16);
  const rider=takeOff(0,0,0);
  for(const g of gates) {
    assert.ok(summits.every(p=>distance(g,p)>rimRadius(p,g.x,g.z)+2));
    const x=g.x+Math.sin(g.angle)*.5,z=g.z+Math.cos(g.angle)*.5;
    let crossed=0;
    const gust=()=>crossed++;
    Object.assign(rider,{x,z,y:g.y+10,boost:0});
    catchWind(rider,gates,dt,{gust});
    assert.equal(crossed,0);
    rider.y=g.y-1;
    catchWind(rider,gates,dt,{gust});
    assert.ok(rider.boost>2);
    catchWind(rider,gates,dt,{gust});
    assert.equal(crossed,1);
    assert.equal(windways().find(a=>a.x===g.x&&a.z===g.z).wait,0);
    rider.x=g.x-Math.sin(g.angle)*.5;
    rider.z=g.z-Math.cos(g.angle)*.5;
    catchWind(rider,gates,12,{gust});
    assert.equal(crossed,2);
  }
});

test("each wild rim supports landing, a walking boundary, and a departure at both lobes and inlets",()=>{
  assert.equal(wildIslands.length,6);
  assert.deepEqual(readChimes(wildIslands.map(p=>p.id)),[]);
  for(const p of wildIslands) {
    assert.ok(Math.max(...p.rim)>1.5*Math.min(...p.rim));
    const steps=p.rim.length;
    for(let i=0;i<steps;i++){
      const point=j=>[Math.sin(j*2*Math.PI/steps)*p.rim[j%steps],Math.cos(j*2*Math.PI/steps)*p.rim[j%steps]];
      const [x1,z1]=point(i),[x2,z2]=point(i+1);
      const x=(x1+x2)/2,z=(z1+z2)/2;
      const r=Math.hypot(x,z);
      assert.ok(Math.abs(rimRadius(p,p.x+x,p.z+z)-r)<1e-6);
      const a=takeOff(p.x+x*.6,p.y+.05,p.z+z*.6);
      fly(a,mounts.drake,dt,-1,0,true);
      assert.equal(a.deck,p);
      a.foot=true;
      a.x=p.x+2*x; a.z=p.z+2*z;
      walkDeck(a);
      assert.ok(Math.abs(distance(a,p)-(r-2))<1e-5);
      a.foot=false;
      a.x=p.x+x*1.35; a.z=p.z+z*1.35;
      fly(a,mounts.starwhale,dt,-1,0,true);
      assert.ok(!a.deck && a.y<p.y);
    }
  }
});

test("roost packs walk before landing, telegraph on foot, can be evaded and only respawn after departure",()=>{
  const attacks=new Set();
  for(const p of wildIslands) {
    const a=landed(p),site=islandWatch(p);
    const initial=site.foes.map(b=>({...b}));
    let hits=0,kills=0;
    const events={...quiet,hurt(){hits++;},strike(b){attacks.add(b.type);},clear(){kills++;}};
    a.foot=false;
    for(let i=0;i<180;i++) fight(site,a,dt,0,true,true,events);
    assert.ok(site.foes.every((b,i)=>b.hp===b.health && distance(initial[i],b)>1));
    assert.equal(hits,0);
    a.foot=true; a.evade=.15;
    for(let i=0;i<540;i++) {
      fight(site,a,dt,0,false,false,events);
      for(const b of site.foes) assert.ok(distance(b,p)<rimRadius(p,b.x,b.z));
    }
    assert.equal(hits,0);
    a.evade=0;
    const deck=islandCombat(site,new Vector3(),{...events,hit(){}});
    const attack={action:"thrust",tuning:{}};
    for(let i=0;i<120;i++) fight(site,a,dt,0,true,false,events);
    assert.ok(site.foes.every(b=>b.hp===b.health),"mount fire cannot replace weapons");
    for(const enemy of deck.targets) {
      deck.strike(enemy,attack,2,200,new Vector3(0,0,-1));
    }
    assert.equal(kills,1,p.name);
    assert.equal(recoverChime(a,site,[]),false);
    fight(site,a,61,0,false,false,events);
    assert.ok(site.clear);
    fight(site,null,59,0,false,false,events);
    assert.ok(site.clear);
    fight(site,null,2,0,false,false,events);
    assert.ok(!site.clear && site.foes.every(b=>b.hp===b.health));
  }
  assert.deepEqual(attacks,new Set(["ram","spindle","brute"]));
});

function skyAttack(affix,action="slash") {
  const tuning={guardOnSlashHit:2};
  if (affix) tuning.kit={character:"knight",trigger:"any",affix};
  return {sourceId:"self",action,tuning};
}

test("a kit chains across a pack once, and boarding cannot renew Dawn healing",()=>{
  const site=islandWatch(wildIslands[0]), origin=new Vector3(32,0,-11);
  const [a,b]=site.foes;
  Object.assign(b,{x:a.x+3,z:a.z});
  const rewards=[];
  const events={hit:(_,amount,reward)=>rewards.push([amount,reward]),clear:assert.fail};
  const deck=islandCombat(site,origin,events),[first,second]=deck.targets;
  const dir=new Vector3(0,0,-1);
  const sweep=skyAttack("storm");
  deck.strike(first,sweep,1,11,dir);
  deck.strike(second,sweep,2,11,dir);
  assert.deepEqual(rewards.map(([amount])=>amount),[11,10,11]);
  assert.equal(rewards[0][1].guard,2);
  assert.equal(rewards[2][1].guard,0);
  assert.equal(rewards[0][1].link.x,b.x+origin.x);
  deck.strike(first,skyAttack("dawn"),2,10,dir);
  assert.equal(rewards.at(-1)[1].heal,6);
  const again=islandCombat(site,origin,events);
  again.strike(again.targets[0],skyAttack("dawn"),2,10,dir);
  assert.ok(!rewards.at(-1)[1].heal);
});

test("stunning a charging beast opens one punish and knockback stays on the ledge",()=>{
  const site=islandWatch(wildIslands[0]), b=site.foes[0];
  Object.assign(b,{mode:"rush",timer:.32});
  const labels=[];
  const deck=islandCombat(site,new Vector3(),{hit:(_,n,r)=>labels.push(r.label),clear:assert.fail});
  const [enemy]=deck.targets, out=new Vector3(0,0,1);
  deck.strike(enemy,skyAttack("rime"),2,10,out,240,.65);
  deck.update(.1);
  assert.ok(b.slow && b.mode==="rest");
  assert.ok(distance(b,site.plan)<=rimRadius(site.plan,b.x,b.z)-2.49);
  deck.strike(enemy,skyAttack(),2,10,out);
  deck.strike(enemy,skyAttack(),2,10,out);
  assert.deepEqual(labels,["Chill","Punish",""]);
  deck.update(1.8);
  assert.ok(!b.slow);
});

test("a burn that finishes a roost triggers one spring, even between attack frames",()=>{
  const site=islandWatch(wildIslands[1]);
  site.foes[0].hp=15;
  site.foes[1].hp=0;
  const hits=[],cleared=[];
  const deck=islandCombat(site,new Vector3(),{hit:(_,n)=>hits.push(n),clear:p=>cleared.push(p)});
  const [enemy]=deck.targets;
  deck.strike(enemy,skyAttack("cinder"),2,10,new Vector3(0,0,-1));
  for(let i=0;i<5;i++) deck.update(.5);
  assert.deepEqual(hits,[10,2,2,2]);
  assert.ok(enemy.dead && site.clear && !site.harvested);
  assert.deepEqual(cleared,[site.plan]);
});

test("bells communicate the melody without sound, reject mistakes and replay",()=>{
  const p=islands[0],s=islandWatch(p),a=landed(p),q=s.trial;
  s.clear=true;
  const heard=[],seen=new Set();
  const cue=(kind,n)=>{if(kind==="note")heard.push(n);};
  stepTrial(s,a,dt,cue);
  for(let i=0;i<200;i++){
    stepTrial(s,a,dt,cue);
    if(q.note>=0)seen.add(trialHint(q)[0]);
  }
  assert.deepEqual(heard,[494,784,392,587]);
  assert.equal(seen.size,4);
  Object.assign(a,{x:q.pads[0].x,z:q.pads[0].z});
  stepTrial(s,a,dt,cue);
  assert.equal(q.progress,0);
  assert.ok(q.playback>0 && !q.solved);
  assert.equal(islandWatch(p).trial.mistakes,0);
});

test("a single step flips three pools, plates debounce and disconnected prisms stay dark",()=>{
  for(const p of islands.slice(1)){
    const a=landed(p),s=islandWatch(p),q=s.trial;
    const pad=q.pads[p.id==="tide"?0:1];
    a.x=pad.x; a.z=pad.z;
    const step=()=>stepTrial(s,a,dt,()=>{});
    step();
    assert.equal(q.touching,-1);
    s.clear=true;
    for(let i=0;i<180;i++)step();
    if(p.id==="tide") assert.deepEqual(q.lights,[false,true,true,false,true,true]);
    else {
      assert.deepEqual(q.turns,[2,1,3]);
      assert.deepEqual(q.lights,[false,false,false]);
    }
    assert.ok(!q.solved);
  }
});

test("a timed dodge primes the fourth shot, close Drake breath interrupts a volley",()=>{
  const p=islands[0],s=islandWatch(p),a=takeOff(p.x,p.y+7,p.z+19);
  s.foes.length=1;
  let deflects=0,breaks=0,power=0;
  const events={...quiet,deflect(){deflects++;},breakGuard(){breaks++;},shot(f,w,c,n){power=n;}};
  s.shots.push({x:a.x,y:a.y+2,z:a.z-2,vx:0,vy:0,vz:20,life:1});
  a.evade=.28;
  fight(s,a,dt,0,false,false,events);
  assert.equal(deflects,1);
  assert.equal(a.combo,3);
  s.foes[0].wait=.41;
  fight(s,a,dt,0,true,false,events);
  assert.equal(breaks,1);
  assert.equal(power,35);
  assert.equal(a.combo,0);
  assert.ok(s.foes[0].wait>2);
});

test("the high country can render with valley scenery culled and release its sibling root",()=>{
  const scene=new Group(),world=new Group(),camera=new PerspectiveCamera();
  scene.add(world);
  world.position.set(12,0,456);
  const sites=summits.map(islandWatch);
  const view=cloudArt(world,sites,windways());
  assert.equal(view.root.parent,scene);
  assert.deepEqual(view.root.position,world.position);
  for(const site of sites){
    const a=landed(site.plan);
    site.active=true;
    site.clear=!site.plan.pack;
    view.burst(site.plan,0xffab65,6,true);
    view.render(a,3,dt,camera,[]);
    world.visible=false;
    assert.ok(view.root.visible);
    view.root.updateMatrixWorld();
    view.root.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
    world.visible=true;
    site.active=false;
  }
  const tiles=new Set(), released=new Set();
  view.root.traverse(o=>{
    if (o.material?.map) tiles.add(o.material.map);
  });
  assert.ok(tiles.size>=3);
  for(const tile of tiles) tile.addEventListener("dispose",()=>released.add(tile));
  view.dispose();
  assert.deepEqual(released,tiles,"all shared mountain textures were released");
  assert.deepEqual(scene.children,[world]);
});
