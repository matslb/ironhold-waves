import test from "node:test";
import assert from "node:assert/strict";
import { mounts } from "../src/systems/mounts.js";
import { ceiling, fly, islands, islandWatch, fight, takeOff } from "../src/systems/skyIsles.js";

const dt=1/60;
function encounter(plan,events={}) {
  const site=islandWatch(plan);
  const rider=takeOff(plan.x,plan.y+8,plan.z+26);
  const hooks={hurt(){},...events};
  return {site,rider,step(){fight(site,rider,dt,0,false,false,hooks);}};
}

test("each airborne guardian banks into a moving run and releases its own warned pattern",()=>{
  const seen=new Map();
  for(const plan of islands) {
    let warning;
    const {site,step}=encounter(plan,{
      warn(f) {
        assert.ok(!warning,"overlapping windups");
        warning={f,x:f.x,y:f.y,z:f.z,name:f.attack,time:site.clock};
      },
      volley(f) {
        assert.equal(warning.f,f);
        assert.equal(warning.name,f.attack);
        assert.ok(site.clock-warning.time>=.75);
        assert.ok(Math.hypot(f.x-warning.x,f.y-warning.y,f.z-warning.z)>4,f.attack);
        seen.set(f.attack,site.shots.length);
        warning=null;
      }
    });
    for(let frame=0;frame<12*60;frame++) {
      step();
      for (const f of site.foes) {
        assert.ok([f.heading,f.dive,f.bank].every(Number.isFinite));
        assert.ok(f.y>plan.y+3 && f.y<ceiling);
      }
      site.shots.length=0;
    }
  }
  assert.deepEqual(Object.fromEntries(seen),{
    "Sun dive":1,Crosswind:1,"Gale fan":3,"Split current":2,"Storm fan":5,"Storm column":5
  });
});

test("a Sun Kite anticipates circling riders but cannot follow a dodge after release",()=>{
  const plan=islands[0], radius=22;
  for (const mount of [mounts.drake,mounts.starwhale]) for (const hz of [30,60,120]) {
    const step=1/hz;
    for (const response of ["circle","reverse","climb"]) {
      const site=islandWatch(plan), air=takeOff(plan.x,plan.y+8,plan.z+radius);
      site.foes.length=1;
      let angle=0, fired=false, hit=false;
      const events={volley(){fired=true;},hurt(){hit=true;}};
      for (let i=0;i<3*hz && !hit;i++) {
        const direction=fired && response==="reverse" ? -1 : 1;
        angle+=direction*mount.airSpeed*step/radius;
        air.x=plan.x+radius*Math.sin(angle);
        air.z=plan.z+radius*Math.cos(angle);
        if (fired && response==="climb") fly(air,mount,step,1,0,true);
        fight(site,air,step,angle,false,mount===mounts.starwhale,events,25);
      }
      assert.ok(fired);
      assert.equal(hit,response==="circle",mount.name+" "+response+" at "+hz+" Hz");
    }
  }
});

test("Gale Ray leaves a flyable centre in its split volley",()=>{
  const {site,rider,step}=encounter(islands[1]);
  site.foes.length=1;
  const ray=site.foes[0];
  for(let i=0;i<120 && ray.volley<1;i++) step();
  site.shots.length=0;
  for(let i=0;i<240 && ray.volley<2;i++) step();
  assert.equal(site.shots.length,2);
  const gap=site.shots.map(s=>{
    const x=s.x-rider.x,y=s.y-rider.y-2,z=s.z-rider.z;
    const t=-(x*s.vx+y*s.vy+z*s.vz)/ray.speed**2;
    assert.ok(t>0 && t<s.life);
    return Math.hypot(x+t*s.vx,y+t*s.vy,z+t*s.vz);
  });
  assert.ok(gap.every(d=>d>3 && d<6));
});

test("leaving during a dive cancels the run and requires a fresh warning on return",()=>{
  let warnings=0;
  const {site,step}=encounter(islands[0],{warn(){ warnings++; }});
  site.foes.length=1;
  for(let i=0;i<60;i++) step();
  const kite=site.foes[0];
  assert.ok(kite.run && kite.wait<.4);
  fight(site,null,dt,0,false,false,{});
  assert.ok(!kite.run);
  for(let i=0;i<45;i++) step();
  assert.equal(warnings,2);
  assert.equal(site.shots.length,0);
});

test("the eye can shoot directly down with distinct lanes at bounded speed",()=>{
  const plan=islands[2],{site,rider}=encounter(plan);
  const eye=site.foes.find(f=>f.type==="eye");
  site.foes=[eye];
  Object.assign(eye,{x:rider.x,z:rider.z,y:rider.y+15,wait:0});
  fight(site,rider,0,0,false,false,{});
  assert.equal(site.shots.length,5);
  for(const {vx,vy,vz} of site.shots) {
    assert.ok(Math.abs(Math.hypot(vx,vy,vz)-eye.speed)<.001);
  }
  assert.equal(new Set(site.shots.map(s=>s.vx)).size,5);
});

test("Crosswind bends back to its launch target and never follows a dodge",()=>{
  const fly=dodge=>{
    let hit=0;
    const {site,rider,step}=encounter(islands[0],{hurt(){hit++;}});
    site.foes.length=1;
    for(let i=0;i<300 && site.foes[0].volley<2;i++){
      step();
      if (site.foes[0].volley===1) site.shots.length=0;
    }
    const shot=site.shots[0];
    assert.ok(shot.wind);
    if (dodge) rider.y+=10;
    const track=[];
    for(let i=0;i<120;i++){
      step();
      if (i<35) track.push([shot.x,shot.y,shot.z]);
    }
    return {hit,track};
  };
  const still=fly(false),moving=fly(true);
  assert.equal(still.hit,1);
  assert.equal(moving.hit,0);
  assert.deepEqual(moving.track,still.track);
});
