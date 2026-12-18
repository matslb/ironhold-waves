import { buildMarketWeapon } from "../src/systems/marketWeapons.js";
import { smoothstep } from "../src/core/math.js";
import { createBrushwork, sunSeal } from "../src/systems/brushwork.js";
import { passageDuration, posePassage } from "../src/systems/heroPassage.js";
import { poseHero, settleRoll, contactBeat } from "../src/systems/heroMotion.js";
import { createArmGripSolver } from "../src/systems/characterGrip.js";
import { ridePosture } from "../src/systems/valleyMotion.js";
import { createValleyFolk } from "../src/systems/valleyFolk.js";
import { sculptHero, crestRelief, poseRiderLegs } from "../src/systems/suncrestHeroes.js";
import { defaultWeaponByCharacter, equipmentDefs } from "../src/content/rpg.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const THREE = await import(process.env.CHARACTER_MODELS_THREE_MODULE
  || "../src/vendor/three-0.160.0.module.min.js");
const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");

function functionSource(name) {
  const start = source.indexOf(`  function ${name}(`);
  assert.ok(start >= 0, `${name} exists`);
  let depth = 0, quote = "", comment = "";
  for (let i = source.indexOf("{", start); i < source.length; i++) {
    const c = source[i], next = source[i + 1];
    if (comment === "line") { if (c === "\n") comment = ""; continue; }
    if (comment === "block") { if (c === "*" && next === "/") { comment = ""; i++; } continue; }
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = ""; continue; }
    if (c === "/" && next === "/") { comment = "line"; i++; continue; }
    if (c === "/" && next === "*") { comment = "block"; i++; continue; }
    if (c === "'" || c === '"' || c === "`") { quote = c; continue; }
    if (c === "{") depth++;
    if (c === "}" && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`Unclosed builder: ${name}`);
}
function fixture() {
  const material = name => { const m = new THREE.MeshStandardMaterial(); m.name = name; return m; };
  const materials = new Proxy({}, { get(target, name) { return target[name] ||= material(name); } });
  const geometries = new Map();
  const cachedPrimitiveGeometry = (name, values, factory) => {
    const key = `${name}:${values}`;
    if (!geometries.has(key)) geometries.set(key, factory());
    return geometries.get(key);
  };
  const mesh = (geometry, paint, x = 0, y = 0, z = 0) => {
    const result = new THREE.Mesh(geometry, paint); result.position.set(x, y, z); return result;
  };
  const context = {
    buildMarketWeapon, sunSeal, sculptHero, crestRelief, defaultWeaponByCharacter, equipmentDefs,
    THREE, materials, cachedPrimitiveGeometry, addShadow: x => x,
    makeBox: (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z),
    makeCylinder: (a, b, h, n, m, x, y, z) => mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z),
    makeSphere: (r, m, x, y, z) => mesh(new THREE.SphereGeometry(r, 20, 14), m, x, y, z),
    makeCone: (r, h, n, m, x, y, z) => mesh(new THREE.ConeGeometry(r, h, n), m, x, y, z),
    player: { position: new THREE.Vector3() }, scene: new THREE.Group(),
    equippedWeapon: character => defaultWeaponByCharacter[character],
    clock: { elapsedTime: 0 }, lerp: (a, b, t) => a + (b - a) * t,
    SENTINEL_HALBERD_REST: { x: 1.08, y: 0, z: -0.08 }, TAU: Math.PI * 2,
    modelScale: { npc: 1.32 }, explorationGroundWorldY: () => 2.75,
    valleyFolk: createValleyFolk(materials, { boot: material("npcBoot"), apron: material("npcApron") })
  };
  const build = name => new Function(...Object.keys(context), `${functionSource(name)}\nreturn ${name};`)(...Object.values(context));
  for (const name of ["buildSwordTip", "inlayGuard", "arcaneGem", "halo", "buildKnightWeapon", "buildWizardWeapon",
    "buildRangerWeapon", "buildSentinelWeapon", "buildWeaponModel", "createHeroDetails", "dressPlayer"]) {
    context[name] = build(name);
  }
  return { context, material, build };
}
const palette = { trim: 0xeebdff, glow: 0xc8abff };
function hero(character, remote) {
  const f = fixture(), title = character[0].toUpperCase() + character.slice(1);
  if (!remote) { f.build(`create${title}`)(); return { ...f, refs: f.context.player, group: f.context.player.group }; }
  const group = new THREE.Group();
  return { ...f, group, refs: f.build(`createRemote${title}Details`)(group, palette) };
}
function meshes(root) { const result = []; root.traverse(o => { if (o.isMesh) result.push(o); }); return result; }
function point(object, x = 0, y = 0, z = 0) { return object.localToWorld(new THREE.Vector3(x, y, z)); }
function extents(geometry) {
  if (geometry.computeBoundingBox) { geometry.computeBoundingBox(); return geometry.boundingBox; }
  const p = geometry.parameters;
  let x = p.width / 2, y = p.height / 2, z = p.depth / 2;
  if (p.radiusTop !== undefined) x = z = Math.max(p.radiusTop, p.radiusBottom);
  if (geometry.type === "SphereGeometry") x = y = z = p.radius;
  if (geometry.type === "TorusGeometry") { x = y = p.radius + p.tube; z = p.tube; }
  return { min: new THREE.Vector3(-x, -y, -z), max: new THREE.Vector3(x, y, z) };
}
function bottom(mesh) {
  const b = extents(mesh.geometry), ys = [];
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) ys.push(point(mesh, x, y, z).y);
  return Math.min(...ys);
}
function foot(leg) { return meshes(leg).sort((a, b) => bottom(a) - bottom(b))[0]; }
function close(a, b, label) { assert.ok(Math.abs(a - b) < 1e-6, `${label}: ${a} vs ${b}`); }

