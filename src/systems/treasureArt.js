// One shared mesh for the coin stacks, bullion and hand-cut stones. Facet
// colours keep the gold readable in unlit passages without extra lights.
const dies = new WeakMap();

function mint(THREE) {
  const positions = [], colours = [], colour = new THREE.Color();
  function face(a, b, c, tint) {
    positions.push(...a, ...b, ...c);
    colour.setHex(tint);
    for (let i = 0; i < 3; i++) colours.push(colour.r, colour.g, colour.b);
  }
  function finish() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
    positions.length = colours.length = 0;
    return geometry;
  }

  function ring(x, y, z, r, sides = 10, angle = 0) {
    return Array.from({ length: sides }, (_, i) => {
      const a = angle + i * 2 * Math.PI / sides;
      return [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
    });
  }
  function join(lower, upper, shades) {
    for (let i = 0; i < lower.length; i++) {
      const j = (i + 1) % lower.length;
      const tint = shades[i % shades.length];
      face(lower[i], lower[j], upper[i], tint);
      face(upper[i], lower[j], upper[j], tint);
    }
  }
  function lid(points, tint) {
    for (let i = 2; i < points.length; i++) face(points[0], points[i - 1], points[i], tint);
  }

  function stack(x, z, radius, count) {
    let base = ring(x, 0, z, radius);
    for (let i = 1; i <= count; i++) {
      const y = .046 * i;
      const next = ring(x + Math.sin(i * 4) * .009, y, z, radius);
      join(base, next, i % 2 ? [0xe6941e, 0xb55918, 0xda8016, 0xffc032] :
        [0xffdd63, 0xee9415, 0xffb51d, 0xffed84]);
      base = next;
    }
    const y = count * .046;
    lid(base, 0xffdd5a);
    lid(ring(x, y + .002, z, radius * .75), 0xf79c16);
    lid(ring(x, y + .004, z, radius * .55, 4), 0xfff399);
  }
  stack(.05, -.205, .136, 8);
  stack(-.181, -.086, .115, 6);
  stack(.235, .066, .108, 4);
  stack(-.011, .057, .131, 5);
  stack(.323, -.187, .09, 2);
  stack(-.371, .104, .085, 2);
  stack(-.213, -.341, .092, 1);
  stack(.335, .298, .079, 1);

  function ingot(x, y, z, w, d) {
    const corners = (h, r) => [[x+w*r, h, z+d*r], [x+w*r, h, z-d*r],
      [x-w*r, h, z-d*r], [x-w*r, h, z+d*r]];
    const top = corners(y + .102, .82);
    join(corners(y, 1), top, [0xffc639, 0xb65d18, 0xcd7218, 0xf39720]);
    lid(top, 0xffdf69);
    lid(ring(x, y + .104, z, .043, 4), 0xd47116);
  }
  ingot(-.064, 0, .301, .194, .098);
  ingot(-.038, .102, .291, .142, .074);

  function jewel(x, y, z, r, [dark, mid, light, flash]) {
    const edge = ring(x, y, z, r, 6);
    const crown = ring(x, y + r * .62, z, r * .56, 6, Math.PI / 6);
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      face(edge[j], edge[i], [x, y - r, z], i % 2 ? dark : mid);
      face(edge[i], edge[j], crown[i], i % 2 ? light : mid);
      face(crown[i], edge[j], crown[j], i % 3 ? light : flash);
    }
    lid(crown, flash);
  }
  jewel(-.249, .133, .142, .122, [0x861645, 0xe32553, 0xff6385, 0xffced1]);
  jewel(.055, .382, -.126, .146, [0x004773, 0x008dad, 0x38e6d5, 0xc6fff9]);
  const pile = finish();

  // Crossed four-point glints stay broad from every approach.
  function glint(x, y, size) {
    const origin = [x, y, 0];
    for (const side of [false, true]) {
      const contour = Array.from({ length: 8 }, (_, i) => {
        const a = i * Math.PI / 4, r = i % 2 ? size * .28 : size;
        const u = Math.sin(a) * r * .73;
        return [x + (side ? u : 0), y + Math.cos(a) * r, side ? 0 : u];
      });
      for (let i = 0; i < 8; i++) face(origin, contour[i], contour[(i + 1) % 8],
        i % 2 ? 0xffec82 : 0xfffbe5);
    }
  }
  glint(0, 0, .247);
  glint(.267, -.17, .113);
  glint(-.273, .135, .085);
  const stars = finish();

  // A gold-edged pair of cut jade wings above the private caches.
  for (const side of [-1, 1]) {
    const tip = (x,y,z) => [x * side, y, z];
    const gem = (ridge, edge) => {
      const colors = [0xbaffed, 0x53ffcc, 0x179d91, 0x26717d, 0x62eec0];
      const inner = edge.map(p => p.map((v,i) => v * .84 + ridge[i] * .16));
      for (let i = 0; i < edge.length; i++) {
        const j = (i + 1) % edge.length;
        face(inner[i], inner[j], ridge, colors[i]);
        face(edge[i], edge[j], inner[i], 0xffd15e);
        face(edge[j], inner[i], inner[j], 0xffef9a);
      }
    };
    gem(tip(.24,.11,.09), [tip(.03,.02,0), tip(.22,.23,-.02), tip(.45,.29,-.16),
      tip(.36,.055,-.08), tip(.17,-.03,0)]);
    gem(tip(.16,-.11,.06), [tip(.03,-.02,0), tip(.26,-.045,0), tip(.28,-.16,-.05),
      tip(.13,-.24,-.12), tip(.055,-.12,0)]);
    face([0,.15,0], tip(.065,0,.055), [0,-.21,0], side < 0 ? 0xffef90 : 0xffa71d);
    face([0,.11,0], tip(.092,.24,0), tip(.078,.24,0), 0xffed85);
    glint(side*.37, -.18, .065);
  }
  glint(0, .12, .074);
  const wings = finish();
  const gilding = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const shine = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide });
  return { pile, stars, wings, gilding, shine };
}

export function makeHoard({ THREE, moth = false }) {
  if (!dies.has(THREE)) dies.set(THREE, mint(THREE));
  const { pile, stars, wings, gilding, shine } = dies.get(THREE);
  const group = new THREE.Group();
  const glints = new THREE.Mesh(moth ? wings : stars, shine);
  group.add(new THREE.Mesh(pile, gilding), glints);
  function animate(time, camera) {
    glints.position.y = (moth ? 1.12 : .89) + .074 * Math.sin(time * 2.25);
    if (moth) {
      if (camera) glints.quaternion.copy(camera.quaternion);
    } else {
      glints.rotation.y = time * .91;
      glints.scale.setScalar(.91 + .21 * Math.sin(time * 4));
    }
  }
  animate(0);
  return { group, animate };
}
