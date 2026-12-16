// Conversation prints use the same carving and dyes as the valley. Project
// the resting joints into a small independent depth buffer so even offscreen
// villagers can sit for a portrait without rendering or changing the scene.
import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";

const navy = "#0c1c34", ivory = "#ffebaf", gold = "#efaa42";
const tau = Math.PI * 2;
const light = new THREE.Vector3(-.77, .52, -.51).normalize();

// The sky, snowcaps and individual landmarks are cut in three inks. The
// landscape shows at the shoulders, leaving the face against a brass sun.
const regions = {
  meadow:   ["#307976", "#286064", "#123952"],
  mountain: ["#649896", "#3a607e", "#193353"],
  desert:   ["#c9592d", "#b8462c", "#442744"],
  city:     ["#4c6488", "#55567c", "#142749"],
  swamp:    ["#408472", "#346058", "#123943"],
  briar:    ["#41774d", "#35584b", "#123636"]
};

function backdrop(ctx, biome, random) {
  const [sky, stone, dark] = regions[biome] || regions.meadow;
  ctx.save();
  ctx.scale(ctx.canvas.width / 384, ctx.canvas.height / 384);
  function shape(ink, ...points) {
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.fill();
  }
  function disc(x, y, radius, ink) {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fill();
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 384, 384);
  ctx.save();
  ctx.translate(173, 185);
  for (let i = 0; i < 56; i++) {
    ctx.rotate(tau / 56);
    shape(i % 2 ? "#ffdf7840" : "#10213c38", 0, 0, 340, -14, 340, 12);
    shape("#ffe29e99", 85, 0, 190 + random() * 90, .3, 146, 2);
  }
  disc(0, 0, 160, navy);
  disc(0, 0, 157, gold);
  disc(0, 0, 154, navy);
  disc(0, 0, 148, ivory);
  for (let i = 0; i < 72; i++) {
    ctx.rotate(tau / 72);
    shape(gold, 50, 0, 147, -5, 147, 4);
    shape(ivory, 148, 0, i % 3 ? 152 : 157, -1, 150, 2);
  }
  ctx.restore();
  for (const [x, y, r] of [[35, 48, 14], [61, 23, 5], [339, 37, 12], [363, 57, 5]]) {
    shape(ivory, x, y-r, x+2, y-2, x+r*.7, y, x+2, y+2, x, y+r, x-2, y+2, x-r*.7, y, x-2, y-2);
  }

  // Vellum streaks in the sky and a small flock headed into the valley.
  for (let i = 0; i < 28; i++) {
    const x = random() * 454 - 70, y = 83 + random() * 101;
    shape("#ffebacaa", x, y, x+26, y-2, x+random()*90+48, y, x+29, y+2);
  }
  for (const [x, y, r] of [[315, 92, 11], [347, 79, 15], [354, 110, 7]]) {
    shape(navy, x-r, y-r*.22, x-3, y-1, x, y+1, x+4, y-4, x+r, y-6, x+4, y, x, y+6);
  }
  function peak(x, y, w, h) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w / 100, h / 100);
    shape(stone, -88, 110, -66, 71, -34, 47, -28, 29, 0, 0, 33, 30, 48, 57, 58, 61, 97, 110);
    shape(dark, -88, 110, -66, 71, -34, 47, -28, 29, 0, 0, -6, 32, 4, 54, -24, 52, -8, 75, -46, 68);
    shape(biome === "desert" ? gold : ivory, -39, 51, -28, 29, 0, 0, 33, 30, 48, 57,
      15, 29, 20, 48, 8, 39, 0, 17, -7, 37, -17, 33);
    for (let i = 0; i < 6; i++) {
      const a = 9 + i * 7;
      shape("#ffedb65c", a, 50+i*2, a+19, 84+i*2, a+4, 67+i*2);
    }
    ctx.restore();
  }
  const high = biome === "mountain";
  peak(21, high ? 89 : 142, 121, 156);
  peak(365, high ? 122 : 158, 125, 166);
  peak(316, high ? 106 : 139, 116, 137);
  shape(dark, 0, 235, 63, 250, 252, 278, 384, 202, 384, 384, 0, 384);
  function pine(x, y, h) {
    for (let i = 0; i < 4; i++) {
      const r = h * (.1 + .046 * i), b = y + h * .173 * i;
      shape(dark, x, b, x-r, b+h*.4, x-3, b+h*.35, x+r, b+h*.42);
      shape(stone, x, b+6, x+2, b+h*.25, x+r, b+h*.4);
    }
  }
  if (biome === "city") {
    for (const [x, y, r] of [[15, 139, 17], [51, 185, 19], [323, 169, 15], [359, 143, 18]]) {
      shape(dark, x-r, 274, x-r, y+44, x-r-6, y+41, x, y, x+r+7, y+41, x+r, y+44, x+r, 274);
      shape(gold, x, y, x+2, y-24, x+24, y-17, x+5, y-11, x+3, y+6);
      shape(stone, x-r+4, y+46, x+4, y+46, x+4, 230, x-r+4, 240);
      shape(ivory, x-6, y+69, x-6, y+56, x-3, y+52, x, y+56, x, y+69);
    }
  } else if (biome === "desert") {
    shape(gold, 0, 177, 48, 185, 154, 238, 304, 197, 384, 168, 384, 274, 0, 275);
    shape(stone, 0, 185, 108, 235, 294, 200, 384, 193, 384, 251, 0, 276);
    for (const [x, y] of [[18, 167], [349, 146], [376, 176]]) {
      shape(dark, x, y, x+4, y, x-4, 266, x-14, 260);
      for (let i = -3; i <= 3; i++) {
        shape(dark, x, y+6, x+i*9, y-21+Math.abs(i)*5, x+i*14, y-22+i*i*4);
      }
    }
  } else {
    for (const [x,y,h] of [[5,187,96],[31,204,113],[58,177,123],[314,202,112],[371,185,100]]) pine(x,y,h);
    if (biome === "meadow") {
      shape(navy, 323, 241, 333, 170, 346, 153, 358, 170, 365, 244);
      shape(ivory, 331, 231, 338, 178, 347, 179, 349, 228);
      ctx.save();
      ctx.translate(345, 171);
      ctx.rotate(.48);
      for (let i = 0; i < 4; i++) {
        shape(navy, -2, 2, -3, -48, 12, -48, 6, -13);
        shape(ivory, 0, -11, 0, -45, 9, -45, 5, -15);
        ctx.rotate(Math.PI/2);
      }
      disc(0, 0, 5, gold);
      ctx.restore();
    }
    if (biome === "swamp" || biome === "briar") {
      for (const x of [8,32,53,318,347,372]) {
        const y = 155 + random()*48;
        shape(dark, x-5, 306, x, y, x+3, 304, x-21, y+17, x-6, y+68, x+11, y+20);
        if (biome === "swamp") shape(gold, x, y-24, x+4, y-8, x, y+9, x-4, y-11);
        else {
          disc(x, y, 10, "#b73326");
          disc(x+2, y, 5, gold);
        }
      }
    }
  }
  ctx.restore();
}