// Offline line-of-sight checks intersect analytic shells. The optional actual
// Three run uses triangle raycasts, covering tessellation and material sides.
function intersectsSegment(object, origin, target) {
  const a = object.worldToLocal(origin.clone()), b = object.worldToLocal(target.clone());
  const d = b.clone().sub(a), p = object.geometry.parameters, tau = Math.PI * 2;
  const inArc = (angle, start, length) => length >= tau - 1e-9 || ((angle - start) % tau + tau) % tau <= length + 1e-9;
  if (object.geometry.type === "SphereGeometry") {
    const aa = d.x ** 2 + d.y ** 2 + d.z ** 2, bb = 2 * (a.x * d.x + a.y * d.y + a.z * d.z);
    const cc = a.x ** 2 + a.y ** 2 + a.z ** 2 - p.radius ** 2, disc = bb ** 2 - 4 * aa * cc;
    if (disc < 0 || aa === 0) return false;
    return [(-bb - Math.sqrt(disc)) / (2 * aa), (-bb + Math.sqrt(disc)) / (2 * aa)].some(t => {
      if (t < 0 || t > 1) return false;
      const x = a.x + d.x * t, y = a.y + d.y * t, z = a.z + d.z * t;
      const theta = Math.acos(Math.max(-1, Math.min(1, y / p.radius)));
      return inArc(Math.atan2(z, -x), p.phiStart, p.phiLength) && theta >= p.thetaStart && theta <= p.thetaStart + p.thetaLength;
    });
  }
  if (object.geometry.type === "TorusGeometry") {
    assert.ok(Math.abs(d.x) + Math.abs(d.y) < 1e-8, "fixture ray crosses the cloth/rim plane normally");
    const radial = Math.hypot(a.x, a.y), cross = p.tube ** 2 - (radial - p.radius) ** 2;
    if (cross < 0 || !inArc(Math.atan2(a.y, a.x), 0, p.arc)) return false;
    return [-Math.sqrt(cross), Math.sqrt(cross)].some(z => { const t = (z - a.z) / d.z; return t >= 0 && t <= 1; });
  }
  const bounds = extents(object.geometry);
  let enter = 0, leave = 1;
  for (const axis of ["x", "y", "z"]) {
    if (Math.abs(d[axis]) < 1e-12) { if (a[axis] < bounds.min[axis] || a[axis] > bounds.max[axis]) return false; continue; }
    const low = (bounds.min[axis] - a[axis]) / d[axis], high = (bounds.max[axis] - a[axis]) / d[axis];
    enter = Math.max(enter, Math.min(low, high)); leave = Math.min(leave, Math.max(low, high));
    if (enter > leave) return false;
  }
  return true;
}
function blocked(root, occluders, origin, target) {
  root.updateMatrixWorld(true);
  if (!THREE.Raycaster) return occluders.some(o => intersectsSegment(o, origin, target));
  const ray = new THREE.Raycaster(origin, target.clone().sub(origin).normalize(), 0, origin.distanceTo(target));
  return ray.intersectObjects(occluders, false).length > 0;
}
function checkFace(root, head, occluders, samples) {
  const radius = head.geometry.parameters.radius;
  for (const [x, y] of samples) {
    const z = -Math.sqrt(radius ** 2 - x ** 2 - y ** 2);
    const target = point(head, x, y, z - 0.002), origin = point(head, x, y, -1);
    assert.equal(blocked(root, occluders, origin, target), false, `face at ${x}, ${y} is clear of cloth/hair`);
  }
}

