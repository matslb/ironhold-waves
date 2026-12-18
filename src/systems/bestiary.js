import { healthFrame, updateHealthBar } from "./enemyLevel.js";
import { delveWorkshop } from "./delveFoes.js";
import { createEnemyMotion } from "./enemyMotion.js?v=20261216-duel";

// The valley's adversaries share an ivory eclipse over a dark, carved silhouette.
// The raised inlays on each moving body part are one vertex-coloured mesh.
// Geometry and pigments are immutable across encounters. Animated opacity and
// health colours belong to the individual actor.
const ink = 0x191828, plum = 0x4c264a;
const bone = 0xffe9b1, brass = 0xe5a650, ember = 0xf2533d, crimson = 0x9e2440;
const pine = 0x214750, jade = 0x53b79a, blue = 0x39517b;

const pigments = {
  leather: 0x743343, darkLeather: ink, cloth: crimson, iron: 0x374566, steel: 0x9abcc7,
  gold: brass, skin: 0x8f5445, fur: 0x292438, bone, wood: 0x7b3f3c, charcoal: ink,
  emberEye: 0xff683d, dragonEye: 0xff8c36, dragonScale: 0x403859,
  dragonBelly: 0xc06e51, spiderCarapace: 0x302448,
  wisp: 0x62dbc4, wispCore: 0xfaffd0, banditTunic: 0x406778,
  banditHood: 0x202e48, banditMask: ink, bowWood: 0xf3bd66, viperScale: 0xc86341,
  viperBelly: bone, viperHood: 0x442343, boneArmor: 0x39456b, darkStone: 0x202139,
  necroticGlow: 0xff6041, bogHide: 0x204553, bogMoss: 0x3e806b, bogMuck: 0x252341,
  rootwood: 0x512b42, briarLeaf: 0x86394a, briarThorn: 0xe49456
};

