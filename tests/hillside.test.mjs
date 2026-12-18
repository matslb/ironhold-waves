import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import {roost,gradeRoost,hillside,walkingGrade,huntingGrade,groundWalker,walkEnemy} from "../src/systems/hillside.js";
import {groundHeight} from "../src/systems/terrain.js";

const origin={x:180,z:0};
function surface(size,height) {
  const pos=new THREE.PlaneGeometry(size,size,size/2,size/2).attributes.position;
  for(let i=0;i<pos.count;i++) pos.setZ(i,height(pos.getX(i),-pos.getY(i)));
  return pos;
}

test("Brunna's whole walking area stays level beside the pass without moving the road",()=>{
  const pos=surface(600,(x,z)=>4+Math.max(0,z-136)*1.8);
  gradeRoost(pos,600,300);
  const field=hillside(pos,600,300,origin);
  const home={x:origin.x+roost.x,z:roost.z};
  for(let i=0;i<64;i++) {
    const x=home.x+roost.wander*Math.cos(i),z=home.z+roost.wander*Math.sin(i);
    assert.ok(field.footing(x,z,walkingGrade));
    assert.ok(Math.abs(groundHeight(pos,600,300,x-origin.x,z)-4)<.1);
  }
  assert.equal(groundHeight(pos,600,300,233,134),4);
  assert.ok(field.path(home,origin.x+233,134,walkingGrade));
  assert.ok(!field.path(home,home.x,160,walkingGrade));
});

test("ground actors reject a cliff in either direction even with flat endpoints",()=>{
  const field=hillside(surface(40,x=>x<=0?0:5),40,20,origin);
  for(const limit of [walkingGrade,huntingGrade]) {
    assert.ok(field.footing(175,0,limit));
    assert.ok(field.footing(185,0,limit));
    assert.ok(!field.path({x:175,z:0},185,0,limit));
    assert.ok(!field.path({x:185,z:0},175,0,limit));
    assert.ok(!field.path({x:181,z:0},181,7,limit));
  }
  const foe={position:new THREE.Vector3(179.7,0,0),velocity:new THREE.Vector3(4,0,0)};
  walkEnemy(foe,.1,field,false);
  assert.ok(foe.position.x<=180 && Math.abs(foe.position.z)>.2);
  foe.velocity.set(16,0,0);
  const before=foe.position.clone();
  walkEnemy(foe,.1,field,true);
  assert.deepEqual(foe.position,before);
  assert.equal(foe.velocity.length(),0);
});

test("ordinary grades and bridge decks remain passable and flight and dungeons keep their own movement",()=>{
  const field=hillside(surface(140,x=>Math.abs(x)<6?2*x:.2*x),140,70,origin);
  assert.ok(field.path({x:180,z:46},180,66,walkingGrade));
  const enemy={type:"bonewarden",position:new THREE.Vector3(200,0,0),velocity:new THREE.Vector3(3,0,0)};
  assert.ok(groundWalker(enemy));
  walkEnemy(enemy,.1,field,false);
  assert.ok(enemy.position.x>200.28 && enemy.position.x<200.3);
  for(const other of [{type:"dragon"},{type:"wisp"},{delveRoom:{}},{delveId:"frost"}]) assert.ok(!groundWalker(other));
});
