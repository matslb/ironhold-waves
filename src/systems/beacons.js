// Local map coordinates. Routes meet the existing forks and connect the four
// outer regions without forcing a trip back through Crownford.
export const beacons = [
  { id: "mill", name: "Goldsail Mill", x: 16, z: 21, rise: 2.2, blend: 14, hue: 0xffcd64, crown: 16.2 },
  { id: "sun", name: "Sun Wheel", x: -149, z: -131, rise: 4.7, blend: 24, hue: 0xffa95b, crown: 21.62 },
  { id: "fen", name: "Mistfen Lantern", x: -161, z: 138, rise: 1.6, blend: 16, hue: 0x77f4df, crown: 18.04 },
  { id: "pine", name: "Frostspire", x: 144, z: 162, rise: 3.8, blend: 39, hue: 0xa9daff, crown: 25.25 },
  { id: "thorn", name: "Briar Arch", x: 174, z: -84, rise: 3.4, blend: 20, hue: 0xf5aaaf, crown: 20.93 }
];

export const ridgeRoads = [
  [[0, -17], [5.6, -7], [8, 3], [11, 12], [16, 17], [23, 16], [32, 4], [39, -5], [52, -7], [52, -37], [58, -48]],
  [[11, 12], [6, 20], [-7, 18]],
  [[-82, -92], [-116, -112], [-149, -126], [-166, -129]],
  [[-149, -126], [-162, -82], [-155, -51], [-155, -25], [-173, 11], [-170, 26], [-170, 60], [-175, 102], [-161, 134]],
  [[-116, 138], [-138, 128], [-161, 134], [-171, 134]],
  [[95, 120], [119, 141], [144, 158], [171, 149], [190, 142]],
  [[171, 149], [165, 134], [165, 121], [181, 111], [193, 112], [201,109], [201,77], [207, 55], [209, 33], [199,-14], [199,-40], [174, -80]],
  [[98, -72], [115, -59], [149, -62], [174, -80], [183, -80]]
];

export function beaconAt(x, z, distance) {
  return beacons.find(mark => (mark.x - x) ** 2 + (mark.z - z) ** 2 < distance ** 2);
}