// Pose in local space. Treat blinking eyes, waved hands and the quest sign
// separately from the fixed carving. A portrait never edits a live joint.
function sitting(npc, size, random) {
  const { torso, neck, eyes } = npc.pose;
  const angles = new THREE.Euler(-.013, .204 + random() * .084, (random() - .5) * .101, "YXZ");
  const meshes = [], gaze = [];
  const lips = new THREE.Vector3(0, 1.479, -.196);
  const tip = new THREE.Vector3(0, 1.535, -.255);
  const lean = random() * .095 - .048;
  let faceMatrix;
  let high = -Infinity, left = Infinity, right = -Infinity;
  function visit(part, parent, head) {
    if (part === npc.questMarker || part === npc.leftLeg || part === npc.rightLeg ||
        part === npc.leftArm.elbow || part === npc.rightArm.elbow) return;
    const local = new THREE.Matrix4();
    if (part === torso) local.makeRotationFromEuler(new THREE.Euler(0, .238, lean, "YXZ")).setPosition(0, .825, 0);
    else if (part === neck) local.makeRotationFromEuler(angles).setPosition(part.position);
    else if (part === npc.leftArm || part === npc.rightArm) local.setPosition(part.position);
    else local.compose(part.position, part.quaternion, part.scale);
    local.premultiply(parent);
    if (eyes.includes(part)) {
      gaze.push(new THREE.Vector3().setFromMatrixPosition(local));
      return;
    }
    if (part === npc.head.parent) {
      faceMatrix = local;
      lips.applyMatrix4(local);
      tip.applyMatrix4(local);
    }
    if (part.isMesh) {
      if (part.parent === npc.head.parent && part.material === npc.head.material && part.position.z < -.2) {
        local.scale(new THREE.Vector3(.868, .793, .788));
      }
      const { index, attributes } = part.geometry;
      const points = [];
      for (let j = 0; j < attributes.position.count; j++) {
        const point = new THREE.Vector3().fromBufferAttribute(attributes.position, j).applyMatrix4(local);
        if (head) {
          high = Math.max(high, point.y);
          left = Math.min(left, -point.x);
          right = Math.max(right, -point.x);
        }
        points.push(point);
      }
      meshes.push({ points, index, colors: attributes.color, dye: part.material.color.getHex() });
    }
    for (const child of part.children) visit(child, local, head || part === neck);
  }
  const view = new THREE.Matrix4().makeRotationX(-.071);
  for (const child of npc.group.children) visit(child, view, false);
  // Preserve both the feather tip and the full span of a wide-brimmed hat.
  const collar = npc.biome === "meadow" || npc.biome === "briar" ? 1.015 : .957;
  const span = Math.max(.84, high - collar, (right - left) / .903);
  const look = .556 + (gaze[0].x + gaze[1].x) / (2 * span);
  const center = THREE.MathUtils.clamp(look, .042 - left / span, .958 - right / span);
  const scale = size / span;
  const project = p => {
    p.x = center * size - p.x * scale;
    p.y = .053 * size + (high - p.y) * scale;
  };
  for (const mesh of meshes) mesh.points.forEach(project);
  gaze.forEach(project);
  gaze.sort((a, b) => a.x - b.x);
  project(tip); project(lips);
  // The quill on the mapmaker's and steward's berets takes three
  // engraved barbs and a dark shaft in the final impression.
  const plume = ["Sella", "Steward Bryn"].includes(npc.name)
    ? [[-.222, 1.843, -.12], [-.304, 1.978, -.12]].map(coords => {
      const point = new THREE.Vector3(...coords).applyMatrix4(faceMatrix);
      project(point);
      return point;
    }) : null;
  return { meshes, gaze, scale, tip, lips, plume };
}