test("hero and party capes share a cut, keep class colors and move independently of the hand rig", () => {
  const f = fixture();
  const signature = new Set();
  for (const character of Object.keys(defaultWeaponByCharacter)) {
    const a = new THREE.Group(), b = new THREE.Group();
    const local = f.context.createHeroDetails(a, character);
    const ally = f.context.createHeroDetails(b, character, undefined, palette);
    assert.notEqual(local.body.material, ally.body.material, "a hit only flashes the damaged hero");
    const mantle = a.userData.mantle;
    const cloth = mantle.children[0].geometry, remote = b.userData.mantle.children[0].geometry;
    assert.deepEqual(cloth.attributes.position.array, remote.attributes.position.array);
    const tints = geometry => new Set(Array.from({ length: geometry.attributes.color.count },
      (_, i) => new THREE.Color().fromBufferAttribute(geometry.attributes.color, i).getHex()));
    const [ink, thread, field] = tints(cloth);
    const party = tints(remote);
    assert.ok(party.has(ink) && party.has(field) && party.has(palette.trim) && !party.has(thread));
    signature.add(field);
    const hero = { ...local, character, group: a };
    const hem = () => local.motion.upper.worldToLocal(point(mantle, 0, -1)).z;
    const before = hem();
    poseHero(hero, .1, .1, 0, -.65);
    assert.ok(hem() > before + .12, "running lifts the hem behind the actor");
    assert.ok(local.motion.drape.morphTargetInfluences[0] > 0, "hem flutters under the badge");
    const grip = point(local.weaponPivot);
    mantle.rotation.x = 0;
    close(point(local.weaponPivot).distanceTo(grip), 0, "grip does not follow the cloak");
    close(b.userData.mantle.rotation.x, 0, "ally cloth has independent motion");
  }
  assert.equal(signature.size, 4, "each class has a distinct cloak color");
});

test("dungeon apparel preserves the animated cloth, class silhouette and ally materials", () => {
  const f = fixture();
  for (const character of Object.keys(defaultWeaponByCharacter)) {
    const make = () => f.context.createHeroDetails(new THREE.Group(), character);
    const { motion, leftLeg } = make(), ally = make();
    const cloth = motion.drape.geometry;
    const toe = leftLeg.userData.ankle.children[1];
    const shoe = toe.material;
    assert.equal(ally.motion.drape.geometry, cloth);
    motion.drape.morphTargetInfluences[0] = .5;
    motion.wearApparel("tide");
    assert.notEqual(motion.drape.geometry, cloth);
    assert.equal(motion.drape.morphTargetInfluences[0], .5);
    assert.equal(ally.motion.drape.geometry, cloth);
    motion.wearApparel("sun");
    assert.equal(motion.drape.geometry, cloth);
    assert.notEqual(toe.material, shoe);
    assert.equal(ally.leftLeg.userData.ankle.children[1].material, shoe);
    motion.wearApparel("unknown");
    assert.equal(toe.material, shoe);
    assert.equal(motion.apparelId, "");
  }
});

test("outfits keep party trim, independent hit flashes and the selected dungeon reward", () => {
  const f = fixture();
  for (const character of Object.keys(defaultWeaponByCharacter)) {
    const make = () => f.context.createHeroDetails(new THREE.Group(), character, undefined, palette);
    const { motion, body, leftLeg } = make(), ally = make();
    const base = motion.drape.geometry;
    const coat = body.material.color.getHex();
    const toe = leftLeg.userData.ankle.children[1];
    const plain = toe.material;
    const fields = new Set();
    const hasColor = hex => {
      const attr = motion.drape.geometry.attributes.color;
      for (let i = 0; i < attr.count; i++) {
        if (new THREE.Color().fromBufferAttribute(attr, i).getHex() === hex) return true;
      }
      return false;
    };
    body.material.emissive.setHex(0xff1100);
    motion.drape.morphTargetInfluences[0] = 0.4;
    for (const id of ["pine", "rose", "star"]) {
      motion.wearApparel("sun");
      motion.wearSkin(id);
      assert.equal(motion.skinId, id);
      assert.notEqual(toe.material, plain);
      assert.ok(hasColor(palette.trim));
      const dyed = motion.drape.geometry;
      assert.notEqual(dyed, base);
      fields.add(dyed);
      motion.wearApparel("tide");
      assert.ok(hasColor(0x087fa9));
      assert.equal(toe.material, plain);
      motion.wearApparel("");
      assert.equal(motion.drape.geometry, dyed);
      assert.equal(motion.drape.morphTargetInfluences[0], 0.4);
      assert.equal(body.material.emissive.getHex(), 0xff1100);
      assert.equal(ally.motion.drape.geometry, base);
      assert.equal(ally.body.material.color.getHex(), coat);
    }
    assert.equal(fields.size, 3);
    motion.wearSkin("__proto__");
    assert.equal(motion.skinId, "");
    assert.equal(motion.drape.geometry, base);
    assert.equal(body.material.color.getHex(), coat);
  }
});

