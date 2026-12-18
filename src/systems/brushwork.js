// Suncrest effects share one dynamic layer. Every mark is a cut wedge or
// two parallel ink strokes. Positions are sampled in world space at simulation
// cadence, so rotating the camera never drags a trail across the screen.
import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { seededRandom } from "../core/math.js";

const V = THREE.Vector3;
const TAU = Math.PI * 2;
const { sin, cos, min, max } = Math;
const paper = new THREE.Color(0xfff3cd);
const ink = new THREE.Color(0x202d42);
const chips = 256;
const capacity = 12288;
const cuts = { slash: [.14,.57], sweep: [.15,.72], moulinet: [.11,.83], hook: [.17,.68],
  thrust: [.14,.49], skewer: [.15,.58], shove: [.12,.45] };
const pigments = { arrow: 0xedc688, fire: 0xff772e, lightning: 0x70edff, hex: 0xbf87ff, venom: 0xaddd58 };

export function createBrushwork(scene) {
  const random = seededRandom("Suncrest strokes");
  const geo = new THREE.BufferGeometry();
  const attribute = size => new THREE.BufferAttribute(new Float32Array(capacity * size), size).setUsage(THREE.DynamicDrawUsage);
  const positions = attribute(3), colors = attribute(4);
  geo.setAttribute("position", positions);
  geo.setAttribute("color", colors);
  const material = new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
  });
  material.forceSinglePass = true;
  const layer = new THREE.Mesh(geo, material);
  layer.name = "Suncrest • cut strokes";
  layer.frustumCulled = layer.visible = false;
  layer.renderOrder = 5;
  scene.add(layer);

  const marks = [], trails = new Map();
  let n = 0, time = 0, reduced = false;
  const right = new V(), up = new V(), front = new V();
  const a = new V(), b = new V(), c = new V(), d = new V(), point = new V(), side = new V(), dir = new V();

  function vertex(v, tint, alpha) {
    positions.setXYZ(n, v.x, v.y, v.z);
    colors.setXYZW(n++, tint.r, tint.g, tint.b, alpha);
  }
  function quad(v, w, x, y, tint, start, end) {
    if (n + 6 > capacity) return;
    vertex(v,tint,start); vertex(w,tint,start); vertex(x,tint,end);
    vertex(x,tint,end); vertex(y,tint,end); vertex(v,tint,start);
  }

  // A long point, short heel and unequal shoulders keep the marks angular.
  function gouge(p, angle, length, width, tint, alpha, heel = .43) {
    dir.copy(right).multiplyScalar(cos(angle)).addScaledVector(up, sin(angle));
    side.copy(up).multiplyScalar(cos(angle)).addScaledVector(right,-sin(angle));
    a.copy(p).addScaledVector(dir, -length * heel);
    b.copy(p).addScaledVector(side, width);
    c.copy(p).addScaledVector(dir, length);
    d.copy(p).addScaledVector(side, -width);
    quad(a,b,c,d,tint,alpha,alpha);
  }

  function burst(origin, color, count, kind = "hit") {
    const tint = new THREE.Color(color);
    const lift = kind === "boon", dust = kind === "step", evade = kind === "evade";
    const guard = kind === "parry" || kind === "block";
    if (!dust && !evade && !lift && marks.length < chips) {
      marks.push({ kind, origin: origin.clone(), tint, flash: true, angle: guard ? 0 : random() * 1.5,
        born: time, life: kind === "parry" ? .35 : .2 });
    }
    if (reduced) count = dust ? 0 : min(count, 3);
    for (let i = 0; i < count && marks.length < chips; i++) {
      const angle = TAU * (i + random() * .7) / count;
      const r = (.7 + random() * .8) * (dust ? .11 : lift ? .43 : .18);
      const start = origin.clone();
      start.x += sin(angle) * r;
      start.z += cos(angle) * r;
      const speed = (dust ? .62 : lift ? .18 : evade ? 2.2 : 1.65 + random() * 2.6);
      const velocity = new V(sin(angle) * speed, (dust ? .45 : lift ? 1.75 : 2.8) * (.25 + random()), cos(angle) * speed);
      if (evade) velocity.y *= -.5;
      marks.push({
        kind, origin: start, velocity, tint: i % 4 === 1 && !dust ? paper : tint,
        born: time, angle, life: (dust ? .3 : lift ? .74 : .43) * (.65 + random() * .58),
        size: (.55 + random() * .72) * (dust ? .09 : .16)
      });
    }
  }

  // Copy small fragments off the actual silhouette. Never keep the defeated
  // actor alive, delay a drop or retain a reference to its disposable assets.
  function scatter(actor) {
    if (reduced) return;
    const root = actor.group;
    root.updateWorldMatrix(true, true);
    let left = 34;
    root.traverseVisible(mesh => {
      if (!left || !mesh.isMesh || marks.length >= chips || mesh.material?.transparent ||
          mesh === actor.telegraph || mesh.parent === actor.healthRoot) return;
      const geo = mesh.geometry;
      if (!geo.boundingSphere) geo.computeBoundingSphere();
      const origin = geo.boundingSphere.center.clone().applyMatrix4(mesh.matrixWorld);
      const velocity = origin.clone().sub(root.position);
      velocity.y = .65 + random() * 1.25;
      marks.push({ kind: "flake", origin, velocity, tint: left % 3 ? ink : mesh.material.color?.clone() || paper,
        born: time, angle: random() * TAU, size: min(.31, .09 + geo.boundingSphere.radius * .5), life: .32 + .28 * random() });
      left--;
    });
  }

  function drawMark(m) {
    const t = time - m.born, f = t / m.life, fade = 1 - f;
    if (m.flash) {
      const guard = m.kind === "parry", rays = guard ? 12 : m.kind === "kill" ? 9 : 5;
      const radius = (guard ? 1.13 : m.kind === "kill" ? .89 : .54) * (1 - fade ** 4);
      for (let i = 0; i < rays; i++) {
        const angle = m.angle + TAU * i / rays;
        const r = radius * (i % 2 ? .68 : 1);
        point.copy(m.origin).addScaledVector(right, r * cos(angle)).addScaledVector(up, r * sin(angle));
        gouge(point,angle,r * .54,.064 * fade,m.tint,fade ** .55,.92);
      }
      gouge(m.origin, m.angle + 1.57, .55 * fade, .09 * fade, paper, fade, 1);
      gouge(m.origin, m.angle, .37 * fade, .08 * fade, paper, fade, 1);
      return;
    }
    const flake = m.kind === "flake", dust = m.kind === "step", lift = m.kind === "boon";
    point.copy(m.origin).addScaledVector(m.velocity, t * (1 - .35 * f));
    point.y -= t * t * (flake ? 6 : dust || lift ? 0 : 3.5);
    const angle = flake ? m.angle + t * 8 : lift ? Math.PI * .5 : dust ? m.angle * .1 :
      Math.atan2(m.velocity.dot(up) - t * 7, m.velocity.dot(right));
    const size = m.size * (dust ? .55 + f : 1 - f * f);
    gouge(point, angle, size, size * (flake ? .57 : dust ? .4 : .2), m.tint, (dust ? .5 : 1) * min(1, 2 * fade));
    if (lift) gouge(point, 0, size * .57, size * .14, paper, fade, 1);
  }

  function trace(key, kind, p, axis, color, width, life) {
    let trail = trails.get(key);
    if (trail && (trail.kind !== kind || time - trail.last > .11 ||
        trail.points.at(-1).p.distanceToSquared(p) > 16)) {
      trails.delete(key);
      trail = null;
    }
    if (!trail) {
      if (trails.size >= 48) return;
      trail = { kind, width, life, tint: new THREE.Color(color), points: [] };
      trails.set(key, trail);
    }
    const pts = trail.points;
    if (pts.length && time - trail.last < 1/120 && pts.length > 1) pts.pop();
    pts.push({ p: p.clone(), axis: axis?.clone(), at: time });
    trail.last = time;
    if (pts.length > 28) pts.shift();
  }

  function projectile(shot) {
    const kind = shot.variant || shot.type || "fire";
    if (reduced && kind === "arrow") return;
    const thin = kind === "arrow" && !shot.flaming;
    trace(shot, kind, shot.group.position, null, shot.flaming ? pigments.fire : shot.impactColor || pigments[kind],
      thin ? .033 : .112, thin || reduced ? .08 : .195);
  }

  // A pair of short strokes tracks the shoulders through the rush.
  function ramTrail(mount, color, drive) {
    if (reduced || drive < .08 || !mount.group.visible) return;
    mount.group.updateWorldMatrix(true, false);
    const spread = (mount.swim ? 1.18 : .66) + .24 * drive;
    const height = mount.seatHeight - .16 - .23 * drive;
    for (const sign of [-1, 1]) {
      point.set(sign * spread, height, -.74 - .65 * drive).applyMatrix4(mount.group.matrixWorld);
      dir.set(sign * .38, 1, 0).transformDirection(mount.group.matrixWorld);
      trace(sign < 0 ? mount.group : mount.body, "ram", point, dir, color, .094, .17);
    }
  }

  function hero(actor, mounted = false) {
    if (mounted || !actor.group?.visible) return;
    const kind = actor.attacking ? actor.attackKind : actor.actionAnim;
    if (actor.castGlow?.visible && kind !== "stormcrown") {
      const hand = actor.leftArm.userData.gripRig.hand;
      hand.getWorldPosition(point);
      actor.castGlow.parent.worldToLocal(point);
      actor.castGlow.position.copy(point);
      actor.castGlow.position.z -= .17;
    }
    const cut = cuts[kind];
    if (!Object.hasOwn(cuts, kind) || reduced) return;
    const u = actor.attacking ? actor.attackTimer / actor.attackDuration : actor.actionAnimTimer / actor.actionAnimDuration;
    if (u < cut[0] || u > cut[1]) return;
    const pivot = actor.swordPivot || actor.weaponPivot;
    pivot.updateWorldMatrix(true, false);
    const long = actor.character === "sentinel";
    const sweep = kind === "moulinet" || kind === "sweep";
    const tip = pivot.children[0]?.userData.tipZ ?? (long ? -2.04 : -1.83);
    point.set(0,0,tip).applyMatrix4(pivot.matrixWorld);
    const edge = sweep || kind === "slash" || kind === "hook";
    if (edge) dir.set(0,0,1).transformDirection(pivot.matrixWorld);
    trace(pivot,kind,point,edge ? dir : null,long ? 0x86d5e2 : 0xffbd4a,
      edge ? (sweep ? .52 : .36) : .087, sweep ? .225 : .16);
  }

  function enemy(actor, contact) {
    if (!contact || reduced || (actor.type !== "barbarian" && actor.type !== "bonewarden")) return;
    const t = actor.attackTimer / actor.attackDuration;
    if (t < contact * .65 || t > contact + .11) return;
    const pivot = actor.weaponPivot;
    pivot.updateWorldMatrix(true, false);
    const bone = actor.type === "bonewarden";
    point.set(0, bone ? .04 : .18, bone ? -1.8 : -1.17).applyMatrix4(pivot.matrixWorld);
    dir.set(0,0,1).transformDirection(pivot.matrixWorld);
    trace(pivot, actor.attackType, point, dir, 0xff6f46, .32, .135);
  }

  function drawTrail({points, width, life, tint}) {
    for (let i = 1; i < points.length; i++) {
      const v = points[i - 1], w = points[i];
      const alpha = max(0, 1 - (time - v.at) / life), beta = 1 - (time - w.at) / life;
      if (beta <= 0) continue;
      if (!v.axis) side.subVectors(w.p,v.p).cross(front).normalize();
      const x = v.axis || side, y = w.axis || side;
      const l = width * alpha, r = width * beta;
      // Incised ivory edge, gap, then a broader wash that narrows with age.
      a.copy(v.p).addScaledVector(x, -l * .26);
      b.copy(v.p).addScaledVector(x, l);
      c.copy(w.p).addScaledVector(y, r);
      d.copy(w.p).addScaledVector(y, -r * .26);
      quad(a,b,c,d,tint,alpha * .72,beta * .72);
      a.copy(v.p).addScaledVector(x, -l * .65);
      b.copy(v.p).addScaledVector(x, -l * .42);
      c.copy(w.p).addScaledVector(y, -r * .42);
      d.copy(w.p).addScaledVector(y, -r * .65);
      quad(a,b,c,d,paper,alpha,beta);
    }
  }

  function advance(dt) {
    time += dt;
    for (let i = marks.length - 1; i >= 0; i--) {
      if (time - marks[i].born >= marks[i].life) marks.splice(i,1);
    }
    for (const [key, trail] of trails) {
      if (time - trail.last >= trail.life) trails.delete(key);
      else while (trail.points.length > 2 && time - trail.points[1].at >= trail.life) trail.points.shift();
    }
  }

  function draw(camera) {
    n = 0;
    right.set(1,0,0).applyQuaternion(camera.quaternion);
    up.set(0,1,0).applyQuaternion(camera.quaternion);
    front.set(0,0,1).applyQuaternion(camera.quaternion);
    for (const m of marks) drawMark(m);
    for (const trail of trails.values()) drawTrail(trail);
    layer.visible = n > 0;
    geo.setDrawRange(0,n);
    if (!n) return;
    for (const buffer of [positions, colors]) {
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0,n * buffer.itemSize);
      buffer.needsUpdate = true;
    }
  }
  function clear() {
    marks.length = 0;
    trails.clear();
    layer.visible = false;
    geo.setDrawRange(0,0);
  }
  function reduce(value) {
    reduced = value;
    clear();
  }
  return { advance, draw, clear, reduce, burst, scatter, hero, ramTrail, enemy, projectile };
}

// A broken ring with alternating long and short rays. XY plane, like
// RingGeometry, so a single stamp can lie on the ground or face the viewer.
export function sunSeal(inner, outer, count) {
  const xy = (r, a) => [r * cos(a), r * sin(a), 0];
  const vertices = [];
  const step = TAU / count;
  for (let i = 0; i < count; i++) {
    const t = step * i;
    const left = xy(inner,t - step * .45), right = xy(inner,t + step * .45);
    const shoulder = xy(outer,t), tip = xy(outer * (i % 2 ? 1.09 : 1.24),t);
    vertices.push(...left, ...shoulder, ...right,
      ...xy(outer * .94,t - step * .12), ...tip, ...xy(outer * .94,t + step * .12),
      ...xy(inner * .9,t), ...xy(inner * .96,t + step * .36), ...xy(inner * .9,t + step * .4));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();
  return geo;
}
