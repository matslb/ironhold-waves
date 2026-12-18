import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { amber, gold, ink, pine, red, teal, violet } from "./woodcraft.js";

// Coat, mane, stockings and tips. The hide, feather and scale textures
// still come from the original rig. Dyes never touch another rider's copy.
export const dyes = {
  pearl: [0xfff1d2, 0x11898c, 0x236071, 0x63efce],
  ember: [0x352535, 0xe95519, 0x9c371c, 0xffbb39],
  orchid: [0x573989, 0xbd92fa, 0x7753ad, 0xffb0ef]
};

// Height, half-width and longitudinal radii at the chest and rump.
// Keep the saddle, reins, Roadwarden bags, wing roots and tail clear.
const cuts = {
  stag:    { y: 1.29, chest: [.405, -.468, .641], rump: [.418, .532, .54] },
  horse:   { y: 1.26, chest: [.454, -.475, .708], rump: [.47, .589, .55] },
  drake:   { y: 1.13, chest: [.44, -.35, .68], rump: [.435, .36, .79] },
  courser: { y: 1.28, chest: [.37, -.35, .49], rump: [.45, .34, .486] }
};

// Chest and rump panel counts follow the scale of each motif. The head
// and body share a palette, but move on separate joints.
export const designs = {
  scale:      { chest:9, rump:4, metal:0xdc7034, shade:0x863924, shine:0xffb558, jewel:red },
  plate:      { chest:5, rump:2, metal:0xb4cddd, shade:0x587aa0, shine:0xeaf9fb, jewel:violet },
  briarweave: { chest:9, rump:4, metal:0x349057, shade:0x105141, shine:0xb4e263, jewel:0xff6050 },
  breakwater: { chest:5, rump:2, metal:0x237eb6, shade:0x183761, shine:0xc3eeff, jewel:0x5cf3dc },
  sunhawk:    { chest:7, rump:3, metal:0xe95720, shade:0x921f28, shine:0xffdb51, jewel:0xffefb0 },
  frosthart:  { chest:7, rump:3, metal:0x7d75ce, shade:0x33275e, shine:0x8af5ff, jewel:0xe7faff }
};

