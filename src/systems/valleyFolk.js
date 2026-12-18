// Suncrest silhouettes. Keep the small dye palette in common across village
// clothes, riding cloths and the scarves in the stands.
import * as THREE from "../vendor/three-0.160.0.module.min.js";

import { antlers } from "./antlers.js";
import { createMountFinery } from "./mountFinery.js";
import { createWoodcraft, ink, gold, cream, red, pine, teal, violet, amber } from "./woodcraft.js";

// Headwear, hairstyle, hair dye, tool and coat dye. The rest of the colour
// and cut still come from the villager's independent deterministic seed.
const portraits = {
  Sella: ["beret", "braids", 2, "map", 0],
  Mira: ["garland", "bun", 0, "herbs", 2],
  Torren: ["cap", "beard", 1, "ledger", 1],
  Rowan: ["hat", "short", 3, "tack", 3],
  Amara: ["veil", "braids", 0, "flask", 1],
  Saffa: ["veil", "short", 1, "tack", 3],
  Ilyas: ["veil", "beard", 4, "lantern", 0],
  Kael: ["fur", "beard", 2, "bell", 2],
  Brunna: ["fur", "braids", 3, "egg", 1],
  Mirel: ["hood", "short", 1, "lantern", 0],
  Noll: ["hat", "beard", 4, "bell", 2],
  "Edda Thorn": ["garland", "long", 4, "herbs", 0],
  "Quartermaster Pell": ["cap", "beard", 0, "tack", 2],
  "Watchkeeper Linn": ["beret", "braids", 3, "bell", 1],
  Tilda: ["beret", "braids", 1, "ledger", 3],
  Farid: ["veil", "beard", 0, "ledger", 2],
  Pippa: ["hat", "bun", 2, "ledger", 2],
  "Captain Orrin": ["circlet", "short", 1, "rule", 0],
  "Marshal Rowan Vale": ["circlet", "beard", 4, "ledger", 0],
  "Sister Edda": ["hood", "short", 4, "lantern", 3],
  "Mason Vale": ["cap", "beard", 2, "rule", 2],
  "Physicker Maud": ["garland", "bun", 1, "flask", 3],
  "Bellwater Scout": ["hood", "short", 3, "map", 0],
  "Steward Bryn": ["beret", "short", 0, "bell", 1]
};

const regionalTrim = { meadow: red, desert: pine, mountain: cream, swamp: teal, city: gold, briar: amber };
const styles = { mountain: "fur", desert: "veil", swamp: "hat", briar: "garland", city: "cap" };

function stampShop(stamp) {
  const plaque = [[-21, 26], [21, 26], [28, 19], [28, -19], [0, -28], [-28, -19], [-28, 19]];
  stamp(ink, plaque, 0);
  stamp(gold, plaque.map(([x, y]) => [x * .91, y * .91]), 1);
  stamp(ink, plaque.map(([x, y]) => [x * .81, y * .81]), 2);
  // Open counter and a striped, scalloped awning.
  stamp(gold, [[-16, 5], [-11, 5], [-11, -9], [11, -9], [11, 5], [16, 5], [16, -15], [-16, -15]], 3);
  for (let i = 0; i < 5; i++) {
    const x = i * 8 - 20, top = i * 6 - 15;
    stamp(i % 2 ? amber : cream, [[top, 16], [top + 6, 16], [x + 8, 4],
      [x + 6, 1], [x + 2, 1], [x, 4]], 4);
  }
}

function stampShield(stamp, state, tracked) {
  const field = tracked || state === "ready" || state === "service" ? 0xffd478 : 0x96f4db;
  const shield = [[0, 24], [18, 17], [16, -10], [0, -25], [-16, -10], [-18, 17]];
  stamp(ink, shield, 0);
  stamp(field, shield.map(([x, y]) => [x * .8, y * .8]), 1);
  if (state === "ready") {
    stamp(ink, [[-11, 0], [-7, 4], [-3, -1], [7, 10], [11, 6], [-3, -10]], 2);
  } else if (state === "service") {
    stamp(ink, [[-10, -9], [-10, 6], [0, 12], [10, 6], [10, -9], [4, -9], [4, 3], [0, 6], [-4, 3], [-4, -9]], 2);
  } else if (state === "active") {
    stamp(ink, [[0, 13], [10, 1], [0, -12], [-10, 1]], 2);
    stamp(field, [[0, 5], [4, 1], [0, -4], [-4, 1]], 3);
  } else {
    stamp(ink, [[-4, 12], [4, 12], [2.5, -3], [-2.5, -3]], 2);
    stamp(ink, [[0, -5], [4, -9], [0, -13], [-4, -9]], 2);
  }
}

