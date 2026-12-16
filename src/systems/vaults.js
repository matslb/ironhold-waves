// Bellwater's civic waterworks and Siltwell's sandstone sanctuary.
// Paint paths, drain channels and inlays into the very same level surface
// the actors stand on, keeping transparent effects above the floor.
const tau = 2 * Math.PI;

function paving(THREE, desert, radius, outer, gates) {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  let ctx = canvas.getContext("2d");
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / (outer * 2), size / (outer * 2));
  const ink = desert ? "#331e32" : "#0d2533";
  const brass = desert ? "#efab52" : "#e3b666";
  const glow = desert ? "#ffcd76" : "#7ce5d3";
  const field = desert ? "#ac5339" : "#106575";
  function ring(r, w, colour) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, tau);
    ctx.strokeStyle = colour;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  function path(colour, points) {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...p);
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
  }
  ctx.fillStyle = ink;
  ctx.fillRect(-outer, -outer, outer * 2, outer * 2);
  // Consecutive courses have half a stone of offset.
  for (let row = 0; row < 20; row++) {
    const r = row * 1.65;
    const count = 6 * (row + 1);
    for (let i = 0; i < count; i++) {
      const a = (i + (row % 2) / 2) * tau / count, b = a + tau / count;
      ctx.beginPath();
      ctx.arc(0, 0, r + 1.63, a, b);
      ctx.arc(0, 0, r, b, a, true);
      ctx.closePath();
      const tone = Math.round(3.3 * Math.cos(i * 41 + row * 26)) - (r > radius ? 11 : 0);
      ctx.fillStyle = desert ? "hsl(13 31% " + (35 + tone) + "%)" : "hsl(192 23% " + (29 + tone) + "%)";
      ctx.fill();
      ctx.lineWidth = 0.034;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
  }
  // Water outside the playable lip is purely part of the paving print.
  if (!desert) {
    ring(radius + 6.7, 13.4, "#123e53");
    for (let i = 0; i < 840; i++) {
      const a = 0.7549 * tau * i;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 0.35 + (i * 13 % 131) * 0.096, a, a + 0.04);
      ctx.strokeStyle = i % 3 ? "#3094a067" : "#11283ac4";
      ctx.lineWidth = 0.095;
      ctx.stroke();
    }
  }
  for (const angle of gates) {
    ctx.save();
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = ink;
    ctx.fillRect(-2.3, -outer, 4.6, outer - radius);
    ctx.fillStyle = field;
    ctx.fillRect(-2, -outer, 4, outer - radius);
    for (const side of [-1, 1]) {
      ctx.fillStyle = brass;
      ctx.fillRect(side * 1.86 - 0.046, -outer, 0.092, outer - radius + 1.3);
      for (let i = 0; i < 3; i++) {
        const y = -radius + 0.16 + i * 0.71;
        path(i === 0 ? glow : brass, [[0, y], [side * 1.05, y - 0.35], [0, y + 0.27]]);
      }
    }
    ctx.restore();
  }
  ring(radius, 0.73, ink);
  ring(radius, 0.39, field);
  for (const r of [radius - 0.29, radius + 0.29]) ring(r, 0.094, brass);
  ring(radius - 0.64, 0.072, glow);
  for (let i = 0; i < 48; i++) {
    ctx.rotate(tau / 48);
    const r = radius - 1.1;
    path(i % 3 ? field : brass, [[0, -r - 0.24], [0.16, -r], [0, -r + 0.26], [-0.16, -r]]);
  }
  // Deterministic cut marks. No reads from the world's seed.
  for (let i = 0; i < 21000; i++) {
    ctx.fillStyle = i % 3 ? "#f6cc9426" : "#11162b38";
    ctx.fillRect(outer * (2 * ((i * 0.75487767) % 1) - 1), outer * (2 * ((i * 0.5698403) % 1) - 1), 0.18, 0.063);
  }
  // Give the arrival seal a sharper print at shoulder-camera distance. The
  // disk and paving share the exact 96-vertex edge, with no surface overlap.
  const insetRadius = 4.85;
  const seal = document.createElement("canvas");
  seal.width = seal.height = 512;
  ctx = seal.getContext("2d");
  ctx.translate(256, 256);
  ctx.scale(256 / insetRadius, 256 / insetRadius);
  ctx.drawImage(canvas, -outer, -outer, outer * 2, outer * 2);
  for (const r of [4.6, 3.95]) ring(r, 0.094, brass);
  ring(4.27, 0.46, field);
  ring(2, 3.75, ink);
  for (let i = 0; i < 48; i++) {
    ctx.rotate(tau / 48);
    path(glow, [[0, -4.42], [0.1, -4.29], [0, -4.13], [-0.1, -4.29]]);
    if (i % 6 === 0) {
      for (const side of [-1, 1]) {
        if (desert) path(side > 0 ? brass : field, [[0, -0.37], [0.5 * side, -1.5], [0, -3.65]]);
        else path(side > 0 ? "#47a7a7" : field, [[0, -0.95], [side * 0.64, -2.27], [0, -3.58], [side * 0.28, -2.35]]);
      }
    }
  }
  ring(0.76, 0.12, brass);
  path(glow, [[0, -0.51], [0.34, 0], [0, 0.51], [-0.34, 0]]);
  const floor = new THREE.Group();
  floor.name = desert ? "Siltwell sundial" : "Bellwater sluice";
  function tile(source, geometry) {
    const map = new THREE.CanvasTexture(source);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map, roughness: 0.89 }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    floor.add(mesh);
  }
  tile(canvas, new THREE.RingGeometry(insetRadius, outer, 96));
  tile(seal, new THREE.CircleGeometry(insetRadius, 96));
  return floor;
}

