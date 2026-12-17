import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { kitColors } from "../content/marketKits.js";

// Tempered metal, sharpened edge and fittings. Inlays match combat effects.
const finishes = {
  cinder: [0x92352b, 0xffb760, 0xdb733c],
  gale:   [0x327370, 0xc7fff1, 0xcfad69],
  storm:  [0x344993, 0x94dfff, 0xafc9db],
  rime:   [0x4d99b8, 0xf4fbff, 0x91cee7],
  thorn:  [0x356142, 0xcce889, 0xb68449],
  dawn:   [0xb57522, 0xfff5b9, 0xf3bd4a],
  dusk:   [0x671e46, 0xff927b, 0xc27c67],
  stone:  [0x72584d, 0xd3aa77, 0xb4713b],
  echo:   [0x79539d, 0xf9d7ff, 0xcab8dc],
  void:   [0x422675, 0xb8a4fb, 0x8864bd]
};
const steel = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .15, flatShading: true });
const enamel = new THREE.MeshBasicMaterial({ vertexColors: true });
const models = new Map();

// Design in centimetres in the XY plane. Batch all the fixed parts of a kit
// into two geometries so detailing the blade costs no extra render calls.
function forge(affix) {
  const [metal, edge, brass] = finishes[affix];
  const light = kitColors[affix];
  const body = { positions: [], colors: [] };
  const inlay = { positions: [], colors: [] };
  const tint = new THREE.Color();

  function triangle(a, b, c, color, luminosity = 1) {
    const target = color === light ? inlay : body;
    target.positions.push(...a, ...b, ...c);
    tint.setHex(color).multiplyScalar(luminosity * (target === inlay ? 1.45 : 1));
    for (let i = 0; i < 3; ++i) target.colors.push(tint.r, tint.g, tint.b);
  }

  function geometry({ positions, colors }) {
    const result = new THREE.BufferGeometry();
    result.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    result.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    result.scale(.01, .01, .01);
    result.computeVertexNormals();
    return result;
  }

  function mount(shape, x, y, color, facets) {
    shape.translate(x, y, 0);
    const p = shape.attributes.position.array;
    const index = shape.index?.array;
    function point(i) {
      const offset = 3 * (index ? index[i] : i);
      return [p[offset], p[offset + 1], p[offset + 2]];
    }
    for (let i = 0; i < (index?.length ?? p.length / 3); i += 3)
      triangle(point(i), point(i + 1), point(i + 2), color, facets?.[i / 3]);
  }

  function shaft(y, end, radius, color, x = 0, tilt = 0) {
    mount(new THREE.CylinderGeometry(radius, radius, end - y, 8).rotateZ(tilt), x, (end + y) / 2, color);
  }
  function ring(x, y, radius, width, color = brass) {
    mount(new THREE.TorusGeometry(radius, width, 5, 12), x, y, color);
  }
  function jewel(x, y, radius, height = radius * 1.3, color = light) {
    mount(new THREE.OctahedronGeometry(radius).scale(1, height / radius, 1.15), x, y, color,
      [1.45, .86, 1.12, .56, 1.12, .56, 1.45, .86]);
  }

  // Each station describes the centre of a blade and its half-width. The
  // raised spine is flanked by two bevels and the bright cutting edges.
  function blade(stations, spine = light, face = metal, trim = edge) {
    const colors = [trim, face, spine, face, trim];
    const cross = [[-1, 0], [-.68, .68], [-.14, 1], [.14, 1], [.68, .68], [1, 0]];
    for (const side of [-1, 1]) {
      let previous;
      for (const [i, [x, y, width, angleOverride]] of stations.entries()) {
        const before = stations[i - 1] || stations[i];
        const after = stations[i + 1] || stations[i];
        const angle = angleOverride ?? Math.atan2(before[0] - after[0], after[1] - before[1]);
        const dx = Math.cos(angle) * width, dy = Math.sin(angle) * width;
        const depth = Math.min(4, width * .58);
        const row = cross.map(([u, h]) => [x + dx * u, y + dy * u, side * depth * h]);
        if (previous) {
          const [lo, hi] = side === 1 ? [previous, row] : [row, previous];
          colors.forEach((color, j) => {
            if (lo[j][2] || lo[j + 1][2]) triangle(lo[j], lo[j + 1], hi[j], color);
            if (hi[j][2] || hi[j + 1][2]) triangle(hi[j], lo[j + 1], hi[j + 1], color);
          });
        }
        if (width && (!previous || i === stations.length - 1)) {
          const cap = (previous ? 1 : -1) === side ? row : [...row].reverse();
          for (let j = 0; j < cap.length - 1; j++) triangle([x, y, 0], cap[j], cap[j + 1], face);
        }
        previous = row;
      }
    }
  }
  const pair = (stations, ...colors) => {
    blade(stations, ...colors);
    blade(stations.map(([x, y, width]) => [-x, y, width]), ...colors);
  };

  return { shaft, blade, pair, ring, jewel, metal, edge, brass, light,
    finish: () => [geometry(body), geometry(inlay)] };
}