export function createBestiary(THREE, shared) {
  const palette = Object.create(shared);
  for (const [name, colour] of Object.entries(pigments)) {
    const pigment = shared[name].clone();
    pigment.color.setHex(colour);
    if (pigment.isMeshStandardMaterial) {
      pigment.flatShading = true;
      pigment.metalness = Math.min(pigment.metalness, 0.26);
    }
    palette[name] = pigment;
  }

  const cache = new Map();
  const relief = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.86 });
  const enamel = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  function cached(key, make) {
    if (!cache.has(key)) cache.set(key, make());
    return cache.get(key);
  }
  function carve(key, draw, lit = true) {
    const geometry = cached(key, () => {
      const positions = [], colours = [], colour = new THREE.Color();
      function triangle(tone, a, b, c) {
        colour.setHex(tone);
        positions.push(...a, ...b, ...c);
        for (let i = 0; i < 3; i++) colours.push(colour.r, colour.g, colour.b);
      }
      function panel(tone, a, b, c, d) {
        triangle(tone, a, b, c);
        triangle(tone, c, d, a);
      }
      function fold(tone, crown, rim) {
        rim.forEach((p, i) => triangle(tone, crown, p, rim[(i + 1) % rim.length]));
      }
      function gem(tone, x, y, z, w, h, relief = 0.024) {
        fold(tone, [x, y, z - relief], [[x, y + h, z], [x + w, y, z], [x, y - h, z], [x - w, y, z]]);
      }
      function tine(tone, base, end, width) {
        const a = new THREE.Vector3(...base), b = new THREE.Vector3(...end);
        const tangent = b.clone().sub(a).normalize();
        const u = new THREE.Vector3(0, 0, 1).cross(tangent).normalize().multiplyScalar(width);
        const v = tangent.cross(u);
        const rim = [u, v, u.clone().negate(), v.clone().negate()].map(d => d.add(a).toArray());
        fold(tone, end, rim);
        panel(tone, ...rim);
      }
      draw({ triangle, panel, fold, gem, tine });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
      geo.computeVertexNormals();
      return geo;
    });
    const mesh = new THREE.Mesh(geometry, lit ? relief : enamel);
    mesh.name = key;
    mesh.castShadow = mesh.receiveShadow = lit;
    return mesh;
  }

  // Shared woodcut inlays. The gold split diamond marks a melee opening,
  // the blue bolt a live charge. Both can coexist above one health bar.
  function statusInlay(spark) {
    const badge = carve(spark ? "charged" : "open", ({ gem, triangle, panel }) => {
      gem(ink, 0, 0, .01, .17, .19, -.003);
      gem(spark ? 0x68eafa : 0xffc043, 0, 0, .016, .139, .16, -.003);
      if (spark) {
        triangle(ink,[.04,.13,.025],[-.075,-.02,.025],[.026,-.02,.025]);
        triangle(ink,[-.04,-.13,.025],[.075,.02,.025],[-.026,.02,.025]);
      } else {
        gem(ink, 0, 0, .022, .076, .104, -.003);
        gem(bone, 0, 0, .029, .039, .058, -.002);
        for (const sign of [-1, 1]) {
          const x = sign * .195;
          panel(ink, [x, .035, 0], [x*1.6, .035, 0], [x*1.6, -.035, 0], [x, -.035, 0]);
          triangle(bone, [x, .024, .004], [x*1.56, 0, .004], [x, -.024, .004]);
        }
      }
    }, false);
    badge.visible = false;
    badge.position.set(0, .254, .02);
    return badge;
  }

  // Twin green notches replace the single blue ally cue while a partner
  // can follow up. Both leave the space above the bar for status diamonds.
  const chevronInset = dragon => dragon ? .62 : .53;
  function allyChevrons(dragon, follow) {
    const key = (dragon ? "royal-" : "foe-") + (follow ? "follow" : "focus");
    return carve(key, ({ triangle }) => {
      for (const side of [-1, 1]) {
        for (let i = 0; i < (follow ? 2 : 1); i++) {
          const x = (chevronInset(dragon) + .19 * i) * side;
          triangle(ink, [x,0,.012], [x+.19*side,.16,.012], [x+.19*side,-.16,.012]);
          triangle(follow ? 0x85ffc0 : 0x78edff, [x+.035*side,0,.02], [x+.17*side,.113,.02], [x+.17*side,-.113,.02]);
          triangle(ink, [x+.116*side,0,.023], [x+.2*side,.087,.023], [x+.2*side,-.087,.023]);
        }
      }
    }, false);
  }

  function updateInlays(enemy, allyTime = 0, followTime = 0, covered = false, camera, heroLevel, detailed) {
    const root = enemy.healthRoot;
    updateHealthBar(root, enemy.hpFill, enemy.level, heroLevel, camera);
    const cues = root.userData.cues;
    cues.visible = detailed;
    if (!detailed) return;
    const cueY = root.userData.frame.scale.y / 2 + .2;
    if (covered && !root.userData.shield) {
      const shield = carve("guard-badge", ({fold, gem}) => {
        for (const [size, z, colour] of [[1,0,ink],[.85,.005,0x90edff],[.64,.01,0x1856a1]]) {
          const point = (x,y) => [x*size,y*size,z];
          fold(colour, [0,0,z], [point(-.15,.1),point(0,.16),point(.15,.1),
            point(.13,-.06),point(0,-.18),point(-.13,-.06)]);
        }
        gem(bone,0,0,.016,.04,.07,-.005);
      }, false);
      root.userData.shield = shield;
      cues.add(shield);
    }
    if (root.userData.shield) {
      root.userData.shield.visible = covered;
      root.userData.shield.position.set(enemy.sparkTime > 0 ? -.27 : 0, cueY, .02);
    }
    for (const key of ["ally", "followUp"]) {
      const time = key === "followUp" ? followTime : followTime > 0 ? 0 : allyTime;
      if (!root.userData[key]) {
        if (!(time > 0)) continue;
        root.userData[key] = allyChevrons(enemy.type === "dragon", key === "followUp");
        cues.add(root.userData[key]);
      }
      const badge = root.userData[key];
      badge.visible = time > 0;
      badge.scale.y = Math.min(1, Math.max(0, time * 4));
    }
    for (const key of ["openTime", "sparkTime"]) {
      if (!root.userData[key] && !(enemy[key] > 0)) continue;
      const spark = key === "sparkTime";
      if (!root.userData[key]) {
        root.userData[key] = statusInlay(spark);
        cues.add(root.userData[key]);
      }
      const badge = root.userData[key];
      badge.visible = enemy[key] > 0;
      if (badge.visible) {
        badge.position.y = cueY;
        badge.position.x = (covered || enemy.openTime > 0) && enemy.sparkTime > 0 ? (spark ? .27 : -.27) : 0;
        badge.scale.setScalar(.6 + .4 * Math.min(1, enemy[key] * 3));
      }
    }
  }

  // Match the billboard's left-anchored animation, including wider dragon bars.
  function health(y, colour, dragon = false) {
    const healthRoot = new THREE.Group();
    healthRoot.position.y = y;
    const w = dragon ? 0.505 : 0.41;
    const frame = healthFrame(2 * w);
    healthRoot.userData.cues = new THREE.Group();
    healthRoot.userData.frame = frame;
    frame.scale.y = .11;
    const geometry = cached("fill-" + w, () => new THREE.PlaneGeometry(2 * w, 1));
    const hpFill = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: colour, toneMapped:false }));
    hpFill.scale.y = .08;
    hpFill.position.z = 0.003;
    healthRoot.add(frame, hpFill, healthRoot.userData.cues);
    return { healthRoot, hpFill };
  }

  const { pose, warning } = createEnemyMotion(THREE);

  function axe() {
    return carve("moon-cutter", ({ fold, gem }) => {
      for (const s of [-1, 1]) {
        fold(0xbed5d9, [s * 0.35, 0, -0.04], [[s * 0.16, 0.16, 0], [s * 0.38, 0.3, 0],
          [s * 0.431, 0.145, 0], [s * 0.431, -0.145, 0], [s * 0.38, -0.3, 0], [s * 0.16, -0.16, 0]]);
        gem(ink, s * 0.252, 0, -0.048, 0.086, 0.129);
        gem(brass, s * 0.252, 0, -0.074, 0.03, 0.061);
      }
      gem(brass, 0, 0, -0.062, 0.161, 0.142);
      gem(crimson, 0, 0, -0.087, 0.071, 0.073);
    });
  }

  // A folded blue kite with brass rails and an ivory rising sun. It
  // folds away as the enemy drops its guard.
  function crestGuard() {
    const mesh = carve("crest-guard", ({ fold, panel, triangle, gem }) => {
      for (const [size, z, colour] of [[1,0,ink],[.92,-.014,brass],[.83,-.028,0x103459]]) {
        const point = (x,y) => [x*size,y*size,z];
        fold(colour, [0,0,z-.025], [
          point(-.59,.4),point(0,.61),point(.59,.4),point(.52,-.19),point(0,-.76),point(-.52,-.19)
        ]);
      }
      for (let i=0; i<8; i++) {
        const a = i*Math.PI/4, x = Math.sin(a), y = Math.cos(a);
        const r = i%2 ? .305 : .4;
        triangle(brass, [x*r,y*r,-.067], [x*.15-y*.05,y*.15+x*.05,-.067], [x*.15+y*.05,y*.15-x*.05,-.067]);
      }
      gem(bone,0,0,-.072,.15,.15);
      gem(ember,0,0,-.1,.065,.08);
      for (const sign of [-1,1]) {
        for (const x of [.71,.93]) {
          const a = sign * x, b = sign * (x + .14);
          panel(brass, [a,-.29,.12], [b,-.11,.23], [b,.29,.23], [a,.41,.12]);
          panel(blue, [a,-.2,.11], [b,-.04,.22], [b,.2,.22], [a,.32,.11]);
        }
      }
    }, false);
    mesh.position.set(0,1.15,-.83);
    return mesh;
  }

  function raider() {
    return carve("ram-mantle", ({ fold, triangle, gem, tine }) => {
      // Split cloak, iron gorget, swept back cheek plates and a row of teeth.
      for (const s of [-1, 1]) {
        fold(crimson, [s * 0.31, 1.18, 0.61], [
          [0, 1.95, 0.25], [s * 0.52, 1.84, 0.22], [s * 0.63, 0.39, 0.65], [s * 0.1, 0.68, 0.74]
        ]);
        fold(ink, [s * 0.62, 1.78, -0.28], [
          [s * 0.32, 1.92, -0.2], [s * 0.82, 1.86, 0], [s * 0.94, 1.53, 0.06], [s * 0.65, 1.43, -0.19],
          [s * 0.28, 1.6, -0.5]
        ]);
        tine(brass, [s * 0.66, 1.73, -0.04], [s * 0.91, 2.01, -0.03], 0.126);
        for (let i = 0; i < 3; i++) {
          const x = 0.15 + i * 0.152;
          tine(i === 0 ? bone : brass, [s * x, 1.78, -0.52 + i * 0.062], [s * (x + 0.08), 1.35 + i * 0.055, -0.55 + i * 0.067], 0.097);
        }
        fold(crimson, [s * 0.2, 0.778, -0.597], [
          [s * 0.05, 1.02, -0.53], [s * 0.32, 1.02, -0.46], [s * 0.36, 0.403, -0.594], [s * 0.046, 0.531, -0.661]
        ]);
        triangle(brass, [s * 0.05, 0.625, -0.65], [s * 0.36, 0.452, -0.6], [s * 0.31, 0.54, -0.623]);
        tine(ink, [s * 0.17, 2.168, 0], [s * 0.323, 1.781, 0.185], 0.175);
        fold(bone, [s * 0.2, 2.05, -0.3], [
          [s * 0.26, 2.27, -0.16], [s * 0.25, 2.02, -0.16], [s * 0.12, 1.9, -0.31], [s * 0.08, 2.084, -0.31],
          [s * 0.19, 2.13, -0.25]
        ]);
        tine(bone, [s * 0.42, 2.45, -0.13], [s * 0.48, 2.72, 0.03], 0.074);
      }
      gem(ink, 0, 1.61, -0.55, 0.21, 0.285);
      gem(ember, 0, 1.61, -0.58, 0.13, 0.2);
      gem(bone, 0, 1.61, -0.61, 0.054, 0.112);
      gem(brass, 0, 2.28, -0.32, 0.09, 0.121);
      for (let i = -1; i <= 1; i++) {
        tine(crimson, [0, 2.39, i * 0.12], [0, 2.67 + i * 0.035, i * 0.16 + 0.12], 0.096);
      }
    });
  }

  function archer() {
    return carve("raven-cowl", ({ triangle, fold, gem, tine }) => {
      for (const s of [-1, 1]) {
        fold(blue, [s * 0.25, 1.42, 0.47], [
          [s * 0.05, 1.85, 0.22], [s * 0.4, 1.68, 0.16], [s * 0.53, 0.57, 0.44], [0, 0.89, 0.41]
        ]);
        fold(pine, [s * 0.29, 1.74, -0.32], [
          [0, 1.87, -0.22], [s * 0.36, 1.81, 0.14], [s * 0.61, 1.49, 0], [s * 0.18, 1.49, -0.35], [0, 1.35, -0.42]
        ]);
        triangle(brass, [s * 0.47, 1.63, -0.19], [0, 1.39, -0.439], [0, 1.47, -0.439]);
        for (let i = 0; i < 3; i++) {
          const x = 0.16 + i * 0.086;
          tine(i === 1 ? blue : pine, [s * x, 1.55, -0.37 + i * 0.056], [s * (x + 0.17), 1.06 + i * 0.112, -0.32 + i * 0.052], 0.091);
        }
        // Pale raven mask, dark eye openings.
        fold(bone, [s * 0.15, 2.12, -0.255], [
          [0, 2.06, -0.259], [s * 0.215, 2.08, -0.224], [s * 0.25, 2.28, -0.13], [0, 2.18, -0.186]
        ]);
        triangle(bone, [s * 0.2, 2.06, -0.214], [s * 0.086, 1.94, -0.252], [s * 0.155, 1.82, -0.22]);
      }
      fold(brass, [0, 1.95, -0.364], [
        [0, 2.105, -0.248], [0.06, 1.94, -0.257], [0, 1.79, -0.26], [-0.06, 1.94, -0.257]
      ]);
      gem(ember, 0, 1.57, -0.403, 0.082, 0.109);
    });
  }

  function warden() {
    return carve("eclipse-crown", ({ gem, fold, panel, tine }) => {
      for (const s of [-1, 1]) {
        fold(blue, [s * 0.28, 1.26, 0.29], [
          [0, 1.7, 0], [s * 0.44, 1.66, 0.025], [s * 0.42, 0.4, 0.42], [0, 0.78, 0.31]
        ]);
        fold(blue, [s * 0.36, 1.66, -0.23], [
          [s * 0.136, 1.71, -0.14], [s * 0.58, 1.86, 0.01], [s * 0.6, 1.44, 0.04], [s * 0.21, 1.5, -0.19]
        ]);
        tine(bone, [s * 0.36, 1.65, -0.11], [s * 0.622, 1.98, 0.02], 0.094);
        tine(brass, [s * 0.152, 2.1, -0.14], [s * 0.27, 2.37, -0.05], 0.082);
        gem(ink, s * 0.08, 1.945, -0.207, 0.085, 0.072, 0.014);
        gem(ink, s * 0.05, 1.812, -0.221, 0.011, 0.052);
        tine(blue, [s * 0.126, 1.77, 0], [s * 0.26, 1.47, -0.116], 0.155);
        for (let i = 0; i < 3; i++) {
          const y = 1.496 - i * 0.116;
          panel(bone, [s * 0.244, y, -0.16], [s * 0.265, y + 0.05, -0.14], [s * 0.047, y - 0.03, -0.259], [s * 0.05, y - 0.094, -0.26]);
        }
        tine(blue, [s * 0.135, 0.99, -0.065], [s * 0.245, 0.5, -0.23], 0.129);
      }
      tine(brass, [0, 2.1, -0.168], [0, 2.399, -0.126], 0.098);
      gem(ember, 0, 2.151, -0.258, 0.05, 0.075);
      gem(brass, 0, 1.005, -0.113, 0.09, 0.105);
    });
  }

  function bog() {
    return carve("fen-thicket", ({ gem, fold, tine }) => {
      for (const s of [-1, 1]) {
        // Cloak of reeds growing out from the hunched back.
        for (let i = 0; i < 5; i++) {
          const x = 0.17 + 0.107 * i, z = -0.226 + i * 0.108;
          tine(i % 2 ? jade : pine, [s * x, 1.594, z], [s * (0.22 + i * 0.173), 2.34 - i * 0.11, z + 0.16], 0.154);
          tine(i % 2 ? pine : 0x85aa66, [s * x, 1.68, z - 0.128], [s * (x + 0.25), 1.05 + 0.22 * Math.sin(i * 1.8), z - 0.46], 0.16);
        }
        fold(bone, [s * 0.35, 1.21, -1.13], [
          [0, 1.1, -1.24], [s * 0.31, 1.15, -1.23], [s * 0.56, 1.44, -0.82], [s * 0.16, 1.34, -0.91], [0, 1.24, -1.24]
        ]);
        tine(bone, [s * 0.23, 0.844, -1.029], [s * 0.423, 1.13, -1.208], 0.09);
        tine(jade, [s * 0.117, 0.837, -1.068], [s * 0.16, 0.535, -1.096], 0.077);
        for (let i = 0; i < 3; i++) {
          const y = 1.42 + i * 0.141;
          fold(i === 1 ? jade : pine, [s * 0.31, y + 0.056, -0.662 + i * 0.102],
            [[0, y, -0.69 + i * 0.147], [s * 0.51, y, -0.438 + i * 0.082], [s * 0.35, y + 0.23, -0.316 + i * 0.09], [0, y + 0.197, -0.432 + i * 0.116]]);
        }
      }
      gem(brass, 0, 1.23, -1.247, 0.101, 0.165);
    });
  }

  function briar() {
    return carve("crowned-hart", ({ gem, fold, tine }) => {
      for (const s of [-1, 1]) {
        const fork = [s * 0.476, 0.34, -0.04];
        fold(bone, [s * 0.153, 0.212, -0.426], [
          [0, 0.144, -0.495], [s * 0.31, 0.16, -0.36], [s * 0.295, 0.28, -0.115], [0, 0.26, -0.22]
        ]);
        tine(brass, [s * 0.2, 0.125, -0.16], fork, 0.1);
        tine(bone, [s * 0.412, 0.29, -0.079], [s * 0.38, 0.662, 0.025], 0.071);
        tine(bone, [s * 0.406, 0.302, -0.051], [s * 0.766, 0.512, 0.097], 0.078);
        for (let i = 0; i < 3; i++) {
          const z = -0.17 + i * 0.15;
          tine(i === 1 ? ember : crimson, [s * 0.17, 0.046, z], [s * (0.41 + i * 0.105), 0.176 - i * 0.178, z + 0.15], 0.155);
        }
      }
      gem(bone, 0, 0.116, -0.498, 0.08, 0.17);
      for (const s of [-1, 1]) {
        fold(brass, [s * 0.162, 0.068, -0.563], [
          [0, 0.105, -0.526], [s * 0.175, 0.065, -0.49], [s * 0.2, 0.018, -0.628], [0, 0.052, -0.717]
        ]);
        tine(bone, [s * 0.131, -0.067, -0.599], [s * 0.197, -0.374, -0.737], 0.067);
      }
      gem(ink, 0, -0.01, -0.69, 0.164, 0.077, 0.062);
    });
  }

  function carapace() {
    return carve("widow-shell", ({ fold, tine }) => {
      // Coordinates in the abdomen's own stretched frame.
      for (const s of [-1, 1]) {
        fold(plum, [s * 0.25, 0.383, 0], [
          [0, 0.437, -0.21], [s * 0.34, 0.15, -0.291], [s * 0.46, 0.165, 0.15], [0, 0.26, 0.417]
        ]);
        tine(bone, [s * 0.23, 0.28, 0.047], [s * 0.509, 0.47, 0.286], 0.113);
        tine(brass, [s * 0.193, 0.278, -0.14], [s * 0.367, 0.51, -0.258], 0.092);
      }
      fold(ember, [0, 0.55, 0], [[0, 0.336, -0.33], [0.196, 0.426, 0], [0, 0.343, 0.33], [-0.196, 0.426, 0]]);
      fold(ink, [0, 0.577, 0], [[0, 0.487, -0.16], [0.069, 0.52, 0], [0, 0.487, 0.16], [-0.069, 0.52, 0]]);
    });
  }

  function cobra() {
    return carve("sunset-hood", ({ gem, fold, tine }) => {
      for (const s of [-1, 1]) {
        fold(ink, [s * 0.32, 0.51, -0.28], [
          [0, 0.27, -0.126], [s * 0.34, 0.189, -0.085], [s * 0.5, 0.578, -0.095], [s * 0.293, 0.88, -0.096],
          [0, 0.74, -0.137]
        ]);
        gem(brass, s * 0.322, 0.536, -0.249, 0.115, 0.244, 0.071);
        gem(crimson, s * 0.322, 0.536, -0.322, 0.072, 0.163);
        gem(bone, s * 0.322, 0.536, -0.346, 0.026, 0.085);
        tine(bone, [s * 0.097, 0.72, -0.298], [s * 0.182, 0.844, -0.341], 0.057);
      }
      gem(brass, 0, 0.686, -0.529, 0.063, 0.123);
      for (const s of [-1, 1]) {
        gem(ink, s * 0.128, 0.672, -0.45, 0.077, 0.055, 0.014);
        fold(crimson, [s * 0.28, 0.416, 0.078], [
          [0, 0.34, -0.053], [s * 0.34, 0.189, -0.085], [s * 0.5, 0.578, -0.095], [s * 0.293, 0.88, -0.096],
          [0, 0.74, -0.137]
        ]);
      }
    });
  }

  function drake() {
    return carve("regal-wyrm", ({ gem, fold, tine }) => {
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const z = -1.73 + i * 0.16;
          tine(i === 0 ? brass : crimson, [s * 0.25, 0.72 - i * 0.15, z], [s * (0.923 - i * 0.07), 1.26 - i * 0.363, z + 0.425], 0.21);
          tine(bone, [s * (0.34 + 0.06 * i), -0.738, 0.174], [s * (0.36 + 0.085 * i), -0.97, -0.03], 0.062);
          tine(bone, [s * (0.47 + 0.08 * i), -0.679, -0.909], [s * (0.48 + 0.107 * i), -0.969, -1.11], 0.062);
        }
        for (let i = 0; i < 3; i++) {
          const z = -0.78 + i * 0.564;
          fold(i === 0 ? crimson : plum, [s * (0.87 - i * 0.085), -0.17, z + 0.168], [
            [s * (0.61 - i * 0.066), 0.206, z - 0.169], [s * (0.58 - i * 0.062), -0.413, z - 0.07],
            [s * (0.51 - i * 0.054), -0.459, z + 0.569], [s * (0.665 - i * 0.071), 0.004, z + 0.645]
          ]);
          tine(brass, [s * (0.78 - i * 0.085), -0.175, z + 0.182], [s * (0.988 - i * 0.079), -0.044, z + 0.575], 0.078);
        }
        fold(bone, [s * 0.25, 0.931, -1.955], [
          [0, 0.802, -2.012], [s * 0.39, 0.814, -1.93], [s * 0.442, 1.16, -1.41], [0, 1.084, -1.568]
        ]);
        tine(bone, [s * 0.226, 0.61, -2.225], [s * 0.244, 0.376, -2.298], 0.066);
        tine(brass, [s * 0.314, 0.78, -1.437], [s * 0.558, 1.4, -1.047], 0.145);
      }
      // Overlapping gorget scales break the hard front of the barrel chest.
      for (let i = 0; i < 4; i++) {
        const y = 0.467 - i * 0.232;
        fold(i % 2 ? crimson : 0xc8483b, [0, y - 0.106, -1.355 + i * 0.032], [
          [0, y, -1.28 + i * 0.03], [0.52, y + 0.134, -1.01], [0.455, y - 0.054, -0.958],
          [0, y - 0.285, -1.256 + i * 0.037], [-0.455, y - 0.054, -0.958], [-0.52, y + 0.134, -1.01]
        ]);
      }
      gem(brass, 0, 0.949, -1.999, 0.106, 0.22);
      gem(ember, 0, 0.949, -2.035, 0.059, 0.118);
    });
  }

  function spirit() {
    return carve("wandering-eye", ({ gem, tine }) => {
      for (const s of [-1, 1]) {
        tine(brass, [s * 0.37, 0.047, -0.025], [s * 0.64, 0.444, 0], 0.091);
        tine(jade, [s * 0.29, -0.18, 0], [s * 0.37, -0.51, 0], 0.084);
      }
      gem(ink, 0, 0.075, -0.398, 0.294, 0.196, 0.086);
      gem(bone, 0, 0.075, -0.449, 0.219, 0.154, 0.062);
      gem(crimson, 0, 0.075, -0.5, 0.089, 0.146);
      gem(ember, 0, 0.075, -0.526, 0.056, 0.117);
    }, false);
  }

  function volleyLight() {
    return carve("dragon-volley", ({gem}) => {
      gem(ink,0,0,0,.092,.126);
      gem(ember,0,0,.052,.078,.1);
      gem(bone,0,0,.1,.04,.06);
    }, false);
  }

  function halo(radius, pigment, segments) {
    const geo = cached("halo-" + radius + "-" + segments, () => new THREE.TorusGeometry(radius, 0.023, 4, segments));
    return new THREE.Mesh(geo, pigment);
  }

  function membrane(side, root, edge) {
    // Each pleat is a dark leather hem, a band of cinnabar and a wine-coloured sail.
    const geometry = cached("sail-" + side, () => {
      const vertices = [...root], colours = new THREE.Color(ink).toArray(), indices = [];
      for (const [i, p] of edge.entries()) {
        const j = 1 + i * 3;
        for (const fraction of [0.45, 0.86, 1]) {
          const v = new THREE.Vector3(...root).lerp(new THREE.Vector3(...p), fraction);
          vertices.push(...v.toArray());
        }
        for (const tone of [i % 2 ? crimson : plum, i % 2 ? ember : 0xc13a3b, ink]) {
          colours.push(...new THREE.Color(tone).toArray());
        }
        if (i) indices.push(0, j - 3, j, j - 3, j - 2, j + 1, j - 3, j + 1, j, j - 2, j - 1, j + 2, j - 2, j + 2, j + 1);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    });
    return new THREE.Mesh(geometry, relief);
  }

  const delve = delveWorkshop(THREE, carve, health, warning);
  return { delve, crestGuard, axe, membrane, palette, health, updateInlays, warning, pose, volleyLight, raider, archer, warden, bog, briar, carapace, cobra, drake, spirit, halo };
}
