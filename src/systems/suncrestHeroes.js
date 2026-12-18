// Shared by the player, party members, and character portraits. Faces look down -Z.
// Materials keep the world's cloth and metal maps, but use an opaque, flat-cut finish.
import { apparelDefs } from "../content/rpg.js";
import * as THREE from "../vendor/three-0.160.0.module.min.js";

// Neutral heights above the feet, shared by the face meshes and sight line.
export const EYE_HEIGHT = 2.125;
export const KNIGHT_VISOR_HEIGHT = 2.17;

const finishes = new WeakMap();

function dye(base, hex) {
  if (!finishes.has(base)) finishes.set(base, new Map());
  const swatches = finishes.get(base);
  if (!swatches.has(hex)) {
    const m = base.clone();
    m.flatShading = true;
    m.color.setHex(hex);
    m.metalness = Math.min(m.metalness, 0.26);
    swatches.set(hex, m);
  }
  return swatches.get(hex);
}

// A cut-out with a narrow burnished bevel. Reuse the same dies on hats,
// cloaks, shields and the equipment held in either hand.
export function crestRelief(cache, points, paint, depth = 0.028) {
  const geometry = cache("suncrest-die", [depth, ...points.flat()], () => {
    const outline = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    const bevel = Math.min(0.009, depth * 0.25);
    return new THREE.ExtrudeGeometry(outline, {
      depth, bevelEnabled: true, bevelSegments: 1, bevelSize: bevel, bevelThickness: bevel
    }).translate(0, 0, -depth / 2);
  });
  const piece = new THREE.Mesh(geometry, paint);
  piece.castShadow = piece.receiveShadow = true;
  return piece;
}

const sun = Array.from({ length: 16 }, (_, i) => {
  const r = i % 2 ? 0.36 : i % 4 ? 0.76 : 1;
  return [Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r];
});

// Each vertex row shares the same fold pattern. The central panel stays
// planar so the insignia stays embroidered against it when the cape swings.
function cutMantle(height, width, color, hem) {
  const vertices = [], uv = [], colors = [], flutter = [];
  const folds = [-1, -0.93, -0.85, -0.72, -0.58, 0.58, 0.72, 0.85, 0.93, 1];
  const pleat = [-0.2, -0.18, -0.15, 0.03, 0, 0, 0.03, -0.15, -0.18, -0.2];
  const rows = [0, 0.8, 0.855, 0.895, 0.94, 1];
  const ink = new THREE.Color(0x19263c);
  const field = new THREE.Color(color), thread = new THREE.Color(hem);
  function corner(i, j, pigment) {
    const t = rows[j], x = folds[i];
    const y = -height * t + Math.max(t - 0.8, 0) * Math.abs(x) ** 2;
    vertices.push(x * (0.415 + (width - 0.415) * t), y, pleat[i] - 0.37 * y / height);
    // Keep the badge panel rigid. The hand-cut hem lifts from one corner
    // to the other, independently per mesh even with a shared cloth geometry.
    const hemWeight = Math.max(0, t - 0.8) * (0.64 + x * 0.72);
    flutter.push(0, 0.32 * hemWeight, hemWeight);
    uv.push((x + 1) / 2, 1 - t);
    colors.push(pigment.r, pigment.g, pigment.b);
  }
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < folds.length - 1; i++) {
      const edge = Math.min(i, folds.length - i - 2);
      const shade = j === 4 || edge === 0 ? ink : j === 2 || edge === 1 ? thread : field;
      corner(i, j, shade); corner(i, j + 1, shade); corner(i + 1, j, shade);
      corner(i, j + 1, shade); corner(i + 1, j + 1, shade); corner(i + 1, j, shade);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.morphTargetsRelative = true;
  geometry.morphAttributes.position = [new THREE.Float32BufferAttribute(flutter, 3)];
  geometry.computeVertexNormals();
  return geometry;
}

const heraldry = {
  knight:   { field: 0x345074, lining: 0xd7331d, border: 0xffce65, length: 1.43, width: 0.69 },
  wizard:   { field: 0x32306b, lining: 0x534695, border: 0x92f1e1, length: 1.47, width: 0.55 },
  ranger:   { field: 0x104339, lining: 0x1b7863, border: 0xaddd81, length: 1.15, width: 0.64 },
  sentinel: { field: 0x243e52, lining: 0xea951f, border: 0xffedbf, length: 0.98, width: 0.6 }
};

