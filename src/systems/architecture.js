// Painted timber, inset glazing and cut-brass emblems share the world's
// primitive cache and opaque materials, so the village can be batched.
export function createArchitecture({ THREE, materials: m, makeBox: box, makeCylinder: round, makeGable: gable, makeCone: cone }) {
  const timber = m.darkLeather, brass = m.gold, ink = m.charcoal;
  const glass = m.lampGlow.clone(), blue = m.stainedGlass.clone();
  glass.opacity = blue.opacity = 1;
  glass.transparent = blue.transparent = false;
  const frost = m.cityRoof.clone();
  frost.color.setHex(0xeaf1f5);
  const signs = { meadow: m.cityBannerRed, city: m.blue, mountain: m.cityRoof, swamp: m.cactus, desert: m.blue, briar: m.briarLeaf };

  function place(parent, x, y, z, rotation = 0) {
    const part = new THREE.Group();
    part.position.set(x, y, z);
    part.rotation.y = rotation;
    parent.add(part);
    return part;
  }

  function disc(parent, x, y, z, r, paint, depth = 0.055) {
    const face = round(r, r, depth, 12, paint, x, y, z);
    face.rotation.x = Math.PI / 2;
    parent.add(face);
  }

  function sun(parent, x, y, z, radius, paint = brass) {
    const badge = place(parent, x, y, z);
    badge.scale.setScalar(radius);
    // Four diamonds meet at a raised hub.
    for (let i = 0; i < 4; i++) {
      const spike = round(0, 0.19, i % 2 ? 0.72 : 1, 4, paint, 0, 0, 0);
      const ray = place(badge, 0, 0, 0);
      ray.rotation.z = i * Math.PI / 4;
      const h = i % 2 ? 0.36 : 0.5;
      spike.position.y = h;
      const other = round(0.19, 0, h * 2, 4, paint, 0, -h, 0);
      ray.add(spike, other);
    }
    disc(badge, 0, 0, -0.062, 0.28, paint, 0.286);
  }

  function lantern(parent, x, top, z, pane = glass) {
    const lamp = place(parent, x, top, z);
    lamp.add(round(0.021, 0.021, 0.163, 5, ink, 0, -0.077, 0));
    lamp.add(round(0.055, 0.204, 0.119, 6, m.cityRoof, 0, -0.204, 0));
    lamp.add(round(0.16, 0.124, 0.253, 6, pane, 0, -0.38, 0));
    lamp.add(round(0.159, 0.102, 0.078, 6, timber, 0, -0.517, 0));
    lamp.add(round(0.057, 0, 0.102, 5, brass, 0, -0.599, 0));
    for (const side of [-1, 1]) {
      const stay = box(0.03, 0.272, 0.031, timber, side * 0.123, -0.383, -0.06);
      stay.rotation.z = -side * 0.113;
      lamp.add(stay);
    }
  }

  // All joinery is authored facing local -Z. Glass is proud of the trim
  // backplate and the mullion is proud of the glass, even at long distances.
  function light(parent, x, y, z, rotation, paint, pane = glass, height = 0.87, width = 0.71) {
    const win = place(parent, x, y, z, rotation);
    const rise = width * 0.32;
    win.add(box(width, height, 0.104, timber, 0, 0, -0.042));
    win.add(box(width - 0.145, height - 0.144, 0.045, pane, 0, 0, -0.103));
    win.add(box(0.054, height - 0.097, 0.037, timber, 0, 0, -0.139));
    win.add(box(width - 0.091, 0.058, 0.04, timber, 0, height * 0.085, -0.135));
    win.add(box(width + 0.176, 0.097, 0.23, paint, 0, -height / 2, -0.101));
    win.add(gable(width + 0.127, rise, 0.164, paint, 0, height / 2, -0.068));
  }

  function hangingFlag(parent, x, y, z, paint, size = 1) {
    const flag = place(parent, x, y, z);
    flag.scale.setScalar(size);
    flag.add(box(1.06, 0.073, 0.083, timber, 0, 0, 0));
    flag.add(box(0.776, 0.944, 0.055, paint, 0, -0.483, 0));
    const point = gable(0.776, 0.312, 0.055, paint, 0, -0.955, 0);
    point.rotation.z = Math.PI;
    flag.add(point);
    for (const side of [-1, 1]) {
      flag.add(box(0.045, 0.942, 0.071, brass, side * 0.362, -0.479, 0));
    }
    sun(flag, 0, -0.514, 0, 0.321);
  }

  function door(parent, z, floor, w, h, paint, frame = timber) {
    const front = place(parent, 0, floor, z);
    for (const sign of [-1, 1]) {
      front.add(box(0.125, h + 0.04, 0.158, frame, sign * (w + 0.121) / 2, h / 2, 0));
      front.add(box(w * 0.862, 0.084, 0.049, ink, 0, h * (0.5 + sign * 0.316), -0.073));
    }
    front.add(box(w + 0.326, 0.129, 0.181, frame, 0, h + 0.043, 0));
    const plate = box(0.431, 0.431, 0.095, paint, 0, h * 0.645, -0.084);
    plate.rotation.z = Math.PI / 4;
    front.add(plate);
    const pane = box(0.239, 0.239, 0.052, glass, 0, h * 0.645, -0.148);
    pane.rotation.z = Math.PI / 4;
    front.add(pane);
    disc(front, 0.283, 1.014, -0.101, 0.069, brass, 0.112);
    if (floor > 0 && floor <= 0.25) front.add(box(w + 0.348, floor, 0.342, m.stone, 0, -floor / 2, -0.173));
  }

  function house(parent, biome, width, depth, floor, wallTop) {
    const paint = signs[biome];
    const fen = biome === "swamp", city = biome === "city", meadow = biome === "meadow";
    const pane = fen || city ? blue : glass;
    const w = width / 2, d = depth / 2;
    const y = floor + 1.361;
    const height = wallTop - floor;
    const offset = city ? 0.04 : biome === "briar" ? 0.025 : 0.02;
    if (!meadow) {
      door(parent, -d - offset, floor, fen || biome === "desert" ? 0.98 : 1.02, city ? 2.46 : 2.4, paint);
      parent.add(box(width + 0.193, 0.133, depth + 0.166, timber, 0, wallTop - 0.078, 0));
      if (biome !== "mountain") {
        // Break the painted sill at the threshold so no rail crosses the door.
        const run = w - 0.55;
        parent.add(box(width + 0.141, 0.103, 0.12, paint, 0, floor + 0.117, d));
        for (const side of [-1, 1]) {
          parent.add(box(run, 0.103, 0.12, paint, side * (w - run * 0.5), floor + 0.117, -d));
          parent.add(box(0.123, 0.103, depth - 0.119, paint, side * w, floor + 0.117, 0));
        }
      }
      for (const sign of [-1, 1]) {
        for (const end of [-1, 1]) {
          parent.add(box(0.155, height - 0.118, 0.155, biome === "desert" ? m.sandstone : timber,
            sign * (w - 0.023), floor + height / 2 - 0.062, end * (d - 0.023)));
        }
        light(parent, sign * (w - 0.892), y, -d, 0, paint, pane, city ? 0.663 : 0.87);
        light(parent, sign * w, y, 0, -sign * Math.PI / 2, paint, pane, 0.968);
      }
    } else {
      // Cottage already has timber framing and its own shuttered windows.
      for (const y of [0.96, 2.527]) parent.add(box(0.941, 0.072, 0.05, ink, 0, y, -2.402));
      const lightbox = box(0.305, 0.305, 0.05, glass, 0, 2.065, -2.405);
      lightbox.rotation.z = Math.PI / 4;
      parent.add(lightbox);
    }
    const rear = place(parent, 0, 0, d, Math.PI);
    for (const sign of [-1, 1]) light(rear, sign * 0.849, y, 0, 0, paint, pane);
    if (biome === "desert") {
      // Parapets, painted beams and a graduated turquoise cupola.
      for (const sign of [-1, 1]) {
        parent.add(box(width + 0.102, 0.299, 0.214, m.adobe, 0, wallTop + 0.425, sign * d));
        parent.add(box(0.231, 0.324, depth - 0.193, m.adobe, sign * (w - 0.066), wallTop + 0.433, 0));
        for (const j of [-2, -1, 1, 2]) parent.add(box(0.158, 0.179, 0.305, timber, j * 1.024, wallTop + 0.131, sign * (d + 0.329)));
      }
    } else if (fen) {
      parent.add(box(0.087, 0.091, 0.49, timber, -1.945, wallTop - 0.203, -d - 0.195));
      lantern(parent, -1.945, wallTop - 0.231, -d - 0.358, blue);
      parent.add(round(0.116, 0.195, 0.34, 7, timber, 0, wallTop + 1.065, 0));
      parent.add(cone(0.198, 0.422, 7, brass, 0, wallTop + 1.407, 0));
    } else if (biome === "briar") {
      for (const sign of [-1, 1]) {
        // Flowers and ivy hang from a beam instead of growing through glass.
        parent.add(box(1.539, 0.108, 0.262, m.rootwood, sign * 1.723, wallTop - 0.236, -d - 0.114));
        for (let i = 0; i < 5; i++) {
          const px = sign * (w - 0.156 - 0.271 * i);
          const leaves = cone(0.177, 0.253 + (i % 3) * 0.08, 5, i % 2 ? m.briarLeaf : m.broadleaf, px, wallTop - 0.369, -d - 0.223);
          leaves.rotation.x = Math.PI;
          parent.add(leaves);
          if (i % 2) parent.add(round(0.053, 0.074, 0.108, 5, m.flower, px, wallTop - 0.354, -d - 0.329));
        }
      }
    }
  }

  // A timber storey over the shop, with joist ends, lit dormitory windows
  // and a continuous band where the first floor carries the overhang.
  function upperFloor(parent, base, variant) {
    const height = variant % 3 === 0 ? 2.54 : 2.24;
    const top = base + height;
    const paint = variant % 2 ? m.cityBannerRed : m.blue;
    const plaster = variant % 3 === 1 ? m.mountainPlaster : m.paleWood;
    parent.add(box(4.88, height, 4.28, plaster, 0, base + height / 2, 0));
    for (const y of [base + .06, top - .09]) {
      parent.add(box(5.06, .18, 4.46, timber, 0, y, 0));
    }
    for (const side of [-1, 1]) {
      const z = side * 2.14, face = side > 0 ? Math.PI : 0;
      for (const x of [-2.39, -.78, .78, 2.39]) {
        parent.add(box(.15, height, .15, timber, x, base + height / 2, z));
        parent.add(box(.16, .22, .48, timber, x * .92, base - .125, side * 2.04));
      }
      for (const x of [-1.56, 0, 1.56]) {
        light(parent, x, base + height * .49, z, face, paint, glass, 1.03, .72);
      }
      light(parent, side * 2.44, base + height * .49, 0, -side * Math.PI / 2, paint, blue, 1.12);
      for (const end of [-1,1]) {
        const beam = box(.135, Math.hypot(1.19, height - .23), .135, timber,
          side * 2.438, base + height / 2, end * 1.43);
        beam.rotation.x = -end * Math.atan2(1.19, height - .23);
        parent.add(beam);
      }
    }
    return top;
  }

  function eaves(parent, width, depth, wallWidth, wallTop, rise, pitch, eaveY, thickness, ridgeMaterial) {
    const ridge = wallTop + rise + thickness / Math.cos(pitch);
    const limit = depth / 2;
    const y = eaveY + thickness / (2 * Math.cos(pitch));
    for (const sign of [-1, 1]) {
      parent.add(box(width + 0.094, thickness * 0.93, 0.164, ridgeMaterial, 0, y - 0.037, sign * limit));
      for (const side of [-1, 1]) {
        const rake = box(0.154, thickness + 0.09, Math.hypot(limit, rise + wallTop - eaveY), ridgeMaterial,
          side * width / 2, (ridge + eaveY) / 2, sign * limit / 2);
        rake.rotation.x = sign * pitch;
        parent.add(rake);
      }
      parent.add(round(0.069, 0.133, 0.253, 6, brass, sign * width / 2, ridge + 0.116, 0));
      parent.add(cone(0.115, 0.245, 6, ridgeMaterial, sign * width / 2, ridge + 0.361, 0));
      if (rise > 0.94) {
        const peak = place(parent, sign * (wallWidth / 2 + 0.041), wallTop + rise * 0.408, 0, -sign * Math.PI / 2);
        disc(peak, 0, 0, 0, 0.294, timber, 0.094);
        sun(peak, 0, 0, -0.064, 0.237);
      }
    }
  }

  function well(parent, biome) {
    const trim = signs[biome] || m.cityRoof;
    const walls = biome === "desert" ? m.adobe : biome === "mountain" ? m.darkStone : m.stone;
    parent.add(round(0.772, 0.834, 0.569, 10, walls, 0, 0.279, 0));
    parent.add(round(0.823, 0.832, 0.121, 10, timber, 0, 0.617, 0));
    parent.add(round(0.638, 0.637, 0.029, 10, m.water, 0, 0.691, 0));
    for (const side of [-1, 1]) {
      parent.add(box(0.143, 2.121, 0.163, timber, side * 0.808, 1.054, 0));
      parent.add(box(0.216, 0.253, 0.215, brass, side * 0.808, 0.726, 0));
      const roof = box(2.226, 0.146, 0.987, trim, 0, 2.197, side * 0.449);
      roof.rotation.x = side * 0.413;
      parent.add(roof);
    }
    parent.add(box(1.995, 0.268, 0.167, timber, 0, 2.2, 0));
    parent.add(box(2.296, 0.112, 0.153, brass, 0, 2.454, 0));
    const axle = round(0.081, 0.081, 2.146, 8, m.paleWood, 0, 1.627, 0);
    axle.rotation.z = Math.PI / 2;
    parent.add(axle);
    parent.add(round(0.018, 0.018, 0.43, 6, m.rope, 0, 1.391, 0));
    parent.add(round(0.196, 0.154, 0.318, 8, m.wood, 0, 1.025, 0));
    parent.add(round(0.219, 0.218, 0.052, 8, brass, 0, 1.173, 0));
  }
  return { glass, blue, frost, sun, light, lantern, house, upperFloor, eaves, well, hangingFlag, door, disc };
}