const leather = 0x402c30;
const walnut = 0x663929;
const iron = 0x302c40;

function sword(affix, { shaft, ring, blade, pair, jewel, brass, light, edge, metal }) {
  shaft(-13, 27, 4.7, leather);
  for (const y of [-11, -5, 16, 22]) shaft(y, y + 2, 5.2, brass);
  jewel(0, -13, 7.5, 9, brass);
  shaft(-15, -12, 6.6, light);

  switch (affix) {
    case "cinder":
      blade([[0, 26, 7], [0, 56, 12], [-4, 77, 8], [4, 99, 10], [-4, 121, 8], [4, 144, 7], [-2, 164, 5], [4, 188, 0]]);
      pair([[2, 29, 4], [11, 46, 6], [16, 68, 0]], brass);
      break;
    case "gale":
      blade([[0, 26, 6], [-4, 80, 8], [-3, 124, 10], [3, 150, 10], [19, 184, 0]]);
      blade([[1, 25, 3], [-17, 20, 4], [-21, 4, 3], [-12, -9, 2], [0, -13, 0]], edge, brass);
      break;
    case "storm":
      blade([[0, 25, 7], [0, 45, 10], [-6, 90, 10, 0], [6, 92, 9, 0], [-6, 136, 9, 0], [6, 138, 8, 0], [-3, 187, 0]]);
      break;
    case "rime":
      blade([[0, 27, 6], [0, 57, 14], [0, 154, 8], [0, 192, 0]]);
      pair([[5, 30, 3], [13, 55, 6], [22, 91, 0]], edge);
      break;
    case "thorn":
      blade([[0, 26, 8], [0, 70, 10], [0, 142, 6], [0, 181, 0]]);
      for (const y of [64, 93, 122]) pair([[4, y + 18, 3], [10, y, 5], [18, y - 16, 0]], brass);
      break;
    case "dawn":
      blade([[0, 26, 8], [0, 54, 14], [0, 78, 8], [0, 163, 8], [0, 192, 0]]);
      ring(0, 41, 17, 3, brass);
      pair([[12, 52, 3], [25, 69, 0]], edge, brass);
      break;
    case "dusk":
      blade([[0, 26, 7], [4, 88, 8], [4, 131, 14], [-5, 159, 14], [-28, 178, 0]]);
      blade([[0, 115, 4], [14, 143, 6], [18, 174, 0]], light, iron);
      break;
    case "stone":
      blade([[0, 26, 9], [0, 52, 16], [0, 141, 15], [0, 162, 18], [-6, 175, 0]]);
      for (const y of [58, 90, 122]) jewel(0, y, 6, 10, brass);
      break;
    case "echo":
      pair([[0, 26, 6], [10, 60, 7], [10, 142, 6], [4, 183, 0]]);
      jewel(0, 63, 4, 12);
      break;
    case "void":
      blade([[0, 67, 8], [0, 92, 11], [0, 145, 5], [0, 160, 9], [0, 191, 0]], light, iron);
      ring(0, 48, 20, 5, metal);
      ring(0, 48, 14, 1.4, light);
      jewel(0, 48, 8, 10, iron);
      break;
  }

  if (["gale", "thorn", "dusk"].includes(affix)) {
    pair([[0, 27, 5], [17, 28, 5], [26, 20, 4], [31, 10, 0]], metal, brass, edge);
  } else if (["stone", "storm", "echo"].includes(affix)) {
    pair([[0, 27, 5], [20, 25, 6], [31, 30, 0]], metal, brass, edge);
    for (const x of [-20, 20]) jewel(x, 26, 5, 9, edge);
  } else {
    pair([[0, 27, 5], [17, 28, 5], [26, 33, 4], [31, 44, 0]], metal, brass, edge);
  }
  jewel(0, 28, 10, 13, brass);
  shaft(26, 30, 9.6, light);
}

