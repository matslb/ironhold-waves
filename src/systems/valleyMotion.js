import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { ram } from "./mountedCombat.js";

const { sin, cos, PI } = Math;
const { clamp, smoothstep, lerp } = THREE.MathUtils;
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
const pulse = (t, start, peak, hold, end) =>
  smoothstep(t, start, peak) * (1 - smoothstep(t, hold, end));

// One clock per villager, independent of frame rate and the world seed.
// Chest, gaze and sleeves can finish a gesture after the feet have stopped.
export function poseVillager(npc, dt, walking, attentive, line) {
  const p = npc.pose;
  p.time = (p.time ?? npc.walkTime) + dt;
  const t = p.time;
  const weight = p.weight = lerp(p.weight || 0, +walking, damp(13, dt));
  const phase = npc.walkTime += dt * weight * (p.robe ? 8.5 : 7.1);
  const swing = sin(phase) * weight * (p.robe ? .227 : .305);
  const ease = damp(14, dt);
  if (p.line !== line) {
    p.line = line;
    p.speech = 0;
  }
  p.speech = (p.speech || 0) + dt;
  const beat = line ? pulse(p.speech, 0, .29, .64, 1.37) : 0;
  const nod = beat * sin(8 * p.speech);
  const aid = pulse(16 - npc.healCooldown, 0, .19, .49, 1.06);
  const wave = pulse(npc.greeting, .08, .39, .87, 1.32) * (1 - aid);
  const bow = pulse(npc.greeting, 0, .16, .18, .48);
  const broad = p.broad;
  const breath = sin(t * (broad ? 2.17 : 2.63));
  const glance = attentive ? .035 * sin(t * 2.2) : .27 * sin(t * 1.23) * cos(t * .66);
  const blink = pulse(t % (broad ? 4.19 : 3.51), 0, .059, .082, .157);
  for (const eye of p.eyes) eye.scale.y = .038 * (1 - .93 * blink);
  p.neck.rotation.y = lerp(p.neck.rotation.y, glance - swing * .19, ease);
  p.neck.rotation.x = .022 * breath - .119 * bow + .08 * wave - .097 * nod;
  p.neck.rotation.z = .045 * sin(t * 1.53) - .092 * beat;
  p.torso.position.y = .825 + .01 * breath - .022 * weight * sin(phase) ** 2;
  p.torso.rotation.set(-.078 * weight - .065 * bow - .053 * aid, .37 * swing, -.14 * swing + .051 * wave);

  for (const side of [-1, 1]) {
    const leg = side < 0 ? npc.leftLeg : npc.rightLeg;
    const arm = side < 0 ? npc.leftArm : npc.rightArm;
    const greeting = side > 0 ? wave : 0;
    const presenting = side < 0 ? beat : 0;
    const stride = side * swing;
    // Roll over the sole's heel and toe as the foot plants.
    const lift = Math.max(0, side * cos(phase)) * .071 * weight;
    leg.rotation.x = stride;
    leg.position.y = .62 * cos(stride) + (.144 * Math.abs(sin(stride)) - .052 * sin(stride)) + lift;
    const salute = broad ? .83 : 1.68;
    const spread = .075 + greeting * salute + .37 * aid + .21 * presenting;
    arm.rotation.z = lerp(arm.rotation.z, side * spread, ease);
    arm.rotation.x = lerp(arm.rotation.x, -.81 * stride + greeting * (broad ? .78 : .34)
      + .84 * aid + .41 * presenting - .151 * bow + .03 * breath, ease);
    arm.elbow.rotation.x = lerp(arm.elbow.rotation.x, .068 + .23 * weight
      + .51 * greeting + .64 * presenting + .32 * aid, ease);
    const flick = sin(15 * npc.greeting - .69);
    arm.elbow.rotation.z = lerp(arm.elbow.rotation.z, greeting * (.77 + .36 * flick) - side * .137 * aid, ease);
  }
}

