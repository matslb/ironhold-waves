import { setEnemyHealth } from "../src/systems/difficulty.js";
import test from "node:test";
import assert from "node:assert/strict";
import { raidSites,cavePoint } from "../src/systems/caverns.js";
import { beginDescent,resetDescent,tuneCaveFoe,raidStrike,stepRaid,raidSnapshot,readRaid,raidText } from "../src/systems/raids.js";
import { encodeWorld,decodeWorld } from "../src/systems/worldWire.js";
import { apparelDefs, maxLevel, xpForLevel, trainedTuning, equipmentDefs, defaultWeaponByCharacter } from "../src/content/rpg.js";

const descent=(id,size=1)=>{
  const plan=raidSites.find(s=>s.id===id);
  const site={plan,x:plan.offset,z:0,mask:0};
  beginDescent(site,"Vale",size);
  const party=Array.from({length:size},(_,id)=>({id,position:cavePoint(site,site.plan.ropes[0])}));
  const foes=[], wounds=[];
  function spawn(s) {
    const foe={...s,position:cavePoint(site,s),maxHealth:100,xpMul:1,delveRoom:site};
    tuneCaveFoe(foe,site,s.type===plan.guardian);
    assert.equal(foe.level,plan.level);
    foes.push(foe);
  }
  for (const s of site.plan.spawns) if (!plan.raid || s.type!==plan.guardian) spawn(s);
  const tick=(dt)=>stepRaid(site,dt,party,foes,spawn,(t,d)=>wounds.push([t.id,d]));
  const go=p=>party.forEach(t=>t.position=cavePoint(site,p));
  const unlock=()=>{
    for (const stone of site.plan.relics) {
      go(stone);
      tick(2);
      assert.equal(site.mask,0);
    }
    foes.length=0;
    for (const stone of site.plan.relics) { go(stone); tick(1.6); }
    assert.equal(site.mask,3);
    const boss=foes[0];
    assert.equal(boss.type,plan.guardian);
    go(boss);
    return boss;
  };
  return {site,party,foes,tick,wounds,go,unlock};
};

test("level 50 offers four distinct builds and five regional raids with unique gear",()=>{
  assert.equal(maxLevel,50);
  assert.equal(xpForLevel(51),Infinity);
  assert.ok(Number.isFinite(xpForLevel(50)));
  for (const [hero,id] of Object.entries(defaultWeaponByCharacter)) {
    const trained=level=>trainedTuning(equipmentDefs[id],[],level);
    assert.notDeepEqual(trained(50),trained(49),hero);
  }
  const deep=raidSites.filter(p=>p.raid);
  assert.deepEqual(deep.map(p=>p.level),[30,35,40,45,50]);
  assert.equal(new Set(deep.map(p=>p.biome)).size,5);
  assert.equal(new Set(deep.map(p=>apparelDefs[p.id].name)).size,5);
});

test("one hero can unlock every court, defeat both reinforcement waves and trigger a fresh route",()=>{
  for (const plan of raidSites.filter(p=>p.raid)) {
    const {site,tick,foes,unlock}=descent(plan.id);
    const boss=unlock(), layout=site.plan.variant;
    for (const fraction of [.65,.32]) {
      boss.health=boss.maxHealth*fraction;
      tick(.1);
      assert.ok(foes.length>1);
      foes.splice(1);
    }
    assert.equal(site.run.phase,2);
    foes.length=0;
    tick(.1);
    assert.ok(site.run.complete);
    assert.equal(site.run.cast,null);
    resetDescent(site);
    assert.equal(site.stocked,false);
    beginDescent(site,"Vale",1);
    assert.equal(site.mask,0);
    assert.notEqual(site.plan.variant,layout);
    assert.equal(site.run.complete,false);
  }
});

test("late players receive the exact locked layout, twin stones and active trial in a packed world",()=>{
  const {site,party,tick,unlock}=descent("zenith",3);
  const boss=unlock(), plan=site.plan;
  tick(2.1);
  const hp=boss.maxHealth;
  boss.health*=.8;
  party.pop();
  tick(.1);
  assert.ok(boss.maxHealth<hp);
  assert.ok(Math.abs(boss.health/boss.maxHealth-.8)<1e-6);
  assert.equal(site.plan,plan);
  const snapshot={raids:raidSnapshot([site]),enemies:[],potions:[],fireballs:[]};
  const guest={plan:raidSites.at(-1)};
  const world=decodeWorld(JSON.parse(JSON.stringify(encodeWorld(snapshot))));
  readRaid(guest,world.raids.zenith);
  assert.deepEqual(guest.plan,plan);
  assert.equal(guest.mask,3);
  assert.equal(guest.run.size,2);
  assert.equal(raidText(guest,boss),raidText(site,boss));
  readRaid(guest,undefined);
  assert.equal(guest.stocked,false);
  assert.equal(guest.mask,0);
});

