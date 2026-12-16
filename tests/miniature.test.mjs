import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { makeMiniaturist } from "../src/systems/woodcut.js";
import { createValleyFolk } from "../src/systems/valleyFolk.js";

const dye = color => new THREE.MeshStandardMaterial({ color });
const m = { darkLeather: dye(0x472923), charcoal: dye(0x18223d) };
const colors = [0x315082, 0x9b2537, 0x178766, 0xc38f21, 0x335065].map(dye);
const shop = createValleyFolk(m, {
  coats: { meadow: colors, mountain: colors, city: colors, desert: colors, swamp: colors, briar: colors },
  boot: m.darkLeather, apron: dye(0x91481c), hair: colors
});
function person(name, biome) {
  const group = new THREE.Group();
  const model = shop.villager(group, name, biome, { skin: dye(0xcb8866), leg: m.charcoal });
  return { name, biome, group, ...model };
}

// Record the actual projected carving and the registration of the two irises.
// The background is transparent here so we can check the silhouette alone.
function proof(size) {
  const canvas = { width: size, height: size, getContext: () => ctx };
  const ctx = {
    canvas, prints: 0, eyes: [],
    save() {}, restore() {}, scale() {}, rotate() {}, beginPath() {}, fill() {}, arc() {},
    moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {}, fillRect() {},
    translate(x, y) { this.point = { x, y }; },
    ellipse() { this.eyes.push(this.point); },
    getImageData() { return { width: size, data: new Uint8ClampedArray(size * size * 4) }; },
    putImageData(image) { this.prints++; this.eyes = []; this.pixels = image.data; }
  };
  ctx.paint = makeMiniaturist(null, canvas);
  return ctx;
}

test("an offstage, blinking or waving villager gives the same print without moving a live joint", () => {
  const sheet = proof(192), npc = person("Sella", "meadow");
  sheet.paint(npc);
  const first = sheet.pixels;
  sheet.paint(npc);
  assert.equal(sheet.prints, 1, "dialogue refresh reuses the current portrait");
  sheet.paint(person("Torren", "meadow"));
  assert.notDeepEqual(sheet.pixels, first);
  npc.group.visible = false;
  npc.group.position.set(327, 34, 113);
  npc.group.rotation.y = 1.47;
  npc.pose.eyes[0].scale.y = .001;
  npc.pose.neck.rotation.y = .48;
  npc.pose.torso.position.y += .25;
  npc.rightArm.rotation.z = 2;
  npc.questMarker.visible = true;
  sheet.paint(npc);
  assert.deepEqual(sheet.pixels, first);
  assert.equal(npc.pose.eyes[0].scale.y, .001);
  assert.equal(npc.pose.neck.rotation.y, .48);
  assert.equal(npc.rightArm.rotation.z, 2);
  assert.equal(npc.group.visible, false);
});

test("the hat, feather or circlet fits the plate, with both eyes facing into the text", () => {
  const size = 384, sheet = proof(size);
  for (const [name, biome] of [
    ["Sella", "meadow"], ["Mira", "meadow"], ["Rowan", "meadow"], ["Kael", "mountain"],
    ["Amara", "desert"], ["Mirel", "swamp"], ["Edda Thorn", "briar"],
    ["Marshal Rowan Vale", "city"], ["Quartermaster Pell", "city"]
  ]) {
    sheet.paint(person(name, biome));
    const top = sheet.pixels.findIndex(Boolean) / (size * size * 4);
    assert.ok(top > .035 && top < .079, name + " top clearance");
    const [a,b] = sheet.eyes;
    assert.ok((a.x+b.x)/2 > size*.5 && b.x < size*.84, name + " rightward gaze");
    assert.ok(a.x + size*.106 < b.x && a.y > size*.27 && a.y < size*.56, name + " eye registration");
  }
});
