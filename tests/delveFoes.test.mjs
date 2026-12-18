import { caverns, raidSites } from "../src/systems/caverns.js";
import { dressCaveEnemy } from "../src/systems/cavernArt.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { ENEMY_SPEED_MULTIPLIER } from "../src/config/gameplay.js";
import { createBestiary } from "../src/systems/bestiary.js";
import { STRIKE_AT, enemyMove, nextEnemyMove } from "../src/systems/enemyTactics.js";
import { encodeWorld, decodeWorld } from "../src/systems/worldWire.js";

const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
const functions = ["normalizeEnemyType","createEnemyOfType","beginEnemyAttack","playEnemyStateSound","serializeEnemyState",
  "netRound","createEnemyFromSnapshot","applyEnemySnapshot","applyEnemyTierVisual"];
const factory = functions.map(name => {
  const start = source.indexOf("  function " + name + "(");
  assert.ok(start >= 0,name);
  return source.slice(start,source.indexOf("\n  }",start) + 4);
}).join("\n");
const shared = new Proxy({}, {get:() => new THREE.MeshStandardMaterial()});
const terrain = (x,z) => x*.1 + z*.074;
const context = {
  caverns, raidSites, dressCaveEnemy, enemyMove, THREE, ENEMY_SPEED_MULTIPLIER, foeArt:createBestiary(THREE,shared),
  scene:new THREE.Scene(), game:{enemies:[]}, online:{}, clock:{elapsedTime:0}, playPositionalSfx(){},
  REMOTE_TELEGRAPH_STATES:new Set(["attack","spit"]), explorationGroundWorldY:terrain,
  assignEnemyId(foe,id) { foe.netId = id || foe.type; }
};
runInNewContext(factory,context);

for (const [type,distance,delveId="vault"] of [["bellDiver",4],["sunScorpion",8],["frostHart",7],
    ["bellDiver",7,"undertow"],["sunScorpion",9,"amber"],["frostHart",8,"blackice"]]) {
  test(delveId + " " + type + " keeps its rig, dungeon, attack and terrain markings on a late join", () => {
    const host = context.createEnemyOfType(type,12,2,1);
    assert.equal(host.type,type);
    Object.assign(host,{delveId,exploration:true,tier:3,level:34,cooldown:0,yaw:.8});
    host.radius *= 1.16;
    host.group.scale.setScalar(1.16);
    const move = nextEnemyMove(host,distance);
    context.beginEnemyAttack(host,move,distance);
    if (move.ranged) host.aimDistance = distance;
    host.attackTimer = STRIKE_AT[move.kind]*move.duration-.25;
    const world = {enemies:[context.serializeEnemyState(host)],potions:[],fireballs:[]};
    const [state] = decodeWorld(JSON.parse(JSON.stringify(encodeWorld(world)))).enemies;
    const remote = context.createEnemyFromSnapshot(state);
    context.applyEnemySnapshot(remote,state,true);
    assert.equal(remote.delveId,delveId);
    assert.equal(remote.level,host.level);
    assert.equal(!!remote.mantle,delveId!=="vault");
    assert.equal(enemyMove(remote),move);
    assert.equal(remote.group.scale.x,host.group.scale.x);
    if (move.atTarget) assert.equal(remote.aimDistance,distance);
    for (const foe of [host,remote]) {
      foe.group.rotation.y = foe.yaw;
      foe.group.position.y = terrain(12,2);
      context.foeArt.pose(foe,1/60,terrain);
      foe.group.updateMatrixWorld(true);
      foe.group.traverse(node => assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
      const cue = foe.telegraph;
      assert.ok(cue.visible);
      assert.ok(cue.geometry.drawRange.count <= cue.geometry.index.count);
      const points = cue.geometry.attributes.position;
      if (delveId==="amber") {
        assert.equal(move.spread.length,5);
        assert.equal(cue.geometry.drawRange.count,cue.geometry.index.count);
        const tips = move.spread.map((_,i)=>points.getX(points.count-1-i*26));
        assert.equal(new Set(tips).size,5);
      }
      const middle = new THREE.Vector3(12,0,2);
      if (move.atTarget) {
        middle.x -= Math.sin(foe.yaw)*distance;
        middle.z -= Math.cos(foe.yaw)*distance;
      }
      for (let i=0; i<49; i++) {
        const point = cue.localToWorld(new THREE.Vector3().fromBufferAttribute(points,5*i+2));
        assert.ok(Math.abs(Math.hypot(point.x-middle.x,point.z-middle.z)-move.reach) < 1e-5);
        assert.ok(Math.abs(point.y-terrain(point.x,point.z)-.051) < 1e-5);
      }
      if (move.inner) {
        const edge = cue.geometry.index.getX(cue.geometry.drawRange.count-2);
        const point = cue.localToWorld(new THREE.Vector3().fromBufferAttribute(points,edge));
        assert.ok(Math.abs(Math.hypot(point.x-12,point.z-2)-move.inner) < 1e-5);
      }
      foe.attackTimer = move.duration * STRIKE_AT[move.kind];
      context.foeArt.pose(foe,1/60,terrain);
      if (move.atTarget) {
        const ice = foe.group.getObjectByName("hoarfrost");
        assert.ok(ice.visible);
        middle.y = terrain(middle.x,middle.z);
        assert.ok(ice.getWorldPosition(new THREE.Vector3()).distanceTo(middle)<1e-5);
      }
      foe.attackType = null;
      foe.state = "chase";
      context.foeArt.pose(foe,1/60,terrain);
      assert.equal(cue.visible,false);
    }
  });
}
