// Shared hewn forms and inlaid vertex colours. Each workshop owns its
// geometry cache so isolated sessions and tests don't share mutable materials.
import * as THREE from "../vendor/three-0.160.0.module.min.js";

export const ink = 0x171d2a, gold = 0xffbf4a, cream = 0xffecc3, red = 0xc73624;
export const pine = 0x11655f, teal = 0x43b3a0, violet = 0x384378, amber = 0xd87c25;

export function createWoodcraft() {
  const shapes = new Map();
  function shape(key, build) {
    if (!shapes.has(key)) shapes.set(key, build());
    return shapes.get(key);
  }
  const cube = new THREE.BoxGeometry();
  const cut = new THREE.IcosahedronGeometry(1);
  const stone = new THREE.IcosahedronGeometry(1, 1);
  const ring = new THREE.TorusGeometry(1, .14, 4, 12);
  const accent = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .85 });
  const inks = new Map();
  const pigments = new Set();
  function paint(color) {
    if (typeof color !== "number") return color;
    if (!inks.has(color)) {
      const mat = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .85 });
      inks.set(color, mat);
      pigments.add(mat);
    }
    return inks.get(color);
  }
  function place(parent, object, x, y, z) {
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }
  const joint = (p, x, y, z) => place(p, new THREE.Group(), x, y, z);
  function form(p, geo, color, x, y, z, sx = 1, sy = 1, sz = 1) {
    const piece = place(p, new THREE.Mesh(geo, paint(color)), x, y, z);
    piece.scale.set(sx, sy, sz);
    piece.castShadow = piece.receiveShadow = true;
    return piece;
  }
  const block = (p, c, ...args) => form(p, cube, c, ...args);
  const chip = (p, c, ...args) => form(p, cut, c, ...args);
  const round = (p, c, ...args) => form(p, stone, c, ...args);
  const hoop = (p, c, x, y, z, r) => form(p, ring, c, x, y, z, r, r, r);
  function band(p, c, x, y, z, top, base, h, depth = 1, sides = 10) {
    const geo = shape("band/" + [top, base, sides], () => new THREE.CylinderGeometry(top, base, 1, sides));
    return form(p, geo, c, x, y, z, 1, h, depth);
  }

  // Bake the small untextured facets into one vertex-painted mesh on each
  // rigid pivot. Keep all animated joints, textured surfaces and eyes free.
  function inlay(pivot, key) {
    const parts = pivot.children.filter(o => o.isMesh && pigments.has(o.material));
    if (parts.length < 2) return;
    const geometry = shape("inlay/" + key, () => {
      const vertices = [], colors = [], point = new THREE.Vector3();
      for (const part of parts) {
        part.updateMatrix();
        const { index, attributes } = part.geometry;
        const tint = part.material.color;
        for (let i = 0; i < (index || attributes.position).count; i++) {
          point.fromBufferAttribute(attributes.position, index ? index.getX(i) : i).applyMatrix4(part.matrix);
          vertices.push(point.x, point.y, point.z);
          colors.push(tint.r, tint.g, tint.b);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      return geo;
    });
    pivot.remove(...parts);
    form(pivot, geometry, accent, 0, 0, 0);
  }

  // The same eight rays appear in brooches and saddlecloths.
  function sun(p, x, y, z, size) {
    const geo = shape("sun", () => {
      const outline = new THREE.Shape();
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? .37 : i % 4 ? .77 : 1;
        const a = i * Math.PI / 8;
        outline[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r);
      }
      return new THREE.ExtrudeGeometry(outline, { bevelEnabled: false, depth: .2 });
    });
    form(p, geo, gold, x, y, z, size, size, size);
  }

  // Tapered bridges keep the neck, muzzle, legs and tail continuous where
  // they turn. The endpoint radii are measured perpendicular to the axis.
  function link(p, color, from, to, r0, r1 = r0, sides = 8) {
    const dir = new THREE.Vector3(...to).sub(new THREE.Vector3(...from));
    const center = new THREE.Vector3(...from).addScaledVector(dir, .5);
    const tube = band(p, color, center.x, center.y, center.z, r1, r0, dir.length(), 1, sides);
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return tube;
  }

  return { shape, place, joint, form, block, chip, round, hoop, band, inlay, sun, link };
}