function barding(type, id) {
  const cut = cuts[type];
  const {chest, rump, metal, shade, shine, jewel} = designs[id];
  const plate = id === "plate";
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
    const rows = id === "scale" ? 2 : 1;
    const height = (plate ? .39 : .30) / rows;
    for (let row = 0; row < rows; row++) {
      const top = row * height;
      for (let i = 0; i < sections; i++) {
        const lo = i / sections, hi = (i + 1) / sections;
        const mid = (lo + hi) * .5;
        const a = point(lo, top), b = point(hi, top);
        // Work in fractions of one panel so each cut fits all four rigs.
        const panel = (u, drop, relief) => point(lo + (hi - lo) * u, drop, relief);
        if (id === "briarweave") {
          const left = panel(0,.23,.035), right = panel(1,.23,.035);
          const tip = panel(.5,i%2 ? .38 : .47,.04);
          const vein = panel(.5,.18,.098), stem = panel(.5,.012,.024);
          face(shade,a,b,vein);
          face(metal,a,left,vein);
          face(shine,b,right,vein);
          face(shine,left,tip,vein);
          face(metal,right,tip,vein);
          for (const u of [.39,.61]) {
            const edge = panel(u,.18,.092);
            face(gold,stem,edge,vein);
            face(gold,tip,edge,vein);
          }
        } else if (id === "breakwater") {
          // Rounded shield plates with two raised wave bands and a boss.
          for (const [u,v] of [[0,.5],[.5,1]]) {
            const rim = (t, drop) => panel(t,drop+(t===.5 ? .07 : 0),.04);
            const band = (from,to,color) => {
              face(color,rim(u,from),rim(v,from),rim(u,to));
              face(color,rim(v,from),rim(v,to),rim(u,to));
            };
            band(-.07,.18,metal);
            band(.18,.225,jewel);
            band(.225,.315,shade);
            band(.315,.36,shine);
            band(.36,.4,metal);
          }
          const boss = panel(.5,.14,.132);
          const top = panel(.5,.02,.05), bottom = panel(.5,.24,.05);
          for (const u of [.27,.73]) {
            const edge = panel(u,.14,.05);
            face(shine,top,edge,boss);
            face(jewel,bottom,edge,boss);
          }
        } else if (id === "sunhawk") {
          // Sweep the flight feathers toward the tail on both flanks.
          const rake = rear ? -.44 : Math.sign(mid-.5)*.44;
          const tip = panel(.5+rake,.41-.12*Math.abs(mid-.5),.085);
          const left = panel(.05,.19,.04), right = panel(.95,.19,.04);
          const shaft = panel(.5,.09,.116);
          face(shade,a,b,shaft);
          face(metal,a,left,shaft);
          face(shine,b,right,shaft);
          face(shine,left,shaft,tip);
          face(metal,right,shaft,tip);
        } else if (id === "frosthart") {
          const tip = panel(.5,i%2 ? .355 : .52,.075);
          const crystal = panel(.5,.235,.112);
          const left = panel(0,.19,.025), right = panel(1,.19,.025);
          face(shade,a,b,crystal);
          face(metal,a,left,crystal);
          face(metal,b,right,crystal);
          face(shine,left,crystal,tip);
          face(metal,right,crystal,tip);
          face(jewel,panel(.5,.08,.074),panel(.27,.208,.088),crystal);
          face(shine,panel(.5,.08,.074),panel(.73,.208,.088),crystal);
        } else {
          const c = point(lo, top + height), d = point(hi, top + height);
          const tip = point(mid, top + height + (plate ? .095 : .065), .022);
          const ridge = point(mid, top + height * .46, .064);
          face(shade, a, b, ridge);
          face(metal, a, ridge, c);
          face(shine, c, ridge, tip);
          face(metal, tip, ridge, d);
          face(shade, b, d, ridge);
          if (plate) {
            const l = point(lo, top + height * .35, .006);
            const r = point(hi, top + height * .35, .006);
            const crest = point(mid, top + height * .65, .08);
            face(violet, l, crest, ridge);
            face(violet, r, crest, ridge);
          }
        }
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
      }
    }
  }
  skirt(cut.chest, 0, chest);
  for (const side of [-1, 1]) skirt(cut.rump, side, rump);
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
function headpiece({ chip, link, inlay }, type, id) {
  const crest = new THREE.Group();
  const [y, z, w, h, tilt] = {
    stag: [2.209, -1.269, .157, .197, .67],
    horse: [1.963, -1.394, .164, .266, .75],
    drake: [1.93, -1.484, .221, .287, .855],
    courser: [1.129, -.439, .137, .179, .806]
  }[type];
  const {shine, jewel, shade} = designs[id];
  const metal = id === "plate" ? 0xbedceb : id === "scale" ? 0xe27836 : designs[id].metal;
  chip(crest, ink, 0, 0, 0, w, h, .077);
  chip(crest, metal, 0, 0, -.02, w * .92, h * .96, .078);
  chip(crest, gold, 0, .008, -.074, w * .31, h * .71, .045);
  chip(crest, jewel, 0, .008, -.108, w * .26, h * .35, .035);
  for (const side of [-1, 1]) {
    const x = side*w;
    if (id === "plate") {
      chip(crest, metal, x * .66, h * .4, 0, w * .38, h * .71, .046).rotation.z = -side * .63;
    } else if (id === "briarweave") {
      for (let i=0;i<3;i++) {
        chip(crest, i===1 ? shine : metal, x*(.88-i*.19), h*(.32+i*.32), -.025,
          w*.31,h*.59,.044).rotation.z = -side*(1.04-i*.32);
      }
    } else if (id === "breakwater") {
      for (let i=0;i<3;i++) {
        chip(crest, i===1 ? jewel : shine, x*.56,h*(.27+i*.25),-.051,
          w*.71,h*.16,.046).rotation.z = side*.4;
      }
    } else if (id === "sunhawk") {
      for (let i=0;i<3;i++) {
        chip(crest, [shade,metal,shine][i], x*(1.12-i*.19),h*(.43+i*.3),-.052,
          w*.32,h*.88,.059).rotation.z = -side*(1.11-i*.32);
      }
    } else if (id === "frosthart") {
      const fork = [x*1.24,h*1.05,-.072];
      link(crest, metal, [x*.29,h*.22,-.04],fork,w*.26,w*.2,5);
      link(crest, shine, fork,[x*1.57,h*1.93,-.165],w*.2,.004,5);
      link(crest, jewel, fork,[x*.85,h*1.62,-.143],w*.15,.004,5);
    }
  }
  inlay(crest, "chamfron/" + type + "/" + id);
  const mesh = crest.children[0];
  mesh.position.set(0, y, z);
  mesh.rotation.x = tilt;
  return mesh.removeFromParent();
}

export function createMountFinery(m, workshop) {
  const surfaces = new Map([
    [m.stagCoat, 0], [m.stagSilver, 1],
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
      const gear = typeof armorId === "string" && Object.hasOwn(designs, armorId) ? armorId : "";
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
        armory.set(key, [barding(type, armor), headpiece(workshop, type, armor)]);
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