// Use the frontmost triangle of each facet. Retain its original pigment
// separate from shading, so ink outlines follow the cut, not every polygon.
function carve({ meshes, scale }, size) {
  const depth = new Float32Array(size * size).fill(Infinity);
  const tint = new Uint32Array(size * size);
  const lightness = new Float32Array(size * size);
  let mouth = false;
  const color = new THREE.Color(), normal = new THREE.Vector3(), edge = new THREE.Vector3();
  for (const { points, index, colors, dye } of meshes) {
    const count = index ? index.count : points.length;
    for (let i = 0; i < count; i += 3) {
      const j = index ? index.getX(i) : i;
      const a = points[j], b = points[index ? index.getX(i+1) : i+1], c = points[index ? index.getX(i+2) : i+2];
      const bx = b.x - a.x, by = b.y - a.y, cx = c.x - a.x, cy = c.y - a.y;
      const area = bx * cy - by * cx;
      if (area >= -.0001) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x)));
      const x1 = Math.min(size-1, Math.floor(Math.max(a.x, b.x, c.x)));
      const y0 = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y)));
      const y1 = Math.min(size-1, Math.floor(Math.max(a.y, b.y, c.y)));
      if (y1 < y0 || x1 < x0) continue;
      const ink = colors ? color.fromBufferAttribute(colors, j).getHex() : dye;
      if (ink === 0x68342d) {
        mouth = true;
        continue;
      }
      const bz = b.z - a.z, cz = c.z - a.z;
      normal.set(-bx, -by, bz * scale).cross(edge.set(-cx, -cy, cz * scale)).normalize();
      const shade = normal.dot(light);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const u = ((x-a.x) * cy - (y-a.y) * cx) / area;
          const v = ((y-a.y) * bx - (x-a.x) * by) / area;
          if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue;
          const z = a.z + bz * u + cz * v;
          const k = y * size + x;
          if (z >= depth[k]) continue;
          tint[k] = ink;
          lightness[k] = shade;
          depth[k] = z;
        }
      }
    }
  }
  return { depth, tint, lightness, mouth };
}