function haft({ shaft, jewel, metal, brass, light }, top) {
  shaft(-61, top, 4.4, walnut);
  shaft(-59, -45, 5.1, metal);
  shaft(25, top - 36, 4.8, metal);
  for (const y of [29, 36, 43]) shaft(y, y + 2.5, 5.6, brass, 0, -.35);
  shaft(-18, 18, 5.2, leather);
  for (const y of [-60, -46, -18, 16, top - 32, top - 7]) shaft(y, y + 3, 5.8, brass);
  shaft(top - 29, top - 7, 5.1, metal);
  shaft(top - 23, top - 19, 5.4, light);
  shaft(top - 15, top - 12, 5.4, light);
  jewel(0, -60, 7, 10, brass);
}

function staff(affix, f) {
  const { shaft, ring, blade, pair, jewel, metal, edge, brass, light } = f;
  haft(f, 115);
  shaft(108, 117, 8, brass);
  switch (affix) {
    case "cinder":
      pair([[0, 113, 5], [14, 123, 6], [20, 141, 5], [18, 156, 0]], metal, brass);
      blade([[0, 118, 0], [-2, 136, 11], [4, 149, 6], [-3, 167, 0]], light, light, edge);
      break;
    case "gale":
      blade([[0, 112, 4], [-16, 124, 6], [-21, 141, 5], [-12, 157, 5], [13, 167, 0]]);
      blade([[25, 153, 0], [20, 132, 5], [6, 119, 5], [-16, 111, 0]], light, brass);
      jewel(0, 141, 9);
      break;
    case "storm":
      pair([[0, 114, 5], [17, 127, 6], [14, 139, 4], [24, 156, 0]], brass, metal);
      blade([[1, 120, 0], [4, 142, 7, 0], [-4, 143, 6, 0], [5, 171, 0]], edge, light);
      break;
    case "rime":
      pair([[1, 112, 5], [13, 131, 7], [26, 150, 0]]);
      blade([[0, 112, 6], [0, 145, 10], [0, 174, 0]], edge, light);
      pair([[5, 115, 4], [21, 120, 4], [29, 128, 0]], edge);
      break;
    case "thorn":
      pair([[0, 112, 4], [15, 131, 6], [14, 147, 4], [6, 167, 0]], light, metal, brass);
      pair([[14, 130, 3], [24, 135, 5], [31, 148, 0]], edge);
      pair([[13, 143, 3], [30, 158, 0]], brass);
      jewel(0, 141, 8, 16);
      break;
    case "dawn":
      ring(0, 141, 20, 4);
      jewel(0, 141, 12, 12);
      for (let i = 0; i < 8; ++i) {
        const x = Math.cos(i * Math.PI / 4), y = Math.sin(i * Math.PI / 4);
        blade([[x * 21, 141 + y * 21, 4], [x * 32, 141 + y * 32, 0]], edge, brass);
      }
      break;
    case "dusk":
      blade([[12, 114, 0], [-11, 119, 6], [-20, 136, 9], [-15, 155, 8], [8, 169, 0]], brass, metal, light);
      jewel(6, 141, 10, 15);
      break;
    case "stone":
      pair([[0, 113, 5], [17, 128, 8], [17, 147, 8], [1, 162, 6]], brass, metal, brass);
      jewel(0, 137, 10, 14);
      shaft(158, 166, 8, brass);
      break;
    case "echo":
      pair([[0, 114, 5], [17, 130, 4], [19, 147, 5], [11, 165, 0]], edge);
      pair([[1, 115, 4], [0, 137, 3], [8, 162, 0]], brass, metal);
      for (const side of [-1, 1]) jewel(side * 10, 140, 6, 10);
      break;
    case "void":
      ring(0, 139, 23, 3.8, metal);
      ring(0, 139, 15, 1.6, light);
      jewel(0, 139, 10, 10, iron);
      for (const side of [-1, 1]) jewel(side * 23, 139, 5.4);
      jewel(0, 162, 5, 10);
      break;
  }
}