export function createValleyFolk(m, { boot, apron, hair, coats }) {
  const workshop = createWoodcraft();
  const fit = createMountFinery(m, workshop);
  const { shape, place, joint, form, block, chip, round, hoop, band, inlay, sun, link } = workshop;
  const face = new THREE.SphereGeometry(.21, 12, 9);
  const sailcloth = new THREE.MeshStandardMaterial({
    side: THREE.DoubleSide, vertexColors: true, flatShading: true, roughness: .73
  });

  // Quests, tracked locations and services have distinct cut-out signs.
  // Each shield is a single billboard. The shapes stay crisp at any scale.
  const signInk = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });
  function sign(state, tracked, market = false) {
    return shape((market ? "shop/" : "sign/") + state + !!tracked, () => {
      const vertices = [], colors = [];
      const paired = market && state !== "service";
      const shieldX = paired ? 28 : 0;
      function stamp(hex, points, layer, offset = shieldX) {
        const color = new THREE.Color(hex);
        const pts = points.map(([x, y]) => new THREE.Vector2(x, y));
        for (const triangle of THREE.ShapeUtils.triangulateShape(pts, [])) {
          for (const i of triangle) {
            vertices.push((pts[i].x + offset) * .01, pts[i].y * .01, layer * .003);
            colors.push(color.r, color.g, color.b);
          }
        }
      }
      // Keep the storefront and any quest shield centered in one billboard.
      if (market) stampShop((hex, points, layer) => stamp(hex, points, layer, paired ? -18 : 0));
      if (tracked) {
        for (const side of [-1, 1]) {
          const offset = side * (paired ? 28 : market ? 10 : 0);
          stamp(ink, [[side * 28, 15], [side * 15, 8], [side * 14, -8], [side * 25, -1]], 0, offset);
          stamp(gold, [[side * 25, 11], [side * 16, 6], [side * 15, -4], [side * 23, 1]], 1, offset);
        }
      }
      if (!market || paired) stampShield(stamp, state, tracked);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      return geo;
    });
  }
  function updateSign(npc, state, tracked, camera, time, distanceSq) {
    const marker = npc.questMarker;
    const market = npc.serviceType === "market";
    marker.geometry = sign(state, tracked, market);
    marker.quaternion.copy(npc.group.quaternion).invert().multiply(camera.quaternion);
    const scale = market ? THREE.MathUtils.clamp(Math.sqrt(distanceSq) / 11, 1, 1.8)
      : THREE.MathUtils.clamp(Math.sqrt(distanceSq) / 15, .83, 1.5);
    marker.scale.setScalar((tracked ? 1.18 : 1) * scale);
    marker.position.y = 2.42 + Math.sin(time * 2.4) * .045 + (market ? .28 * (scale - .83) : 0);
  }

  function headgear(frame, hat, style, hairMat, color, trim) {
    const hairTint = hairMat.color.getHex();
    const covered = ["hat", "fur", "beret", "cap"].includes(hat);
    if (style !== "bald") {
      round(frame, hairMat, 0, 1.697, covered ? .024 : .049, covered ? .206 : .236, covered ? .094 : .156, covered ? .188 : .214);
      round(frame, hairTint, 0, 1.56, .136, .205, .155, .125);
      for (const side of [-1, 1]) {
        chip(frame, hairTint, side * .165, 1.666, -.116, .07, .126, .071).rotation.z = side * .31;
        if (!covered) chip(frame, hairTint, side * .071, 1.737, -.137, .118, .08, .074).rotation.z = .32;
        if (style === "braids") {
          for (let i = 0; i < 4; i++) {
            chip(frame, i === 3 ? gold : hairTint, side * (.202 - .01 * i), 1.505 - i * .079, -.083 - i * .04, .064, .088, .064);
          }
        }
        if (style === "long") {
          chip(frame, hairTint, side * .1, 1.408, .153, .139, .365, .128);
        }
        if (style === "beard") {
          chip(frame, hairTint, side * .115, 1.441, -.137, .084, .146, .07).rotation.z = -side * .51;
          chip(frame, hairTint, side * .058, 1.502, -.198, .097, .04, .039).rotation.z = -side * .32;
        }
      }
      if (style === "bun") {
        band(frame, gold, 0, 1.786, .083, .109, .115, .043);
        round(frame, hairTint, 0, 1.858, .11, .137, .113, .128);
      }
      if (style === "beard") chip(frame, hairTint, 0, 1.371, -.162, .15, .165, .093);
    }
    if (hat === "hood" || hat === "veil") {
      const dye = hat === "veil" ? cream : color;
      round(frame, dye, 0, 1.615, .104, .278, .32, .255);
      for (const side of [-1, 1]) {
        chip(frame, dye, side * .221, 1.521, -.04, .105, .285, .168).rotation.z = side * .12;
      }
      band(frame, dye, 0, 1.81, .001, .165, .261, .16);
      band(frame, trim, 0, 1.739, -.005, .263, .27, .038);
      if (hat === "veil") {
        band(frame, color, 0, 1.816, 0, .215, .263, .063).rotation.z = .15;
        band(frame, cream, 0, 1.35, 0, .24, .316, .158);
      }
    } else if (hat === "cap" || hat === "beret" || hat === "hat" || hat === "fur") {
      const tilt = hat === "beret" ? -.19 : .04;
      const dome = hat === "hat" ? amber : color;
      band(frame, dome, tilt * .25, 1.81, 0, hat === "hat" ? .053 : .184, hat === "beret" ? .292 : .232, .164).rotation.z = tilt;
      band(frame, ink, 0, 1.747, 0, .245, .247, .054).rotation.z = tilt * .5;
      band(frame, hat === "fur" ? cream : gold, 0, 1.755, 0, .25, .252, hat === "fur" ? .106 : .025).rotation.z = tilt * .5;
      if (hat === "hat") {
        band(frame, amber, 0, 1.732, 0, .195, .413, .081);
        band(frame, ink, 0, 1.692, 0, .411, .409, .021);
      }
      if (hat === "beret") {
        chip(frame, cream, -.244, 1.865, -.12, .057, .163, .026).rotation.z = .53;
        chip(frame, gold, -.19, 1.792, -.132, .048, .048, .034);
      }
    } else if (hat === "garland" || hat === "circlet") {
      band(frame, hat === "garland" ? pine : gold, 0, 1.731, .015, .239, .241, .034);
      for (let i = -2; i <= 2; i++) {
        const dye = hat === "garland" ? (i % 2 ? red : cream) : gold;
        chip(frame, dye, .225 * Math.sin(i * .47), 1.758, .01 - .235 * Math.cos(i * .47), .048, .068, .04).rotation.z = i * -.22;
      }
    }
  }

  function tradeTools(frame, tool) {
    // The trade pouch rides off one hip, leaving the healing gesture clear.
    block(frame, ink, .197, .764, -.178, .19, .216, .127).rotation.y = -.42;
    const pocket = block(frame, 0x9a4c2f, .201, .782, -.206, .19, .12, .1);
    pocket.rotation.y = -.42;
    chip(frame, gold, .223, .763, -.261, .034, .034, .022);
    if (tool === "map" || tool === "rule") {
      // Rolled vellum on a diagonal sling, the flared ends visible in profile.
      const sling = joint(frame, -.158, 1.09, .229);
      sling.rotation.z = .49;
      band(sling, tool === "map" ? cream : amber, 0, 0, 0, .08, .08, .865);
      for (const y of [-.304, .304]) band(sling, gold, 0, y, 0, .086, .086, .045);
      for (const y of [-.419, .419]) band(sling, ink, 0, y, 0, .085, .085, .058);
      inlay(sling, tool);
    } else if (tool === "herbs" || tool === "egg") {
      band(frame, 0xb6672b, 0, 1.011, .304, .261, .171, .395, .74);
      for (const y of [.887, 1.078, 1.202]) {
        const r = .265 + (y - 1.2) * .22;
        band(frame, gold, 0, y, .304, r, r, .03, .75);
      }
      if (tool === "egg") {
        round(frame, teal, 0, 1.264, .328, .145, .212, .141);
      } else {
        for (let i = -2; i <= 2; i++) {
          const x = i * .105;
          chip(frame, i % 2 ? pine : 0x8fc568, x, 1.283, .32, .106, .22, .079).rotation.z = i * -.43;
          chip(frame, i % 2 ? cream : red, x * 1.3, 1.417 - Math.abs(x) * .31, .347, .064, .067, .049);
        }
      }
    } else if (tool === "bell" || tool === "lantern") {
      hoop(frame, gold, -.19, .81, -.213, .071);
      band(frame, tool === "bell" ? gold : 0xffdf78, -.19, .643, -.227, .055, .106, .208);
      band(frame, ink, -.19, .53, -.227, .114, .117, .043);
      band(frame, gold, -.19, .746, -.227, .05, .101, .06);
      if (tool === "bell") chip(frame, gold, -.19, .487, -.227, .036, .043, .036);
      else for (const s of [-1, 1]) block(frame, ink, -.19 + s * .072, .638, -.265, .026, .192, .026);
    } else if (tool === "flask") {
      round(frame, teal, -.18, .637, -.213, .115, .134, .115);
      band(frame, gold, -.18, .748, -.213, .068, .056, .07);
      band(frame, ink, -.18, .783, -.213, .044, .045, .033);
    } else if (tool === "tack") {
      for (const x of [-.227, -.2, -.173]) hoop(frame, x === -.2 ? cream : amber, x, .66, -.257, .137);
      block(frame, ink, -.198, .782, -.257, .063, .104, .066);
    } else if (tool === "ledger") {
      block(frame, red, -.15, .665, -.232, .217, .268, .09).rotation.y = .33;
      block(frame, cream, -.158, .666, -.256, .219, .21, .093).rotation.y = .33;
      block(frame, ink, -.169, .662, -.281, .225, .26, .056).rotation.y = .33;
      sun(frame, -.196, .654, -.358, .067);
    }
  }

  // Sculpt in rest coordinates while preserving a local pivot for motion.
  function hinge(parent, x, y, z) {
    const axis = joint(parent, x, y, z);
    return joint(axis, -x, -y, -z);
  }

  function villager(group, name, biome, look) {
    const frame = joint(group, 0, 0, 0);

    const named = portraits[name];
    const [hat, style, hairIndex, tool, coatIndex] = named || [
      look.headwear === "none" ? styles[biome] : look.headwear,
      look.beard ? "beard" : look.hairStyle
    ];
    const garment = named ? coats[biome][coatIndex] : look.garment;
    const hairMat = named ? hair[hairIndex] : look.hair;
    const tint = garment.color.getHex();
    const trim = !named && biome === "meadow" ? look.trim.color.getHex() :
      name === "Sella" ? pine : name === "Mira" ? amber : regionalTrim[biome] || red;
    const skin = look.skin;
    const wearsApron = named ? ["flask", "herbs", "rule"].includes(tool) : look.apron;
    // Distinct cuts change silhouette as well as dye. The marshal wears a
    // broad mantle, lamp tenders long robes and upland herders layered wool.
    const broad = style === "beard" && hat !== "veil";
    const robe = hat === "veil" || hat === "garland" || name === "Sister Edda";
    const court = biome === "city" && !wearsApron;
    const shoulder = broad ? .354 : robe ? .281 : .308;
    const hem = robe ? .154 : broad && !court ? .501 : .408;
    const width = robe ? .389 : broad ? .336 : .316;
    const mantle = biome === "mountain" || court || hat === "hood" || hat === "veil";
    const girth = named ? (broad ? 1.172 : robe ? .968 : name === "Sella" ? .924 : 1.039) : look.girth;
    frame.scale.set(girth, 1, girth);
    const sides = [-1, 1];
    const key = [name, biome, hat, style, tint, hairMat.color.getHex(), wearsApron].join("/");

    const [leftLeg, rightLeg] = sides.map(side => {
      const leg = joint(frame, side * .121, .62, 0);
      band(leg, look.leg, 0, -.222, 0, .091, .074, .446);
      band(leg, boot, 0, -.433, 0, .096, .079, .262);
      band(leg, amber, 0, -.338, 0, .102, .103, .042);
      block(leg, boot, 0, -.535, -.052, .187, .133, .281);
      block(leg, ink, 0, -.594, -.052, .192, .052, .288);
      inlay(leg, "boot");
      return leg;
    });
    const chest = hinge(frame, 0, .825, 0);
    const waist = broad ? .261 : .218;
    band(chest, garment, 0, (.885 + hem) / 2, 0, waist, width, .885 - hem, .884);
    band(chest, ink, 0, hem + .014, 0, width, width + .012, .061, .884);
    band(chest, gold, 0, hem + .054, 0, width - .002, width + .003, .026, .892);
    band(chest, garment, 0, 1.081, 0, shoulder, waist, .489, .801);
    if (court) {
      for (const [y, depth, angle] of [[1.09, broad ? -.253 : -.235, -.159], [.579, -.293, .15]]) {
        block(chest, cream, 0, y, depth, .199, .485, .035).rotation.x = angle;
        for (const side of sides) {
          block(chest, red, side * .085, y, depth - .022, .029, .485, .021).rotation.x = angle;
        }
      }
      sun(chest, 0, .446, -.35, .073);
    } else if (robe) {
      for (const side of sides) {
        block(chest, trim, side * .133, 1.074, -.203, .075, .445, .056).rotation.z = side * .34;
      }
    }
    if (wearsApron) {
      block(chest, apron, 0, .722, -.227, .349, .621, .061).rotation.x = .151;
      block(chest, cream, 0, .445, -.304, .352, .044, .021);
    }
    band(chest, m.darkLeather, 0, .824, 0, waist + .033, waist + .043, .123, broad ? .883 : .959);
    block(chest, gold, 0, .824, -.276, .134, .096, .042);
    block(chest, ink, 0, .824, -.302, .074, .046, .014);
    if (!court && !robe) block(chest, 0x8d4625, .037, 1.048, -.228, .066, .49, .042).rotation.z = .756;
    // Distinct yokes and short capes give the villagers a readable back too.
    const capeLength = mantle ? .877 : .596;
    const cape = band(chest, trim, 0, 1.312 - capeLength / 2, .241, .232, mantle ? .363 : .31, capeLength, .23);
    cape.rotation.x = -.192;
    const neckline = mantle ? 1.186 : 1.26;
    const collar = shoulder + (mantle ? .111 : .047);
    band(chest, ink, 0, neckline, 0, collar - .033, collar + .004, .051, .812);
    band(chest, trim, 0, neckline + (1.39 - neckline) / 2, 0, .163, collar, 1.394 - neckline, .821);
    band(chest, cream, 0, 1.387, 0, .156, .237, .062, .87);
    if (biome === "mountain") {
      for (let i = -2; i <= 2; i++) {
        chip(chest, cream, i * .109, 1.298, -.237 + Math.abs(i) * .023, .109, .127, .078);
      }
    }
    const pinX = court ? -.159 : 0;
    const pinDepth = collar * -.806;
    chip(chest, ink, pinX, neckline, pinDepth, .105, .106, .041);
    sun(chest, pinX, neckline, pinDepth - .053, .085);
    if (tool !== "herbs" && tool !== "egg") {
      const patch = joint(chest, 0, mantle ? .803 : 1.002, .335);
      patch.rotation.x = -.192;
      block(patch, ink, 0, 0, 0, .211, .211, .031).rotation.z = Math.PI / 4;
      sun(patch, 0, 0, .018, .131);
      inlay(patch, "capePatch");
    }
    tradeTools(chest, tool);
    const [leftArm, rightArm] = sides.map(side => {
      const arm = joint(chest, side * (shoulder - .013), 1.269, 0);
      band(arm, garment, side * .032, -.157, 0, .098, .107, .348, 1, 8).rotation.z = side * .138;
      chip(arm, tint, side * .033, -.068, 0, .133, .162, .156);
      if (broad || court) {
        const bracer = broad && court ? 0x535c74 : trim;
        band(arm, bracer, side * .033, -.107, 0, .088, .148, .147, 1.19, 8);
        band(arm, gold, side * .033, -.18, 0, .141, .148, .035, 1.19, 8);
      }
      const sleeve = hinge(arm, side * .051, -.306, 0);
      arm.elbow = sleeve.parent;
      band(sleeve, cream, side * .051, -.389, -.023, .092, .069, .202, 1, 8).rotation.x = .24;
      band(sleeve, ink, side * .051, -.461, -.04, .084, .079, .067, 1, 8);
      band(sleeve, gold, side * .051, -.445, -.04, .086, .086, .021, 1, 8);
      round(sleeve, skin, side * .051, -.534, -.061, .082, .097, .089);
      inlay(sleeve, "sleeve/" + side);
      inlay(arm, "cuff/" + side + "/" + tint + "/" + broad + "/" + court + "/" + trim);
      return arm;
    });
    band(chest, skin, 0, 1.434, 0, .109, .11, .157);
    const faceRig = hinge(chest, 0, 1.405, 0);
    const eyes = [];
    const head = form(faceRig, face, skin, 0, 1.582, -.007, 1, 1.06, 1);
    for (const side of sides) {
      chip(faceRig, skin, side * .206, 1.563, -.01, .052, .068, .047);
      // Eyes and brow remain in front of the skin at grazing angles.
      eyes.push(round(faceRig, m.charcoal, side * .076, 1.595, -.20, .026, .038, .02));
      const eyebrow = block(faceRig, ink, side * .079, 1.652, -.194, .084, .021, .028);
      eyebrow.rotation.z = side * (style === "beard" ? .16 : -.106);
      eyebrow.rotation.y = -side * .31;
    }
    chip(faceRig, skin, 0, 1.545, -.22, .043, .053, .044);
    if (style !== "beard") {
      for (const side of sides) {
        block(faceRig, 0x68342d, side * .022, 1.482, -.195, .05, .012, .017).rotation.z = side * .167;
      }
    }
    headgear(faceRig, hat, style, hairMat, tint, trim);
    if (name === "Mira" || name === "Quartermaster Pell") {
      for (const x of [-.076, .076]) hoop(faceRig, gold, x, 1.591, -.224, .062);
      block(faceRig, gold, 0, 1.59, -.224, .036, .017, .015);
    }
    inlay(chest, key);
    inlay(faceRig, "portrait/" + key);
    const questMarker = place(group, new THREE.Mesh(sign("available", false), signInk), 0, 2.42, 0);
    const pose = { torso: chest.parent, neck: faceRig.parent, eyes, robe, broad };
    return { pose, head, leftLeg, rightLeg, leftArm, rightArm, questMarker };
  }

  function spectator(material, variant) {
    const fan = new THREE.Group();
    const sleeves = [];
    material = material.color.getHex();
    const skin = [m.skin.color.getHex(), m.skin.color.getHex(), 0x995433, 0xc4855c, 0xeab888][variant];
    const cloth = [red, violet, pine, amber, cream][variant];
    // One painted master per kit, in three independently instanced pieces.
    band(fan, material, 0, .162, 0, .167, .124, .344, .84, 6);
    chip(fan, skin, 0, .47, -.016, .134, .161, .142);
    band(fan, ink, 0, .568, -.003, .107, .143, .113, 1, 6);
    band(fan, cloth, 0, .533, -.009, .15, .155, .054, 1, 6);
    block(fan, ink, 0, .466, -.131, .137, .027, .018);
    band(fan, cream, 0, .332, 0, .1, .183, .089, .88, 6);
    for (const side of [-1, 1]) {
      // The coat rides up as the crowd cheers. Knees remain over the bench.
      block(fan, ink, side * .072, -.065, -.077, .117, .211, .256);
      const sleeve = joint(fan, side * .129, .285, 0);
      sleeve.flag = variant === 2 && side === 1;
      sleeves.push(sleeve);
      block(sleeve, material, 0, .112, 0, .076, .228, .078);
      chip(sleeve, skin, 0, .244, 0, .049, .058, .061);
      if (sleeve.flag) {
        block(sleeve, ink, 0, .398, 0, .025, .345, .025);
        block(sleeve, cloth, .124, .477, 0, .236, .164, .021);
        block(sleeve, gold, .13, .477, -.015, .089, .089, .017).rotation.z = Math.PI / 4;
      }
      inlay(sleeve, "fan/" + variant + "/" + side);
    }
    inlay(fan, "jersey/" + variant);
    return { torso: fan.children.find(o => o.isMesh), sleeves };
  }

  function saddleCloth(p, color, width, height, length) {
    // Folded cloth curves down both flanks. The gold border and rays also
    // mark the special Roadwarden tack on the horse.
    const blanket = joint(p, 0, height, 0);
    block(blanket, color, 0, 0, 0, width * 1.69, .064, length);
    for (const side of [-1, 1]) {
      const flap = joint(blanket, width * side, -.169, 0);
      flap.rotation.y = side * Math.PI / 2;
      flap.rotation.x = -.24;
      block(flap, ink, 0, 0, 0, length, .48, .055);
      block(flap, gold, 0, 0, .019, length - .034, .431, .032);
      block(flap, color, 0, .008, .042, length - .079, .391, .026);
      sun(flap, 0, .008, .06, .171);
      inlay(flap, "blanket/" + color);
    }
    return blanket;
  }

  function saddleSeat(p, y) {
    // The live tack switch changes the seat dye independently per mount.
    const seat = block(p, m.saddle.clone(), 0, y, .034, .553, .131, .593);
    for (const z of [-.237, .307]) {
      link(p, m.darkLeather, [-.307, y + .056, z], [.307, y + .056, z], .086);
    }
    return seat;
  }

  function hoovedLegs(group, coat, sock, stag=false) {
    const legs = [];
    for (const back of [false, true]) {
      for (const side of [-1, 1]) {
        const leg = joint(group, side * (stag ? .224 : .266), .889, back ? .578 : -.55);
        const offset = back ? .082 : -.035;
        round(leg, coat, 0, -.087, 0, .135, .267, .179);
        link(leg, coat, [0, -.093, 0], [0, -.43, offset], .124, .063);
        chip(leg, sock, 0, -.424, offset, .087, .095, .081);
        const cannon = hinge(leg, 0, -.424, offset);
        const hoof = hinge(cannon, 0, -.761, 0);
        leg.knee = cannon.parent;
        leg.ankle = hoof.parent;
        link(cannon, sock, [0, -.418, offset], [0, -.761, 0], .065, .049);
        band(hoof, cream, 0, -.737, 0, .06, .082, .143);
        band(hoof, ink, 0, -.833, -.025, .079, .098, .112, 1.229, 8);
        inlay(hoof, "hoof");
        if (stag) leg.scale.x=.81;
        legs.push(leg);
      }
    }
    return legs;
  }

  function stag() {
    const group = new THREE.Group();
    const coat=m.stagCoat, silver=m.stagSilver;
    const body=round(group,coat,0,1.083,.01,.381,.409,.889);
    round(group,coat,0,1.147,-.532,.355,.434,.48);
    round(group,coat,0,1.115,.534,.377,.403,.47);
    const neck=hinge(group,0,1.36,-.576);
    link(neck,coat,[0,1.23,-.57],[0,2.087,-.962],.346,.177);
    link(neck,silver,[0,1.16,-.82],[0,2.012,-1.083],.212,.137);
    for (let i=0;i<4;i++) {
      chip(neck,silver,0,1.08+i*.143,-1.002-i*.049,.167-i*.017,.197,.105).rotation.x=.26;
    }
    round(neck,coat,0,2.095,-1.052,.221,.246,.288);
    link(neck,silver,[0,2.067,-1.14],[0,1.982,-1.446],.17,.105);
    round(neck,ink,0,1.99,-1.465,.117,.075,.093);
    chip(neck,cream,0,2.235,-1.246,.051,.106,.051);
    for (const s of [-1,1]) {
      chip(neck,coat,s*.312,2.204,-.958,.104,.251,.086).rotation.z=-s*1.03;
      chip(neck,cream,s*.34,2.224,-1.008,.071,.173,.051).rotation.z=-s*1.03;
      round(neck,ink,s*.176,2.129,-1.191,.06,.058,.062);
      chip(neck,cream,s*.218,2.153,-1.22,.019,.022,.017);
      for(let i=0;i<5;i++) {
        chip(group,cream,s*(.354-.01*i),1.227+.074*(i%2),.421+i*.105,.046,.044,.054);
      }
      link(neck,ink,[s*.131,2.025,-1.33],[s*.218,1.961,-1.001],.024);
      link(neck,ink,[s*.218,1.961,-1.001],[s*.319,1.458,-.252],.017);
      chip(neck,gold,s*.214,1.966,-1.008,.042,.081,.081);
      link(group,m.darkLeather,[s*.29,1.463,0],[s*.52,1.123,-.071],.034);
      hoop(group,gold,s*.53,1.053,-.092,.082).rotation.y=Math.PI/2;
    }
    // The wild stag faces +Z. Reflect the same rack onto the riding rig.
    antlers((a,b,r,color,tip)=>link(neck,color,a,b,r,tip,6),2.261,-1.018,.635,-1);
    const tail=joint(group,0,1.293,.864);
    chip(tail,teal,0,.033,.109,.129,.143,.233).rotation.x=-.45;
    chip(tail,cream,0,.006,.16,.122,.097,.238).rotation.x=-.45;
    const saddle=saddleSeat(group,1.477);
    saddleCloth(group,teal,.386,1.412,.731);
    const legs=hoovedLegs(group,coat,silver,true);
    inlay(group,"stag");
    inlay(tail,"stagTail");
    inlay(neck,"stagHead");
    group.scale.setScalar(1.28);
    const dress=fit("stag",group,neck,[tail]);
    return {group,dress,body,legs,tail,saddle,neck:neck.parent,tackDetails:[],tackId:"",seatHeight:1.382};
  }

  function horse() {
    const group = new THREE.Group();
    const coat = m.horseCoat, mane = m.horseMane;
    const body = round(group, coat, 0, 1.063, .009, .44, .419, .955);
    round(group, coat, 0, 1.092, -.556, .4, .43, .5);
    round(group, coat, 0, 1.083, .589, .434, .438, .499);
    const maneRig = hinge(group, 0, 1.32, -.606);
    link(maneRig, coat, [0, 1.176, -.587], [0, 1.847, -1.107], .337, .174);
    // A bay with a cream blaze, dark muzzle and swept mane.
    round(maneRig, coat, 0, 1.833, -1.179, .188, .239, .277);
    link(maneRig, coat, [0, 1.85, -1.261], [0, 1.53, -1.637], .178, .114);
    round(maneRig, m.horseSock, 0, 1.528, -1.641, .149, .122, .14);
    link(maneRig, cream, [0, 1.991, -1.346], [0, 1.606, -1.696], .052, .026);
    for (const side of [-1, 1]) {
      link(maneRig, coat, [side * .113, 1.983, -1.123], [side * .168, 2.221, -1.207], .075, .006, 6);
      chip(maneRig, ink, side * .141, 2.066, -1.181, .032, .084, .045);
      round(maneRig, ink, side * .164, 1.883, -1.308, .042, .043, .053);
      chip(maneRig, cream, side * .199, 1.896, -1.321, .014, .014, .014);
      chip(maneRig, ink, side * .101, 1.558, -1.727, .029, .024, .033);
      link(maneRig, ink, [side * .161, 1.646, -1.558], [side * .174, 2.003, -1.127], .03);
      chip(maneRig, gold, side * .179, 1.756, -1.418, .028, .072, .07);
      link(maneRig, ink, [side * .17, 1.733, -1.443], [side * .301, 1.401, -.877], .021);
      link(maneRig, ink, [side * .301, 1.401, -.877], [side * .302, 1.445, -.24], .021);
      link(group, ink, [side * .302, 1.412, -.54], [side * .341, 1.226, -.849], .067);
      link(group, ink, [side * .341, 1.226, -.849], [side * .093, 1.112, -1.014], .068);
    }
    for (let i = 0; i < 5; i++) {
      chip(maneRig, mane, 0, 1.935 - i * .119, -.955 + i * .131, .121, .227, .177).rotation.x = .435;
    }
    chip(maneRig, mane, 0, 2.009, -1.261, .157, .118, .134);
    round(group, ink, 0, 1.119, -1.041, .149, .164, .046);
    sun(group, 0, 1.121, -1.113, .124);

    const saddle = saddleSeat(group, 1.476);
    for (const side of [-1, 1]) {
      link(group, m.darkLeather, [side * .265, 1.458, 0], [side * .583, 1.196, -.084], .048);
      hoop(group, gold, side * .59, 1.117, -.107, .106).rotation.y = Math.PI / 2;
    }
    const blanket = saddleCloth(group, red, .442, 1.406, .946);
    const harness = joint(group, 0, 0, 0);
    const noseband = joint(maneRig, 0, 0, 0);
    link(noseband, gold, [0, 1.66, -1.486], [0, 1.719, -1.421], .177, .183);
    for (const side of [-1, 1]) {
      block(harness, m.darkLeather, side * .429, 1.137, .614, .209, .368, .342);
      block(harness, amber, side * .439, 1.207, .614, .232, .214, .361);
      chip(harness, gold, side * .551, 1.124, .614, .04, .067, .066);
    }
    inlay(harness, "harness");
    const tail = joint(group, 0, 1.277, .929);
    link(tail, mane, [0, 0, 0], [0, -.21, .26], .088, .147);
    for (let i = -1; i <= 1; i++) {
      chip(tail, mane, i * .074, -.507, .313, .1, .438 - Math.abs(i) * .058, .127).rotation.x = -.17;
    }
    const legs = hoovedLegs(group, coat, m.horseSock);
    inlay(group, "horse");
    inlay(maneRig, "bridle");
    group.scale.setScalar(1.3);
    const dress = fit("horse", group, maneRig);
    return { group, dress, body, legs, tail, saddle, neck: maneRig.parent, tackDetails: [blanket, harness, noseband], tackId: "", seatHeight: 1.382 };
  }

  // Fan-folded sail planes with brass ribs and indigo trailing chevrons.
  function sail(wing, side) {
    const root = [0, 0, 0];
    const tips = [[.97, .315, -.62], [2.204, .178, -.235], [1.82, -.047, .613], [1.453, -.103, .955], [1.048, -.073, .647]];
    const knuckle = [.85, .293, -.414];
    const geo = shape("sail/" + side, () => {
      const pos = [], tint = [];
      function panel(c, ...points) {
        const color = new THREE.Color(c);
        for (const [x, y, z] of points) {
          pos.push(x * side, y, z);
          tint.push(color.r, color.g, color.b);
        }
      }
      panel(pine, root, knuckle, tips[4]);
      panel(teal, root, tips[0], knuckle);
      for (let i = 1; i < tips.length; i++) {
        const a = tips[i - 1], b = tips[i];
        const mid = a.map((v, j) => .36 * (v + b[j]) + .28 * knuckle[j]);
        panel(i % 2 ? pine : 0x227d79, knuckle, a, mid);
        panel(i % 2 ? 0x268784 : teal, knuckle, mid, b);
        const notch = a.map((v, j) => .425 * (v + b[j]) + .15 * knuckle[j]);
        panel(violet, a, mid, notch);
        panel(violet, mid, notch, b);
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geom.setAttribute("color", new THREE.Float32BufferAttribute(tint, 3));
      geom.computeVertexNormals();
      return geom;
    });
    form(wing, geo, sailcloth, 0, 0, 0);
    const mirror = ([x, y, z]) => [side * x, y, z];
    link(wing, ink, root, mirror(knuckle), .078, .049);
    for (const tip of tips) link(wing, gold, mirror(knuckle), mirror(tip), .031, .012, 5);
    chip(wing, cream, ...mirror(knuckle), .104, .112, .099);
    inlay(wing, "wing/" + side);
  }

  function drake(young = false) {
    const group = new THREE.Group();
    const scale = m.drakeScale, belly = m.drakeBelly;
    const body = round(group, scale, 0, 1.037, .048, .445, .417, 1.068);
    round(group, belly, 0, .897, .051, .358, .324, .858);
    const crest = hinge(group, 0, 1.243, -.691);
    link(crest, scale, [0, 1.016, -.511], [0, 1.722, -1.164], .372, .183);
    link(crest, belly, [0, .923, -.692], [0, 1.642, -1.277], .203, .117);
    round(group, belly, 0, .896, -.603, .257, .209, .283);
    round(crest, scale, 0, 1.773, -1.26, .294, .24, .336);
    round(crest, scale, 0, 1.717, -1.567, .199, .114, .324);
    round(crest, belly, 0, 1.611, -1.496, .192, .084, .355);
    const wings = [], legs = [];
    for (const side of [-1, 1]) {
      chip(crest, gold, side * .244, 1.813, -1.418, .068, .074, .093);
      chip(crest, ink, side * .281, 1.816, -1.461, .039, .062, .018);
      chip(crest, ink, side * .113, 1.78, -1.751, .034, .025, .042);
      // Swept horns follow the head angle, with shorter jaw spines below.
      link(crest, cream, [side * .17, 1.896, -1.19], [side * .309, 2.128, -.778], .099, .004, 6);
      link(crest, gold, [side * .21, 1.742, -1.161], [side * .386, 1.849, -.892], .087, .005, 6);
      round(group, scale, side * .217, 1.284, -.572, .167, .171, .199);
      const wing = joint(group, side * .296, 1.349, -.617);
      sail(wing, side);
      wing.rotation.z = wing.baseFold = side * .2;
      wing.side = side;
      wing.rotation.x = -.141;
      wings.push(wing);
    }
    for (const [y, z] of [[1.846, -.946], [1.698, -.763], [1.52, -.586], [1.366, .578], [1.28, .793]]) {
      chip(z < 0 ? crest : group, gold, 0, y, z, .055, .188, .101).rotation.x = .498;
    }
    const saddle = young ? null : saddleSeat(group, 1.449);
    if (!young) saddleCloth(group, violet, .416, 1.366, .685);
    const tail = joint(group, 0, .996, .803);
    link(tail, scale, [0, 0, 0], [0, -.193, .788], .206, .092);
    const fin = hinge(tail, 0, -.193, .788);
    link(fin, teal, [0, -.193, .788], [0, -.088, 1.284], .094, .027);
    chip(fin, gold, 0, -.096, 1.297, .138, .061, .206);
    for (const z of [-.463, .508]) {
      for (const side of [-1, 1]) {
        const leg = joint(group, side * .275, .829, z);
        link(leg, scale, [0, 0, 0], [side * .103, -.283, .136], .168, .091);
        link(leg, scale, [side * .103, -.283, .136], [side * .099, -.444, .443], .116, .069);
        for (let i = -1; i <= 1; i++) {
          link(leg, cream, [side * .099 + i * .042, -.442, .422], [side * .099 + i * .086, -.549, .592], .049, .002, 5);
        }
        leg.rotation.x = leg.baseTuck = .148;
        inlay(leg, "claws/" + side);
        legs.push(leg);
      }
    }
    inlay(group, young ? "hatchling" : "drake");
    inlay(crest, "drakeHead");
    inlay(fin, "drakeFin");
    group.rotation.order = "YXZ";
    group.scale.setScalar(young ? .55 : 1.26);
    if (young) crest.parent.scale.setScalar(1.19);
    const dress = young ? null : fit("drake", group, crest, [...wings, fin]);
    return { group, dress, body, legs, tail, fin: fin.parent, saddle, neck: crest.parent, wings, tackDetails: [], tackId: "",
      locomotion: "hover", hoverLift: .85, seatHeight: 1.289 };
  }

  function courser() {
    const group = new THREE.Group();
    const plumage = m.courserFeather, tips = m.courserPlume, skin = m.courserSkin;
    const body = round(group, plumage, 0, 1.178, .024, .433, .363, .771);
    round(group, cream, 0, 1.15, -.427, .301, .311, .372);
    const neck = joint(group, 0, 1.385, -.507);
    const neckBaseTilt = .3;
    neck.rotation.x = neckBaseTilt;
    link(neck, plumage, [0, -.108, .012], [0, .437, -.112], .209, .118);
    link(neck, cream, [0, .376, -.106], [0, 1.005, -.279], .122, .084);
    round(neck, plumage, 0, 1.006, -.314, .179, .178, .219);
    link(neck, gold, [0, 1.015, -.447], [0, .948, -.736], .117, .017, 6);
    chip(neck, ink, 0, .946, -.688, .061, .062, .105);
    band(neck, red, 0, .274, -.077, .171, .197, .146).rotation.x = -.29;
    band(neck, gold, 0, .333, -.092, .17, .187, .042).rotation.x = -.29;
    for (let i = -1; i <= 1; i++) {
      const length = i === 0 ? .271 : .211;
      chip(neck, i === 0 ? red : amber, i * .083, 1.184, -.185, .076, length, .101).rotation.x = .617;
    }
    const legs = [];
    const tail = joint(group, 0, 1.298, .582);
    for (let i = -2; i <= 2; i++) {
      const plume = chip(tail, i === 0 ? red : i % 2 ? amber : ink, .117 * i, .091, .242, .119, .073, .478 - Math.abs(i) * .051);
      plume.rotation.set(-.409 + .088 * Math.abs(i), i * .289, 0);
    }
    for (const side of [-1, 1]) {
      chip(neck, ink, side * .157, 1.034, -.376, .059, .075, .099);
      chip(neck, cream, side * .194, 1.058, -.389, .024, .023, .025);
      for (let i = 0; i < 4; i++) {
        chip(group, i % 2 ? tips : amber, side * (.342 - i * .008), 1.158 + i * .03, .268 + i * .118, .114, .104, .391).rotation.x = -.371;
      }
      const leg = joint(group, side * .188, 1.059, .102);
      round(leg, plumage, 0, -.142, 0, .151, .242, .177);
      link(leg, skin, [0, -.194, 0], [0, -.506, .121], .098, .057);
      chip(leg, ink, 0, -.504, .12, .076, .099, .075);
      const shin = hinge(leg, 0, -.504, .12);
      const toe = hinge(shin, 0, -.99, -.062);
      leg.knee = shin.parent;
      leg.ankle = toe.parent;
      link(shin, skin, [0, -.523, .124], [0, -.984, -.017], .055, .041);
      band(shin, gold, 0, -.827, .028, .06, .06, .062).rotation.x = .293;
      round(toe, skin, 0, -.99, -.062, .088, .072, .124);
      for (let i = -1; i <= 1; i++) {
        link(toe, ink, [0, -1.011, -.086], [i * .107, -1.045, -.298 + .035 * Math.abs(i)], .046, .012, 5);
      }
      inlay(toe, "courserClaw");
      legs.push(leg);
    }
    const saddle = saddleSeat(group, 1.512);
    saddleCloth(group, pine, .406, 1.404, .641);
    inlay(group, "courser");
    inlay(tail, "courserTail");
    inlay(neck, "courserNeck");
    group.scale.setScalar(1.32);
    const dress = fit("courser", group, neck, [group, neck, tail]);
    return { group, dress, body, legs, tail, saddle, neck, neckBaseTilt,
      tackDetails: [], tackId: "", locomotion: "stride", seatHeight: 1.466 };
  }

  return { villager, updateSign, spectator, horse, drake, courser, stag };
}
