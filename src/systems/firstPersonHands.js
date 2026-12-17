import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { clamp, smoothstep as ease } from "../core/math.js";
import { contactBeat, bowFrame } from "./heroMotion.js";

const up = new THREE.Vector3(0, 1, 0);
const { PI, sin, cos } = Math;

// The grips are solved in eye space. This rig owns its poses and never
// reparents the live hero's weapon, which is still used for combat and FX.
export function createFirstPersonHands({ materials: m, makeBox, makeCylinder, makeCone, buildWeaponModel }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(64, 1, .1, 8);
  const key = new THREE.DirectionalLight(0xffedcf, 2.35);
  const rim = new THREE.DirectionalLight(0xbbe5ff, 1.6);
  key.position.set(-3, 5, 2);
  rim.position.set(2, 3, -4);
  const rig = new THREE.Group();
  const pivot = new THREE.Group();
  scene.add(rig, key, rim, new THREE.HemisphereLight(0xe3f1ff, 0xffc18b, 1.75));
  rig.add(pivot);
  const direction = new THREE.Vector3();

  function arm(side) {
    const hand = new THREE.Group();
    const sleeve = new THREE.Group();
    const cloth = makeCylinder(.089, .125, 1, 8, m.royalBlue, 0, -.5, 0);
    const bracer = makeCylinder(.094, .108, .17, 8, m.iron, 0, -.18, 0);
    const band = makeCylinder(.103, .104, .028, 8, m.gold, 0, -.115, 0);
    const edge = makeCylinder(.11, .114, .024, 8, m.gold, 0, -.26, 0);
    sleeve.add(cloth, bracer, band, edge);
    hand.add(makeBox(.113, .177, .104, m.darkLeather, .045 * side, 0, .024));
    const thumb = makeBox(.115, .054, .073, m.leather, -.009 * side, .04, .064);
    thumb.rotation.z = .32 * side;
    hand.add(thumb);
    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const finger = makeBox(.098, .041, .074, m.leather);
      hand.add(finger);
      fingers.push(finger);
    }
    rig.add(hand, sleeve);
    function dress(character, player) {
      cloth.material = { knight: m.royalBlue, wizard: m.wizardRobe, ranger: m.rangerCloak, sentinel: m.sentinelCoat }[character];
      bracer.material = { knight: m.steel, wizard: m.wizardHat, ranger: m.leather, sentinel: m.iron }[character];
      const source = player.leftArm?.userData?.gripRig;
      edge.material = band.material = m[character + "Trim"] || m.gold;
      if (source && player.motion?.skinId) {
        bracer.material = source.forearm.material;
        edge.material = band.material = source.cuff.material;
      }
      if (source && player.motion?.apparelId === "bracers") {
        const guard = source.forearm.children.find(part => part.isGroup && part.visible);
        if (guard?.children[0]?.material && guard.children[1]?.material) {
          bracer.material = guard.children[0].material;
          edge.material = band.material = guard.children[1].material;
        }
      }
      const open = character === "wizard" && side === -1;
      fingers.forEach((finger, i) => {
        if (open) {
          finger.position.set(.054 + .012 * sin(i), .071 - i * .049, -.06);
          finger.rotation.set(0, .62, .48 - .34 * i);
        } else {
          finger.position.set(-.036 * side, .066 - i * .044, -.024);
          finger.rotation.set(0, -.47 * side, 0);
        }
      });
    }
    function grip(x, y, z, pitch = 0) {
      hand.position.set(x, y, z).applyQuaternion(pivot.quaternion).add(pivot.position);
      hand.quaternion.copy(pivot.quaternion);
      if (pitch) hand.rotateX(pitch);
    }
    function align(spread, reach = 0) {
      // Land the wrist behind the palm so long handles clear the cuff.
      const elbow = side === 1 && character === "sentinel" ? .767 : .416 + .31 * reach;
      sleeve.position.copy(hand.position);
      if (side === 1 && character !== "ranger") sleeve.position.x += .064;
      direction.set(side * elbow * spread, -.63, -.12).sub(sleeve.position);
      cloth.scale.y = direction.length();
      cloth.position.y = -.5 * cloth.scale.y;
      sleeve.quaternion.setFromUnitVectors(up, direction.normalize().negate());
    }
    return { hand, dress, grip, align };
  }

  const right = arm(1), left = arm(-1);
  const shield = new THREE.Group();
  const spark = new THREE.Group();
  const bottom = makeCone(.059, .073, 5, m.wizardTrim, 0, -.0365, 0);
  bottom.rotation.x = PI;
  spark.add(bottom, makeCone(.059, .096, 5, m.lightning, 0, .048, 0));
  const core = makeBox(.044, .044, .044, m.lightningCore);
  core.rotation.z = PI / 4;
  spark.add(core);
  rig.add(shield, spark);

  // Only the active model participates in rendering. Re-equipping a known
  // item reuses even its unique gems, lights and moving bowstring.
  const models = new Map();
  let active, weapon, character, skin, apparel;
  function equip(player, id) {
    if (character !== player.character || skin !== player.motion?.skinId || apparel !== player.motion?.apparelId) {
      skin = player.motion?.skinId;
      apparel = player.motion?.apparelId;
      character = player.character;
      right.dress(character, player);
      left.dress(character, player);
      shield.clear();
      shield.visible = character === "knight";
      spark.visible = character === "wizard";
    }
    if (shield.visible && !shield.children.length && player.shieldPivot) {
      const model = player.shieldPivot.clone();
      model.position.set(0, 0, -.064);
      model.rotation.set(0, 0, 0);
      model.scale.setScalar(.78);
      shield.add(model);
    }
    if (weapon && active === id) return;
    active = id;
    if (weapon) pivot.remove(weapon);
    if (!models.has(id)) models.set(id, buildWeaponModel(id));
    weapon = models.get(id);
    if (character === "knight") weapon.scale.setScalar(.82);
    if (character === "wizard") weapon.scale.setScalar(.603);
    pivot.add(weapon);
  }

  function stringSegment(segment, tip, center) {
    direction.set(0, tip, .15).sub(center);
    segment.position.copy(center).addScaledVector(direction, .5);
    segment.scale.y = direction.length();
    segment.quaternion.setFromUnitVectors(up, direction.normalize());
  }

  function bowPose(player, spread, t, beat, kind) {
    const snap = player.partingPoseTimer > 0 && !kind ? ease(0, .27, player.partingPoseTimer) : 0;
    kind = player.draw?.kind || kind;
    const frame = kind && bowFrame(player, t, kind);
    const lift = snap || frame?.lift || 0;
    const draw = snap ** 6 || frame?.draw || 0;
    const release = ease(beat, beat + .072, t) * (1 - ease(beat + .14, 1, t));
    pivot.position.set((-.394 + .181 * lift) * spread, -.305 + .156 * lift, -.86 - .27 * lift);
    pivot.rotation.set(.07 + .055 * release, 1.36 - 1.385 * lift, -.42 + (kind === "pierce" ? .14 : .385) * lift, "YXZ");
    left.grip(0, -.048, -.1);
    const { upper, lower, center, arrow } = weapon.userData.bowString;
    weapon.userData.bowString.drawAmount = draw;
    center.set(0, 0, .15 + .51 * draw + .14 * (1 - lift));
    stringSegment(upper, .48, center);
    stringSegment(lower, -.48, center);
    arrow.visible = snap ? snap > .8 : t < beat || t > .9;
    arrow.position.copy(center);
    arrow.quaternion.setFromUnitVectors(up, direction.set(.036, .081, -.1).sub(center).normalize());
    right.grip(.052, -.032, center.z);
    right.hand.position.x += .37 * release;
    right.hand.position.y -= .145 * release;
    right.hand.position.z += .53 * release;
  }

  function update(player, weaponId, aspect, dt, time, quiet) {
    if (camera.aspect !== aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
    equip(player, weaponId);
    const spread = clamp(aspect / 1.65, .57, 1.26);
    const motion = player.motion;
    const phase = motion?.phase || 0;
    const gait = quiet ? 0 : motion?.gait || 0;
    const roll = player.rollTimer > 0 && !player.partingPoseTimer ? sin(PI * player.rollTimer / .38) : 0;
    const breath = quiet ? 0 : sin(time * 2.12);
    const hurt = quiet ? 0 : motion?.hurt || 0;
    rig.position.set(.023 * gait * sin(phase), .008 * breath + .017 * gait * cos(2 * phase) - .25 * roll - .07 * hurt, .025 * hurt);
    rig.rotation.z = .016 * gait * sin(phase) + .13 * hurt;

    const action = player.attacking ? player.attackKind : player.actionAnim;
    const kind = Object.hasOwn(contactBeat, action) ? action : "";
    const t = !kind ? 0 : player.attacking ? player.attackTimer / player.attackDuration
      : player.actionAnimTimer / player.actionAnimDuration;
    const beat = contactBeat[kind] || .5;
    const strike = ease(beat * .51, beat, t);
    const wind = ease(0, beat * .47, t) * (1 - strike);
    const drive = strike * (1 - ease(kind === "skewer" ? .76 : .52, 1, t));
    const follow = drive * ease(beat, beat + .19, t);

    if (character === "knight") {
      const bash = kind === "bash" ? drive : 0;
      const guard = (motion?.guard ?? (player.blocking ? 1 : 0)) * (1 - bash);
      const parry = quiet ? 0 : sin(PI * clamp((motion?.parry || 0) / .28, 0, 1));
      const cut = drive - bash;
      const across = kind === "sweep";
      const finish = bash ? 0 : follow;
      pivot.position.set((.359 + .085 * wind - .15 * cut - .17 * finish) * spread,
        -.318 + .09 * wind + .11 * cut - .105 * finish, -.76 + .07 * wind - .27 * cut);
      pivot.rotation.set(.793 + .28 * wind - .64 * cut - (across ? .01 : .38) * finish,
        -.19 - .56 * wind + .303 * cut + (across ? 1.26 : .74) * finish, .29 - .77 * cut, "YXZ");
      right.grip(0, 0, -.03, -PI / 2);
      shield.position.set(-.4 + (-.14 + .115 * guard + .092 * bash - .07 * cut) * spread,
        -.454 + .196 * guard + .22 * bash + .055 * parry, -.76 - .24 * guard - .52 * bash - .082 * parry);
      shield.rotation.set(-.1, .83 - .53 * guard - .59 * bash, -.24 + .18 * guard + .12 * parry);
      left.hand.position.copy(shield.position);
      left.hand.quaternion.copy(shield.quaternion);
    } else if (character === "wizard") {
      const pulse = kind === "burst" || kind === "stormcrown" ? drive : 0;
      const cast = drive - pulse;
      pivot.position.set((.386 - .081 * cast) * spread, -.348 + .038 * wind + .08 * cast, -.91 - .25 * cast);
      pivot.rotation.set(-.251 - .11 * wind - 1.057 * cast, .07 - .109 * cast, -.254 + .28 * cast - .15 * pulse, "YXZ");
      right.grip(0, 0, 0);
      left.hand.position.set((-.355 + .17 * pulse) * spread, -.354 + .13 * wind + .15 * pulse, -.74 - .35 * pulse);
      left.hand.rotation.set(-.53 - .26 * pulse, -.2, 1.08);
      spark.position.copy(left.hand.position);
      spark.position.y += .226 + .011 * breath;
      spark.scale.setScalar(.61 + .76 * wind + .94 * pulse);
      spark.rotation.y = quiet ? 0 : time * 2;
    } else if (character === "sentinel") {
      const across = kind === "moulinet" || kind === "shove";
      const thrust = across ? 0 : drive;
      const pull = kind === "hook" ? follow : 0;
      pivot.position.set((.343 + .048 * wind - .16 * thrust - .19 * pull) * spread,
        -.361 - .046 * wind + .097 * drive, -.783 + .11 * wind - .48 * drive + .39 * pull);
      pivot.rotation.set(.242 - .084 * wind - .078 * thrust + .065 * pull,
        .79 - .52 * wind - .644 * thrust + (across ? .51 * follow : .45 * pull), -1.1 + .67 * drive, "YXZ");
      right.grip(0, 0, 0, -PI / 2);
      left.grip(0, 0, -.788 - .22 * (spread - 1), -PI / 2);
    } else {
      bowPose(player, spread, t, beat, kind);
    }
    left.align(spread);
    right.align(spread, character === "ranger" ? 0 : drive);
  }

  return { scene, camera, update };
}
