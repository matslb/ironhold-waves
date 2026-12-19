import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { createLocalLights } from "../src/systems/localLights.js";

function fixture() {
  const scene = new THREE.Scene();
  const update = createLocalLights(THREE, scene);
  const player = new THREE.Vector3();
  const game = { enemies:[], fireballs:[], playerProjectiles:[], potions:[], questItems:[], explorationGroup:new THREE.Group() };
  scene.add(game.explorationGroup);
  function add(x, parent=scene) {
    const group = new THREE.Group();
    group.position.x = x;
    parent.add(group);
    return group;
  }
  const lights = scene.children.filter(o=>o.isPointLight);
  assert.equal(lights.length,2);
  function frame() {
    update(game, player);
    const visible = [];
    scene.traverseVisible(node=>{ if (node.isPointLight) visible.push(node); });
    assert.deepEqual(visible,lights);
    return visible.filter(node=>node.intensity>0);
  }
  return { game, add, frame };
}

test("wisp visibility changes keep the light count fixed and only nearby wisps cast light",()=>{
  const {game,add,frame} = fixture();
  const group = add(145.04);
  const floatRoot = add(0,group);
  floatRoot.position.y = 1.1;
  group.scale.setScalar(1.5);
  const enemy = { type:"wisp", group, floatRoot };
  game.enemies.push(enemy);
  group.visible = false;
  assert.equal(frame().length,0);
  group.visible = true;
  group.position.x = 144.96;
  assert.equal(frame().length,0);
  group.position.x = 19;
  assert.equal(frame()[0].intensity,.625);
  group.position.x = 4;
  const [light] = frame();
  assert.equal(light.color.getHex(),0x8affd2);
  assert.equal(light.intensity,1.25);
  assert.equal(light.distance,5.5);
  assert.deepEqual(light.position,floatRoot.getWorldPosition(new THREE.Vector3()));
  enemy.dead = true;
  assert.equal(frame().length,0);
});

test("nearby pickups and spells reuse lights without flickering between equally close sources",()=>{
  const {game,add,frame} = fixture();
  const glow = {color:0x6ff0cf,intensity:2.2,distance:9,decay:1.7};
  game.fireballs.push({group:add(5),glow}, {group:add(1)}); // Unlit arrow
  game.potions.push({group:add(6),glow});
  const shot = {group:add(7),glow};
  game.playerProjectiles.push(shot);
  const xs = ()=>frame().map(l=>l.position.x).sort((a,b)=>a-b);
  assert.deepEqual(xs(),[5,6]);
  shot.group.position.x = 5.9;
  assert.deepEqual(xs(),[5,6]);
  shot.group.position.x = 2;
  assert.deepEqual(xs(),[2,5]);
  game.explorationGroup.position.x = 180;
  const item = {group:add(-179,game.explorationGroup),position:{x:1,z:0},light:{...glow,unlit:true}};
  game.questItems.push(item);
  assert.deepEqual(xs(),[2,5]);
  item.light.unlit = false;
  assert.deepEqual(xs(),[1,2]);
  game.explorationGroup.visible = false;
  shot.group.removeFromParent();
  assert.deepEqual(xs(),[5,6]);
});