const liveries = {
  reed: { field:0x183435, lining:0x488175, metal:0x718c77, edge:0xffefc8, crest:true },
  kiln: { field:0x311e2a, lining:0x8f3221, metal:0x713e35, edge:0xffac45, crest:true },
  nautilus: { field:0x152847, lining:0x12608b, metal:0x447b99, edge:0x7dffe2, crest:true },
  antler: { field:0x414769, lining:0xc4dcf5, metal:0x827ca7, edge:0xffcf72, crest:true },
  pine: { field: 0x073637, lining: 0x136449, metal: 0x567a72, edge: 0xffd772 },
  rose: { field: 0x121b38, lining: 0xb31f48, metal: 0x575476, edge: 0xffbb97 },
  star: { field: 0x16143d, lining: 0x302777, metal: 0x91a9d7, edge: 0xd2efff }
};

export function sculptHero(root, character, palette, { materials, cachedPrimitiveGeometry: cache, makeCylinder, makeBox }) {
  const knight = character === "knight", wizard = character === "wizard";
  const sentinel = character === "sentinel", ranger = character === "ranger";
  const spec = heraldry[character];
  const border = typeof palette?.trim === "number" ? palette.trim : spec.border;
  const field = dye(materials.cloth, spec.field);
  const cape = dye(materials.cloth, spec.lining);
  const trim = dye(materials.gold, border);
  const gold = dye(materials.gold, 0xffbd4f);
  const ink = dye(materials.iron, 0x142336);
  const steel = dye(materials.steel, 0x88a6ba);
  const ivory = dye(materials.bone, 0xffedc2);
  const hide = dye(materials.leather, 0x995025);
  const shoe = dye(materials.darkLeather, 0x3c2531);
  const skin = dye(materials.skin, wizard ? 0xeab588 : ranger ? 0xd48553 : 0xaf6240);
  const coat = knight ? steel : sentinel ? cape : field;
  const hood = dye(materials.rangerHood, 0x1f7158);
  const jewel = dye(materials.gold, typeof palette?.glow === "number" ? palette.glow : 0x4fddd3);

  function put(parent, mesh, x = 0, y = 0, z = 0) {
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function facet(parent, material, x, y, z, width, height, depth) {
    const gem = new THREE.Mesh(cache("suncrest-facet", [], () => new THREE.OctahedronGeometry(1)), material);
    gem.castShadow = gem.receiveShadow = true;
    gem.scale.set(width, height, depth);
    return put(parent, gem, x, y, z);
  }
  function band(parent, paint, y, top, bottom, height, depth = 1, x = 0, z = 0) {
    const ring = makeCylinder(top, bottom, height, 10, paint, x, y, z);
    ring.scale.z = depth;
    parent.add(ring);
    return ring;
  }
  function badge(parent, paint, x, y, z, radius) {
    const star = put(parent, crestRelief(cache, sun, paint, 0.016), x, y, z);
    star.scale.set(radius, radius * 1.16, 1);
    facet(parent, ink, x, y, z, radius * 0.21, radius * 0.3, 0.036);
  }

  // Each joint carries an inverse offset so that hand targets, equipment and
  // secondaries can all use the same authored coordinates as the standing pose.
  function joint(parent, y) {
    const pivot = put(parent, new THREE.Group(), 0, y);
    const space = put(pivot, new THREE.Group(), 0, -y);
    return { pivot, space };
  }
  const { pivot: turn, space: hips } = joint(root, 1.26);
  const { pivot: waist, space: group } = joint(hips, 0.96);
  const { pivot: neck, space: face } = joint(group, 1.88);
  const { pivot: belt, space: skirt } = joint(hips, 1.01);
  const motion = { turn, waist, neck, belt, upper: group, phase: 0, gait: 0, guard: 0, lean: 0 };
  const mantle = put(group, new THREE.Group(), 0, 1.84, 0.437);
  root.userData.mantle = motion.mantle = mantle;
  const textile = materials.cloth.clone();
  textile.color.setHex(0xffffff);
  textile.vertexColors = true;
  textile.side = THREE.DoubleSide;
  function mantleCut(lining, edge) {
    return cache("suncrest-mantle", [spec.length, spec.width, lining, edge],
      () => cutMantle(spec.length, spec.width, lining, edge));
  }
  const drape = new THREE.Mesh(mantleCut(spec.lining, border), textile);
  drape.castShadow = drape.receiveShadow = true;
  motion.drape = drape;
  mantle.add(drape);
  const embroidery = put(mantle, new THREE.Group(), 0, -0.47 * spec.length, 0.19);
  embroidery.rotation.x = -Math.atan(0.37 / spec.length);
  if (ranger) {
    for (const y of [-0.28, -0.12, 0.04]) facet(embroidery, trim, -0.16, y, 0, 0.054, 0.084, 0.02);
  } else {
    badge(embroidery, sentinel ? field : trim, 0, 0, 0, 0.23);
    if (spec.length > 1.3) facet(embroidery, trim, 0, -0.37, 0, 0.04, 0.085, 0.025);
  }

  // Keep the torso material unique. The damage flash is per actor.
  const body = band(group, coat.clone(), 1.36, knight ? 0.52 : 0.49, 0.36, 0.729, 0.77);
  band(skirt, field, 0.8, 0.38, wizard ? 0.53 : 0.48, wizard ? 0.91 : 0.5, 0.78);
  band(skirt, knight ? ink : trim, wizard ? 0.38 : 0.59, wizard ? 0.53 : 0.48, wizard ? 0.54 : 0.49, 0.062, 0.79);
  band(group, shoe, 1.01, 0.43, 0.44, 0.135, 0.84);
  facet(group, gold, 0, 1.01, -0.377, 0.145, 0.12, 0.05);
  if (knight || sentinel) {
    const tabard = put(skirt, crestRelief(cache,
      [[-0.234, 0.34], [0.234, 0.34], [0.213, -0.21], [0, -0.39], [-0.213, -0.21]], sentinel ? cape : field), 0, 0.68, -0.383);
    tabard.rotation.x = 0.088;
    facet(skirt, trim, 0, 0.65, -0.421, 0.077, 0.2, 0.029);
    band(group, steel, 1.46, 0.523, 0.435, 0.48, 0.84);
    band(group, ink, 1.2, 0.442, 0.431, 0.066, 0.86);
    const breastplate = put(group, new THREE.Group(), 0, 1.41, -0.403);
    breastplate.rotation.x = -0.155;
    badge(breastplate, ink, 0, 0, 0, 0.165);
  } else {
    const baldric = makeBox(0.104, 0.806, 0.053, hide, -0.028, 1.35, -0.335);
    baldric.rotation.set(-0.13, 0, -0.77);
    group.add(baldric);
    const pouch = put(group, new THREE.Group(), -0.31, 0.9, -0.264);
    pouch.rotation.y = 0.57;
    pouch.add(makeBox(0.245, 0.21, 0.128, hide, 0, 0, 0));
    pouch.add(makeBox(0.259, 0.098, 0.16, shoe, 0, 0.076, 0));
    facet(pouch, gold, 0, 0.021, -0.084, 0.036, 0.045, 0.012);
    if (wizard) {
      const stole = put(skirt, crestRelief(cache,
        [[-0.098, 0.27], [0.098, 0.27], [0.12, -0.2], [0, -0.34], [-0.12, -0.2]], cape), 0, 0.698, -0.384);
      stole.rotation.x = 0.15;
      facet(stole, trim, 0, -0.074, -0.031, 0.034, 0.095, 0.023);
    }
  }
  const collar = wizard ? cape : ranger ? hood : knight ? cape : field;
  band(group, ink, 1.671, 0.53, 0.63, 0.083, 0.701, 0, -0.048);
  band(group, collar, 1.787, 0.333, 0.638, 0.212, 0.701, 0, -0.048);
  band(group, trim, 1.677, 0.61, 0.642, 0.04, 0.701, 0, -0.048);
  band(group, collar, 1.775, 0.357, 0.5, 0.169, 0.49, 0, 0.258);
  facet(group, gold, 0, 1.738, -0.457, 0.096, 0.136, 0.055);
  facet(group, jewel, 0, 1.738, -0.507, 0.045, 0.068, 0.033);

  const boots = [];
  function leg(side) {
    const limb = put(hips, new THREE.Group(), side * 0.208, 0.7, 0);
    const thigh = band(limb, ink, -0.217, 0.135, 0.133, 0.434);
    const knee = put(limb, new THREE.Group(), 0, -0.367, 0);
    knee.rotation.order = "ZYX";
    const shank = band(knee, shoe, -0.115, 0.132, 0.113, 0.29);
    const cuff = band(knee, knight || sentinel ? steel : hide, 0, 0.157, 0.139, 0.134);
    const ankle = put(knee, new THREE.Group(), 0, -0.243);
    limb.userData.ankle = ankle;
    band(ankle, ink, -0.063, 0.155, 0.155, 0.054, 1.425, 0, -0.06);
    const toe = band(ankle, shoe, 0.025, 0.128, 0.16, 0.127, 1.36, 0, -0.056);
    boots.push({ shank, cuff, toe });
    limb.userData.rideRig = { thigh, knee, side };
    return limb;
  }
  function arm(side) {
    const limb = put(group, new THREE.Group(), side * (ranger ? 0.55 : 0.58), ranger ? 1.7 : 1.72, 0);
    const upperLength = ranger ? 0.38 : 0.4, lowerLength = wizard ? 0.38 : 0.4;
    const upper = band(limb, coat, -upperLength / 2, 0.139, 0.112, upperLength);
    const elbow = band(limb, ink, -upperLength, 0.125, 0.128, 0.128);
    const forearm = band(limb, knight ? steel : wizard ? cape : hide, -upperLength - lowerLength / 2, 0.131, wizard ? 0.168 : 0.11, lowerLength);
    const cuff = band(limb, gold, -upperLength - lowerLength + 0.115, wizard ? 0.171 : 0.126, wizard ? 0.175 : 0.122, 0.062);
    const hand = band(limb, knight ? ink : shoe, -upperLength - lowerLength, 0.119, 0.104, 0.19);
    limb.userData.gripRig = { upper, elbow, forearm, cuff, hand, upperLength, lowerLength };
    const cap = put(group, new THREE.Group(), side * 0.56, 1.765, 0);
    cap.rotation.z = -side * 0.39;
    if (knight || sentinel) {
      band(cap, ink, -0.116, 0.255, 0.267, 0.12);
      band(cap, steel, 0.022, 0.156, 0.284, 0.21);
      band(cap, gold, -0.082, 0.275, 0.291, 0.049);
    } else {
      band(cap, collar, -0.05, 0.138, 0.22, 0.21);
      band(cap, trim, -0.15, 0.219, 0.229, 0.04);
    }
    return limb;
  }
  const leftLeg = leg(-1), rightLeg = leg(1), leftArm = arm(-1), rightArm = arm(1);

  let shieldPivot = null, quiver = null, hoodShell = null;
  if (knight) {
    // The uninterrupted black slit, swept plume, and long heater silhouette
    // should also read when the hero is an ally across the courtyard.
    band(face, ink, 2.13, 0.342, 0.282, 0.6, 1.035);
    band(face, field, 2.007, 0.347, 0.295, 0.271, 1.066);
    band(face, steel, 1.912, 0.324, 0.303, 0.055, 1.06);
    band(face, field, 2.331, 0.28, 0.371, 0.207, 1.04);
    band(face, gold, 2.236, 0.374, 0.38, 0.052, 1.04);
    band(face, steel, 2.464, 0.115, 0.291, 0.104, 1.04);
    band(face, gold, 2.543, 0.091, 0.126, 0.105);
    const nose = put(face, crestRelief(cache,
      [[0, 0.211], [0.066, 0.066], [0.032, -0.018], [0.042, -0.163], [0, -0.242], [-0.042, -0.163], [-0.032, -0.018], [-0.066, 0.066]], gold), 0, 2.182, -0.39);
    nose.rotation.x = -0.1;
    for (const side of [-1, 1]) {
      facet(face, materials.fireCore, side * 0.121, KNIGHT_VISOR_HEIGHT, -0.325, 0.076, 0.018, 0.03);
      const vent = makeBox(0.023, 0.102, 0.024, ink, side * 0.127, 2.018, -0.309);
      vent.rotation.set(-0.15, -side * 0.32, side * 0.19);
      face.add(vent);
    }
    const plume = put(face, crestRelief(cache, [
      [-0.085, 0.037], [-0.144, 0.214], [-0.052, 0.381], [0.15, 0.457], [0.45, 0.401],
      [0.676, 0.175], [0.744, -0.07], [0.579, 0.05], [0.617, -0.109], [0.361, 0.101],
      [0.39, 0.009], [0.15, 0.158], [0.081, 0.016]
    ], cape, 0.13), 0, 2.55, 0.025);
    motion.plume = plume;
    plume.rotation.set(0, -Math.PI / 2, 0);
    const fringe = put(plume, crestRelief(cache,
      [[-0.077, 0.234], [0.129, 0.405], [0.42, 0.351], [0.6, 0.2], [0.259, 0.313]], gold, 0.012), 0, 0, 0.078);
    const other = fringe.clone();
    other.position.z *= -1;
    plume.add(other);

    shieldPivot = put(group, new THREE.Group(), -0.65, 1.32, -0.08);
    shieldPivot.rotation.set(0.1, 0.38, 0);
    const heater = [[0, 0.515], [0.459, 0.386], [0.43, -0.09], [0.304, -0.357], [0, -0.63], [-0.304, -0.357], [-0.43, -0.09], [-0.459, 0.386]];
    put(shieldPivot, crestRelief(cache, heater, ink, 0.11), 0, 0, -0.141);
    put(shieldPivot, crestRelief(cache, heater, hide), 0, 0, -0.073).scale.set(0.917, 0.917, 1);
    shieldPivot.add(makeBox(0.12, 0.696, 0.084, shoe, 0, -0.024, -0.011));
    for (const side of [-1, 1]) {
      shieldPivot.add(makeBox(0.652, 0.082, 0.033, shoe, 0, side * 0.22, -0.042));
      facet(shieldPivot, gold, 0, side * 0.221, 0.036, 0.066, 0.073, 0.023);
    }
    put(shieldPivot, crestRelief(cache, heater, gold), 0, 0, -0.214).scale.set(0.965, 0.967, 1);
    put(shieldPivot, crestRelief(cache, heater, field), 0, 0, -0.244).scale.set(0.833, 0.85, 1);
    const rim = new THREE.Mesh(cache("suncrest-boss", [], () => new THREE.TorusGeometry(0.174, 0.014, 5, 20)), trim);
    put(shieldPivot, rim, 0, 0, -0.274);
    badge(shieldPivot, ivory, 0, 0, -0.289, 0.298);
    facet(shieldPivot, cape, 0, 0, -0.335, 0.059, 0.081, 0.041);
  } else {
    const head = new THREE.Mesh(cache("suncrest-face", [], () => new THREE.SphereGeometry(0.3, 12, 8)), skin);
    head.castShadow = head.receiveShadow = true;
    put(face, head, 0, 2.107, 0);
    const hair = wizard ? ivory : ranger ? dye(materials.leather, 0x963419) : shoe;
    if (!ranger) {
      const nape = new THREE.Mesh(cache("suncrest-nape", [], () =>
        new THREE.SphereGeometry(0.333, 10, 5, -0.28, Math.PI + 0.56, 0.72, 1.68)), hair);
      nape.castShadow = nape.receiveShadow = true;
      put(face, nape, 0, 2.087, 0.006);
      if (wizard) {
        for (const side of [-1, 0, 1]) {
          const lock = facet(face, ivory, side * 0.141, 1.98, side ? 0.244 : 0.289, 0.114, side ? 0.165 : 0.204, 0.087);
          lock.rotation.z = side * 0.24;
        }
      }
    }
    for (const side of [-1, 1]) {
      facet(face, ink, side * 0.106, EYE_HEIGHT, -0.28, 0.047, 0.054, 0.024);
      facet(face, wizard ? materials.lightningCore : ivory, side * 0.097, 2.137, -0.303, 0.013, 0.014, 0.008);
      const brow = facet(face, hair, side * 0.116, 2.196, -0.267, 0.094, wizard ? 0.036 : 0.019, 0.035);
      brow.rotation.set(0, -side * 0.3, side * 0.15);
    }
    facet(face, skin, 0, 2.054, -0.289, 0.054, 0.08, 0.068);
    facet(face, shoe, 0, 1.982, -0.276, 0.062, 0.015, 0.017);
    if (wizard) {
      const beard = put(face, new THREE.Group(), 0, 1.965, -0.241);
      beard.rotation.x = 0.569;
      band(beard, ivory, -0.124, 0.237, 0.153, 0.275, 0.571);
      band(beard, ivory, -0.353, 0.157, 0.008, 0.216, 0.656);
      for (const side of [-1, 1]) {
        const moustache = facet(face, ivory, side * 0.107, 1.979, -0.343, 0.147, 0.063, 0.07);
        moustache.rotation.z = -side * 0.36;
        facet(face, ivory, side * 0.247, 2.003, -0.063, 0.084, 0.269, 0.123);
      }
      const hat = put(face, new THREE.Group(), 0, 2.313, 0);
      motion.hat = hat;
      hat.rotation.z = 0.055;
      band(hat, ink, -0.036, 0.673, 0.658, 0.044, 0.94);
      band(hat, gold, -0.002, 0.648, 0.675, 0.03, 0.94);
      band(hat, field, 0.065, 0.315, 0.662, 0.115, 0.94);
      band(hat, field, 0.228, 0.253, 0.372, 0.32);
      band(hat, cape, 0.167, 0.333, 0.359, 0.101);
      band(hat, gold, 0.12, 0.36, 0.374, 0.04);
      band(hat, field, 0.491, 0.149, 0.267, 0.314, 1, -0.037).rotation.z = 0.272;
      band(hat, field, 0.681, 0.065, 0.17, 0.282, 1, -0.181).rotation.z = 0.974;
      band(hat, field, 0.729, 0.012, 0.078, 0.246, 1, -0.393).rotation.z = 1.798;
      facet(hat, gold, -0.508, 0.694, 0, 0.037, 0.068, 0.037);
      facet(hat, gold, 0, 0.183, -0.348, 0.091, 0.126, 0.055);
      facet(hat, jewel, 0, 0.184, -0.382, 0.054, 0.081, 0.047);
    } else if (ranger) {
      hoodShell = hood.clone();
      hoodShell.side = THREE.DoubleSide;
      const shell = new THREE.Mesh(cache("suncrest-open-hood", [], () =>
        new THREE.SphereGeometry(0.397, 12, 8, -Math.PI / 4, Math.PI * 1.5, 0, Math.PI * 0.86)), hoodShell);
      shell.castShadow = shell.receiveShadow = true;
      put(face, shell, 0, 2.12, 0.018);
      put(face, crestRelief(cache, [
        [-0.27, 0.064], [-0.198, 0.274], [0, 0.381], [0.198, 0.274], [0.27, 0.064],
        [0.156, 0.226], [0, 0.277], [-0.156, 0.226]
      ], hood, 0.168), 0, 2.104, -0.165);
      const piping = new THREE.Mesh(cache("suncrest-piping", [], () =>
        new THREE.TorusGeometry(0.292, 0.024, 5, 12, Math.PI * 1.24)), trim);
      put(face, piping, 0, 2.107, -0.263).rotation.z = -Math.PI * 0.12;
      for (const side of [-1, 1]) facet(face, hair, side * 0.228, 2.078, -0.213, 0.061, 0.249, 0.066);
      band(face, hood, 1.866, 0.312, 0.431, 0.134, 0.92);
      const feather = put(face, crestRelief(cache,
        [[0, 0], [-0.07, 0.203], [0.021, 0.29], [0.039, 0.224], [0.138, 0.349], [0.11, 0.108]], hair), 0.29, 2.253, -0.145);
      motion.feather = feather;
      feather.rotation.y = -0.575;
      facet(face, gold, 0.303, 2.253, -0.155, 0.053, 0.071, 0.053);
      quiver = put(mantle, new THREE.Group(), 0.193, -0.287, 0.227);
      quiver.rotation.z = -0.527;
      band(quiver, hide, -0.035, 0.157, 0.118, 0.831);
      band(quiver, shoe, 0.348, 0.169, 0.167, 0.128);
      band(quiver, gold, 0.408, 0.172, 0.171, 0.046);
      band(quiver, gold, -0.409, 0.129, 0.125, 0.062);
      for (let index = -1; index <= 1; index++) {
        const arrow = put(quiver, new THREE.Group(), index * 0.076, 0.399, index * 0.051);
        arrow.rotation.z = -index * 0.122;
        const high = index ? 0.394 : 0.471;
        band(arrow, shoe, high / 2, 0.016, 0.016, high);
        facet(arrow, ivory, 0, high - 0.025, 0, 0.054, 0.115, 0.046);
      }
    } else {
      // The civic guard wears a broad stepped kettle helm and saffron neck wrap.
      band(face, ink, 2.245, 0.506, 0.524, 0.044);
      band(face, gold, 2.27, 0.478, 0.535, 0.038);
      band(face, steel, 2.325, 0.321, 0.502, 0.091);
      band(face, field, 2.428, 0.215, 0.349, 0.21);
      band(face, gold, 2.399, 0.276, 0.304, 0.061);
      band(face, steel, 2.551, 0.092, 0.221, 0.06);
      facet(face, gold, 0, 2.586, 0, 0.084, 0.118, 0.084);
      facet(face, shoe, 0, 1.917, -0.244, 0.164, 0.106, 0.064);
      band(face, cape, 1.845, 0.33, 0.401, 0.115, 0.899);
      for (const side of [-1, 1]) {
        const cheek = facet(face, field, side * 0.269, 2.084, -0.083, 0.081, 0.236, 0.188);
        cheek.rotation.y = 0.32 * side;
      }
    }
  }
  // Collect the uniform before weapons and effects join the rig. Swap
  // shared swatches by reference so dressing one hero cannot dye an ally.
  const paints = new Map([
    [field, [materials.cloth, "field"]], [cape, [materials.cloth, "lining"]],
    [hood, [materials.rangerHood, "lining"]], [steel, [materials.steel, "metal"]],
    [gold, [materials.gold, "edge"]], [trim, [materials.gold, "trim"]]
  ]);
  const uniform = [];
  turn.traverse(mesh => {
    // The Sentinel's dark crest needs light thread on a darker cape.
    const pigment = mesh.parent === embroidery && mesh.material === field ? trim : mesh.material;
    const paint = paints.get(pigment);
    if (paint) uniform.push({ mesh, plain: mesh.material, base: paint[0], role: paint[1] });
  });

  // The silk runs over the belt and is knotted across the shoulder. Keep
  // both tails on the rigid part of the mantle, clear of its moving hem.
  function tieSash() {
    const silk = dye(materials.cloth, 0x30bb79);
    const braid = dye(materials.gold, 0xffed99);
    const wrap = put(group, new THREE.Group(), 0, 1.01);
    band(wrap, silk, 0, 0.455, 0.466, 0.156, 0.86);
    band(wrap, braid, 0.057, 0.461, 0.465, 0.022, 0.865);
    const knot = put(wrap, new THREE.Group(), 0.286, -0.042, -0.317);
    knot.rotation.y = -0.43;
    facet(knot, braid, 0, 0, -0.027, 0.104, 0.112, 0.077);
    put(knot, crestRelief(cache, [[-0.074,0], [0.074,0], [0.135,-0.395],
      [0.038,-0.341], [-0.035,-0.449]], silk), 0, 0, -0.039).rotation.x = 0.2;
    const ribbon = put(embroidery, new THREE.Group(), ranger ? -0.31 : -0.249, 0.15);
    put(ribbon, crestRelief(cache, [[0.066,0.255], [0.188,0.255], [0.041,0],
      [-0.032,-0.358], [-0.097,-0.276], [-0.16,-0.331], [-0.069,0]], silk, 0.018));
    facet(ribbon, braid, -0.014, 0.018, 0.028, 0.104, 0.116, 0.043);
    facet(ribbon, silk, -0.014, 0.018, 0.061, 0.042, 0.063, 0.028);
    return [wrap, ribbon];
  }
  function forgeBracer(arm) {
    // The grip solver stretches and turns the forearm on each stroke.
    const guard = put(arm.userData.gripRig.forearm, new THREE.Group());
    const copper = dye(materials.steel, 0xd56932);
    const rim = dye(materials.gold, 0xffbf62);
    const wrist = wizard ? 0.184 : 0.139;
    band(guard, copper, 0, 0.158, wrist, 0.284);
    band(guard, rim, 0.124, 0.17, 0.17, 0.039);
    band(guard, rim, -0.121, wrist + 0.012, wrist + 0.012, 0.041);
    facet(guard, rim, 0, 0, (0.158 + wrist) / 2, 0.076, 0.104, 0.035);
    return guard;
  }

  const originalStitches = embroidery.children.slice();
  function insignia(id) {
    // Leave the diagonal strip under the ranger’s quiver unstitched.
    const panel = put(embroidery,new THREE.Group(),ranger ? -.192 : 0,ranger ? .075 : 0,.03);
    if (ranger) panel.scale.set(.65,.76,1);
    const thread = dye(materials.gold,liveries[id].edge);
    const stitch = (outline,cloth=thread,z=0) => put(panel,crestRelief(cache,outline,cloth,.012),0,0,z);
    if (id==="reed") {
      stitch([[-.21,-.16],[-.02,.065],[-.085,.184],[-.025,.27],[.19,.21],[.01,.19],
        [.084,.042],[.22,.072],[.06,-.072],[.026,-.24],[-.013,-.1]]);
      facet(panel,ink,-.014,.231,.009,.018,.018,.013);
      stitch([[-.17,-.25],[-.11,.078],[-.112,-.15]],gold);
    } else if (id==="kiln") {
      stitch([[0,-.26],[-.19,-.11],[-.17,.095],[-.09,.023],[-.003,.283],[.18,.04],[.179,-.1]]);
      stitch([[0,-.177],[-.095,-.07],[.018,.094],[.085,-.066]],ink,.021);
      facet(panel,ivory,0,-.071,.043,.039,.068,.014);
    } else if (id==="nautilus") {
      stitch([[-.2,-.05],[-.147,.152],[.02,.24],[.191,.117],[.216,-.085],[.012,-.249],
        [-.031,-.188],[.149,-.053],[.131,.091],[.016,.163],[-.091,.105],[-.125,-.03],
        [-.039,-.097],[.053,-.03],[.026,.066],[.109,.016],[.104,-.055],[-.033,-.162]]);
      facet(panel,ivory,-.018,.012,.018,.045,.053,.025);
    } else {
      for (const side of [-1,1]) {
        stitch([[0,-.1],[.2,.08],[.23,.268],[.169,.107],[.097,.04],[.102,.189],[.044,.008],
          [0,-.017]].map(([x,y])=>[side*x,y]),ink);
      }
      facet(panel,ink,0,-.121,0,.102,.165,.025);
      facet(panel,thread,0,-.112,.021,.069,.104,.021);
    }
    return panel;
  }

  function accessory(id) {
    const ornament = put(group,new THREE.Group());
    if (id==="flaskbelt") {
      band(ornament,hide,1,.48,.49,.142,.879);
      for (const side of [-1,1]) {
        const bottle = put(ornament,new THREE.Group(),side*.36,.891,-.321);
        bottle.rotation.z = side*.21;
        band(bottle,gold,.101,.056,.064,.113);
        band(bottle,dye(materials.steel,0x23cda2),0,.098,.112,.156);
        band(bottle,brassRim,-.072,.118,.083,.043);
        facet(bottle,ivory,0,.006,-.095,.033,.052,.018);
      }
    } else if (id==="gorget") {
      band(ornament,brassRim,1.773,.374,.68,.235,.786,0,-.046);
      band(ornament,ink,1.67,.661,.69,.045,.8,0,-.045);
      for (const side of [-1,1]) {
        facet(ornament,ivory,side*.26,1.735,-.488,.079,.089,.051);
      }
      facet(ornament,brassRim,0,1.625,-.569,.162,.188,.063);
      facet(ornament,dye(materials.steel,0x017a88),0,1.625,-.621,.083,.112,.041);
    } else {
      for (const side of [-1,1]) {
        for (let i=0;i<3;i++) {
          facet(ornament,i===1 ? brassRim : ivory,side*(.595+.046*i),1.838-.097*i,.028,
            .102,.317-.022*i,.148).rotation.z = -side*(.79+.21*i);
        }
        facet(ornament,brassRim,side*.528,1.779,-.195,.136,.114,.087);
      }
    }
    return [ornament];
  }

  const brassRim = dye(materials.gold,0xf69a36);
  const badges = new Map(), accessories = new Map();
  const fittings = {
    sash:tieSash, bracers:()=>[forgeBracer(leftArm),forgeBracer(rightArm)],
    flaskbelt:()=>accessory("flaskbelt"), gorget:()=>accessory("gorget"), pinions:()=>accessory("pinions")
  };
  function dress() {
    const style = liveries[motion.skinId];
    const edge = typeof palette?.trim === "number" ? border : style?.edge ?? border;
    for (const { mesh, plain, base, role } of uniform) {
      mesh.material = style ? dye(base, role === "trim" ? edge : style[role]) : plain;
    }
    // These two finishes are actor-specific for hit flashes and back faces.
    if (style) body.material.color.setHex(knight ? style.metal : sentinel ? style.lining : style.field);
    else body.material.color.copy(coat.color);
    if (hoodShell) hoodShell.color.setHex(style?.lining ?? hood.color.getHex());

    const id = motion.apparelId;
    drape.geometry = mantleCut(id === "tide" ? 0x087fa9 : apparelDefs[id]?.cloth ?? style?.lining ?? spec.lining, apparelDefs[id]?.cloth ? 0xffcd68 : edge);
    for (const { shank, cuff, toe } of boots) {
      if (id === "sun") cuff.material = gold;
      else if (!knight && !sentinel) cuff.material = hide;
      shank.material = toe.material = id === "sun" ? dye(materials.leather, 0xde7830) : shoe;
    }
    for (const part of originalStitches) part.visible = !style?.crest;
    if (style?.crest && !badges.has(motion.skinId)) badges.set(motion.skinId,insignia(motion.skinId));
    for (const [key,part] of badges) part.visible = key === motion.skinId;
    if (fittings[id] && !accessories.has(id)) accessories.set(id,fittings[id]());
    for (const [key,parts] of accessories) for (const part of parts) part.visible = key === id;
  }
  motion.skinId = "";
  motion.apparelId = "";
  motion.wearSkin = id => {
    const next = typeof id === "string" && Object.hasOwn(liveries, id) ? id : "";
    if (motion.skinId === next) return;
    motion.skinId = next;
    dress();
  };
  motion.wearApparel = id => {
    const next = typeof id === "string" && Object.hasOwn(apparelDefs,id) ? id : "";
    if (motion.apparelId === next) return;
    motion.apparelId = next;
    dress();
  };
  return { motion, body, leftLeg, rightLeg, leftArm, rightArm, shieldPivot, quiver };
}


// One pose for the local rider and every online silhouette. Spread the knees
// around the saddlecloth, then counter-rotate the shin so toes face forward.
// Returning to zero ride restores the exact walking and standing geometry.
export function poseRiderLegs(actor, mounted, swing, ease) {
  if (!actor.leftLeg || !actor.rightLeg) return;
  for (const leg of [actor.leftLeg, actor.rightLeg]) {
    const { thigh, knee, side } = leg.userData.rideRig;
    const target = mounted ? 1 : 0;
    const seat = THREE.MathUtils.lerp(leg.userData.seat || 0, target, ease);
    const reach = 1 + seat * .58;
    leg.userData.seat = seat;
    leg.position.set(side * (.208 + .132 * seat), .7 + .065 * seat, .04 * seat);
    leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, mounted ? .66 : -side * swing, ease);
    leg.rotation.z = side * .979 * seat;
    thigh.position.y = -.217 * reach;
    thigh.scale.y = reach;
    knee.position.y = -.367 * reach;
    knee.rotation.z = -leg.rotation.z;
    knee.rotation.x = -.837 * seat;
    knee.scale.y = 1 + .239 * seat;
  }
}
