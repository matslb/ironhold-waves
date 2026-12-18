import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "../src/vendor/three-0.160.0.module.min.js";
import { defaultCombatTuning } from "../src/content/rpg.js";
import { inSweep, sweepProfile } from "../src/systems/combat.js";
import { contactBeat } from "../src/systems/heroMotion.js";
import { distance, fight, islandWatch, islands, summits, takeOff } from "../src/systems/skyIsles.js";
import { attacking, wildIslands } from "../src/systems/skyWilds.js";
import { islandCombat } from "../src/systems/skyCombat.js";

const dt=1/60;

test("all nine watches scale once per spawn, with a lighter health curve for fixed mount attacks",()=>{
  for(const p of summits) {
    const site=islandWatch(p),air=takeOff(p.x,p.y+4,p.z);
    const base=site.foes.map(f=>({...f}));
    const step=(air,level,time=dt)=>fight(site,air,time,0,false,false,{},level);
    step(air,50);
    for (const [i,f] of site.foes.entries()) {
      const ratio=f.health/base[i].health;
      assert.ok(ratio>1 && ratio<=(p.pack ? 1.85 : 1.2),f.name);
      assert.ok(f.power>2*base[i].power);
      assert.equal(f.hp,f.health);
      assert.equal(f.level,50);
      f.hp-=20;
    }
    const before=site.foes.map(f=>f.hp);
    step(null,50,1);
    step(air,1);
    assert.deepEqual(site.foes.map(f=>f.hp),before);
    assert.ok(site.foes.every(f=>f.level===50));
    step(null,1,61);
    step(air,1);
    assert.deepEqual(site.foes.map(f=>f.hp),base.map(f=>f.health));
    assert.ok(site.foes.every(f=>f.level===1));
  }
});

test("a level 50 knight can sidestep and punish every melee beast with a starter sword",()=>{
  const tuning=defaultCombatTuning, swing=sweepProfile("slash",tuning);
  for (const [type,gap,move] of [["ram",8,"charge"],["spindle",3,"vault"],["brute",3,"stomp"],["brute",8,"slam"]]) {
    const p=wildIslands.find(p=>p.pack.includes(type)),site=islandWatch(p);
    const air=Object.assign(takeOff(p.x,p.y,p.z),{deck:p,foot:true});
    const b=site.foes.find(f=>f.type===type);
    site.foes=[b];
    Object.assign(b,{x:p.x,z:p.z-gap,wait:0});
    const events={hurt:assert.fail,hit(){}};
    const step=()=>fight(site,air,dt,0,false,false,events,50);
    step();
    assert.equal(b.move,move);
    const deck=islandCombat(site,new Vector3(),events), target=deck.targets[0];
    // React after the tell, walk out at the knight's normal pace, and
    // only start closing the gap when the attack is over.
    for(let i=0;i<120 && attacking(b);i++){
      if (i>=9) {
        if (move==="stomp") air.z+=dt*5.8;
        else if (air.x<p.x+b.radius+.5) air.x+=dt*5.8;
      }
      step();
      deck.update(dt);
    }
    assert.equal(b.mode,"rest");
    for(let i=0;i<60 && distance(air,b)>swing.reach;i++) {
      const scale=dt*5.8/distance(air,b);
      air.x+=(b.x-air.x)*scale;
      air.z+=(b.z-air.z)*scale;
      step();
      deck.update(dt);
    }
    for(let t=0;t<.42*contactBeat.slash;t+=dt) { step();deck.update(dt); }
    const d=distance(air,b);
    assert.ok(inSweep(swing,d,1,target.radius),move);
    assert.ok(target.openTime>0,move);
    deck.strike(target,{action:"slash",tuning},d,20,new Vector3(0,0,-1));
    assert.equal(b.health-b.hp,30,move);
  }
});

test("close footwork stays catchable, while a predictable circle exposes the runner to a charge",()=>{
  const p=wildIslands[0],site=islandWatch(p);
  const air=Object.assign(takeOff(p.x,p.y,p.z),{deck:p,foot:true});
  let hits=0;
  for(let i=0;i<600;i++){
    const angle=i*dt*6.3/9;
    air.x=p.x+9*Math.sin(angle);
    air.z=p.z+9*Math.cos(angle);
    air.grace=Math.max(0,air.grace-dt);
    fight(site,air,dt,0,false,false,{hurt(){hits++;}},50);
    assert.ok(site.foes.filter(attacking).length<=1);
  }
  assert.ok(hits>0);
  for(const p of wildIslands) {
    const site=islandWatch(p), air=Object.assign(takeOff(p.x,p.y,p.z),{deck:p,foot:true});
    for (const b of site.foes) Object.assign(b,{x:p.x,z:p.z-2.5,wait:1});
    fight(site,air,dt,0,false,false,{},50);
    for (const b of site.foes) assert.ok(Math.hypot(b.x-p.x,b.z-p.z+2.5)/dt<3,b.name);
  }
});

test("both mounts retain enough damage against late guardians and every warning gets its own window",()=>{
  for(const p of islands) for(const whale of [false,true]){
    const site=islandWatch(p),air=takeOff(p.x,p.y+8,p.z+22);
    const events={hurt(){},clear(){},shot(){}};
    for(let i=0;i<20/dt && !site.clear;i++) {
      air.cooldown=Math.max(0,air.cooldown-dt);
      air.grace=Math.max(0,air.grace-dt);
      fight(site,air,dt,0,true,whale,events,50);
      assert.ok(site.foes.filter(f=>f.hp && f.wait<=.8).length<=1);
    }
    assert.ok(site.clear,p.name);
  }
});

test("sky enemies lose health after level scaling, once for the whole encounter",()=>{
  for (const p of summits) {
    const base=islandWatch(p),easy=islandWatch(p),air=takeOff(p.x,p.y+4,p.z);
    fight(base,air,dt,0,false,false,{},28,100);
    fight(easy,air,dt,0,false,false,{},28,85);
    fight(easy,air,dt,0,false,false,{},28,85);
    for(const [i,foe] of easy.foes.entries()) {
      assert.equal(foe.health,Math.round(base.foes[i].health*.85));
      assert.equal(foe.hp,foe.health);
    }
  }
});
