// Crownford stonework, brass inlay and the four gate signals.
// Paint the whole courtyard once so no floor decals z-fight with attack tells.
export function courtyard(THREE, radius, random) {
  const canvas = document.createElement("canvas");
  const size = canvas.width = canvas.height = 2048;
  const ctx = canvas.getContext("2d");
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / (radius * 2), size / (radius * 2));
  const full = Math.PI * 2;
  const gold = "#e7b254";
  const edge = "#1a2f45";
  function circle(r, width, color) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, full);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  ctx.fillStyle = "#414540";
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  for (let row = 0; row < 22; row++) {
    const r = 2.2 + 1.25 * row;
    const count = 8 * (row + 1);
    for (let j = 0; j < count; j++) {
      const a = (j + 0.5 * (row % 2)) * full / count;
      const b = a + full / count;
      ctx.beginPath();
      ctx.arc(0, 0, r, a, b);
      ctx.arc(0, 0, r - 1.25, b, a, true);
      ctx.closePath();
      const shade = Math.floor(random() * 7);
      ctx.fillStyle = row < 5 || row === 18 ? "hsl(202 38% " + (28 + shade) + "%)"
        : "hsl(34 22% " + (45 + shade) + "%)";
      ctx.fill();
      ctx.strokeStyle = "#303d3877";
      ctx.lineWidth = 0.025;
      ctx.stroke();
    }
  }
  for (const r of [1, 5.8, 7.1, 12, 23.3, 24.6]) {
    circle(r, 0.22, edge);
    circle(r, 0.075, gold);
  }
  for (let i = 0; i < 32; i++) {
    const cardinal = i % 8 === 0;
    const length = cardinal ? 6.95 : i % 4 === 0 ? 5.6 : 0;
    if (length) {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0.77 * side, -1.7);
        ctx.lineTo(0, -length);
        ctx.fillStyle = side > 0 ? "#a68051" : "#eac47e";
        ctx.fill();
      }
    }
    ctx.fillStyle = gold;
    ctx.fillRect(-0.045, -6.97, 0.09, 0.32);
    ctx.fillRect(-0.09, -24.29, 0.18, 0.66);
    if (cardinal) {
      for (const sign of [-1, 1]) {
        ctx.fillStyle = "#ddba7d99";
        ctx.fillRect(sign * 2.1, -23.3, 0.08, 16.5);
      }
    }
    ctx.rotate(full / 32);
  }
  for (let i = 0; i < 55000; i++) {
    ctx.fillStyle = i % 2 ? "#1f23302b" : "#ffe6b02b";
    ctx.fillRect((random() * 2 - 1) * radius, (random() * 2 - 1) * radius, random() * 0.13, random() * 0.06);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(radius, 128), new THREE.MeshStandardMaterial({map, roughness: 0.94}));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  return floor;
}

// Keep the wingtips above the towers until the tail clears the arch.
export function gateFlight(radius) {
  const t = Math.max(0, Math.min(1, (radius - 17) / 7));
  return 8.4 * t * t * (3 - 2 * t);
}

