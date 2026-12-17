import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { createCrownDrops, readCrownDrops } from "../src/systems/crownDrops.js";

const origin = { x:130, z:-400 }, radius = 100;

function field(options = {}) {
  const parent = new THREE.Group();
  const drops = createCrownDrops({
    parent, origin, radius, ground:() => 3,
    clearFooting:() => true, wallBetween:() => false, ...options
  });
  const [coins, shadows] = parent.children;
  const hero = { position:new THREE.Vector3(), group:new THREE.Group() };
  function move(x,z = 0) {
    const center = options.origin || origin;
    hero.position.set(center.x+x,3,center.z+z);
    hero.group.position.copy(hero.position);
  }
  move(8);
  const tick = (dt, mounted = false, quiet = false) => drops.update(dt,hero,mounted,quiet);
  return { parent, drops, coins, shadows, move, tick };
}

test("a spill shows each crown, then pays the whole pile just once on arrival", () => {
  const { drops, coins, shadows, move, tick } = field();
  for (const amount of [2,8]) drops.add(origin.x,origin.z,amount);
  assert.equal(tick(.12),0);
  assert.equal(coins.count,10);
  assert.equal(shadows.count,2);
  assert.ok(coins.instanceMatrix.array.slice(0,160).every(Number.isFinite));
  assert.equal(tick(30),0, "distant loot waits for the player");
  move(2.5);
  assert.equal(tick(.08),0, "coins are still flying to the player");
  assert.deepEqual(drops.save(),[[0,0,2],[0,0,8]]);
  assert.equal(tick(.2),10);
  assert.equal(tick(1),0);
  assert.deepEqual(drops.save(),[]);
  assert.ok(!coins.visible && !shadows.visible);
});

test("a blocked landing moves to dry ground on the same side of the wall, which also blocks collection", () => {
  const wall = origin.x-.2;
  const { drops, move, tick } = field({
    clearFooting:x => Math.abs(x-origin.x) > .5,
    wallBetween:(a,b) => (a.x < wall) !== (b.x < wall)
  });
  drops.add(origin.x,origin.z,3);
  const [[x,z]] = drops.save();
  assert.ok(x > .5 && x < 2);
  move(-.3,z);
  assert.equal(tick(1),0);
  move(x,z);
  assert.equal(tick(1),3);
});

test("a rider can catch a fresh drop on a pass just outside walking reach", () => {
  const { drops, move, tick } = field();
  drops.add(origin.x,origin.z,5);
  move(3.2);
  assert.equal(tick(.08),0);
  move(8);
  assert.equal(tick(1),0, "passing on foot did not attract the pile");
  drops.add(origin.x,origin.z,2);
  move(3.2);
  assert.equal(tick(.08,true),0);
  move(8);
  assert.equal(tick(.32,true),7);
  assert.equal(tick(1,true),0);
});

test("distant piles survive culling and reload at the same local coordinates, even mid-pickup", () => {
  const { drops, move, tick, coins } = field();
  drops.add(origin.x-9,origin.z+5,4);
  move(70);
  assert.equal(tick(1),0);
  assert.equal(coins.visible,false);
  move(-9,5);
  assert.equal(tick(.05),0);
  const saved = readCrownDrops(JSON.parse(JSON.stringify(drops.save())),radius);
  assert.deepEqual(saved,[[-9,5,4]]);
  drops.dispose();
  const next = field({ origin:{x:-50,z:300}, saved });
  assert.equal(next.tick(.01,false,true),0);
  assert.equal(next.coins.count,4);
  const still = next.coins.instanceMatrix.array.slice(0,64);
  next.tick(.34,false,true);
  assert.deepEqual(next.coins.instanceMatrix.array.slice(0,64),still, "quiet mode suppresses bob and spin");
  next.move(-9,5);
  assert.equal(next.tick(.01,false,true),4);
  assert.deepEqual(next.drops.save(),[]);
});

test("old and invalid saves cannot introduce bogus coordinates or payments", () => {
  for (const raw of [undefined,null,{},42,"[]"]) assert.deepEqual(readCrownDrops(raw,radius),[]);
  const invalid = [[NaN,2,1],[0,Infinity,2],[80,80,2],["0",0,2],
    ...[0,-1,NaN,1.5,Infinity,1000000,"3",null].map(n => [0,0,n])];
  const valid = [[60,-80,1],[.5,0,999999]];
  assert.deepEqual(readCrownDrops([{},null,[1,2],[0,0,3,1],...invalid,...valid],radius), valid);
  const { drops } = field({origin:{x:0,z:0}});
  for (const row of invalid) drops.add(...row);
  assert.deepEqual(drops.save(),[]);
  const many = Array.from({ length:150 }, (_,i) => [0,0,i+1]);
  assert.deepEqual(readCrownDrops(many,radius),many.slice(-128));
});

test("over 128 unclaimed kills share bounded coin instances and retain their value across a save", () => {
  const { drops, coins, shadows, tick } = field();
  for (let i=0; i<256; i++) drops.add(origin.x+i%2,origin.z,8);
  assert.equal(tick(.6),0);
  assert.equal(shadows.count,128);
  assert.equal(coins.count,128*8);
  assert.ok(coins.count <= coins.instanceMatrix.count);
  const saved = readCrownDrops(drops.save(),radius);
  assert.equal(saved.length,128);
  const next = field({saved});
  next.move(0);
  assert.equal(next.tick(1),256*8);
  assert.equal(next.tick(1),0);
});

test("a merge at the purse limit still produces a loadable pile", () => {
  const { drops } = field();
  drops.add(origin.x,origin.z,999999);
  for (let i=0; i<128; i++) drops.add(origin.x,origin.z,1);
  const saved = readCrownDrops(drops.save(),radius);
  assert.equal(saved.length,128);
  assert.equal(saved.filter(row => row[2] === 999999).length,1);
});

test("disposing a valley twice releases both instance buffers, geometries and materials once", () => {
  const { parent, drops, coins, shadows } = field();
  const resources = [coins,shadows].flatMap(mesh => [mesh,mesh.geometry,mesh.material]);
  const releases = resources.map(() => 0);
  resources.forEach((resource,i) => resource.addEventListener("dispose",() => releases[i]++));
  drops.add(origin.x,origin.z,1);
  drops.dispose();
  drops.dispose();
  drops.add(origin.x,origin.z,1);
  assert.deepEqual(drops.save(),[]);
  assert.equal(parent.children.length,0);
  assert.deepEqual(releases,resources.map(() => 1));
});