function impress(image, relief, sitter, skin) {
  const { data, width: size } = image;
  const { depth, tint, lightness } = relief;
  const unit = size / 384;
  const cut = Math.max(1, Math.round(2 * unit));
  const rim = Math.max(1, Math.round(3.3 * unit));
  const gild = Math.max(2, Math.round(6 * unit));
  const { gaze, scale } = sitter;
  function outside(k, r) {
    return !tint[k-r] || !tint[k+r] || !tint[k-r*size] || !tint[k+r*size];
  }
  function cheek(eye, x, y) {
    const dx = (x-eye.x) / (.082*scale);
    const dy = (y-eye.y-.055*scale) / (.054*scale);
    return Math.max(0, 1 - dx*dx - dy*dy);
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const k = y * size + x, pixel = k * 4;
      const dye = tint[k];
      if (!dye) continue;
      const face = dye === skin;
      const shade = lightness[k];
      const gleam = Math.max(0, shade - .55);
      const ink = shade < -.36 ? .58 : shade < .11 ? .36 : shade < .41 ? .18 : 0;
      const stamp = Math.sin((x*.93 - y*.47) / unit + Math.sin(y*.051 / unit) * .69);
      const hatch = Math.max(0, stamp * 3 - 1.86) * (ink * (face ? .45 : .94) + (face ? .01 : .086));
      const graver = Math.sin((x*.32 + y*.68) / unit + Math.sin(x*.029 / unit));
      const crossed = Math.max(0, graver - .8) * ink;
      const striation = Math.sin((x*.69 + y*.11) / unit + 4.7 * Math.sin((x*.034 + y*.027) / unit));
      const splinter = face ? 0 : Math.max(0, striation - .89) * Math.max(0, Math.sin((x*.249 + y*.13) / unit));
      const warm = face ? Math.max(cheek(gaze[0], x, y), cheek(gaze[1], x, y)) : 0;
      const exposure = 1.045 - ink * .97 + shade * .137;
      const trim = dye !== tint[k-2*cut*size] ? 1 : 0;
      const br = 30 * gleam + (face ? 0 : 31 * trim) + splinter * 193;
      const chisel = ink > .1 && graver > .9 ? 16 * ink : 0;
      let r = (dye >> 16) * exposure + 6 * ink + br + chisel + warm * 14;
      let g = (dye >> 8 & 255) * exposure + 25 * ink + br + chisel - warm * 15;
      let b = (dye & 255) * (exposure - .093) + 58 * ink + .63 * br + chisel - warm * 16;
      // The outline lies inside the sitter. A narrow brass keyline between
      // the profile and the mountains preserves the shape at phone sizes.
      if (x > gild && x < size-gild && y < size-gild && outside(k, rim)) {
        r = 8; g = 22; b = 42;
      } else if (x > gild && x < size-gild && y < size-gild && outside(k, gild)) {
        r = 255; g = 205; b = 94;
      } else {
        const edge = depth[k] + .026 < Math.max(depth[k-cut], depth[k+cut], depth[k-cut*size], depth[k+cut*size]);
        const seam = dye !== tint[k-cut] || dye !== tint[k-cut*size];
        const weight = edge ? .94 : seam ? .74 : hatch + crossed;
        r += (8 - r) * weight;
        g += (24 - g) * weight;
        b += (49 - b) * weight;
      }
      const tooth = ((Math.imul(k ^ x * y, 0x9e3779b1) >>> 25) - 64) * .087;
      data[pixel] = r + tooth;
      data[pixel + 1] = g + tooth;
      data[pixel + 2] = b + tooth;
    }
  }
}