// Broad sickle heads curve to the left, away from the ground as the
// Sentinel goes down. Keep the right edge of the head within 31 cm.
function polearm(affix, f) {
  const { shaft, ring, blade, pair, jewel, edge, brass, light, metal } = f;
  haft(f, 145);
  shaft(135, 146, 7, brass);
  switch (affix) {
    case "cinder":
      pair([[0, 160, 6], [14, 161, 8], [20, 164, 13], [26, 164, 21], [30, 164, 0]], light, metal, brass);
      pair([[20, 166, 4], [25, 186, 4], [22, 200, 0]]);
      blade([[0, 141, 6], [0, 177, 7], [0, 203, 0]]);
      break;
    case "gale":
      blade([[0, 144, 7], [0, 172, 10], [-12, 194, 6], [-23, 211, 0]]);
      blade([[0, 148, 4], [14, 154, 8], [21, 166, 8], [24, 194, 0]]);
      blade([[0, 168, 5], [-23, 158, 5], [-33, 139, 0]], edge, brass);
      break;
    case "storm":
      pair([[0, 146, 6], [22, 159, 6], [21, 184, 5], [27, 201, 0]]);
      blade([[0, 145, 5], [0, 185, 9], [0, 215, 0]]);
      break;
    case "rime":
      blade([[0, 143, 7], [0, 161, 18], [0, 184, 11], [0, 219, 0]]);
      pair([[5, 144, 5], [16, 151, 6], [27, 177, 0]], edge);
      break;
    case "thorn":
      blade([[0, 143, 6], [7, 169, 13], [4, 190, 12], [-19, 210, 0]]);
      for (const y of [155, 178]) blade([[9, y + 8, 4], [21, y, 6], [30, y - 21, 0]], brass);
      blade([[0, 153, 4], [-13, 139, 5], [-18, 119, 0]], brass);
      break;
    case "dawn":
      ring(0, 162, 19, 4);
      pair([[0, 145, 5], [17, 151, 6], [29, 168, 0]], edge, brass);
      blade([[0, 144, 7], [0, 180, 10], [0, 215, 0]]);
      break;
    case "dusk":
      blade([[0, 144, 6], [18, 166, 9], [13, 188, 12], [-9, 202, 10], [-34, 202, 6], [-48, 193, 0]], light, iron);
      jewel(-10, 172, 8, 13);
      break;
    case "stone":
      shaft(144, 188, 9, brass);
      for (const x of [-1, 1]) {
        blade([[0, 166, 10], [14 * x, 166, 12], [21 * x, 166, 17], [26 * x, 166, 0]], brass, metal);
        shaft(150, 182, 7, metal, x * 22);
        shaft(160, 172, 8, brass, x * 22);
      }
      jewel(0, 184, 10, 18, brass);
      break;
    case "echo":
      pair([[0, 144, 6], [15, 164, 8], [16, 185, 9], [10, 213, 0]]);
      jewel(0, 173, 5, 12);
      break;
    case "void":
      blade([[0, 143, 6], [1, 176, 9], [13, 204, 0]], light, iron);
      blade([[29, 165, 0], [0, 176, 9], [-28, 174, 12], [-44, 158, 8], [-51, 129, 0]], light, iron);
      ring(0, 172, 14, 3);
      break;
  }
  jewel(0, 151, 9, 13, light);
}