// Keep every footing inside the existing 2.6 m collider. The overhangs
// begin above a mounted rider, leaving the approaches and travel pads clear.
export function buildBeacon(mark, { THREE, base, materials: m, box, cylinder, cone }) {
  const brass = m.gold;
  const lit = new THREE.MeshBasicMaterial({ color: mark.hue });
  const spindle = new THREE.Group();
  let rotor = null;
  const post = (x, y, z, radius, h, mat) => base.add(cylinder(radius, radius, h, 8, mat, x, y, z));
  const band = (y, radius, mat, height = .28) => post(0, y, 0, radius, height, mat);
  function facet(mat, x, y, z, radius, stretch = 1) {
    const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(radius), mat);
    stone.position.set(x, y, z);
    stone.scale.y = stretch;
    base.add(stone);
  }
  band(0, 2.55, m.darkStone);
  band(.17, 2.37, m.stone);
  band(.33, 2.2, brass);

  if (mark.id === "mill") {
    // Three storeys, a slate cap and a 2.8 m door give the sweep of the
    // sails a human reference. Mount the axle beyond the projecting eaves.
    const hub = 11.72;
    base.add(cylinder(1.71, 2.2, 11.52, 12, m.plaster, 0, 6.05, 0),
      cone(2.94, 4.68, 12, m.cityRoof, 0, mark.crown - 2.23, 0),
      box(1.65, 2.86, .41, m.wood, 0, 1.87, -1.993),
      box(1.94, .27, .39, m.wood, 0, 3.21, -2.035));
    for (const y of [.67, 3.54, 7.21, 10.58]) band(y, 2.38 - y * .044, m.wood);
    for (const y of [1.1, 2.41]) base.add(box(1.5, .116, .084, brass, 0, y, -2.21));
    for (const y of [5.31, 8.92]) {
      const radius = 2.15 - y * .044;
      for (let i = 0; i < 6; i++) {
        const a = (i + .5) * Math.PI / 3;
        const bay = new THREE.Group();
        bay.rotation.y = a;
        bay.add(box(.81, 1.34, .21, m.wood, 0, y, -radius),
          box(.51, .97, .09, lit, 0, y, -radius - .122));
        base.add(bay);
      }
    }
    band(11.53, 2.62, m.wood, .35);
    band(11.66, 2.81, brass, .18);
    band(12.17, 2.75, m.cityBannerRed, .29);
    const axle = cylinder(.26, .26, 2.48, 8, m.wood, 0, hub, -2.37);
    axle.rotation.x = Math.PI / 2;
    base.add(axle);
    rotor = new THREE.Group();
    rotor.position.set(0, hub, -3.47);
    const boss = cylinder(.59, .59, .76, 10, brass, 0, 0, -.14);
    boss.rotation.x = Math.PI / 2;
    rotor.add(boss);

    // The four moving blades bypass the static world batches. Instance the
    // repeated sailcloth, battens and hems once per pigment.
    const block = box(1, 1, 1, m.wood).geometry;
    function sails(material, pieces) {
      const set = new THREE.InstancedMesh(block, material, 4 * pieces.length);
      const quarter = new THREE.Matrix4(), part = new THREE.Matrix4();
      let index = 0;
      for (let i = 0; i < 4; i++) {
        quarter.makeRotationZ(i * Math.PI / 2);
        for (const [x, y, w, h, d] of pieces) {
          part.makeScale(w, h, d).setPosition(x, y, 0).premultiply(quarter);
          set.setMatrixAt(index++, part);
        }
      }
      set.castShadow = set.receiveShadow = true;
      rotor.add(set);
    }
    sails(m.plaster, [[.704, 3.77, 1.36, 4.35, .104]]);
    sails(m.cityBannerRed, [[.704, 5.26, 1.36, .51, .136]]);
    sails(m.wood, [[0, 2.99, .213, 5.98, .22], [1.39, 3.8, .098, 4.33, .138],
      ...[1.66, 2.79, 3.92, 4.95, 5.94].map(y => [.704, y, 1.49, .09, .171])]);
    base.add(rotor);
  } else if (mark.id === "sun") {
    // Two tapering pylons carry an eight-rayed wheel. The lower ray keys
    // into the crosshead and the opposite ray carries the brass beacon.
    const center = mark.crown - 6;
    for (const sign of [-1, 1]) {
      const x = 1.21 * sign;
      base.add(cylinder(.66, 1.1, 12.24, 4, m.sandstone, x, 6.45, 0));
      for (const y of [.98, 4.75, 10.24, 12.42]) {
        post(x, y, 0, y < 6 ? 1.125 : .927, .36, m.darkStone);
        post(x, y + .192, 0, y < 6 ? 1.15 : .94, .129, brass);
      }
      for (const side of [-1, 1]) {
        const strip = box(.193, 9.64, .16, brass, x, 5.52, side * .87);
        strip.rotation.x = -side * .036;
        base.add(strip);
      }
    }
    base.add(box(4.27, .91, 1.82, m.sandstone, 0, 11.15, 0),
      box(4.73, .239, 2.07, brass, 0, 11.67, 0));
    const wheel = new THREE.Group();
    wheel.position.y = center;
    wheel.rotation.y = -.38;
    wheel.add(new THREE.Mesh(new THREE.TorusGeometry(4.47, .389, 6, 24), brass),
      new THREE.Mesh(new THREE.TorusGeometry(1.84, .26, 6, 16), m.darkStone));
    for (let i = 0; i < 8; i++) {
      const spoke = new THREE.Group();
      spoke.rotation.z = Math.PI * i / 4;
      const size = i % 2 ? 1.39 : 1.89;
      spoke.add(box(.385, 3.22, .41, brass, 0, 2.92, 0),
        cone(.676, size, 4, m.sandstone, 0, 4.23 + size / 2, 0));
      wheel.add(spoke);
    }
    base.add(wheel);
    facet(lit, 0, center, 0, 2.02);
  } else if (mark.id === "fen") {
    // Tall open stilts keep a clear view through the marsh. Each pendant
    // hangs from the underside of the lower octagonal eave.
    for (const x of [-1.31, 1.31]) for (const z of [-1.31, 1.31]) {
      post(x, 7.53, z, .3, 14.67, m.wood);
      post(x, 1.3, z, .529, 1.99, m.darkStone);
      post(x, 2.28, z, .54, .173, brass);
      post(x * 1.72, 8.33, z * 1.72, .087, 2.24, brass);
      facet(lit, x * 1.72, 7.16, z * 1.72, .53, 1.37);
    }
    for (const side of [-1, 1]) {
      const brace = box(.28, 5.18, .316, m.wood, 0, 6.92, 1.31 * side);
      brace.rotation.z = side * .537;
      base.add(brace);
    }
    band(4.69, 2.245, m.wood, .46);
    band(9.16, 3.44, brass, .24);
    band(10.89, 2.58, brass, .49);
    band(14.62, 3.55, brass, .3);
    post(0, 12.85, 0, 1.61, 3.84, lit);
    base.add(cylinder(1.92, 4, 1.68, 8, m.cityRoof, 0, 10.08, 0),
      cone(3.91, 3.53, 8, m.cityRoof, 0, mark.crown - 1.66, 0));
  } else if (mark.id === "pine") {
    // Three high and three low spurs cluster around the glacier needle.
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const h = i % 2 ? 10.15 : 15.62;
      const x = Math.cos(a) * 1.52, z = Math.sin(a) * 1.52;
      base.add(cylinder(.68, 1, h, 5, m.darkStone, x, h / 2, z),
        cone(.97, 4.36, 5, m.pineSnow, x, h + 2.13, z));
      post(x, h - .25, z, .86, .32, brass);
      post(x, 3.59, z, 1, .158, brass);
    }
    post(0, 9.84, 0, 1.21, 19.68, m.stone);
    band(19.43, 1.91, m.darkStone, .52);
    band(19.66, 1.97, brass);
    base.add(cone(1.85, 5.69, 6, lit, 0, mark.crown - 2.74, 0));
  } else {
    // A living arch. Each thorn starts on a trunk and the seed hangs from
    // the canopy's central knot.
    const canopy = new THREE.DodecahedronGeometry(1);
    for (const sign of [-1, 1]) {
      const trunk = cylinder(.71, .858, 16.2, 7, m.wood, sign * 1.42, 8.07, 0);
      trunk.rotation.z = sign * .031;
      base.add(trunk);
      post(1.51 * sign, 1.21, 0, 1.012, 1.97, m.wood);
      post(1.51 * sign, 2.19, 0, 1.029, .246, brass);
      for (let i = 0; i < 4; i++) {
        const angle = .97 - .12 * i;
        const x = sign * (1.42 + 1.99 * Math.sin(angle));
        const y = 7.18 + 2.28 * i;
        const thorn = cone(.79, 3.98, 5, m.wood, x, y, 0);
        thorn.rotation.z = -sign * angle;
        base.add(thorn);
        facet(lit, x, y, -.36, .43);
      }
      for (let i = 0; i < 2; i++) {
        const leaves = new THREE.Mesh(canopy, i ? m.cityBannerRed : m.broadleafDeep);
        leaves.scale.set(3.28, 2.64, 2.89);
        leaves.position.set(sign * (4.04 - i * 1.64), 15.07 + i * 1.85, i * 1.24);
        base.add(leaves);
      }
    }
    const crown = new THREE.Mesh(canopy, m.broadleafDeep);
    crown.scale.setScalar(3.15);
    crown.position.y = mark.crown - 2.81;
    base.add(crown);
    post(0, 13.86, 0, .142, 4.08, brass);
    facet(lit, 0, 11.63, 0, 1.11, 1.47);
  }

  // A crossed pair of lozenges keeps the map symbol readable even from
  // the side roads. The crystal's full bob stays inside the fixed bezel.
  const y = mark.crown + 2.82;
  post(0, mark.crown + .51, 0, .144, 1.41, brass);
  post(0, mark.crown + .21, 0, .335, .26, brass);
  const bezel = new THREE.TorusGeometry(1.78, .147, 6, 4);
  for (const angle of [0, Math.PI / 2]) {
    const rim = new THREE.Mesh(bezel, brass);
    rim.position.y = y;
    rim.rotation.y = angle;
    base.add(rim);
  }
  facet(brass, 0, y + 1.78, 0, .385);
  spindle.position.y = y;
  spindle.add(new THREE.Mesh(new THREE.OctahedronGeometry(.837), lit));
  spindle.scale.y = 1.31;
  base.add(spindle);
  return { rotor, spindle, y, lit };
}
