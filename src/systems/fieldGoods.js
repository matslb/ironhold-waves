// Small objects matter most at ground level. Every quest prop has a fixed
// foot, a pulsing enamel detail, and gilded rays laid along the terrain.
import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { createWoodcraft, ink, gold, cream, red, pine, teal, amber } from "./woodcraft.js";

const tau = Math.PI * 2;
const leaf = 0x579a47, lime = 0xb2d958, moss = 0x416530;
export function createFieldGoods(m) {
  const { joint, block, chip, round, hoop, band, inlay, sun, link } = createWoodcraft();

  const rays = new THREE.BufferGeometry();
  const triangles = [];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const vertex = (offset, radius) => [Math.cos(a + offset) * radius, Math.sin(a + offset) * radius, 0];
    const top = vertex(0, i % 2 ? 1.22 : 1.49);
    triangles.push(...vertex(-.16, 1), ...vertex(0, .76), ...top, ...top, ...vertex(0, .76), ...vertex(.16, 1));
  }
  rays.setAttribute("position", new THREE.Float32BufferAttribute(triangles, 3));
  const rayPaints = new Map();
  function marker(group, color, radius) {
    if (!rayPaints.has(color)) {
      rayPaints.set(color, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false }));
    }
    const ring = new THREE.Mesh(rays, rayPaints.get(color));
    ring.radius = radius;
    ring.scale.setScalar(radius);
    ring.position.y = .106;
    group.add(ring);
    return ring;
  }
  const up = new THREE.Vector3(0, 0, 1);
  function layMarker(ring, group, position, ground) {
    const { x, z } = position;
    const normal = new THREE.Vector3(ground(x - .35, z) - ground(x + .35, z), .7, ground(x, z - .35) - ground(x, z + .35));
    normal.normalize().applyQuaternion(group.quaternion.clone().invert());
    ring.quaternion.setFromUnitVectors(up, normal);
  }

  // Pale petals stay legible in a dark wood. Share a single unlit
  // vertex-painted material rather than placing lights at every patch.
  const petalPaint = new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  function blossom(p, color, center) {
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5;
      const petal = chip(p, color, Math.sin(a) * .062, .017, Math.cos(a) * .062, .051, .026, .082);
      petal.rotation.order = "YXZ";
      petal.rotation.set(-.418, a, 0);
    }
    chip(p, center, 0, .028, 0, .055, .043, .055);
  }

  function tuft(p, angle, shade) {
    const x = Math.sin(angle), z = Math.cos(angle);
    const spear = chip(p, shade, x * .124, .124, z * .124, .103, .256, .036);
    spear.rotation.order = "YXZ";
    spear.rotation.set(.705, angle, 0);
  }

  function herb(group, random) {
    const stems = [];
    // Use exactly the same four leaf and six stem rolls as the world seed.
    for (let i = 0; i < 4; i++) {
      const sprig = joint(group, 0, 0, 0);
      sprig.rotation.y = i * Math.PI / 2 + random() * .79;
      tuft(sprig, 0, i % 2 ? leaf : moss);
      tuft(sprig, .57, i % 2 ? pine : leaf);
      inlay(sprig, "bush/" + i % 2);
    }
    for (let i = 0; i < 3; i++) {
      const stem = joint(group, 0, 0, 0);
      stems.push(stem);
      stem.rotation.y = (i + random() * .42) * tau / 3;
      stem.scale.setScalar(.89 + random() * .23);
      const h = .58 + i * .12;
      link(stem, pine, [0, -.052, 0], [0, h, .188], .023, .015, 5);
      chip(stem, lime, .11, h*.6, .12, .18, .042, .071).rotation.z = .51;
      inlay(stem, "stem/" + i);
      const flower = joint(stem, 0, h, .188);
      flower.scale.setScalar(1.44);
      flower.rotation.x = .48;
      blossom(flower, 0xfff8d9, gold);
      inlay(flower, "daisy");
      flower.children[0].material = petalPaint;
    }
    return stems;
  }

  function greenfire(p, glow) {
    for (let i = 0; i < 8; i++) tuft(p, tau * i / 8, i % 2 ? pine : leaf);
    band(p, pine, 0, .364, 0, .016, .035, .814);
    for (let i = 0; i < 3; i++) {
      const x = Math.sin(i * tau / 3) * .211, z = Math.cos(i * tau / 3) * .211;
      link(p, leaf, [0, .237, 0], [x, .553, z], .018, .013, 5);
      chip(p, teal, x, .588, z, .082, .121, .082);
      chip(p, glow, x, .672, z, .057, .082, .057);
    }
    const flower = joint(p, 0, .726, 0);
    blossom(flower, lime, teal);
    chip(flower, glow, 0, .111, 0, .096, .179, .093);
    inlay(flower, "greenfire");
    return flower;
  }

  function oats(p, glow) {
    for (let i = 0; i < 5; i++) {
      const stalk = joint(p, 0, .203, 0);
      stalk.rotation.order = "YXZ";
      stalk.rotation.set(i === 4 ? 0 : .356, i * Math.PI / 2, 0);
      band(stalk, amber, 0, .117, 0, .017, .033, .761, 1, 5);
      for (let j = 0; j < 5; j++) {
        const s = j % 2 ? -1 : 1;
        chip(stalk, j % 2 ? cream : gold, s * .033, .323 + j * .053, 0, .043, .087, .041).rotation.z = -s * .443;
      }
      inlay(stalk, "oat");
    }
    band(p, red, 0, .213, 0, .086, .103, .132);
    band(p, ink, 0, .215, 0, .097, .103, .054);
    const crown = joint(p, 0, .751, 0);
    chip(crown, glow, 0, .039, 0, .058, .115, .057);
    return crown;
  }

  function waymark(p, glow) {
    band(p, m.wood, 0, .542, 0, .077, .102, 1.314, 1, 8);
    for (const y of [.127, .68, 1.16]) band(p, gold, 0, y, 0, .119, .119, .071, 1, 8);
    block(p, ink, .069, .918, 0, .666, .243, .196);
    block(p, red, .094, .918, 0, .563, .17, .218);
    for (const x of [-.119, .098, .302]) {
      for (const s of [-1, 1]) block(p, cream, x, .918 + s * .039, 0, .043, .127, .241).rotation.z = s * .742;
    }
    const head = joint(p, 0, 1.334, 0);
    hoop(p, gold, 0, 1.334, 0, .194);
    chip(head, glow, 0, 0, 0, .134, .186, .134);
    head.token = head;
    return head;
  }

  function bell(p, glow) {
    band(p, m.darkStone, 0, .045, 0, .232, .318, .263, 1, 8);
    const chime = joint(p, 0, 0, 0);
    band(chime, gold, 0, .213, 0, .236, .245, .064);
    band(chime, pine, 0, .387, 0, .126, .222, .315);
    band(chime, gold, 0, .507, 0, .145, .168, .044);
    hoop(chime, amber, 0, .581, 0, .094);
    for (let i = 0; i < 4; i++) {
      chip(p, moss, Math.sin(i) * .207, .155, Math.cos(i) * .207, .078, .071, .089);
    }
    const sound = joint(chime, 0, .267, 0);
    band(sound, glow, 0, 0, 0, .232, .239, .034);
    inlay(chime, "bell");
    sound.token = chime;
    return sound;
  }

  function writ(p, glow) {
    band(p, m.stone, 0, .015, 0, .238, .292, .237, 1, 8);
    block(p, ink, 0, .191, .059, .298, .195, .114).rotation.y = .15;
    const parchment = joint(p, 0, .389, 0);
    parchment.rotation.z = .31;
    band(parchment, cream, 0, 0, 0, .107, .111, .541);
    for (const y of [-.266, .266]) {
      band(parchment, amber, 0, y, 0, .122, .122, .062);
      band(parchment, gold, 0, y, 0, .124, .124, .027);
    }
    band(parchment, red, 0, 0, 0, .121, .121, .156);
    for (const side of [-1, 1]) {
      block(parchment, red, side * .05, -.14, -.099, .059, .153, .021).rotation.z = side * .219;
    }
    const seal = joint(parchment, 0, 0, 0);
    for (const side of [-1, 1]) chip(seal, glow, 0, 0, side * .127, .085, .088, .046);
    inlay(parchment, "writ");
    seal.token = parchment;
    return seal;
  }

  function lamp(p, glow) {
    band(p, ink, 0, .01, 0, .198, .255, .212, 1, 8);
    band(p, gold, 0, .138, 0, .215, .211, .068, 1, 8);
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) block(p, amber, s * .12, .358, k * .12, .042, .391, .042);
    }
    band(p, gold, 0, .565, 0, .214, .226, .06, 1, 8);
    band(p, ink, 0, .639, 0, .084, .215, .13, 1, 8);
    hoop(p, gold, 0, .764, 0, .091);
    const flame = joint(p, 0, .357, 0);
    chip(flame, glow, 0, 0, 0, .139, .206, .139);
    flame.token = flame;
    return flame;
  }

  function egg(p, glow) {
    band(p, m.darkStone, 0, .013, 0, .243, .34, .223, 1, 9);
    for (let i = 0; i < 9; i++) {
      const a = i * tau / 9;
      chip(p, i % 2 ? gold : amber, Math.cos(a) * .211, .137, Math.sin(a) * .211, .076, .122, .085);
    }
    const token = joint(p, 0, .148, 0);
    const body = joint(token, 0, -.148, 0);
    round(body, m.drakeScale, 0, .406, 0, .226, .309, .219);
    round(body, m.drakeScale, 0, .517, 0, .205, .289, .197);
    const shell = joint(body, 0, .443, 0);
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5;
      chip(shell, glow, Math.cos(a) * .211, 0, Math.sin(a) * .211, .052, .081, .056);
    }
    shell.token = token;
    return shell;
  }

  function waterskins(p, glow) {
    band(p, m.darkLeather, 0, .017, 0, .282, .281, .171, .68);
    for (const side of [-1, 1]) {
      const bag = joint(p, side * .131, .269, 0);
      bag.rotation.z = -side * .19;
      round(bag, m.leather, 0, 0, 0, .144, .221, .135);
      band(bag, ink, 0, .19, 0, .063, .092, .144);
      band(bag, glow, 0, .267, 0, .079, .073, .05);
      band(bag, gold, 0, .32, 0, .046, .061, .062);
      inlay(bag, "water");
    }
    band(p, red, 0, .222, 0, .321, .302, .091, .535);
    const buckle = joint(p, 0, .222, 0);
    for (const side of [-1, 1]) block(buckle, glow, 0, 0, side * .161, .103, .103, .047).rotation.z = Math.PI / 4;
    return buckle;
  }

  const builders = { herbs: greenfire, horse: oats, waymark, bogRelics: bell, cityWrits: writ, citySanctuary: lamp, skyDrake: egg, duneCourser: waterskins };
  function questItem(p, kind, glow) {
    const sculpt = joint(p, 0, 0, 0);
    const bloom = (builders[kind] || greenfire)(sculpt, glow);
    if (kind === "herbs") sculpt.scale.setScalar(1.44);
    bloom.kind = kind;
    bloom.token ||= sculpt;
    inlay(sculpt, "quest/" + kind);
    return bloom;
  }

  function flask(p, kind) {
    const potion = kind === "full" ? m.fullPotionLiquid : kind === "wizard" ? m.wizardPotionLiquid : m.potionLiquid;
    const width = kind === "wizard" ? .173 : .237;
    band(p, ink, 0, .051, 0, width * .864, width * .739, .102, 1, 8);
    band(p, gold, 0, .098, 0, width * .939, width * .915, .046, 1, 8);
    band(p, potion, 0, .236, 0, width, width * .833, .291, 1, 8);
    band(p, m.potionGlass, 0, .239, 0, width * 1.074, width * .886, .297, 1, 8);
    band(p, ink, 0, .427, 0, .095, width * 1.075, .108, 1, 8);
    band(p, gold, 0, .389, 0, width * 1.093, width * 1.075, .035, 1, 8);
    band(p, m.potionGlass, 0, .504, 0, .089, .097, .155, 1, 8);
    band(p, ink, 0, .514, 0, .072, .082, .127, 1, 8);
    band(p, gold, 0, .574, 0, .12, .109, .061, 1, 8);
    band(p, m.wood, 0, .633, 0, .09, .076, .072, 1, 8);
    for (const side of [-1, 1]) {
      const z = width * .997 * side;
      block(p, ink, 0, .238, z, .202, .202, .062).rotation.z = Math.PI / 4;
      if (kind === "full") sun(p, 0, .238, z + side * .046, .115);
      else if (kind === "wizard") block(p, cream, 0, .238, z + side * .036, .104, .104, .021).rotation.z = Math.PI / 4;
      else for (const a of [0, Math.PI / 2]) block(p, cream, 0, .238, z + side * .035, .044, .152, .031).rotation.z = a;
    }
    inlay(p, "flask/" + kind);
  }

  function benchGoods(p) {
    const bundles = [];
    const tools = joint(p, 0, .91, 0);
    for (const side of [-1, 1]) {
      const jar = joint(tools, side < 0 ? .188 : .434, 0, side < 0 ? .056 : -.057);
      flask(jar, side < 0 ? "small" : "wizard");
      jar.scale.setScalar(side < 0 ? .458 : .392);
      const bunch = joint(tools, side < 0 ? .211 : .466, .673, .261);
      bundles.push(bunch);
      band(bunch, amber, 0, -.067, 0, .019, .026, .166);
      for (const i of [-1, 0, 1]) chip(bunch, i ? moss : lime, i * .045, -.18, 0, .058, .106, .061).rotation.z = i * .36;
      inlay(bunch, "drying");
    }
    round(tools, ink, -.093, .127, -.176, .162, .13, .149);
    band(tools, gold, -.093, .249, -.176, .128, .124, .034);
    band(tools, pine, -.093, .261, -.176, .113, .107, .026);
    hoop(tools, ink, -.093, .249, -.176, .129);
    band(tools, m.stone, -.489, .077, .055, .168, .107, .154);
    band(tools, leaf, -.489, .152, .055, .133, .133, .012);
    const pestle = joint(tools, -.47, .149, .052);
    link(pestle, amber, [0, 0, 0], [.145, .213, .015], .039, .056);
    inlay(tools, "brewing");
    return { bundles, pestle };
  }
  return { herb, questItem, flask, benchGoods, marker, layMarker };
}