// A crowd uses three instanced pieces per livery. Neither camera visibility
// nor an ovation creates additional draws or a mesh per sleeve.
export function createCrowd(folk, materials, seats) {
  const group = new THREE.Group();
  const body = new THREE.Object3D();
  const arm = new THREE.Object3D();
  const kits = materials.map((color, variant) => {
    const rows = seats.filter(seat => seat.variant === variant);
    const master = folk.spectator(color, variant);
    function instance(mesh) {
      const batch = new THREE.InstancedMesh(mesh.geometry, mesh.material, rows.length);
      batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      batch.receiveShadow = true;
      group.add(batch);
      return batch;
    }
    const torso = instance(master.torso);
    const arms = master.sleeves.map(sleeve => instance(sleeve.children[0]));
    return { rows, torso, arms, shoulders: master.sleeves };
  });
  let t = 0, cheer = 10, previousKills = 0, previousWave = 0;
  function update(dt, kills, wave) {
    if (kills > previousKills || wave > previousWave) cheer = 0;
    previousKills = kills;
    previousWave = wave;
    t += dt;
    cheer += dt;
    for (const { rows, torso, arms, shoulders } of kits) {
      for (let i = 0; i < rows.length; i++) {
        const { x, y, z, angle, phase } = rows[i];
        const ripple = pulse(cheer - .18 * sin(angle) - .09 * cos(phase), -.04, .23, .58, 1.42);
        const sway = sin(t * 2 + phase);
        const bounce = sin(t * 8.8 + phase * .7);
        body.position.set(x, y + .018 * sway + ripple * (.09 + .053 * bounce), z);
        body.rotation.set(-.136 + .192 * ripple, angle, .092 * sway, "YXZ");
        body.updateMatrix();
        torso.setMatrixAt(i, body.matrix);
        for (let j = 0; j < 2; j++) {
          const side = j ? 1 : -1;
          const tilt = .99 + .54 * sin(phase + side) + .18 * sway;
          arm.position.copy(shoulders[j].position);
          const reach = shoulders[j].flag
            ? lerp(.48 + .087 * sway, .195 - bounce * .33, ripple)
            : lerp(tilt, .42 - bounce * .35, ripple);
          arm.rotation.set(-.46 + ripple * .37, 0, -side * reach);
          arm.updateMatrix();
          arms[j].setMatrixAt(i, arm.matrix.premultiply(body.matrix));
        }
      }
      torso.instanceMatrix.needsUpdate = true;
      for (const batch of arms) batch.instanceMatrix.needsUpdate = true;
    }
  }
  update(0, 0, 0);
  return { group, update };
}

// Two-beat stride, with a separate recovery arc at the hock. Translate the
// hip only enough to keep the planted hoof on the ground during compression.
function step(leg, phase, run, bird, rise, gallop) {
  const swing = sin(phase) * run;
  // A faster stride shortens the stance and moves the heel farther back.
  const recover = smoothstep(cos(phase), bird ? 0 : -.69 * gallop, .94) * run;
  const rear = leg.position.z > 0;
  const bend = recover * (bird ? .92 : rear ? .65 : -.81);
  const thigh = (bird ? .55 : .457 + gallop * .127) * swing - .46 * bend;
  const shin = thigh + bend;
  const toe = -.38 * recover;
  leg.rotation.x = thigh;
  leg.knee.rotation.x = bend;
  leg.ankle.rotation.x = toe - shin;
  const k = leg.knee.position;
  const a = leg.ankle.position;
  const reach = (y, z, rot) => -y * cos(rot) + z * sin(rot);
  const sole = bird ? .072 : .128;
  const ankle = reach(k.y, k.z, thigh) + reach(a.y - k.y, a.z - k.z, shin);
  leg.position.y = sole + ankle + (bird ? .247 : .187) * recover - rise;
}

