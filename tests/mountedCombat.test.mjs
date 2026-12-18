import test from "node:test";
import assert from "node:assert/strict";
import { charges, runDistance, trackRun, saddleAttack, mountedSweep, passContact, resolveCharge } from "../src/systems/mountedCombat.js";
import { advanceJump, startJump, readJump } from "../src/systems/jump.js";
import { mountIds } from "../src/systems/mounts.js";
import { sweepProfile, inSweep, resolveStrike, resolveCrest } from "../src/systems/combat.js";
import { defaultCombatTuning, equipmentDefs, trainedTuning } from "../src/content/rpg.js";

const start = { x:0,z:0 }, gallop = { x:0,z:-10 };
test("a gallop needs real distance and spends its charge on a committed primary, even on a miss",()=>{
  const m = {seatHeight:1.38};
  for (let i=0; i<20; i++) trackRun(m,start,gallop,true);
  assert.equal(m.run.fill,0);
  assert.equal(runDistance,18);
  trackRun(m,gallop,gallop,true);
  assert.ok(m.run.fill<1);
  assert.equal(saddleAttack(m,"horse",gallop,"slash"),null);
  const finish={x:0,z:-runDistance};
  trackRun(m,finish,gallop,true);
  assert.equal(m.run.fill,1);
  for (const action of ["bash","burst","shove","parting","roll","sweep","pierce","resolve"]) {
    assert.equal(saddleAttack(m,"horse",finish,action),null);
    assert.equal(m.run.fill,1);
  }
  const pass = saddleAttack(m,"horse",finish,"slash");
  assert.ok(pass.charged);
  assert.equal(saddleAttack(m,"horse",finish,"slash"),null);
  trackRun(m,start,gallop,true);
  trackRun(m,finish,gallop,true);
  assert.equal(saddleAttack(m,"horse",finish,"arrow","spent").charged,false);
  assert.equal(m.run,null);
  for (const riding of [true,false]) {
    trackRun(m,start,gallop,true);
    trackRun(m,finish,gallop,true);
    trackRun(m,gallop,riding ? start : gallop,riding);
    assert.equal(m.run,null);
  }
});

test("a host allows one missed movement sample but still requires a fresh gallop",()=>{
  const mount={seatHeight:1.38};
  trackRun(mount,start,gallop,true,true);
  for (const z of [-10,-16]) {
    trackRun(mount,{x:0,z},gallop,true,true);
    assert.equal(saddleAttack(mount,"horse",start,"slash"),null);
  }
  const end={x:0,z:-17};
  trackRun(mount,end,gallop,true,true);
  assert.ok(saddleAttack(mount,"horse",end,"slash").charged);
  trackRun(mount,end,gallop,true,true);
  assert.equal(saddleAttack(mount,"horse",end,"slash"),null);
});

test("each steed contributes one distinct effect and respects the enemy's crest",()=>{
  assert.deepEqual(Object.keys(charges).sort(),mountIds.slice().sort());
  for (const id of mountIds) {
    const foe = {}, attack = { action:"slash",tuning:defaultCombatTuning,sourceId:"rider",ride:{id,charged:true} };
    const hit = () => resolveStrike(foe,attack,2,20);
    let fire;
    const ignite = (enemy,tuning,source) => fire = [enemy,tuning.pierceBurnTicks*tuning.pierceBurnTickDamage,source];
    const blocked = hit();
    resolveCharge(foe,attack,blocked,true,ignite);
    resolveCrest(foe,blocked.stun,blocked);
    if (id==="horse") {
      assert.ok(foe.openTime>0 && blocked.stun>0);
      assert.equal(blocked.label,"Guard break");
    } else {
      assert.equal(blocked.damage,6);
      assert.ok(blocked.guarded && !fire && !foe.openTime);
      const first = hit();
      resolveCharge(foe,attack,first,false,ignite);
      assert.equal(first.damage,id==="courser"?23:20);
      if (id==="stag") assert.equal(first.guard,8);
      if (id==="starwhale") assert.ok(foe.openTime>0);
      if (id==="drake") assert.deepEqual(fire,[foe,9,"rider"]);
    }
    const next=hit();
    resolveCharge({},attack,next,false,ignite);
    assert.equal(next.charge,undefined);
  }
});

test("a blade can catch a passing flank but not a foe behind the entire stroke or across a warp",()=>{
  const slash=sweepProfile("slash",defaultCombatTuning);
  const cut=mountedSweep(slash,"slash");
  const end={x:0,z:-2}, forward={x:0,z:-1};
  const caught=z=>passContact(start,end,{x:1.6,z},forward,cut,.55);
  assert.ok(caught(-.6));
  assert.equal(caught(1),null);
  assert.equal(passContact(start,gallop,start,forward,cut,.55),null);
  assert.ok(cut.reach>slash.reach && cut.nearest);
  assert.ok(!slash.nearest, "on foot the same slash can still cleave");
  assert.ok(mountedSweep(sweepProfile("thrust",defaultCombatTuning),"thrust").dot>.6);
});

test("the Knight gains 20 cm on basic, bash and sweeping strikes across kit and level variants",()=>{
  for (const kit of Object.values(equipmentDefs).filter(k=>k.character==="knight")) {
    const t=trainedTuning(kit,[],1);
    const range=sweepProfile("slash",t).reach;
    assert.equal(range,kit.tuning.slashRange??2.75);
    assert.ok(range>=2.52 && range<=3.08);
    assert.ok(inSweep(sweepProfile("slash",t),range,1,.6));
    assert.ok(!inSweep(sweepProfile("slash",t),range+.01,1,.6));
    assert.equal(sweepProfile("bash",t).reach,2.55);
    assert.equal(sweepProfile("sweep",t).reach,3.75);
    assert.equal(sweepProfile("sweep",trainedTuning(kit,[],30)).reach,4.25);
  }
});

test("a jump lands once, cannot chain in midair, and replicates a bounded arc even without a landing packet",()=>{
  const rider={health:60}, remote={};
  for (const riding of [false,true]) {
    assert.ok(startJump(rider,riding));
    advanceJump(rider,riding ? .37 : .32);
    assert.equal(rider.jump.rise,riding?1.58:1.3);
    assert.ok(!startJump(rider,riding));
    readJump(remote,rider.jump.elapsed,riding);
    assert.equal(remote.jump.rise,rider.jump.rise);
    assert.ok(advanceJump(rider,.41));
    assert.equal(rider.jump.rise,0);
    assert.ok(!advanceJump(rider,.21));
    assert.ok(advanceJump(remote,1));
    assert.ok(!rider.jump && !remote.jump);
  }
  for (const value of [-1,1,NaN,null,Infinity]) {
    readJump(remote,value,true);
    assert.equal(remote.jump,null);
  }
  for (const lock of [{health:0},{rollTimer:.15},{stunTime:.25},{passage:{}}]) {
    assert.ok(!startJump({...rider,...lock},false));
  }
});
