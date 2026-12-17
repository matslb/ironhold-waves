import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { amber, gold, ink, pine, red, teal, violet } from "./woodcraft.js";

// Coat, mane, stockings and tips. The hide, feather and scale textures
// still come from the original rig. Dyes never touch another rider's copy.
const dyes = {
  pearl: [0xfff1d2, 0x11898c, 0x236071, 0x63efce],
  ember: [0x352535, 0xe95519, 0x9c371c, 0xffbb39],
  orchid: [0x573989, 0xbd92fa, 0x7753ad, 0xffb0ef]
};

// Height, half-width and longitudinal radii at the chest and rump.
// Keep the saddle, reins, Roadwarden bags, wing roots and tail clear.
const cuts = {
  horse:   { y: 1.26, chest: [.454, -.475, .708], rump: [.47, .589, .55] },
  drake:   { y: 1.13, chest: [.44, -.35, .68], rump: [.435, .36, .79] },
  courser: { y: 1.28, chest: [.37, -.35, .49], rump: [.45, .34, .486] }
};

function barding(type, plate) {
  const cut = cuts[type];
  const metal = plate ? 0xb4cddd : 0xdc7034;
  const shade = plate ? 0x587aa0 : 0x863924;
  const shine = plate ? 0xeaf9fb : 0xffb558;
  const pos = [], tint = [];
  const color = new THREE.Color();
  function face(c, a, b, d) {
    pos.push(...a, ...b, ...d);
    color.setHex(c);
    for (let i = 0; i < 3; i++) tint.push(color.r, color.g, color.b);
  }

  // Wrap overlapping rows around the contours. Each pointed scale has a
  // raised central fold that picks up light as the mount turns.
  function skirt([w, z, length], side, sections) {
    const rear = side !== 0;
    function point(u, drop, relief = 0) {
      const span = type === "horse" ? .75 : 1.22;
      const a = rear ? side * (.35 + span * u) : (u - .5) * 3.1;
      const x = Math.sin(a) * (w + relief);
      return [x, cut.y + (rear ? .09 : .06 * Math.abs(Math.sin(a))) - drop,
        z + Math.cos(a) * (length + relief) * (rear ? 1 : -1)];
    }
    const rows = plate ? 1 : 2;
    const height = (plate ? .39 : .30) / rows;
    for (let row = 0; row < rows; row++) {
      const top = row * height;
      for (let i = 0; i < sections; i++) {
        const lo = i / sections, hi = (i + 1) / sections;
        const mid = (lo + hi) * .5;
        const a = point(lo, top), b = point(hi, top);
        const c = point(lo, top + height), d = point(hi, top + height);
        const tip = point(mid, top + height + (plate ? .095 : .065), .022);
        const ridge = point(mid, top + height * .46, .064);
        face(shade, a, b, ridge);
        face(metal, a, ridge, c);
        face(shine, c, ridge, tip);
        face(metal, tip, ridge, d);
        face(shade, b, d, ridge);
        if (!row) {
          const l = point(lo, -.065, .014), r = point(hi, -.065, .014);
          const innerL = point(lo, -.096, -.18), innerR = point(hi, -.096, -.18);
          face(ink, innerL, l, r);
          face(ink, innerL, innerR, r);
          const pin = point(mid, -.032, .042);
          face(gold, l, pin, r);
          face(gold, a, b, pin);
          face(ink, a, pin, l);
          face(ink, b, r, pin);
        }
        if (plate) {
          const l = point(lo, top + height * .35, .006);
          const r = point(hi, top + height * .35, .006);
          const crest = point(mid, top + height * .65, .08);
          face(violet, l, crest, ridge);
          face(violet, r, crest, ridge);
        }
      }
    }
  }
  skirt(cut.chest, 0, plate ? 5 : 9);
  for (const side of [-1, 1]) skirt(cut.rump, side, plate ? 2 : 4);
  if (type === "horse") {
    // Support straps run under the Roadwarden saddle cloth.
    for (const s of [-1, 1]) {
      const a = [s * .45, 1.32, -.48], b = [s * .41, 1.35, .833];
      const c = [s * .458, 1.13, .11], d = [s * .47, 1.22, .11];
      face(ink, a, c, d);
      face(ink, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(tint, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// A small matching chamfron follows the head pivot. Fit the guard between
// the eyes so the horse's blaze, drake's horns and courser's beak stay visible.
function headpiece({ chip, inlay }, type, plate) {
  const crest = new THREE.Group();
  const [y, z, w, h, tilt] = {
    horse: [1.963, -1.394, .164, .266, .75],
    drake: [1.93, -1.484, .221, .287, .855],
    courser: [1.129, -.439, .137, .179, .806]
  }[type];
  const metal = plate ? 0xbedceb : 0xe27836;
  chip(crest, ink, 0, 0, 0, w, h, .077);
  chip(crest, metal, 0, 0, -.02, w * .92, h * .96, .078);
  chip(crest, gold, 0, .008, -.074, w * .31, h * .71, .045);
  chip(crest, plate ? violet : red, 0, .008, -.108, w * .26, h * .35, .035);
  if (plate) {
    for (const side of [-1, 1]) {
      chip(crest, metal, side * w * .66, h * .4, 0, w * .38, h * .71, .046).rotation.z = -side * .63;
    }
  }
  inlay(crest, "chamfron/" + type + "/" + plate);
  const mesh = crest.children[0];
  mesh.position.set(0, y, z);
  mesh.rotation.x = tilt;
  return mesh.removeFromParent();
}

export function createMountFinery(m, workshop) {
  const surfaces = new Map([
    [m.horseCoat, 0], [m.horseMane, 1], [m.horseSock, 2],
    [m.drakeScale, 0], [m.drakeBelly, 1],
    [m.courserFeather, 0], [m.courserPlume, 1], [m.courserSkin, 2]
  ]);
  const materialCache = new Map();
  const armory = new Map();
  const metal = new THREE.MeshStandardMaterial({
    side: THREE.DoubleSide, flatShading: true, vertexColors: true, metalness: .28, roughness: .52
  });

  // Sails and plumes are baked into vertex-painted meshes. Swap their
  // colours in cached variants, preserving the original geometry on reset.
  function dyeInlay(geometry, id) {
    return workshop.shape("dye/" + geometry.uuid + "/" + id, () => {
      const source = geometry.attributes.color;
      const [coat, mane, stocking, tips] = dyes[id];
      const palette = new Map([[red, tips], [amber, mane], [teal, mane], [pine, stocking],
        [0x227d79, coat], [0x268784, mane], [violet, tips]]);
      const color = new THREE.Color();
      let attr;
      for (let i = 0; i < source.count; i++) {
        const tint = palette.get(color.fromBufferAttribute(source, i).getHex());
        if (tint === undefined) continue;
        attr ||= source.clone();
        color.setHex(tint).toArray(attr.array, 3 * i);
      }
      if (!attr) return geometry;
      const result = new THREE.BufferGeometry();
      result.attributes = { ...geometry.attributes, color: attr };
      result.setIndex(geometry.index);
      return result;
    });
  }

  return function fit(type, body, head, accents = []) {
    const hides = [], inlays = [];
    body.traverse(mesh => {
      if (mesh.isMesh && surfaces.has(mesh.material)) hides.push([mesh, mesh.material]);
      if (accents.includes(mesh.parent) && mesh.geometry?.attributes.color) inlays.push([mesh, mesh.geometry]);
    });
    let skin = "", armor = "", skirt, crest;
    return function dress(skinId, armorId) {
      const dye = typeof skinId === "string" && Object.hasOwn(dyes, skinId) ? skinId : "";
      const gear = armorId === "plate" || armorId === "scale" ? armorId : "";
      if (skin !== dye) {
        skin = dye;
        for (const [mesh, original] of hides) {
          const key = original.uuid + "/" + dye;
          if (dye && !materialCache.has(key)) {
            const material = original.clone();
            material.color.setHex(dyes[dye][surfaces.get(original)]);
            materialCache.set(key, material);
          }
          mesh.material = dye ? materialCache.get(key) : original;
        }
        for (const [mesh, geometry] of inlays) mesh.geometry = dye ? dyeInlay(geometry, dye) : geometry;
      }
      if (gear === armor) return;
      armor = gear;
      skirt?.removeFromParent();
      crest?.removeFromParent();
      if (!armor) return;
      const key = type + "/" + armor;
      if (!armory.has(key)) {
        const plate = armor === "plate";
        armory.set(key, [barding(type, plate), headpiece(workshop, type, plate)]);
      }
      const [geometry, guard] = armory.get(key);
      skirt = new THREE.Mesh(geometry, metal);
      skirt.castShadow = skirt.receiveShadow = true;
      crest = guard.clone();
      body.add(skirt);
      head.add(crest);
    };
  };
}
