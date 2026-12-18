import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { huntingGrade } from "../src/systems/hillside.js";
import * as tuning from "../src/config/gameplay.js";
import {clamp,seededRandom} from "../src/core/math.js";
import {setEnemyHealth} from "../src/systems/difficulty.js";
import {scaleValleyEnemy} from "../src/systems/enemyTactics.js";

const source = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const script = ["horizontalDistanceSq","distanceToRoadSegment","overlapsRoad","wildsPatrolClear",
  "randomPointInBiome","randomExplorationPoint","biomeAt","biomeContains","explorationToWorld",
  "populateValleyEnemies","seedExplorationEnemy","applyEnemyTier","scheduleWildsRespawn",
  "spawnWildsEnemy","updateWildsDirector"].map(name=>{
  const start = source.indexOf("  function "+name+"(");
  assert.ok(start>=0,name);
  return source.slice(start,source.indexOf("\n  }",start)+4);
}).join("\n");

function valley(seed, healthRate=100) {
  const origin={x:180,z:0}, wilds={seedPoints:[],timer:0,cursor:0};
  const roads=[{fromX:-400,toX:400,fromZ:35,toZ:35,width:5}];
  const targets=[];
  const biomes=["desert","mountain","briar","swamp"].map((id,i)=>({
    id,x:i%2?215:-215,z:i<2?-165:165,rx:120,rz:95,rotation:.26
  }));
  const game={enemies:[],exploration:{origin,wilds,roads,biomes,radius:460,hillside:{footing:()=>true},
    churchyards:{reserved:(x,z,p)=>Math.hypot(x-80,z+70)<p}}};
  const f={...tuning,huntingGrade,game,difficulty:{healthRate},setEnemyHealth,THREE,clamp,clock:{elapsedTime:10},HEARTLAND_RADIUS:350,scaleValleyEnemy,
    numberOrZero:x=>x||0,applyEnemyTierVisual(){},explorationGroundWorldY:()=>0,combatTargets:()=>targets,
    isExplorationBlocked:(x,z)=>Math.hypot(x,z)<35,
    createEnemyOfType:(type,x,z,wave)=>({type,position:new THREE.Vector3(x,0,z),group:new THREE.Group(),
      maxHealth:40+wave,damageMul:1+wave*.1,speed:3,radius:.7})};
  runInNewContext(script,f);
  f.populateValleyEnemies(seededRandom(seed));
  return {...f,wilds,origin,targets};
}

test("all five regions get denser patrols with full roaming room off roads",()=>{
  for(let i=0;i<8;i++) {
    const f=valley("trial"+i), homes=f.wilds.seedPoints;
    assert.equal(homes.length,136);
    assert.ok(f.game.enemies.every(e=>Number.isInteger(e.level) && e.level>=1 && e.level<=50));
    for(const row of tuning.WILDS_ROSTER) assert.equal(homes.filter(h=>h.type===row.type).length,row.count);
    for(const home of homes) {
      assert.ok(!f.overlapsRoad(home.x-f.origin.x,home.z,home.homeRadius+5));
      assert.ok(homes.every(b=>b===home || f.horizontalDistanceSq(home,b)>=tuning.WILDS_HOME_SPACING**2));
    }
  }
});

test("outdoor kills return independently at 60 seconds even with dungeon guards alive",()=>{
  const f=valley("party");
  const lost=[f.game.enemies.shift(),f.game.enemies.pop()];
  for(let i=0;i<40;i++) f.game.enemies.push({exploration:true,delveId:"vault"});
  for (const enemy of lost) f.scheduleWildsRespawn(enemy);
  f.clock.elapsedTime=69.75;
  f.scheduleWildsRespawn(lost[0]);
  f.updateWildsDirector(.25);
  assert.equal(f.game.enemies.length,174);
  f.clock.elapsedTime=70;
  f.updateWildsDirector(.25);
  for (const enemy of lost) {
    const [copy]=f.game.enemies.filter(e=>e.wildsSeedId===enemy.wildsSeedId);
    for(const key of ["type","tier","level","maxHealth","damageMul","speed"]) assert.equal(copy[key],enemy[key]);
  }
  f.updateWildsDirector(.25);
  assert.equal(f.game.enemies.length,176);
  assert.equal(f.wilds.seedPoints.length,136);
});

test("a missing actor gets one timer and retries as soon as the party and road clear",()=>{
  const f=valley("blocked");
  const lost=f.game.enemies.pop();
  f.updateWildsDirector(.25);
  f.targets.push({position:{x:0,z:0}},{position:lost.position});
  f.clock.elapsedTime=70;
  f.updateWildsDirector(.25);
  assert.equal(f.game.enemies.length,135);
  f.targets.length=0;
  f.game.exploration.roads.push({fromX:-500,toX:500,fromZ:lost.position.z,toZ:lost.position.z,width:5});
  f.updateWildsDirector(.25);
  assert.equal(f.game.enemies.length,135);
  f.game.exploration.roads.pop();
  f.updateWildsDirector(.25);
  assert.equal(f.game.enemies.length,136);
});

test("easy wild patrols and their respawns take one reduction after distance and tier",()=>{
  const hard=valley("growth"),easy=valley("growth",85);
  for (const [i,foe] of easy.game.enemies.entries()) {
    const full=hard.game.enemies[i].maxHealth;
    assert.equal(foe.maxHealth,Math.round(full*.85));
    assert.equal(foe.health,foe.maxHealth);
  }
  const original=easy.game.enemies.pop();
  easy.spawnWildsEnemy(easy.wilds.seedPoints[original.wildsSeedId]);
  assert.equal(easy.game.enemies.at(-1).maxHealth,original.maxHealth);
});