test("sash and bracers attach to the moving cloth and arms and reuse their meshes", () => {
  const f = fixture();
  for (const character of Object.keys(defaultWeaponByCharacter)) {
    const root = new THREE.Group();
    const { motion, leftArm, rightArm } = f.context.createHeroDetails(root, character);
    const visible = node => {
      const out = [];
      node.traverseVisible(child => { if (child.isMesh) out.push(child); });
      return out;
    };
    const initial = visible(root);
    const mantle = visible(motion.mantle);
    const arms = [leftArm, rightArm].map(arm => arm.userData.gripRig.forearm);
    motion.wearApparel("sash");
    const tied = visible(motion.mantle);
    assert.ok(tied.length > mantle.length);
    motion.wearApparel("bracers");
    assert.equal(visible(motion.mantle).length, mantle.length);
    for (const arm of arms) assert.ok(visible(arm).length > 1);
    const count = meshes(root).length;
    motion.wearSkin("star");
    motion.wearApparel("sash");
    assert.deepEqual(visible(motion.mantle), tied);
    motion.wearApparel("bracers");
    motion.wearApparel("unknown");
    assert.equal(meshes(root).length, count);
    assert.deepEqual(visible(root), initial);
  }
});

test("all equipment variants render finite geometry on the class pivot and keep their animated parts", () => {
  const f = fixture();
  for (const [id, { character }] of Object.entries(equipmentDefs)) {
    const group = new THREE.Group();
    const parts = f.context.createHeroDetails(group, character, id);
    assert.equal(parts.weaponGroup.parent, parts.weaponPivot, id);
    const kit = meshes(parts.weaponGroup);
    assert.ok(kit.length, id);
    for (const mesh of kit) {
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite), id);
    }
    if (character === "ranger") assert.ok(parts.weaponGroup.userData.bowString, id);
    if (character === "knight") assert.ok(parts.shieldPivot && parts.resolveAura && parts.weaponPivot, id);
    if (character === "wizard") assert.ok(parts.castGlow && parts.burstRing, id);
    if (character === "knight" || character === "sentinel") {
      assert.ok(parts.weaponGroup.userData.tipZ < -1.4, "stroke reaches the tip of " + id);
      assert.equal(parts.weaponPivot.children[0], parts.weaponGroup, id);
    }
  }
});

for (const character of ["knight", "wizard", "ranger", "sentinel"]) for (const remote of [false, true]) {
  test(`${remote ? "remote" : "local"} ${character} boots meet the ground and remain on the moving legs`, () => {
    const f = hero(character, remote);
    for (const leg of [f.refs.leftLeg, f.refs.rightLeg]) {
      const boot = foot(leg); assert.ok(boot, "leg owns its complete foot");
      close(bottom(boot), f.group.position.y, "rest foot contact");
      const before = point(boot); leg.rotation.x = 0.45;
      assert.ok(point(boot).distanceTo(before) > 0.1, "boot follows walk/riding hip rotation");
    }
  });
}

for (const remote of [false, true]) {
  test(`${remote ? "remote" : "local"} ranger keeps hands/bracers attached and hood clear of the face`, () => {
    const f = hero("ranger", remote);
    for (const arm of [f.refs.leftArm, f.refs.rightArm]) {
      const rig = arm.userData.gripRig; assert.ok(rig?.hand && rig?.cuff, "complete animated hand and bracer");
      const hand = point(rig.hand), cuff = point(rig.cuff); arm.rotation.x = -0.8;
      assert.ok(point(rig.hand).distanceTo(hand) > 0.1, "hand follows casting shoulder rotation");
      assert.ok(point(rig.cuff).distanceTo(cuff) > 0.1, "bracer follows casting shoulder rotation");
    }
    const all = meshes(f.group);
    const head = all.find(m => m.material.name === "skin" && m.geometry.parameters.radius > 0.2);
    const cloth = all.filter(m => m.material.name === "rangerHood");
    assert.ok(head && cloth.length, "face and hood exist");
    checkFace(f.group, head, cloth, [[-.08, .03], [.08, .03], [-.12, -.03], [.12, -.03], [0, -.1]]);
  });
  test(`${remote ? "remote" : "local"} knight shield rim surrounds the face without filling its center`, () => {
    const f = hero("knight", remote);
    const rim = meshes(f.refs.shieldPivot).find(m => m.geometry.type === "TorusGeometry");
    assert.ok(rim, "shield has an open rim");
    assert.equal(blocked(f.group, [rim], point(rim, 0, 0, -1), point(rim, 0, 0, 1)), false, "rim center remains open");
    const radius = rim.geometry.parameters.radius;
    assert.equal(blocked(f.group, [rim], point(rim, radius, 0, -1), point(rim, radius, 0, 1)), true, "rim edge encloses the shield face");
  });
}

test("friendly NPC footwear stays grounded and every hair/hood style leaves eyes and cheeks visible", () => {
  for (const biome of ["meadow", "mountain", "desert", "city", "swamp", "briar"]) {
    for (const headwear of ["none", "hood", "hat"]) for (const hairStyle of ["short", "long", "bun", "bald"]) {
      const f = fixture();
      const look = { garment: f.material("npcGarment"), leg: f.material("npcLeg"), skin: f.context.materials.skin,
        hair: f.material("npcHair"), trim: f.material("npcTrim"), girth: 1.18, headwear, hairStyle, beard: true, apron: true };
      f.context.npcAppearance = () => look;
      const npc = f.build("createFriendlyNpc")(11, -8, () => .5, 5.5, "Test villager", null, biome);
      for (const leg of [npc.leftLeg, npc.rightLeg]) close(bottom(foot(leg)), 2.75, `${biome}/${headwear}/${hairStyle} foot contact`);
      const occluders = meshes(npc.group).filter(m => m.material !== look.skin && m.material !== f.context.materials.charcoal && m.visible);
      checkFace(npc.group, npc.head, occluders, [[-.07, .02], [.07, .02], [-.08, -.02], [.08, -.02]]);
    }
  }
});

