// Raised rim and a three-point crown on both faces. Baked facets keep
// the gold and the dark stamp legible in the shade of a dungeon.
export function crownGeometry(THREE) {
  const positions = [], colors = [], color = new THREE.Color();
  function face(a, b, c, tint) {
    positions.push(...a, ...b, ...c);
    color.setHex(tint);
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b);
  }
  function ring(r, z) {
    return Array.from({ length: 12 }, (_, i) => {
      const angle = i * Math.PI / 6;
      return [r * Math.cos(angle), r * Math.sin(angle), z];
    });
  }
  function bevel(outer, inner, shades) {
    for (let i = 0; i < outer.length; i++) {
      const j = (i + 1) % outer.length, tint = shades[i % shades.length];
      face(outer[i], outer[j], inner[j], tint);
      face(outer[i], inner[j], inner[i], tint);
    }
  }

  const edge = ring(1, .065), rim = ring(.925, .11), lip = ring(.81, .11), field = ring(.745, .065);
  bevel(edge, rim, [0x774018, 0x99501a, 0x5c331a, 0x4a2919, 0x72391a, 0x55301a]);
  bevel(rim, lip, [0xffc12a, 0xffda4e, 0xffef88, 0xfff8ca, 0xffffe1, 0xffe87b,
    0xffca29, 0xf38c18, 0xe77912, 0xffad1a, 0xffe373, 0xfff6a9]);
  bevel(lip, field, [0xb46012, 0x9b4812, 0x973f12, 0xa84b11, 0xba5812, 0xd8790c,
    0xffbd24, 0xffea73, 0xfff09a, 0xffdf5c, 0xffc42c, 0xef9618]);
  for (let i = 1; i < field.length - 1; i++) face(field[0], field[i], field[i+1], 0xffc83b);

  const crown = [[-.43,-.24],[.43,-.24],[.635,.34],[.26,.055],[0,.59],[-.26,.055],[-.635,.34]];
  const stamp = crown.map(([x,y]) => [x,y,.105]);
  bevel(crown.map(([x,y]) => [x,y,.065]), stamp, [0x74341a, 0xb74c12, 0xfff597, 0xffec6d, 0xfffcc2, 0xffed85, 0xc66014]);
  const bronze = 0x853916;
  face(stamp[0], stamp[1], stamp[3], bronze);
  face(stamp[0], stamp[3], stamp[5], bronze);
  face(stamp[1], stamp[2], stamp[3], 0x9c4311);
  face(stamp[3], stamp[4], stamp[5], 0x9c4311);
  face(stamp[5], stamp[6], stamp[0], 0x9c4311);
  face([-.4,-.34,.1],[-.37,-.47,.1],[.37,-.47,.1], bronze);
  face([-.4,-.34,.1],[.37,-.47,.1],[.4,-.34,.1], bronze);
  face([-.12,-.052,.11],[0,-.196,.11],[.12,-.052,.11], 0xffde4b);
  face([-.12,-.052,.11],[.12,-.052,.11],[0,.115,.11], 0xfff8bf);

  // Half a turn about Y preserves winding and keeps the reverse upright.
  const count = positions.length;
  for (let i = 0; i < count; i += 3) {
    positions.push(-positions[i], positions[i+1], -positions[i+2]);
    colors.push(colors[i], colors[i+1], colors[i+2]);
  }
  bevel(ring(1, -.065), edge, [0xf69a17, 0xffda42, 0xfff498, 0xffb31a, 0xdd7714, 0x914410]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}
