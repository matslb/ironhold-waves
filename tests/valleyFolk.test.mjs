import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { createValleyFolk } from "../src/systems/valleyFolk.js";
import { createCrowd, poseVillager, advanceMount, advanceVault, startVault } from "../src/systems/valleyMotion.js";
import { createFieldGoods, animateBench, animateBottle, animateRelic, createGathering } from "../src/systems/fieldGoods.js";

const paint = () => new THREE.MeshStandardMaterial();
const m = new Proxy({}, { get: (pool, id) => pool[id] ||= paint() });
const folk = createValleyFolk(m, { boot: paint(), apron: paint(),
  hair: Array.from({ length: 5 }, paint), coats: { meadow: Array.from({ length: 5 }, paint) } });
const goods = createFieldGoods(m);
const bounds = group => new THREE.Box3().setFromObject(group, true);

test("each quest sign is independently readable as the villager turns", () => {
  const group = new THREE.Group();
  const npc = { group, ...folk.villager(group, "Sella", "meadow", { skin: paint(), leg: paint() }) };
  const camera = new THREE.PerspectiveCamera();
  camera.rotation.set(.23, -.42, 0);
  const signs = new Set();
  for (const state of ["available", "active", "ready", "service"]) {
    for (const tracked of [false, true]) {
      group.rotation.y += 1.3;
      folk.updateSign(npc, state, tracked, camera, .53, 9);
      const { questMarker } = npc;
      const facing = questMarker.getWorldQuaternion(new THREE.Quaternion());
      assert.ok(facing.angleTo(camera.quaternion) < 1e-6);
      assert.ok(bounds(questMarker).min.y > 1.99, "marker clears headwear");
      signs.add(questMarker.geometry);
      folk.updateSign(npc, state, tracked, camera, .72, 9);
      assert.ok(signs.has(questMarker.geometry), "same state reuses its geometry");
    }
  }
  assert.equal(signs.size, 8);
});

test("merchants keep a striped storefront beside quest and tracking symbols in one cached sign", () => {
  const camera = new THREE.PerspectiveCamera();
  const villager = (name, serviceType) => {
    const group = new THREE.Group();
    return { group, serviceType, ...folk.villager(group, name, "meadow", { skin: paint(), leg: paint() }) };
  };
  const pell = villager("Quartermaster Pell", "market"), vendor = villager("Sella", "market");
  const regular = villager("Mira", "healer");
  const sign = (npc, state, tracked = false, distance = 3) => {
    folk.updateSign(npc, state, tracked, camera, 1.95, distance ** 2);
    return npc.questMarker.geometry;
  };
  const shop = sign(vendor, "service");
  assert.notEqual(shop, sign(regular, "service"));
  const { color, position } = shop.attributes;
  const palette = new Set(Array.from({ length: color.count }, (_, i) =>
    new THREE.Color().fromBufferAttribute(color, i).getHex()));
  assert.ok(palette.has(0xffecc3) && palette.has(0xd87c25), "contrasting awning stripes");
  const marker = pell.questMarker;
  pell.group.rotation.y = 1.4;
  for (const state of ["service", "available", "active", "ready"]) {
    const untracked = sign(pell, state);
    if (state === "service") assert.equal(untracked, shop);
    else {
      const quest = sign(regular, state);
      assert.equal(untracked.attributes.position.count, position.count + quest.attributes.position.count);
      assert.deepEqual(untracked.attributes.color.array.slice(color.array.length), quest.attributes.color.array);
    }
    const tracked = sign(pell, state, true, 22);
    assert.ok(tracked.attributes.position.count > untracked.attributes.position.count, "tracking wings");
    assert.equal(tracked, sign(vendor, state, true), "vendors share each cached variant");
    assert.ok(bounds(marker).min.y > 1.99);
    assert.ok(marker.getWorldQuaternion(new THREE.Quaternion()).angleTo(camera.quaternion) < 1e-6);
    assert.equal(marker.material, regular.questMarker.material);
    assert.equal(marker.children.length, 0);
  }
});