export function createVaults({ THREE, materials, box, cylinder, cone }) {
  const shared = new Map();
  function dye(base, colour) {
    const m = base.clone();
    m.color.setHex(colour);
    m.flatShading = true;
    return m;
  }
  function pigments(desert) {
    if (!shared.has(desert)) {
      shared.set(desert, {
        stone: dye(desert ? materials.sandstone : materials.stone, desert ? 0xc06a3e : 0x415e76),
        shadow: dye(materials.darkStone, desert ? 0x662c37 : 0x1c354e),
        edge: dye(desert ? materials.adobe : materials.cityWall, desert ? 0xf6b55c : 0xa2c4c8),
        cloth: dye(materials.cloth, desert ? 0xb62d2b : 0x0e7279),
        light: new THREE.MeshBasicMaterial({ color: desert ? 0xffb85b : 0x72eed9 }),
        spark: new THREE.MeshBasicMaterial({ color: 0xffecae }),
        flash: new THREE.MeshBasicMaterial({ color: desert ? 0xffb173 : 0x32819a }),
        brass: new THREE.MeshStandardMaterial({ color: 0xf4b35b, emissive: 0x502615, roughness: 0.76 }),
        void: new THREE.MeshBasicMaterial({ color: desert ? 0x21132b : 0x0c1a30 })
      });
    }
    return shared.get(desert);
  }

  function arch(parent, desert, y, width, depth) {
    const m = pigments(desert);
    const steps = desert ? 5 : 11;
    const span = 2 * width * Math.tan(Math.PI / (2 * steps));
    for (let i = 0; i < steps; i++) {
      const a = (i + 0.5) * Math.PI / steps;
      const key = i === Math.floor(steps / 2);
      const block = box(span * 1.044, width * (key ? 0.41 : 0.307), depth * (key ? 1.14 : 1),
        key ? m.brass : i % 2 ? m.stone : m.edge, width * Math.cos(a), y + width * Math.sin(a), 0);
      block.rotation.z = a - Math.PI / 2;
      parent.add(block);
    }
  }

  function bell(parent, m, x, y, z, scale) {
    const bell = new THREE.Group();
    bell.position.set(x, y, z);
    bell.scale.setScalar(scale);
    bell.add(cylinder(0.226, 0.42, 0.55, 10, m.brass, 0, 0, 0),
      cylinder(0.4, 0.53, 0.156, 10, m.brass, 0, -0.332, 0),
      cylinder(0.096, 0.097, 0.28, 8, m.spark, 0, -0.427, 0),
      cylinder(0.09, 0.09, 0.422, 8, m.brass, 0, 0.448, 0));
    parent.add(bell);
  }

  function seal(parent, m, x, y, z, size) {
    const gem = box(size, size, size * 0.19, m.brass, x, y, z);
    const eye = box(size * 0.63, size * 0.63, size * 0.24, m.light, x, y, z - 0.01);
    gem.rotation.z = eye.rotation.z = Math.PI / 4;
    parent.add(gem, eye);
  }

  // The two outdoor portals use the same arch cuts and seals as their
  // chambers. Foundations descend below the ground, away from the approach.
  function portal(parent, desert) {
    const m = pigments(desert);
    const face = new THREE.Group();
    face.position.z = -1.68;
    parent.add(face);
    const width = 1.36;
    face.add(box(4.28, 4.7, 2.52, m.shadow, 0, 2.014, 1.39),
      box(2.61, 2.38, 0.26, m.void, 0, 0.997, -0.02),
      box(4.74, 0.218, 2.87, m.edge, 0, 4.39, 1.22),
      box(4.43, 0.136, 2.43, m.brass, 0, 4.557, 1.23));
    const recess = cylinder(1.29, 1.29, 0.266, 24, m.void, 0, 2.164, 0);
    recess.rotation.x = Math.PI / 2;
    face.add(recess);
    arch(face, desert, 2.18, width, 0.73);
    for (const side of [-1, 1]) {
      const x = width * side;
      face.add(box(0.6, 2.41, 0.745, m.stone, x, 0.993, 0),
        box(0.78, 0.61, 0.91, m.edge, x, 0.226, 0),
        box(0.79, 0.236, 0.932, m.brass, x, 2.134, 0));
      for (const y of [0.68, 1.76]) face.add(box(0.72, 0.121, 0.855, m.shadow, x, y, 0));
      face.add(box(0.11, 2.66, 0.101, m.edge, side * 0.82, 1.46, -0.202));
      face.add(box(0.044, 1.29, 0.068, m.light, side * 0.82, 1.358, -0.275));
    }
    if (desert) {
      // Sunlit pylon gate with narrow cloth streamers flanking the well seal.
      for (const side of [-1, 1]) {
        const x = side * 1.754;
        face.add(cylinder(0.294, 0.672, 5.58, 4, m.stone, x, 2.59, 0.63),
          cone(0.43, 0.837, 4, m.brass, x, 5.754, 0.63),
          box(0.346, 2.84, 0.11, m.cloth, side * 1.91, 2.791, -0.124));
        seal(face, m, side * 1.91, 3.484, -0.218, 0.207);
      }
      face.add(box(2.54, 0.37, 1.86, m.stone, 0, 4.751, 1.064),
        box(1.524, 0.274, 1.482, m.edge, 0, 5.033, 1.069));
      seal(face, m, 0, 4.178, -0.489, 0.724);
      seal(face, m, 0, 1.694, -0.206, 0.633);
    } else {
      // Bell tower, slate cupola and fluted flood gate.
      const belfry = new THREE.Group();
      belfry.position.set(0, 4.591, 0.823);
      belfry.add(box(2.7, 0.243, 1.827, m.stone, 0, 0.138, 0),
        box(2.651, 0.18, 1.782, m.edge, 0, 1.889, 0),
        cone(2.17, 1.556, 4, materials.cityRoof, 0, 2.68, 0),
        cylinder(0.06, 0.135, 0.67, 8, m.brass, 0, 3.575, 0));
      belfry.children[2].rotation.y = Math.PI / 4;
      for (const side of [-1, 1]) {
        belfry.add(box(0.192, 1.69, 0.8, m.stone, side * 0.936, 1.037, 0));
        face.add(box(0.096, 2.905, 0.152, m.shadow, side * 0.419, 1.688, -0.232));
      }
      bell(belfry, m, 0, 1.038, 0, 1.244);
      face.add(belfry);
      seal(face, m, 0, 2.148, -0.298, 0.51);
    }
  }

  function chamber({ desert, radius, gates }) {
    const m = pigments(desert);
    const room = new THREE.Group();
    room.name = desert ? "Siltwell" : "Bellwater";
    const perimeter = radius + 14.9;
    const floor = paving(THREE, desert, radius, perimeter + 0.92, gates);
    room.add(floor);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(perimeter, perimeter, 19, 48, 1, false), m.void.clone());
    roof.material.side = THREE.BackSide;
    roof.position.y = 9.1;
    room.add(roof);
    function radial(angle, distance) {
      const group = new THREE.Group();
      group.position.set(Math.cos(angle) * distance, 0, Math.sin(angle) * distance);
      group.rotation.y = Math.PI / 2 - angle;
      room.add(group);
      return group;
    }
    const drum = perimeter - 0.76;
    for (let i = 0; i < 24; i++) {
      const angle = i * tau / 24;
      const bay = radial(angle, drum);
      const width = 2 * drum * Math.tan(Math.PI / 24);
      bay.add(box(width + 0.096, 12.5, 0.667, i % 2 ? m.shadow : m.stone, 0, 6.145, 0),
        box(width + 0.237, 0.356, 1.21, m.edge, 0, 11.948, 0),
        box(width + 0.214, 0.21, 1.2, m.brass, 0, 11.574, 0));
      // Upper clerestory and ceiling ribs extend high above every camera angle.
      const shaft = cylinder(0.514, 0.811, 13.38, desert ? 4 : 8, m.edge, width / 2, 6.59, -0.677);
      bay.add(box(width + 0.142, 2.32, 0.57, m.shadow, 0, 13.292, 0.17),
        box(width + 0.262, 0.32, 0.921, m.brass, 0, 14.37, -0.089),
        box(0.92, 0.812, 1.192, m.stone, width / 2, 13.319, -0.72));
      const rib = box(0.59, 0.59, 23.94, m.shadow, width / 2, 15.244, -12.031);
      rib.rotation.x = 0.154;
      bay.add(shaft, rib, box(1.681, 0.493, 1.671, m.brass, width / 2, 12.73, -0.689));
      if (i % 2 === 0) {
        bay.add(box(1.13, 1.886, 0.244, m.cloth, 0, 13.216, -0.157),
          box(0.312, 1.579, 0.24, m.light, 0, 13.23, -0.223));
      }
      const gate = gates.some(a => Math.abs(Math.atan2(Math.sin(a - angle), Math.cos(a - angle))) < 0.153);
      if (gate) continue;
      if (desert) {
        const post = cylinder(0.817, 1.55, 6.847, 4, m.stone, 0, 3.37, -1.67);
        post.rotation.y = Math.PI / 4;
        bay.add(post, cone(0.985, 2.148, 4, m.brass, 0, 7.79, -1.67),
          box(1.244, 3.844, 0.13, m.cloth, 0, 4.19, -2.48),
          box(1.392, 0.141, 0.206, m.brass, 0, 6.076, -2.417),
          box(1.337, 0.098, 0.216, m.brass, 0, 2.386, -2.417),
          box(2.666, 0.685, 2.821, m.shadow, 0, 0.285, -1.639),
          box(2.378, 0.184, 2.421, m.edge, 0, 0.715, -1.686));
        seal(bay, m, 0, 4.327, -2.605, 0.667);
      } else {
        bay.add(box(3.16, 8.66, 0.19, m.shadow, 0, 4.241, -0.45),
          box(2.533, 7.42, 0.136, m.void, 0, 3.692, -0.63));
        for (let j = -2; j <= 2; j++) {
          const drop = cylinder(0.235, 0.328, 6.681, 5,
            j % 2 ? m.flash : m.cloth, j * 0.447, 3.218, -0.986);
          bay.add(box(0.074, 1.665 + j * 0.47, 0.036, m.light, j * 0.437, 3.722 + 1.189 * Math.sin(i + j * 2.43), -1.161),
            cone(0.437, 0.712 + 0.282 * Math.sin(j * i), 6, j % 2 ? m.light : m.flash, j * 0.573, 0.562, -1.411));
          drop.scale.z = 0.502;
          bay.add(drop);
        }
        bay.add(box(3.28, 0.64, 1.786, m.edge, 0, 6.764, -0.814),
          cylinder(0.708, 0.896, 0.397, 10, m.edge, 0, 0.159, -1.208));
        bay.children.at(-1).scale.x = 2.2;
      }
    }
    room.add(cylinder(8.49, 8.6, 0.863, 24, m.stone, 0, 17.094, 0),
      cylinder(7.72, 7.78, 0.273, 24, m.light, 0, 16.579, 0));
    for (const [index, angle] of gates.entries()) {
      const gate = radial(angle, radius + 12.53);
      const opening = cylinder(3.234, 3.234, 1.045, 24, m.void, 0, 4.647, 0.51);
      opening.rotation.x = Math.PI / 2;
      gate.add(opening, box(6.568, 4.946, 1.232, m.void, 0, 2.391, 0.56));
      arch(gate, desert, 4.624, 3.491, 1.736);
      for (const side of [-1, 1]) {
        const x = side * 3.486;
        gate.add(box(1.27, 5.211, 1.547, m.stone, x, 2.477, 0),
          box(1.533, 0.528, 1.971, m.brass, x, 4.517, 0),
          box(1.778, 0.881, 2.069, m.edge, x, 0.41, 0),
          box(0.349, 2.656, 0.547, m.light, x, 2.61, -0.654),
          box(0.36, 0.367, 0.556, m.brass, x, 1.139, -0.658));
      }
      if (desert) {
        for (const side of [-1, 1]) {
          gate.add(box(0.11, 4.941, 0.18, m.brass, side * 1.74, 4.513, -0.346));
          seal(gate, m, side * 1.74, 2.017, -0.409, 0.677);
        }
      } else {
        bell(gate, m, 0, 6.09, -0.136, 2.678);
        for (const x of [-2.4, -1.2, 1.2, 2.4]) {
          gate.add(box(0.123, 7.045 - Math.abs(x) * 0.76, 0.244, m.shadow, x, 2.886, -0.227));
        }
      }
      if (desert) {
        // Copper threads radiate between the keystone and the upper jambs.
        for (const side of [-1, 1]) {
          for (let j = 0; j < 3; j++) {
            const length = 3.154 + j * 0.47;
            const tilt = side * (0.371 + j * 0.202);
            const thread = cylinder(0.026, 0.034, length, 4, m.flash,
              side * 3.038 - Math.sin(tilt) * length / 2, 3.826 + Math.cos(tilt) * length / 2, -0.103);
            thread.rotation.z = tilt;
            gate.add(thread);
          }
        }
      }
      if (index === 0) {
        // The first gate always faces the arrival view.
        gate.add(box(1.174, 1.683, 1.711, m.shadow, 0, 8.942, 0.533));
        seal(gate, m, 0, 9.425, -0.314, 1.51);
      }
    }
    // Two sconces colour the surface under the player's starting view. No
    // point-light shadow passes or additional lights over the other gates.
    for (const side of [-1, 1]) {
      const light = new THREE.PointLight(desert ? 0xff732e : 0x4edac7, 27, 29, 1.72);
      light.position.set(side * 11, 3.2, -8.5);
      room.add(light);
    }
    return room;
  }
  return { portal, chamber };
}