// Preserve the exact ground plane of each fixture. Only its removable parts,
// hanging goods or enamel move. The sun rays accelerate as a pickup is near.
function raysAt(ring, beat, near, dt, direction) {
  ring.scale.setScalar(ring.radius * (1 + .072 * beat + .128 * near));
  ring.rotateZ(direction * dt * (.41 + .29 * beat + .74 * near));
}

export function swayHerb(node, time, distanceSq) {
  const breeze = .091 + .12 * (1 - THREE.MathUtils.smoothstep(distanceSq, 1, 16));
  const phase = time * 2.28 + node.bobSeed;
  for (let i = 0; i < node.stems.length; i++) {
    const stem = node.stems[i];
    const gust = phase - i * .33;
    stem.rotation.z = breeze * Math.sin(gust);
    stem.rotation.x = .32 * breeze * Math.cos(gust * 1.68);
  }
}

export function animateRelic(item, time, dt, distanceSq, eligible) {
  const t = time * 3.17 + item.bobSeed;
  const near = eligible ? 1 - THREE.MathUtils.smoothstep(distanceSq, 1, 25) : 0;
  const beat = Math.sin(t) * .73 + Math.sin(t * 2 - .8) * .27;
  const { bloom } = item;
  const scale = 1 + beat * .052;
  bloom.scale.setScalar(scale);
  if (bloom.kind === "citySanctuary") {
    bloom.rotation.z = .141 * Math.sin(4.6 * t);
    bloom.scale.y *= .92 + .073 * Math.sin(5.24 * t);
  } else if (bloom.kind === "skyDrake") {
    // A little knock from inside the egg, followed by a weaker rebound.
    const phase = t % 8;
    bloom.token.rotation.z = phase < 3 ? .12 * Math.sin(phase * 6) * Math.exp(-1.4 * phase) : 0;
  } else if (bloom.kind === "herbs" || bloom.kind === "horse") {
    bloom.token.rotation.z = .087 * Math.sin(.67 * t);
    bloom.rotation.z = .085 * Math.sin(.67 * t - .9);
  } else if (bloom.kind === "waymark") {
    bloom.rotation.y = t * .52;
  } else if (bloom.kind === "bogRelics") {
    bloom.scale.y *= 1 + .57 * Math.max(0, Math.sin(t * 2));
  }
  raysAt(item.ring, beat, near, dt, 1);
  item.light.intensity = .54 + .2 * beat + .35 * near;
}