// Drive local and online mounts from the same phase. Only a single clock
// advances per rendered frame, and the saddle samples this exact pose.
export function advanceMount(mount, speed, dt, yaw, direction = 1, jump = null, drive = 0) {
  const bird = mount.locomotion === "stride";
  const hover = mount.locomotion === "hover";
  // A waiting mount often faces the rider. Turn into the new heading
  // during the leap instead of snapping through half a revolution.
  const vault = mount.vault;
  if (vault?.boarding) {
    const delta = vault.fromYaw - yaw;
    vault.turn ??= Math.atan2(sin(delta), cos(delta));
    yaw += vault.turn * (1 - smoothstep((vault.elapsed + dt) / vault.duration, 0, .84));
  }
  mount.group.rotation.y = yaw;
  const state = mount.motion ||= { time: 0, run: 0, lean: 0, yaw, beat: 0 };
  const t = state.time += dt;
  const run = state.run = lerp(state.run, clamp(speed / 8, 0, 1), damp(12, dt));
  const change = yaw - state.yaw;
  const turn = Math.atan2(sin(change), cos(change)) / Math.max(.001, dt);
  const lean = state.lean = lerp(state.lean, clamp(turn * .14, -.42, .42) * run, damp(6, dt));
  state.yaw = yaw;
  if (mount.swim) {
    state.beat = sin(t * 2.4);
    state.contactIndex = Math.floor(t * 2.4 / (2 * PI));
    state.bob = .08 * state.beat;
    mount.swim(t);
    // The whale dives nose-first and thrusts its flukes up behind it.
    mount.group.rotation.set(-.045 * run - .27 * drive, yaw, .64 * lean, "YXZ");
    state.bob -= .19 * drive;
    return mount.hoverLift + state.bob;
  }
  const neck = mount.neck;
  const breath = sin(2.22 * t + .36);
  const look = (1 - run) * pulse(t % 6.1, 1.2, 1.64, 2.16, 3.42);
  neck.rotation.y = lean * .45 + .17 * look;
  mount.tail.rotation.y = .19 * sin(3.44 * t) - .67 * lean;
  mount.tail.rotation.z = .086 * sin(3.44 * t - .69);
  if (hover) {
    const stroke = t * 5.42 + .48 * run;
    const flap = .388 * sin(stroke) + .053 * sin(2 * stroke + .68);
    state.beat = sin(stroke - .43);
    state.contactIndex = Math.floor((stroke + PI) / (2 * PI));
    state.planted = null;
    state.bob = .058 * cos(stroke - .54) + .032 * breath;
    for (const wing of mount.wings) {
      wing.rotation.z = wing.baseFold + wing.side * (flap - .42 * drive);
      wing.rotation.x = -.141 + .121 * cos(stroke) + .067 * run;
      wing.rotation.y = -wing.side * (.53 * drive + .103 * run + .04 * sin(stroke - .66));
    }
    mount.group.rotation.set(-.094 * run + .028 * state.beat - .15 * drive, yaw, .46 * lean, "YXZ");
    for (const leg of mount.legs) {
      leg.rotation.x = leg.baseTuck - .16 * run + .064 * sin(stroke - leg.position.z);
    }
    mount.tail.rotation.x = -.082 * sin(stroke - .83) - .09 * run;
    mount.fin.rotation.x = -.137 * sin(stroke - 1.76);
    mount.fin.rotation.y = .18 * sin(3.44 * t - .94) - lean;
    neck.rotation.x = -.38 * drive + .027 * breath + .047 * sin(stroke - .99) - .089 * look;
    return mount.hoverLift + state.bob;
  }

  // Offset the right pair by a quarter-cycle as a trot opens to a gallop.
  const gallop = bird ? 0 : smoothstep(run, .55, 1);
  const cadence = (bird ? 5.94 : 5.25) + run * (bird ? 10.55 : 9.77);
  const phase = mount.walkTime = (mount.walkTime || 0) + dt * direction * cadence * Math.min(1, run * 9);
  // The two diagonal hoof pairs finish their recovery a half cycle
  // apart. In reverse the other edge of the stance is the landing.
  const landing = Math.acos(-.69 * gallop);
  state.contactIndex = Math.floor((phase - direction * landing) / PI);
  const alternate = (state.contactIndex % 2 !== 0) !== (direction < 0);
  state.planted = mount.legs[alternate ? (bird ? 1 : 2) : 0].ankle;
  state.beat = run * cos(phase * 2 - .45 - gallop * 1.22);
  state.bob = run * (bird ? .084 : .047) * (.21 + state.beat);
  for (let i = 0; i < mount.legs.length; i++) {
    const offset = (i === 0 || i === 3 ? 0 : PI) - (i % 2) * gallop * PI / 2;
    step(mount.legs[i], phase + offset, run, bird, state.bob / mount.group.scale.y, gallop);
  }
  neck.rotation.x = (mount.neckBaseTilt || 0) + .022 * breath - .11 * look
    + (bird ? -.089 : .059) * state.beat - (bird ? .091 : .024) * run;
  mount.tail.rotation.x = .06 * breath + run * (bird ? -.163 : -.39) + .107 * state.beat;
  // Lower the antlers, thrust the beak or tuck the muzzle for a shoulder check.
  // Leave the hoof solver in charge of foot placement throughout the pass.
  neck.rotation.x -= drive * (bird ? .88 : mount.mountId === "stag" ? .83 : .49);
  mount.tail.rotation.x -= .27 * drive;
  const fold = jump?.rise ? sin(PI * jump.phase) : 0;
  mount.group.rotation.x = fold ? fold * (.22 - .44 * jump.phase) : 0;
  if (fold) {
    for (const leg of mount.legs) {
      const front = leg.position.z < 0;
      leg.rotation.x += (front ? .67 : -.48) * fold;
      leg.knee.rotation.x += (front ? -1 : .69) * fold;
      leg.position.y += .1 * fold;
    }
    neck.rotation.x -= .17 * fold;
  }
  return state.bob + (jump?.rise || 0);
}