export function heraldry({ THREE, group, gates, materials: m, box, cylinder, cone }) {
  const brass = new THREE.MeshStandardMaterial({ color: 0xe4b867, emissive: 0x61421c, roughness: 0.52 });
  const lamp = new THREE.MeshBasicMaterial({color: 0xffcd75});
  const crimson = m.cityBannerRed;
  const sea = m.blue;
  const signals = [];
  const flags = [];
  const full = Math.PI * 2;
  function radial(angle, radius) {
    const item = new THREE.Group();
    item.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    item.rotation.y = Math.PI / 2 - angle;
    group.add(item);
    return item;
  }
  function standard(parent, x, y, z, fabric) {
    parent.add(box(1.62, 3.55, 0.13, fabric, x, y, z),
      box(1.92, 0.12, 0.19, brass, x, y + 1.77, z),
      box(1.62, 0.13, 0.16, brass, x, y - 1.59, z),
      box(0.6, 0.6, 0.11, brass, x, y - 0.18, z - 0.08));
    parent.children.at(-1).rotation.z = Math.PI / 4;
    for (const sign of [-1, 1]) {
      parent.add(box(0.055, 3.5, 0.16, brass, x + sign * 0.71, y, z),
        box(0.12, 0.69, 0.15, brass, x + sign * 0.36, y + 0.33, z - 0.08));
    }
    parent.add(box(0.13, 0.93, 0.12, brass, x, y + 0.48, z - 0.08));
  }
  for (let i = 0; i < 32; i++) {
    const angle = full * i / 32;
    const wall = radial(angle, 34);
    const cloth = i % 4 === 1 ? sea : crimson;
    wall.add(box(6.85, 1.25, 0.74, m.stone, 0, 0.58, 0), box(6.85, 0.15, 0.86, brass, 0, 1.26, 0));
    if (i % 4 === 2) {
      wall.add(cylinder(2.1, 2.75, 7.4, 10, m.darkStone, 0, 3.6, 0),
        cylinder(2.36, 2.36, 0.45, 10, m.stone, 0, 7.18, 0),
        cone(2.75, 4.9, 10, m.cityRoof, 0, 9.84, 0),
        cylinder(0.08, 0.1, 2.4, 8, brass, 0, 13, 0));
      standard(wall, 0, 5, -2.44, sea);
      const flag = pennant(THREE);
      flag.position.set(0, 13.53, 0);
      flags.push(flag);
      wall.add(flag);
    } else if (i % 2) {
      wall.add(box(0.32, 6.3, 0.32, m.wood, 0, 3.15, 0));
      standard(wall, 0, 4.6, -0.2, cloth);
    }
  }
  for (const [index, gate] of gates.entries()) {
    const face = radial(gate.angle, 26);
    for (const sign of [-1, 1]) {
      const x = sign * 3.5;
      face.add(box(1.86, 6.2, 2.45, m.stone, x, 3.1, 0),
        box(2.13, 0.4, 2.64, m.darkStone, x, 6.21, 0),
        cone(1.98, 2.3, 4, m.cityRoof, x, 7.53, 0),
        box(2.03, 0.11, 2.7, brass, x, 5.91, 0),
        box(0.16, 3.55, 0.18, brass, sign * 2.54, 1.775, -0.09),
        box(0.27, 0.82, 0.2, lamp, sign * 2.48, 2.18, -0.24));
      standard(face, x, 3.78, -1.25, index % 2 ? sea : crimson);
    }
    face.add(box(5.22, 1.03, 1.14, m.stone, 0, 4.03, 0.43),
      box(5.25, 0.2, 1.8, brass, 0, 4.61, 0.68),
      box(1.22, 1.22, 0.19, m.darkStone, 0, 4.35, -0.29));
    face.children.at(-1).rotation.z = Math.PI / 4;
    const signal = new THREE.MeshBasicMaterial({color: 0x63bdbc});
    face.add(box(0.84, 0.84, 0.2, signal, 0, 4.35, -0.41));
    face.children.at(-1).rotation.z = Math.PI / 4;
    for (let i = 0; i < 4; i++) {
      for (const sign of [-1, 1]) {
        const arrow = box(0.62, 0.04, 0.12, signal, sign * 0.25, 0.022, -2.5 - i * 1.16);
        arrow.rotation.y = -sign * 0.52;
        face.add(arrow);
      }
    }
    signals.push(signal);
  }
  return {
    flags,
    update(time, enemies) {
      flags.forEach((flag, i) => flag.userData.wave(time, i * .9));
      signals.forEach((signal, i) => {
        const incoming = enemies.some(enemy => enemy.entering && enemy.entryDelay < 1.1
          && (Math.round(Math.atan2(enemy.position.x, -enemy.position.z) * 2 / Math.PI) + 4) % 4 === i);
        if (incoming) signal.color.setRGB(1, 0.34 + Math.sin(time * 8) * 0.18, 0.07);
        else signal.color.setHex(0x69c6b6);
      });
    }
  };
}

// A two-sided woven pennant with an inset brass band and a loose hem.
// Each strip turns about the preceding seam, preserving the fabric length.
export function pennant(THREE) {
  const segments = 10;
  const rows = [.53, -.335, -.444, -.53];
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(segments * 3 * 6 * 3), 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", position);
  const dyes = new Float32Array(position.array.length);
  const crimson = new THREE.Color(0xc23730), gold = new THREE.Color(0xffce6a);
  for (let i = 0; i < position.count; i++) (Math.floor(i / 6) % 3 === 1 ? gold : crimson).toArray(dyes, 3 * i);
  geometry.setAttribute("color", new THREE.BufferAttribute(dyes, 3));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    vertexColors: true, side: THREE.DoubleSide, flatShading: true, roughness: 1
  }));
  const seams = Array.from({length: segments + 1}, () => new THREE.Vector3());
  function wave(t, phase) {
    let index = 0;
    for (let j = 1; j <= segments; j++) {
      const u = j / segments;
      const angle = .47 * Math.sin(5.2*t + phase - 6*u) + .19 * Math.sin(8.7*t - 10*u);
      seams[j].set(.228 * Math.cos(angle), .046 * Math.cos(t*4.2 + phase - 3*u) - .011,
        .228 * Math.sin(angle)).add(seams[j-1]);
    }
    function stitch(j, r) {
      const {x,y,z} = seams[j];
      position.setXYZ(index++,x,y + rows[r],z + .05 * j / segments * rows[r] * Math.sin(t*6 - j*.7));
    }
    for (let j = 0; j < segments; j++) {
      for (let r = 0; r < 3; r++) {
        stitch(j,r); stitch(j,r+1); stitch(j+1,r);
        stitch(j+1,r); stitch(j,r+1); stitch(j+1,r+1);
      }
    }
    position.needsUpdate = true;
  }
  wave(0,0);
  mesh.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(1,0,0),1.8);
  mesh.userData.wave = wave;
  return mesh;
}