test("all local and remote riders straddle the saddle with toes forward and return to grounded walking", () => {
  for (const character of ["knight", "wizard", "ranger", "sentinel"]) for (const remote of [true, false]) {
    const { refs, group } = hero(character, remote);
    poseRiderLegs(refs, true, 0, 1);
    for (const [side, leg] of [[-1, refs.leftLeg], [1, refs.rightLeg]]) {
      const boot = foot(leg);
      const center = point(boot), toe = point(boot, 0, 0, -.1);
      assert.ok(side * center.x > .77, "foot clears blanket");
      assert.ok(toe.z < center.z - .1 && center.z < 0, "toe points forward");
      assert.ok(center.y < .18 && center.y > -.06, "foot sits at stirrup height");
    }
    poseRiderLegs(refs, false, 0, 1);
    for (const leg of [refs.leftLeg, refs.rightLeg]) {
      close(bottom(foot(leg)), group.position.y, "dismount contact");
      close(Math.abs(leg.position.x), .208, "walking stance");
    }
  }
});

const actions = {
  knight: ["slash", "bash", "sweep"],
  ranger: ["arrow", "pierce", "heartseeker"],
  wizard: ["burst", "lightning", "frostbind", "stormcrown"],
  sentinel: ["hook", "skewer", "thrust", "shove", "moulinet"]
};

function animatedHero(character, remote = false, weaponId) {
  const { refs, group, build, context } = hero(character, remote);
  const actor = Object.assign(refs, { group, character });
  const grip = (side, z, y = 0) => ({ side, point: { x: 0, y, z } });
  Object.assign(context, {
    alignArmGrip: createArmGripSolver({ THREE }),
    leftBowGrip: grip(-1, -.1), rightWeaponGrip: grip(1, -.1),
    leftShieldGrip: grip(-1, 0, -.15), rightShaftGrip: grip(1, 0)
  });
  const update = build("updateCharacterGrips");
  if (weaponId) {
    const pivot = actor.weaponPivot || actor.bowPivot || actor.staffPivot || actor.swordPivot;
    actor.weaponGroup = context.buildWeaponModel(weaponId);
    pivot.clear().add(actor.weaponGroup);
  }
  actor.passage = (kind, t, quiet) => {
    posePassage(actor, kind, t, quiet);
    update(actor);
    actor.group.updateMatrixWorld(true);
  };
  actor.frame = (dt, time, dx = 0, dz = 0, mount = null) => {
    poseRiderLegs(actor, !!mount, 0, 1);
    poseHero(actor, dt, time, dx, dz, !!mount);
    if (mount) ridePosture(actor,mount,dt,.83);
    update(actor);
    settleRoll(actor);
  };
  return actor;
}

test("the body falls in stages, the cemetery pose matches it, and recovery gives control back", () => {
  for (const character of Object.keys(actions)) {
    const a = animatedHero(character), b = animatedHero(character, true);
    const sample = (actor, kind, t) => {
      actor.passage(kind, t);
      return [actor.motion.neck, actor.rightLeg.userData.rideRig.knee, actor.leftLeg.userData.ankle,
        actor.leftArm.userData.gripRig.hand, actor.rightArm.userData.gripRig.hand].map(part => point(part));
    };
    const start = sample(a, "death", 0);
    const knee = sample(a, "death", .54);
    const down = sample(a, "death", passageDuration.death);
    assert.ok(knee[1].y < .18 && knee[0].y > 1.24, character + " catches one knee");
    assert.ok(down[0].y < 1 && down[0].z < knee[0].z - .3, character + " folds over the knee");
    const revive = sample(a, "rise", 0);
    const ally = sample(b, "death", passageDuration.death);
    for (let i = 0; i < down.length; i++) {
      close(down[i].distanceTo(revive[i]), 0, "no cut between locations");
      close(down[i].distanceTo(ally[i]), 0, "same joint targets on a teammate");
    }
    const standing = sample(a, "rise", passageDuration.rise);
    for (let i = 0; i < start.length; i++) close(standing[i].distanceTo(start[i]), 0, "returns to rest");
    const fresh = animatedHero(character);
    sample(a, "arrival", .3);
    a.frame(1/60, 3);
    fresh.frame(1/60, 3);
    for (const part of ["leftLeg", "rightLeg", "body", "leftArm", "rightArm"]) {
      close(point(a[part]).distanceTo(point(fresh[part])), 0, character + " interrupted pose");
    }
  }
});

