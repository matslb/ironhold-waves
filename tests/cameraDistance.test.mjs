import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { readDistance, setupCameraDistance, wheelDistance } from "../src/systems/cameraDistance.js";
import { RETICLE_NDC_Y, sightOffset } from "../src/systems/firstPerson.js";
import { indexScenery, shoulderRig } from "../src/systems/sightlines.js";

test("wheel input handles pixels, lines and pages without taking browser shortcuts", () => {
  assert.equal(wheelDistance({deltaY:-100, deltaMode:0}), -5);
  assert.equal(wheelDistance({deltaY:3, deltaMode:1}), 5);
  assert.equal(wheelDistance({deltaY:-1, deltaMode:2}), -5);
  assert.equal(wheelDistance({deltaY:2000, deltaMode:0}), 15);
  assert.equal(wheelDistance({deltaY:2, deltaX:10}), 0);
  for (const modifier of ["ctrlKey","metaKey","shiftKey","altKey","defaultPrevented"]) {
    assert.equal(wheelDistance({deltaY:100,[modifier]:true}), 0);
  }
});

test("presets, slider and wheel share a bounded distance that survives reload", () => {
  for (const saved of [null, "", "oops", "64", "136", "99.5"]) assert.equal(readDistance(saved),65);
  assert.equal(readDistance("100"),100);
  const buttons = [65,100,135].map(value=>Object.assign(new EventTarget(), {
    dataset:{cameraDistance:String(value)}, setAttribute(key, value) { this[key]=value; }
  }));
  const range = Object.assign(new EventTarget(), {setAttribute(key,value){ this[key]=value; }});
  const output = {};
  const doc = {
    getElementById:id=>id==="cameraDistance" ? range : output,
    querySelectorAll:()=>buttons, defaultView:new EventTarget()
  };
  const saved = new Map();
  const setup = ()=>setupCameraDistance(doc,key=>saved.get(key),(key,value)=>saved.set(key,String(value)));
  const zoom = setup();
  assert.equal(zoom.scale, .65);
  assert.equal(buttons[0]["aria-pressed"], "true");
  assert.equal(output.value, "65%");
  for (const button of buttons) {
    button.dispatchEvent(new Event("click"));
    assert.equal(button["aria-pressed"], "true");
    assert.equal(zoom.scale, Number(button.dataset.cameraDistance)/100);
  }
  const wheel = deltaY => zoom.wheel({deltaY,preventDefault(){}});
  wheel(100);
  assert.equal(zoom.scale, 1.35);
  range.valueAsNumber = 81;
  range.dispatchEvent(new Event("input"));
  assert.equal(zoom.scale,.81);
  assert.ok(buttons.every(button=>button["aria-pressed"]==="false"));
  for (let i=0; i<20; i++) wheel(-1);
  assert.equal(output.value,"80%");
  doc.defaultView.dispatchEvent(new Event("pagehide"));
  assert.equal(setup().scale,.8);
  wheel(-1000);
  wheel(-1000);
  assert.equal(zoom.scale,.65);
  doc.defaultView.dispatchEvent(new Event("pagehide"));
});

test("zoom preserves aim through every step of a change at different FOVs and saddle heights", () => {
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  for (const [fov,aspect,height,base] of [[50,16/9,1.35,8.18],[58,3440/1440,1.85,9.69],[74,2,5.09,13.99]]) {
    const rig = shoulderRig();
    const camera = new THREE.PerspectiveCamera(fov,aspect,.1,520);
    const look = v(1.15,height,0);
    const standard = v(1.15,height+base*.4,base);
    const update = delta => {
      rig(camera,look,standard,v(0,0,0),height,null,null,1/60,delta,sightOffset(fov),.75);
      camera.updateMatrixWorld();
    };
    update(0);
    assert.ok(camera.position.distanceTo(standard)<1e-9);
    const ray = v(0,RETICLE_NDC_Y,.5).unproject(camera).sub(camera.position).normalize();
    const target = standard.clone().addScaledVector(ray,60);
    for (const distance of [-2.86,2.86,0]) {
      for (let i=0;i<150;i++) {
        update(distance);
        const projected = target.clone().project(camera);
        assert.ok(Math.abs(projected.x)<1e-8 && Math.abs(projected.y-RETICLE_NDC_Y)<1e-8);
        assert.ok(Math.abs(camera.position.distanceTo(target)-60-camera.userData.zoomOffset)<1e-8);
      }
      assert.ok(camera.position.distanceTo(standard.clone().addScaledVector(ray,-distance))<1e-8);
      assert.equal(camera.fov,fov);
    }
  }
});

test("a far camera respects walls past the standard orbit and recovers gradually", () => {
  const group = new THREE.Group(), camera = new THREE.PerspectiveCamera(), rig=shoulderRig();
  const box = new THREE.Mesh(new THREE.BoxGeometry(6,8,.5));
  box.position.set(0,1,9.5);
  group.add(box);
  const wall = indexScenery(group);
  const update = grid => rig(camera, new THREE.Vector3(0,1.35,0), new THREE.Vector3(0,1.35,8.18),
    new THREE.Vector3(), 1.35, grid, ()=>0, 1/60, 2.86, sightOffset(), .75);
  assert.ok(update(null)>10.9);
  const limit=update(wall);
  assert.ok(limit>8.18 && limit<9.25);
  assert.equal(camera.userData.zoomOffset,0);
  assert.ok(update(null)<=limit+.126);
});