export function animateBottle(potion, time, dt, distance, quiet = false) {
  const t = time * 3.52 + potion.bobSeed;
  const near = 1 - THREE.MathUtils.smoothstep(distance, 1, 4.5);
  const beat = quiet ? 0 : Math.sin(t);
  const age = time - potion.droppedAt;
  // The dropped bottle bounces once, heel first, then settles on its base.
  const bounce = quiet ? 0 : Math.max(0, 1 - age / .51);
  const arc = Math.abs(Math.sin(bounce * tau));
  potion.bottle.position.y = .73 * bounce * arc;
  potion.bottle.rotation.z = .38 * bounce * Math.sin(bounce * tau);
  if (!quiet) potion.bottle.rotation.y += dt * (.51 + .29 * beat + 4 * bounce);
  raysAt(potion.marker, beat, near, quiet ? 0 : dt, -1);
  potion.glow.intensity = (potion.fullHeal ? 1.36 : .82) + .17 * beat + .29 * near;
}

export function animateBench(bench, time, dt, active) {
  const { bundles, pestle } = bench;
  const gust = time * 1.82 + bench.x;
  const stir = bench.stir = Math.max(0, (bench.stir || 0) - dt);
  for (let i = 0; i < bundles.length; i++) {
    bundles[i].rotation.z = .094 * Math.sin(gust + .49 * i) + stir * .069 * Math.sin(16 * stir - i);
  }
  // The grinding end stays inside the mortar while the handle circles it.
  const mix = stir * stir * tau * 2;
  pestle.rotation.y = -mix + (active ? .22 * Math.sin(gust * 1.44) : 0);
  pestle.position.y = .149 + .029 * stir * Math.abs(Math.sin(2 * mix));
}