test("arrival has a landing and a class flourish, while reduced motion keeps feet grounded", () => {
  for (const character of Object.keys(actions)) {
    const actor = animatedHero(character), { motion } = actor;
    const pivot = actor.bowPivot || actor.swordPivot || actor.staffPivot;
    actor.passage("arrival", 0);
    assert.ok(motion.turn.position.y > 1.65, character);
    actor.passage("arrival", .46);
    assert.ok(motion.turn.position.y < 1.19, "knees take the impact");
    actor.passage("arrival", .95);
    const salute = point(pivot);
    const hand = point(actor.rightArm.userData.gripRig.hand);
    actor.passage("arrival", passageDuration.arrival);
    assert.ok(point(pivot).distanceTo(salute) > .25, character + " salute");
    if (character === "ranger") assert.ok(hand.y > 1.95, "scans the horizon");
    for (const t of [0, .25, .52, .95, 1.4]) {
      actor.passage("arrival", t, true);
      close(motion.turn.position.y, 1.26, "reduced motion skips the jump");
      close(motion.waist.rotation.x, 0, "no landing recoil");
    }
  }
});

test("all passage poses keep boots, cloaks and held equipment above the ground without grip drift", () => {
  for (const [id, { character }] of Object.entries(equipmentDefs)) {
    const actor = animatedHero(character, false, id);
    const pivot = actor.bowPivot || actor.swordPivot || actor.staffPivot;
    const arm = character === "ranger" ? actor.leftArm : actor.rightArm;
    actor.group.position.set(2, 3, -4);
    actor.group.rotation.y = .93;
    actor.health = 0;
    actor.attackTimer = .16;
    for (const [kind, duration] of Object.entries(passageDuration)) {
      for (let i = 0; i <= 30; i++) {
        const time = i * duration / 30;
        actor.passage(kind, time);
        const floor = new THREE.Box3().setFromObject(actor.motion.turn, true).min.y;
        assert.ok(floor >= 2.99999, id + " clips the ground during " + kind + " at " + time);
        if (kind !== "arrival" || time >= .34) close(floor, 3, "the planted foot holds weight");
        const handle = point(pivot, 0, 0, ["knight", "ranger"].includes(character) ? -.1 : 0);
        close(point(arm.userData.gripRig.hand).distanceTo(handle), 0, id + " grip");
        for (const link of [actor.leftArm, actor.rightArm]) {
          const rig = link.userData.gripRig;
          assert.ok(point(link).distanceTo(point(rig.hand)) <= rig.upperLength + rig.lowerLength + .001, id);
        }
      }
    }
    assert.equal(actor.health, 0);
    assert.equal(actor.attackTimer, .16);
    close(actor.group.rotation.y, .93, "yaw stays with gameplay");
  }
});

test("a Ranger interrupted at full draw releases the bow and can seek a pose without accumulating drift", () => {
  const actor = animatedHero("ranger");
  Object.assign(actor, { attacking: true, attackKind: "arrow", attackDuration: 1, attackTimer: contactBeat.arrow });
  actor.frame(1/60, 1);
  const string = actor.weaponGroup.userData.bowString;
  assert.equal(string.arrow.visible, true);
  actor.passage("death", .73);
  assert.equal(string.arrow.visible, false);
  assert.equal(string.holding, false);
  const bow = point(actor.bowPivot), hand = point(actor.rightArm.userData.gripRig.hand);
  for (let i = 0; i < 55; i++) actor.passage("death", .73);
  close(point(actor.bowPivot).distanceTo(bow), 0, "held bow");
  close(point(actor.rightArm.userData.gripRig.hand).distanceTo(hand), 0, "free hand");
});

test("actor and ally actions match at preparation, contact and recovery without grip drift", () => {
  for (const [character, moves] of Object.entries(actions)) {
    const a = animatedHero(character), b = animatedHero(character, true);
    const pivot = a.bowPivot || a.swordPivot || a.staffPivot;
    for (const move of moves) {
      const contact = contactBeat[move];
      let initial;
      for (const t of [0, contact * .5, contact, contact + .14, .8, 1]) {
        Object.assign(a, { attacking: true, attackKind: move, attackDuration: 1, attackTimer: t });
        Object.assign(b, { actionAnim: move, actionAnimDuration: 1, actionAnimTimer: t });
        a.frame(1/60, t);
        b.frame(1/60, t);
        const tip = point(pivot, 0, character === "wizard" ? 1.4 : 0, -1.3);
        close(tip.distanceTo(point(b.weaponPivot, 0, character === "wizard" ? 1.4 : 0, -1.3)), 0, move);
        if (t === 0) initial = tip;
        if (t === contact) assert.ok(tip.distanceTo(initial) > .15, move + " reads at contact");
        const arm = character === "ranger" ? a.leftArm : a.rightArm;
        const handle = point(pivot, 0, 0, ["knight", "ranger"].includes(character) ? -.1 : 0);
        close(point(arm.userData.gripRig.hand).distanceTo(handle), 0, move + " grip");
        if (a.shieldPivot) close(point(a.leftArm.userData.gripRig.hand).distanceTo(point(a.shieldPivot, 0, -.15)), 0, "shield");
        assert.equal(a.attackTimer, t, "the animation does not advance combat");
      }
    }
  }
});