test("party roles chain through actual strikes and work alone",()=>{
  const {site,tick,unlock,wounds}=descent("mint");
  const boss=unlock();
  tick(2);
  assert.equal(site.run.cast.kind,"sunder");
  const hit=action=>{
    const reward={damage:20};
    const stun=raidStrike(boss,action,reward);
    return {...reward,stun};
  };
  hit("arrow");
  assert.equal(hit("burst").damage,24);
  assert.ok(site.run.spring);
  assert.ok(hit("shove").stun>0);
  tick(.1);
  assert.equal(site.run.cast,null);
  assert.equal(boss.stunned,2);
  assert.deepEqual(wounds,[]);
  tick(8);
  assert.equal(site.run.spring,null);
  assert.equal(hit("bash").damage,20);
  assert.ok(site.run.ward);
});

test("a party can escape a scatter, shelter, gather or interrupt, with solo and ward fallbacks",()=>{
  for (const id of ["zenith","keel","furnace","mint"]) {
    const {party,site,wounds,tick,unlock}=descent(id,2);
    const boss=unlock();
    tick(2.1);
    const kind=site.run.cast.kind;
    assert.ok(raidText(site,boss).includes("s"));
    const far={x:boss.position.x+8,z:boss.position.z};
    if (kind==="scatter") party[0].position=far;
    else if (kind==="haven") party.pop();
    else if (kind==="sunder") for(let n=0;n<4;n++) raidStrike(boss,"slash",{damage:10});
    else party[1].position=far;
    raidStrike(boss,"bash",{damage:10});
    tick(5);
    assert.deepEqual(wounds,["scatter","refuge"].includes(kind) ? [[1,.12]] : []);
    assert.equal(site.run.ward,0);
  }
});

test("personal cave fragments stay local in a shared descent",()=>{
  const {site}=descent("amber",2);
  site.mask=3;
  const guest={plan:raidSites[1],mask:1};
  readRaid(guest,raidSnapshot([site]).amber);
  assert.equal(guest.mask,1);
  assert.equal(guest.plan.size,2);
});

test("veteran repeats reward the weakest returning party level and spare new heroes",async()=>{
  const {veteranLevel}=await import("../src/systems/raids.js");
  const plan=raidSites[0], party=[{level:50,cleared:plan.id},{level:42,cleared:plan.id}];
  assert.equal(veteranLevel(plan,party),42);
  assert.equal(veteranLevel(plan,[...party,{level:49}]),0);
  assert.equal(veteranLevel(plan,[...party,{level:29,cleared:plan.id}]),0);
  assert.equal(veteranLevel(plan,[...party,{level:50,cleared:"amber"}]),0);
  const hero=descent(plan.id).site;
  const boss={maxHealth:100,xpMul:1};
  beginDescent(hero,"vale",1,50);
  tuneCaveFoe(boss,hero,true);
  assert.equal(boss.level,50);
  assert.ok(boss.maxHealth>=1100 && boss.xpMul>6 && boss.damageMul>2);
  assert.equal(raidSnapshot([hero])[plan.id].veteran,50);
});

test("raid party changes apply difficulty once, after the party bonus",()=>{
  const {party,tick,unlock}=descent("zenith",2);
  const boss=unlock();
  setEnemyHealth(boss,{rate:85});
  boss.health*=.8;
  const guest=party.pop();
  tick(.1);
  assert.equal(boss.maxHealth,Math.round(boss.soloHealth*.85));
  assert.ok(Math.abs(boss.health/boss.maxHealth-.8)<1e-6);
  party.push(guest);
  tick(.1);
  const base=Math.round(boss.soloHealth*1.58);
  assert.equal(boss.maxHealth,Math.round(base*.85));
  setEnemyHealth(boss,{rate:100});
  tick(.1);
  assert.equal(boss.maxHealth,base);
  assert.ok(Math.abs(boss.health/boss.maxHealth-.8)<1e-6);
});