// The inventory is authoritative immediately. Animate a short-lived copy of
// the collected token so the original can hide, respawn or leave the scene.
// Materials and geometry are shared, lights and ground markings stay behind.
export function createGathering(scene, allowFlight = () => true) {
  const flying = [];
  const target = new THREE.Vector3();
  function take(item, actor) {
    if (!item || !actor || !allowFlight()) return;
    const part = item.bloom?.token || item.bottle || item.group;
    const image = part.clone(false);
    for (const child of part.children) {
      if (child !== item.ring && !child.isLight) image.add(child.clone());
    }
    part.updateWorldMatrix(true, false);
    part.matrixWorld.decompose(image.position, image.quaternion, image.scale);
    image.visible = true;
    scene.add(image);
    flying.push({ image, from: image.position.clone(), size: image.scale.clone(), actor, t: 0 });
  }
  function update(dt) {
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i];
      const t = f.t += dt / .39;
      f.actor.getWorldPosition(target);
      if (t >= 1 || !f.actor.parent || target.distanceToSquared(f.from) > 144) {
        f.image.removeFromParent();
        flying.splice(i, 1);
        continue;
      }
      const travel = THREE.MathUtils.smoothstep(t, .04, 1);
      target.y += 1.11;
      f.image.position.lerpVectors(f.from, target, travel);
      f.image.position.y += .84 * Math.sin(Math.PI * travel);
      f.image.rotateY(6.4 * dt);
      f.image.scale.copy(f.size).multiplyScalar(1 - THREE.MathUtils.smoothstep(t, .13, 1));
    }
  }
  function clear() {
    for (const f of flying) f.image.removeFromParent();
    flying.length = 0;
  }
  return { take, update, clear };
}