function bow(affix, { shaft, ring, blade, jewel, brass, light, metal, edge }) {
  shaft(-13, 13, 4.8, leather, 10);
  for (const side of [-1, 1]) {
    const limb = (stations, ...colors) =>
      blade(stations.map(([x, y, width, angle]) => [x, side * y, width, angle]), ...colors);
    shaft(12 * side - 2, 12 * side + 2, 5.5, brass, 10);
    limb([[10, 11, 4], [8, 25, 6], [-1, 39, 5], [-15, 48, 3]], light, metal, brass);
    jewel(-15, side * 48, 4, 5, brass);
    switch (affix) {
      case "cinder":
        limb([[7, 18, 3], [15, 30, 5], [10, 42, 4], [14, 56, 0]]);
        limb([[-15, 48, 3], [-3, 53, 5], [-5, 66, 0]]);
        break;
      case "gale":
        limb([[9, 18, 4], [16, 37, 5], [14, 50, 4], [2, 62, 0]]);
        limb([[-14, 48, 2], [-5, 47, 4], [6, 53, 0]], brass);
        break;
      case "storm":
        limb([[7, 16, 3], [20, 37, 5, 0], [13, 38, 5, 0], [24, 58, 0]]);
        limb([[-15, 48, 3], [-9, 58, 4], [-16, 67, 0]]);
        break;
      case "rime":
        for (const i of [0, 1, 2]) limb([[9 - i * 7, 22 + i * 10, 3], [17 - i * 9, 35 + i * 11, 5], [22 - i * 11, 54 + i * 7, 0]]);
        break;
      case "thorn":
        for (const i of [0, 1, 2]) limb([[10 - i * 8, 25 + i * 10, 3], [17 - i * 7, 25 + i * 10, 4], [25 - i * 6, 18 + i * 10, 0]], brass);
        limb([[-15, 48, 4], [-11, 58, 6], [0, 66, 0]]);
        break;
      case "dawn":
        ring(12, side * 35, 11, 2);
        jewel(12, side * 35, 6, 6);
        for (const [x, y] of [[28, 27], [31, 41], [19, 54]])
          limb([[(12 + x) / 2, (35 + y) / 2, 3], [x, y, 0]], edge, brass);
        limb([[-15, 48, 3], [-10, 63, 0]], edge, brass);
        break;
      case "dusk":
        limb([[-15, 48, 3], [2, 53, 6], [17, 47, 6], [25, 28, 0]], light, iron);
        jewel(10, 39 * side, 4);
        break;
      case "stone":
        shaft(31 * side - 9, 31 * side + 9, 7, metal, 11);
        shaft(31 * side - 3, 31 * side + 3, 8, brass, 11);
        limb([[-15, 48, 4], [-8, 55, 8], [4, 60, 0]], brass);
        break;
      case "echo":
        limb([[9, 14, 3], [21, 31, 4], [17, 46, 4], [6, 57, 3], [-15, 48, 2]]);
        jewel(9, side * 42, 4);
        break;
      case "void":
        ring(17, 34 * side, 10, 2, metal);
        ring(17, 34 * side, 7, 1, light);
        jewel(17, 34 * side, 5, 5, iron);
        limb([[-15, 47, 3], [-9, 57, 5], [8, 59, 0]], light, iron);
        break;
    }
  }
}

// Each wielder owns the moving string and nocked arrow. The nocks stay at
// the same locations as the starting bow for rangerBowPose's draw solver.
function stringBow(weapon, { materials, makeBox, makeCylinder }) {
  const upper = makeBox(.012, 1, .012, materials.bone, 0, .24, .15);
  const lower = makeBox(.012, 1, .012, materials.bone, 0, -.24, .15);
  upper.scale.y = lower.scale.y = .48;
  const arrow = new THREE.Group();
  arrow.add(
    makeCylinder(.014, .018, .88, 6, materials.wood, 0, .44, 0),
    makeCylinder(0, .068, .176, 4, materials.steel, 0, .935, 0),
    makeBox(.026, .148, .085, materials.bone, 0, .122, 0)
  );
  arrow.visible = false;
  weapon.add(upper, lower, arrow);
  const center = new THREE.Vector3(0, 0, .15);
  weapon.userData.bowString = { upper, lower, center, drawAmount: 0, arrow, gripOptions: { side: 1, point: center } };
}

const builders = { knight: sword, wizard: staff, sentinel: polearm, ranger: bow };

export function buildMarketWeapon(character, affix, helpers) {
  const id = character + "_" + affix;
  if (!models.has(id)) {
    const f = forge(affix);
    builders[character](affix, f);
    models.set(id, f.finish());
  }
  const weapon = new THREE.Group();
  weapon.name = id;
  const [body, inlay] = models.get(id);
  const frame = new THREE.Mesh(body, steel);
  const glow = new THREE.Mesh(inlay, enamel);
  frame.castShadow = frame.receiveShadow = true;
  for (const mesh of [frame, glow]) {
    if (character === "knight" || character === "sentinel") mesh.rotation.x = -Math.PI / 2;
    if (character === "ranger") mesh.rotation.y = Math.PI / 2;
    weapon.add(mesh);
  }
  if (character === "ranger") stringBow(weapon, helpers);
  return weapon;
}
