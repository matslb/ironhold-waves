import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { marketKits } from "../src/content/marketKits.js";
import { createKitEffects } from "../src/systems/kitEffects.js";

const affixes = [...new Set(Object.values(marketKits).map(kit => kit.affix))];

function studio() {
  const scene = new THREE.Scene();
  const fx = createKitEffects(scene);
  const [layer] = scene.children;
  const { attributes, drawRange } = layer.geometry;
  function draw(dt) {
    fx.update(dt);
    assert.equal(layer.visible, drawRange.count > 0);
    assert.equal(drawRange.count % 3, 0);
    assert.ok(drawRange.count <= attributes.position.count);
    const positions = attributes.position.array.slice(0, drawRange.count * 3);
    assert.ok(positions.every(Number.isFinite));
    return positions;
  }
  return { scene, fx, layer, attributes, draw };
}

test("each kit has its own moving shape and palette, then clears on simulation time", () => {
  const { fx, draw, attributes } = studio();
  const shapes = new Set(), colours = new Set();
  for (const name of affixes) {
    const point = new THREE.Vector3(14, 2, -7);
    fx.strike(name, point);
    point.set(0,0,0);
    const vertices = draw(.07);
    assert.ok(vertices.length > 0, name);
    assert.ok(vertices.every((v,i) => Math.abs(v - [14,2,-7][i%3]) < 3), name);
    shapes.add(vertices.join(","));
    colours.add(attributes.color.array.slice(0,3).join(","));
    assert.notDeepEqual(draw(.08), vertices, name);
    assert.equal(draw(.5).length, 0);
  }
  assert.equal(shapes.size, affixes.length);
  assert.equal(colours.size, affixes.length);
});

test("lightning and echo links stay anchored even when both actors move", () => {
  const { fx, draw } = studio();
  for (const name of ["storm","echo"]) {
    const from = new THREE.Vector3(2,1,4), to = new THREE.Vector3(11,3,-1);
    fx.strike(name, from, to);
    from.setScalar(100);
    to.setScalar(100);
    const hits = draw(.12);
    const contains = (x,y,z) => hits.some((v,i) => i%3 === 0 && v === x && hits[i+1] === y && hits[i+2] === z);
    assert.ok(contains(2,1,4));
    assert.ok(contains(11,3,-1));
    fx.clear();
    assert.equal(draw(0).length, 0);
  }
});

test("reduced motion leaves a still, short-lived fading impact", () => {
  const { fx, draw, attributes } = studio();
  for (const name of affixes) {
    fx.strike(name, new THREE.Vector3(), null, true);
    const early = draw(.05);
    const alpha = attributes.color.getW(0);
    assert.ok(early.length && alpha > 0 && alpha < 1);
    assert.deepEqual(draw(.17), early);
    assert.ok(attributes.color.getW(0) < alpha);
    assert.equal(draw(.08).length, 0);
  }
});

test("a storm barrage keeps one bounded mesh and discards the oldest strikes", () => {
  const { scene, fx, layer, attributes, draw } = studio();
  const store = attributes.position.array;
  const point = new THREE.Vector3(), target = new THREE.Vector3(15,0,0);
  fx.strike("unknown", point);
  fx.strike("storm", new THREE.Vector3(NaN,0,0));
  assert.equal(draw(0).length, 0);
  for (let i=0; i<1000; i++) {
    point.z = target.z = i;
    fx.strike("storm", point, target);
  }
  const barrage = draw(.14);
  assert.ok(barrage.length > 0);
  assert.ok(barrage.every((v,i) => i%3 !== 2 || v > 980));
  assert.equal(scene.children.length, 1);
  assert.equal(scene.children[0], layer);
  assert.equal(attributes.position.array, store);
  fx.clear();
  assert.equal(layer.visible, false);
  assert.equal(layer.geometry.drawRange.count, 0);
  fx.strike("gale", point);
  assert.ok(draw(0).length > 0);
  assert.equal(attributes.position.array, store);
});