// Logical boarding remains instantaneous. The visual leap is cancellable,
// short at the hitching post and slightly longer across the follow radius.
export function startVault(mount, origin, destination, boarding, quiet = false) {
  mount.vault = {
    from: origin.clone(), fromYaw: mount.group.rotation.y, elapsed: 0, boarding, quiet,
    duration: boarding ? .33 + Math.min(.24, .036 * origin.distanceTo(destination)) : .36
  };
}

export function advanceVault(mount, position, dt) {
  const vault = mount.vault;
  if (!vault) return;
  const t = (vault.elapsed += dt) / vault.duration;
  if (t >= 1 || vault.from.distanceToSquared(position) > 14 ** 2) {
    mount.vault = null;
    return;
  }
  const progress = smoothstep(t, .03, .95);
  const arc = sin(PI * smoothstep(t, .015, .92));
  const height = lerp(vault.from.y, position.y, smoothstep(t, vault.boarding ? .035 : .27, vault.boarding ? .69 : 1));
  position.lerp(vault.from, 1 - progress);
  position.y = height + (vault.quiet ? .085 : .48) * arc;
}

export function ridePosture(actor, mount, dt, twist = 0, quiet = false) {
  const { run = 0, lean = 0, beat = 0 } = mount?.motion || {};
  const ease = damp(14, dt);
  const rise = mount?.vault && !mount.vault.quiet ? sin(PI * clamp(mount.vault.elapsed / mount.vault.duration, 0, 1)) : 0;
  // Absorb the rising saddle in the waist while keeping both boots seated.
  const m = actor.motion;
  const hover = mount?.locomotion === "hover";
  const pitch = -.115 * run - .129 * rise - beat * (hover ? .022 : .044);
  const bank = lean * (hover ? .58 : .34);
  const seal = actor.burstRing || actor.resolveAura;
  if (seal?.visible) seal.position.y -= mount.seatHeight + (mount.hoverLift || 0) + (mount.motion?.bob || 0);
  // Rider and mount share one contact clock, including the network delay
  // correction. Gather, drive through the hit, then settle back into stride.
  const action = actor.attacking ? actor.attackKind : actor.actionAnim;
  const t = action !== "ram" ? 0 : actor.attacking ? actor.attackTimer / actor.attackDuration
    : actor.actionAnimTimer / actor.actionAnimDuration;
  const drive = m.ram = (quiet ? .32 : 1) * (pulse(t,.15,ram.contact,.45,.81)
    - .24 * pulse(t,0,.12,.15,.29) - .13 * pulse(t,.67,.82,.83,1));
  const dodge = actor.rollTimer > 0 ? sin(PI * actor.rollTimer / .38) : 0;
  const fold = actor.jump?.rise ? sin(PI * actor.jump.phase) : 0;
  // The horse finishes a reversal over several frames. Keep the spine
  // within a seated turn while the hips catch up.
  m.waist.rotation.y += clamp(twist, -.36, .36);
  m.waist.rotation.x += pitch - .36 * drive - .31 * dodge - .24 * fold;
  m.waist.rotation.z += bank;
  m.waist.position.y -= .029 * beat + .094 * rise;
  m.neck.rotation.x += .22 * drive - pitch * .62;
  m.neck.rotation.z -= bank * .54;
  m.mantle.rotation.x = lerp(m.mantle.rotation.x, -.22 - run * .312 - .065 * beat, ease);
  m.mantle.rotation.z = lerp(m.mantle.rotation.z, -lean * .72, ease);
  m.drape.morphTargetInfluences[0] = (.29 + .64 * run) * (.53 + .44 * sin((mount?.motion?.time || 0) * 9));
  if (m.plume) m.plume.rotation.x -= .33 * run + .115 * beat;
  for (const side of [-1, 1]) {
    const arm = side < 0 ? actor.leftArm : actor.rightArm;
    arm.rotation.x += .18 + .15 * run - .066 * beat + .29 * rise;
    arm.rotation.z += side * (.06 + .26 * rise) + .175 * lean;
  }
}
