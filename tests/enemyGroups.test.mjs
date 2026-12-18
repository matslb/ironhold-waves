import test from "node:test";
import assert from "node:assert/strict";
import { EnemyGroups } from "../src/systems/enemyGroups.js";
import { nextEnemyMove } from "../src/systems/enemyTactics.js";

const hero = {id:"local", position:{x:0,z:0}};
function foe(type = "barbarian", z = 2, target = hero) {
  return {type, speed:3.5, radius:.8, position:{x:0,z}, targetId:target.id};
}

function request(groups, enemy, target=hero) {
  const distance = Math.hypot(enemy.position.x-target.position.x, enemy.position.z-target.position.z);
  return groups.plan(enemy, target, distance, nextEnemyMove(enemy, distance));
}

test("a simultaneous rush respects separate heroes, activities and cave rooms", () => {
  const groups = new EnemyGroups();
  const ally = {...hero,id:"guest"};
  groups.begin(.01);
  assert.equal(request(groups, foe()).hold, false);
  assert.equal(request(groups, foe()).hold, true);
  assert.equal(request(groups, foe("spider",1.5,ally), ally).hold, false);
  assert.equal(request(groups, {...foe(),delveId:"glowroot"}).hold, false);
  assert.equal(request(groups, {...foe(),activityId:"arena"}).hold, false);
});

test("a melee blow can beat a distant volley but cannot overlap its last shot", () => {
  const groups = new EnemyGroups();
  const dragon = foe("dragon",13), lead = foe(), wing = foe();
  groups.begin(.01);
  assert.equal(request(groups, dragon).hold, false);
  groups.begin(.38);
  groups.join(dragon,hero,13);
  assert.equal(request(groups, lead).hold, false);
  assert.equal(request(groups, wing).hold, true);
  // Fire arrives from 1.91 to 2.45s. Slash would land at 2.5s.
  groups.begin(1.62);
  groups.join(dragon,hero,13);
  assert.equal(request(groups, wing).hold, true);
  groups.begin(.44);
  assert.equal(request(groups, wing).hold, false);
});

test("a waiting enemy gets the next opening even if an earlier actor becomes ready again", () => {
  const groups = new EnemyGroups();
  const first = foe(), second = foe(), third = foe();
  groups.begin(.01);
  for (const enemy of [first,second,third]) request(groups,enemy);
  groups.begin(.5);
  groups.join(first,hero,2);
  assert.equal(request(groups, third).hold, true);
  assert.equal(request(groups, second).hold, false);
  groups.begin(1.2);
  assert.equal(request(groups, first).hold, true);
  assert.equal(request(groups, third).hold, false);
});

test("a melee ally takes point and the archer seeks a crossfire angle only on a clear path", () => {
  let clear=false;
  const groups = new EnemyGroups(() => clear);
  const bow = {...foe("banditArcher",10),desiredRange:10,cooldown:1};
  const front = foe("barbarian",8);
  groups.begin(.01);
  request(groups,bow);
  assert.equal(request(groups,front).steer,false);
  groups.begin(.1);
  assert.equal(request(groups,bow).steer,false);
  request(groups,front);
  clear=true;
  groups.begin(.1);
  const flank = request(groups,bow);
  assert.ok(flank.steer && Math.abs(flank.vx)>1);
  assert.ok(Math.abs(flank.vz)<.01, "keep bow range");
  front.dead = true;
  groups.begin(.1);
  assert.equal(request(groups,bow).steer,false, "solo pursuit returns immediately");
});

test("distant and disengaged enemies leave no flank or attack queue behind", () => {
  const groups = new EnemyGroups();
  groups.begin(.01);
  assert.equal(request(groups,foe("barbarian",36)),undefined);
  request(groups,foe());
  request(groups,foe());
  groups.begin(.01);
  groups.begin(.01);
  assert.equal(request(groups,foe()).hold,false);
});