test("companion rigs keep independent tack, grounded feet and clear wingbeats", () => {
  const horse = folk.horse(), other = folk.horse(), courser = folk.courser(), drake = folk.drake();
  horse.tackDetails.forEach(detail => detail.visible = false);
  assert.ok(other.tackDetails.every(detail => detail.visible));
  assert.notEqual(horse.saddle.material, other.saddle.material);
  for (const [rig, count] of [[horse, 4], [courser, 2], [drake, 4], [folk.stag(), 4]]) {
    assert.equal(rig.legs.length, count);
    rig.group.updateMatrixWorld(true);
    assert.ok(bounds(rig.saddle).min.y < bounds(rig.body).max.y);
    for (const leg of rig.legs) {
      const foot = bounds(leg).min.y;
      if (rig.locomotion === "hover") assert.ok(foot + rig.hoverLift > .5);
      else assert.ok(Math.abs(foot) < .01, "hoof or talons touch the surface");
      assert.ok(bounds(leg).intersectsBox(bounds(rig.body)), "hip reaches body");
    }
  }
  for (const wing of drake.wings) {
    for (const offset of [-.42, .42]) {
      wing.rotation.z = wing.baseFold + wing.side * offset;
      assert.ok(bounds(wing).min.y + drake.hoverLift > .4);
    }
  }
});

test("ground mounts tuck their legs and settle back to the same stance after jumping", () => {
  for (const mount of [folk.horse(), folk.courser(), folk.stag()]) {
    const pose = () => mount.legs.map(leg => [leg.position.y,leg.rotation.x,leg.knee.rotation.x]);
    advanceMount(mount,0,.02,0);
    const standing = pose();
    for (let i=0; i<24; i++) {
      const y = advanceMount(mount,0,.02,0,1,{phase:.5,rise:1.58});
      assert.equal(y,1.58);
      for (const [j,[hip,thigh]] of pose().entries()) {
        assert.ok(Math.abs(hip-standing[j][0]-.1)<1e-6);
        assert.ok(Math.abs(thigh-standing[j][1])>.45);
      }
    }
    assert.equal(advanceMount(mount,0,.02,0),0);
    assert.deepEqual(pose(), standing);
  }
});

test("the eight quest models rest on their base while their enamel pulses", () => {
  for (const type of ["herbs", "horse", "waymark", "bogRelics", "cityWrits", "citySanctuary", "skyDrake", "duneCourser"]) {
    const p = new THREE.Group();
    const enamel = goods.questItem(p, type, m.questGlow);
    const base = bounds(p).min.y;
    assert.ok(base <= .001 && base > -.125, type);
    for (const scale of [.943, 1.057]) {
      enamel.scale.setScalar(scale);
      assert.equal(bounds(p).min.y, base, type);
      assert.ok(bounds(enamel).min.y > .1, type);
    }
  }
});

test("gatherable herbs preserve deterministic world draws and the bottle bases seat on a flat bench", () => {
  let rolls = 0;
  const herb = new THREE.Group();
  goods.herb(herb, () => { rolls++; return .411; });
  assert.equal(rolls, 10);
  assert.ok(bounds(herb).min.y <= 0);
  assert.ok(bounds(herb).max.y > .78, "blossoms stand above the grass");
  const petals = [];
  herb.traverse(o => { if (o.material?.isMeshBasicMaterial) petals.push(o.material); });
  assert.equal(petals.length, 3);
  assert.equal(new Set(petals).size, 1, "all three flowers share daylight-independent paint");
  for (const kind of ["full", "small", "wizard"]) {
    const bottle = new THREE.Group();
    goods.flask(bottle, kind);
    assert.ok(Math.abs(bounds(bottle).min.y) < 1e-5);
  }
});