test("distance drives cadence, soles plant on every step and stopping restores neutral hips", () => {
  for (const character of Object.keys(actions)) {
    const a = animatedHero(character), b = animatedHero(character, true);
    const boots = [foot(a.leftLeg), foot(a.rightLeg)];
    for (let i = 0; i < 60; i++) {
      a.frame(1/60, i/60, .06, -.067);
      if (i % 2) b.frame(1/30, i/60, .12, -.134);
      close(Math.min(...boots.map(bottom)), 0, "weight-bearing foot is planted");
    }
    assert.ok(Math.abs(a.motion.phase - b.motion.phase) < .04, "30 and 60 fps cadence match");
    for (let i = 0; i < 90; i++) a.frame(1/60, 1 + i/60);
    for (const boot of boots) close(bottom(boot), 0, "rest");
  }
});

test("Ranger clears the ground throughout a moving tumble and lands upright", () => {
  const actor = animatedHero("ranger");
  actor.group.position.y = 2.35;
  for (let i = 0; i <= 30; i++) {
    actor.rollTimer = .38 * (1 - i / 30);
    actor.frame(.38 / 30, i / 30, 0, -.1);
    const m = actor.motion;
    const floor = new THREE.Box3().setFromObject(m.turn, true).min.y;
    assert.ok(floor >= 2.3499 && floor < 2.39);
    if (i === 15) close(m.turn.rotation.x, -Math.PI, "inverted with knees tucked");
  }
  close(actor.motion.turn.rotation.x, 0, "roll ends upright");
});

test("Knight absorbs a guard hit and Sentinel braces the polearm with both hands", () => {
  const knight = animatedHero("knight");
  knight.blocking = true;
  for (let i = 0; i < 12; i++) knight.frame(1/60, i/60);
  const raised = point(knight.shieldPivot);
  knight.motion.parry = .16;
  knight.frame(1/60, .2);
  assert.ok(point(knight.shieldPivot).z < raised.z - .05, "parry pushes into the blow");
  const sentinel = animatedHero("sentinel");
  Object.assign(sentinel, { attacking: true, attackKind: "shove", attackDuration: 1, attackTimer: contactBeat.shove });
  sentinel.frame(1/60, .2);
  const hand = point(sentinel.leftArm.userData.gripRig.hand);
  close(hand.distanceTo(point(sentinel.swordPivot, 0, 0, -1.16)), 0, "off hand on haft");
});

test("the Ranger's shaft leaves the string at the shot while the bow remains raised", () => {
  const actor = animatedHero("ranger");
  const string = actor.weaponGroup.userData.bowString;
  for (const kind of actions.ranger) {
    Object.assign(actor, { attacking: true, attackKind: kind, attackDuration: 1, attackTimer: contactBeat[kind] });
    actor.frame(1/60, .3);
    assert.equal(string.arrow.visible, true);
    assert.equal(string.drawAmount, 1);
    close(string.arrow.position.distanceTo(string.center), 0, "shaft is nocked");
    actor.attackTimer += .1;
    actor.frame(1/60, .4);
    assert.equal(string.arrow.visible, false);
    assert.equal(string.drawAmount, 0, "released");
    assert.ok(actor.bowPivot.position.y > 1.59, "bow stays raised during hand recoil");
  }
});

test("remote arrows and spells leave on the release beat exactly once and keep the recorded pitch", () => {
  for (const kind of ["arrow", "pierce", "heartseeker", "frostbind", "lightning"]) {
    const ranged = ["arrow", "pierce", "heartseeker"].includes(kind);
    const actor = animatedHero(ranged ? "ranger" : "wizard", true);
    const f = fixture();
    const shots = [];
    Object.assign(f.context, {
      contactBeat, atBell: () => false, updateWizardCastLight: () => {},
      canSimulateSharedWorld: () => false,
      launchShot: attack => shots.push(attack)
    });
    f.context.releaseRemoteContact = f.build("releaseRemoteContact");
    const animate = f.build("updateRemoteActionPose");
    Object.assign(actor, {
      visualShot: { action: kind, yaw: .82, pitch: -.14 },
      actionAnim: kind, actionAnimDuration: .54, actionAnimTimer: 0
    });
    animate(actor, .54 * contactBeat[kind] - .001);
    assert.equal(shots.length, 0, kind + " pending");
    animate(actor, .002);
    animate(actor, .016);
    assert.equal(shots.length, 1, kind);
    assert.equal(shots[0].yaw, .82);
    assert.equal(shots[0].pitch, -.14);
    assert.equal(shots[0].action, kind);
  }
});