// An engraved eyelid, two points of reflected light and a dark iris look
// into the conversation. Centers and foreshortening follow the actual head.
function expression(ctx, sitter, mouth, npc, random) {
  const stern = npc.pose.broad || npc.name === "Bellwater Scout";
  const warm = ["Mira", "Sella", "Saffa", "Brunna", "Steward Bryn", "Rowan"].includes(npc.name);
  const tilt = (stern ? .164 : warm ? -.141 : -.037) + random() * .069;
  const unit = sitter.scale / 450;
  if (sitter.plume) {
    const [a,b] = sitter.plume;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
    ctx.scale(Math.hypot(b.x-a.x,b.y-a.y) / 90, unit);
    ctx.fillStyle = "#af632a";
    ctx.beginPath();
    ctx.moveTo(0, 3); ctx.lineTo(90, -1); ctx.lineTo(2, -2); ctx.fill();
    for (let i = 0; i < 3; i++) {
      const x = 35 + i*12;
      ctx.beginPath();
      ctx.moveTo(x, -1); ctx.lineTo(x+10, -10); ctx.lineTo(x+4, -1); ctx.fill();
    }
    ctx.restore();
  }
  const [near, far] = sitter.gaze;
  const angle = Math.atan2(far.y-near.y, far.x-near.x);
  for (const eye of sitter.gaze) {
    ctx.save();
    ctx.translate(eye.x, eye.y);
    ctx.rotate(angle + (eye === near ? tilt : -tilt));
    ctx.scale((eye === near ? 1 : .84) * unit, unit);
    ctx.fillStyle = navy;
    // Extend the cut of an eyebrow to a fine point away from the nose.
    if (npc.name !== "Mira" && npc.name !== "Quartermaster Pell") {
      const side = eye === near ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(side * 7, -31);
      ctx.quadraticCurveTo(side * 19, -33, side * 28, stern ? -29 : -22);
      ctx.lineTo(side * 8, -23);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(-19, -7);
    ctx.quadraticCurveTo(1, stern ? -11 : -19, 16, -2);
    ctx.quadraticCurveTo(4, 18, -12, 5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = ivory;
    ctx.beginPath();
    ctx.ellipse(0, .3, 12, stern ? 5 : 7.4, .02, 0, tau);
    ctx.fill();
    for (const [x, y, radius, pigment] of [[3, -.6, 9.3, navy], [4, 2, 5.9, "#285567"],
      [4, -.7, 5.7, navy], [7, -4.7, 2.9, "#fff4d4"], [.5, 4, 1.4, gold]]) {
      ctx.fillStyle = pigment;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, tau);
      ctx.fill();
    }
    ctx.restore();
    // Fine cuts just under the near eye catch the light on the cheek.
    if (eye === near && mouth) {
      ctx.save();
      ctx.translate(eye.x, eye.y);
      ctx.rotate(angle);
      ctx.scale(unit, unit);
      ctx.fillStyle = "#9a402490";
      for (let i = 0; i < 3; i++) {
        const x = i*6 - 19;
        ctx.beginPath();
        ctx.moveTo(x, 22); ctx.lineTo(x+4, 14); ctx.lineTo(x+3, 21); ctx.fill();
      }
      ctx.restore();
    }
  }
  if (!mouth) return;
  ctx.save();
  ctx.translate(sitter.lips.x, sitter.lips.y);
  ctx.rotate(angle + random() * .095 - .092);
  ctx.scale(unit * .948, unit);
  ctx.fillStyle = navy;
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.quadraticCurveTo(-3, warm ? 2 : -3, 18, stern ? -2 : -5);
  ctx.quadraticCurveTo(-1, warm ? 19 : 7, -24, -4);
  ctx.fill();
  if (warm) {
    ctx.fillStyle = ivory;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.quadraticCurveTo(0, 3, 12, -1);
    ctx.quadraticCurveTo(-1, 9, -16, 0);
    ctx.fill();
  }
  ctx.fillStyle = "#93382d";
  ctx.beginPath();
  ctx.moveTo(-24, -7); ctx.lineTo(-27, 0); ctx.lineTo(-20, -4); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#ffcf8266";
  ctx.beginPath();
  ctx.arc(sitter.tip.x + 1, sitter.tip.y - 6, 3*unit, 0, tau);
  ctx.fill();
}

export function makeMiniaturist(_renderer, canvas) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let last;
  return npc => {
    if (last === npc.group.uuid) return;
    const size = canvas.width;
    const random = seededRandom(npc.name);
    const sitter = sitting(npc, size, random);
    const matrix = carve(sitter, size);
    backdrop(ctx, npc.biome, random);
    const image = ctx.getImageData(0, 0, size, size);
    impress(image, matrix, sitter, npc.head.material.color.getHex());
    ctx.putImageData(image, 0, 0);
    expression(ctx, sitter, matrix.mouth, npc, random);
    last = npc.group.uuid;
  };
}