test("the rotating rays follow the slope even on a rotated fixture", () => {
  const group = new THREE.Group();
  group.rotation.y = Math.PI * .31;
  const ring = goods.marker(group, 0xf2b56b, .45);
  const ground = (x, z) => .57 * x - .43 * z;
  goods.layMarker(ring, group, group.position, ground);
  for (let i = 0; i < 5; i++) {
    ring.rotateZ(.42);
    const attr = ring.geometry.attributes.position;
    for (let j = 0; j < attr.count; j++) {
      const point = ring.localToWorld(new THREE.Vector3().fromBufferAttribute(attr, j));
      assert.ok(Math.abs(point.y - ground(point.x, point.z) - ring.position.y) < 1e-6);
    }
  }
});


test("villagers roll through grounded steps, greet, converse and settle", () => {
  const group = new THREE.Group();
  const npc = { group, ...folk.villager(group, "Sella", "meadow", { skin: paint(), leg: paint() }),
    walkTime: .27, greeting: 0, healCooldown: 0 };
  let lowest = Infinity;
  for (let i = 0; i < 120; i++) {
    poseVillager(npc, 1 / 60, true, false, "");
    group.updateMatrixWorld(true);
    const plant = Math.min(bounds(npc.leftLeg).min.y, bounds(npc.rightLeg).min.y);
    assert.ok(Math.abs(plant) < .001);
    lowest = Math.min(lowest, npc.leftLeg.rotation.x);
  }
  assert.ok(lowest < -.2);
  for (let i = 0; i < 40; i++) {
    npc.greeting += 1 / 60;
    poseVillager(npc, 1 / 60, false, true, "welcome");
  }
  assert.ok(npc.rightArm.rotation.z > 1.5);
  assert.ok(npc.leftArm.elbow.rotation.x > .38);
  for (let i = 0; i < 97; i++) {
    npc.greeting += 1 / 60;
    poseVillager(npc, 1 / 60, false, true, "welcome");
  }
  assert.ok(npc.rightArm.rotation.z < .1);
  assert.ok(Math.abs(npc.leftLeg.rotation.x) < .001);
});

test("the gallery raises flags and hands on a kill in fifteen instanced draws", () => {
  const seats = Array.from({ length: 750 }, (_, i) => ({
    x: i, y: 0, z: 0, phase: i * .45, angle: 0, variant: i % 5
  }));
  const idle = createCrowd(folk, Array.from({ length: 5 }, paint), seats);
  const cheer = createCrowd(folk, Array.from({ length: 5 }, paint), seats);
  assert.equal(cheer.group.children.length, 15);
  for (let frame = 0; frame < 25; frame++) {
    idle.update(1 / 60, 0, 0);
    cheer.update(1 / 60, 1, 0);
  }
  cheer.group.children.forEach((batch, i) => {
    assert.equal(batch.count, 150);
    assert.ok(batch.isInstancedMesh);
    assert.ok(batch.instanceMatrix.array.every(Number.isFinite));
    assert.notDeepEqual(batch.instanceMatrix.array, idle.group.children[i].instanceMatrix.array);
  });
});

test("mounts keep a planted foot through gait changes and clear the wing sweep in turns", () => {
  for (const rig of [folk.horse(), folk.courser(), folk.drake()]) {
    let highest = 0, lowest = Infinity;
    for (let i = 0; i < 160; i++) {
      rig.group.position.y = advanceMount(rig, i > 130 ? 0 : 11, 1 / 60, Math.sin(i / 30) * 4.4);
      rig.group.updateMatrixWorld(true);
      let contact = Infinity;
      for (const leg of rig.legs) {
        const b = bounds(leg);
        contact = Math.min(contact, b.min.y);
        highest = Math.max(highest, b.min.y);
        assert.ok(bounds(rig.body).intersectsBox(b));
      }
      lowest = Math.min(lowest, contact);
      if (!rig.wings) assert.ok(Math.abs(contact) < .001, "no floating or sunken feet");
      else {
        for (const wing of rig.wings) assert.ok(bounds(wing).min.y > .4);
        assert.ok(contact > .4);
      }
    }
    assert.ok(highest - lowest > .13, "recovery leg must lift");
  }
});