test("cast lights follow the moving palm and the area seal reaches the range on contact", () => {
  const f = fixture();
  const paint = createBrushwork(new THREE.Scene());
  Object.assign(f.context, { contactBeat, smoothstep, burstRadius: 3.35,
    combatTuningFor: () => ({stormcrownRadius:5.2}) });
  const cast = f.build("updateWizardCastLight");
  for (const [kind, radius] of [["burst",3.35], ["stormcrown",5.2]]) {
    const actor = animatedHero("wizard");
    actor.group.position.set(6,8,17);
    actor.group.rotation.y = 2.13;
    const t = contactBeat[kind];
    Object.assign(actor, {attacking:true, attackKind:kind, attackTimer:t, attackDuration:1});
    cast(actor,kind,t,Math.sin(Math.PI * t));
    actor.frame(1/60,t);
    paint.hero(actor);
    assert.ok(actor.burstRing.visible);
    close(actor.burstRing.scale.x * .82 * 1.24,radius,"seal and area effect agree");
    if (kind === "burst") {
      const hand = actor.leftArm.userData.gripRig.hand;
      close(point(actor.castGlow).distanceTo(point(hand)),.17,"hand casts the light");
    }
  }
});

test("each landing cue points to the planted boot across classes and frame rates", () => {
  for (const character of Object.keys(actions)) {
    const counts = [];
    for (const hz of [30,60]) {
      const hero = animatedHero(character);
      let index, last, contacts = 0;
      for (let i=0;i<2*hz;i++) {
        hero.frame(1/hz,i/hz,0,-5/hz);
        const {contactIndex,planted} = hero.motion;
        if (index !== undefined && contactIndex !== index) {
          assert.notEqual(last,planted,"alternate feet");
          hero.group.updateMatrixWorld(true);
          const sole = new THREE.Box3().setFromObject(planted, true).min.y;
          assert.ok(Math.abs(sole) < .006, character + " landed at " + sole);
          last = planted;
          contacts++;
        }
        index = contactIndex;
      }
      counts.push(contacts);
    }
    assert.ok(counts[0] > 4);
    assert.equal(counts[0],counts[1]);
  }
});

test("new heraldries and apparel fit every class and restore the original silhouette",()=>{
  const f = fixture();
  for (const character of Object.keys(defaultWeaponByCharacter)) {
    const root = new THREE.Group();
    const {motion} = f.context.createHeroDetails(root,character);
    function visible(node) {
      const parts = [];
      node.traverseVisible(item=>{if(item.isMesh) parts.push(item);});
      return parts;
    }
    const plain = visible(root);
    const badges = new Set();
    for (const skin of ["reed","kiln","nautilus","antler"]) {
      motion.wearSkin(skin);
      assert.equal(motion.skinId,skin);
      const badge = visible(motion.mantle).find(mesh=>!plain.includes(mesh));
      assert.ok(badge);
      badges.add(badge);
      const dressed = visible(root);
      for (const id of ["flaskbelt","gorget","pinions"]) {
        motion.wearApparel(id);
        assert.ok(visible(root).length>dressed.length);
        assert.equal(motion.apparelId,id);
        motion.wearApparel("");
        assert.deepEqual(visible(root),dressed);
      }
    }
    assert.equal(badges.size,4);
    motion.wearSkin("");
    assert.deepEqual(visible(root),plain);
  }
});


test("mounted heroes keep both feet in the stirrups through side attacks, bracing and release",()=>{
  const mount = { seatHeight:1.382, motion:{run:1, lean:.22, beat:.5, time:1} };
  for (const character of Object.keys(actions)) for (const remote of [false,true]) {
    const actor = animatedHero(character,remote);
    const weapon = actor.weaponPivot || actor.swordPivot || actor.staffPivot || actor.bowPivot;
    actor.frame(1/60,0,0,0,mount);
    const rest = point(weapon,0,0,-1);
    const feet = [actor.leftLeg,actor.rightLeg].map(l=>point(l.userData.ankle));
    for (const kind of actions[character]) {
      if (remote) Object.assign(actor,{actionAnim:kind,actionAnimDuration:1,actionAnimTimer:contactBeat[kind]});
      else Object.assign(actor,{attacking:true,attackKind:kind,attackDuration:1,attackTimer:contactBeat[kind]});
      actor.frame(1/60,.2,.1,.1,mount);
      assert.ok(point(weapon,0,0,-1).distanceTo(rest)>.08,kind);
      for (const [i, leg] of [actor.leftLeg,actor.rightLeg].entries()) {
        assert.ok(point(leg.userData.ankle).distanceTo(feet[i])<.001,kind);
      }
      if (character==="ranger") assert.equal(actor.weaponGroup.userData.bowString.drawAmount,1);
      if (kind==="shove") close(point(actor.leftArm.userData.gripRig.hand).distanceTo(point(weapon,0,0,-1.16)),0,"braced");
    }
  }
});