test("a vault ends exactly on the moving saddle, with a lower arc in reduced motion", () => {
  function leap(quiet, frames) {
    const mount = folk.horse();
    const from = new THREE.Vector3(-3, 0, 0), to = new THREE.Vector3(0, 1.382, 0);
    startVault(mount, from, to, true, quiet);
    const duration = mount.vault.duration;
    let height;
    for (let frame = 1; frame <= frames + 1; frame++) {
      to.z -= .04;
      const current = to.clone();
      advanceVault(mount, current, duration / frames);
      if (frame === frames / 2) height = current.y;
      if (frame > frames) assert.deepEqual(current, to);
    }
    assert.equal(mount.vault, null);
    return height;
  }
  assert.ok(leap(true, 30) < leap(false, 30));
  assert.ok(Math.abs(leap(false, 30) - leap(false, 90)) < 1e-8);
});

test("collection lifts the token only, even from a transformed, hidden valley parent", () => {
  const scene = new THREE.Scene(), root = new THREE.Group(), actor = new THREE.Group();
  scene.add(root, actor);
  root.position.set(3, .12, 2);
  root.rotation.y = 1.13;
  const gather = createGathering(scene);
  const group = new THREE.Group();
  root.add(group);
  const bloom = goods.questItem(group, "skyDrake", m.questGlow);
  const ring = goods.marker(group, 0x5ecda6, .452);
  const light = new THREE.PointLight();
  group.add(light);
  const item = { group, ring, light, bloom, bobSeed: 3 };
  animateRelic(item, 1.158, .016, 3, true);
  group.visible = false;
  gather.take(item, actor);
  const image = scene.children.at(-1);
  assert.ok(image.visible);
  assert.ok(image.position.distanceTo(bloom.token.getWorldPosition(new THREE.Vector3())) < .0001);
  image.traverse(o => {
    assert.ok(!o.isLight);
    assert.ok(!o.isMesh || o.geometry !== ring.geometry);
  });
  const height = image.position.y;
  gather.update(.163);
  assert.ok(image.position.y > height && image.scale.y < 1);
  gather.update(.24);
  assert.equal(image.parent, null);
  assert.equal(ring.parent, group);
  assert.equal(group.visible, false);
});


test("reduced motion holds the bottle and bench steady while a brew can still complete", () => {
  const group = new THREE.Group(), bottle = new THREE.Group();
  const marker = goods.marker(group, 0xffff00, .38);
  const potion = { bottle, marker, glow: new THREE.PointLight(), droppedAt: 0, bobSeed: .2 };
  const bench = { ...goods.benchGoods(group), x: 6, stir: 1 };
  for (let i = 0; i < 85; i++) {
    animateBottle(potion, i / 60, 1 / 60, 3, true);
    animateBench(bench, 0, 1 / 60, true);
    assert.equal(marker.quaternion.w, 1);
    assert.equal(bottle.position.y, 0);
    assert.equal(bottle.rotation.y, 0);
  }
  assert.equal(bench.stir, 0);
  const end = bench.pestle.rotation.y;
  animateBench(bench, 0, 1 / 60, true);
  assert.equal(bench.pestle.rotation.y, end);
});

test("rider cues mark ground contact in both directions and downstrokes in flight", () => {
  for (const direction of [-1,1]) for (const mount of [folk.horse(), folk.courser(), folk.drake()]) {
    let index, count = 0;
    for (let i=0; i<180; i++) {
      mount.group.position.y = advanceMount(mount, 10, 1/60, 0, direction);
      mount.group.updateMatrixWorld(true);
      const {contactIndex, planted} = mount.motion;
      if (index !== undefined && contactIndex !== index) {
        count++;
        if (mount.wings) assert.equal(planted,null);
        else assert.ok(Math.abs(bounds(planted).min.y) < .005, "contact is on the floor");
      }
      index = contactIndex;
    }
    if (mount.wings) assert.ok(count >= 2 && count <= 3);
    else assert.ok(count >= 12 && count <= 17);
  }
});
