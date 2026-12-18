import {
  STRIKE_AT, DRAGON_VOLLEY_TIMES, DRAGON_VOLLEY_SPREAD, MAX_SHOT_LANES, enemyMove, attackReach, canTrackShot
} from "./enemyTactics.js";
export { STRIKE_AT, DRAGON_VOLLEY_TIMES };

const { sin, cos, PI } = Math;
const unit = n => Math.max(0, Math.min(1, n));
function ease(a, b, n) {
  const t = unit((n - a) / (b - a));
  return t * t * (3 - 2 * t);
}
const accent = (t, a, peak, end) => ease(a, peak, t) * (1 - ease(peak, end, t));

// A stationary outline marks reach. The second line travels to that rim,
// arriving at contact. A winding shot has a narrow arrow instead of an area.
function warnings(THREE) {
  const rest = new THREE.BufferGeometry();
  const pool = [];
  function release(mesh) {
    if (mesh.geometry !== rest) pool.push(mesh.geometry);
    mesh.geometry = rest;
    mesh.visible = false;
  }
  function warning(radius) {
    const material = new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false, vertexColors: true, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    });
    const mesh = new THREE.Mesh(rest, material);
    mesh.visible = false;
    mesh.userData.radius = radius;
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    return mesh;
  }
  const laneSegments = 12;
  const laneSize = 2 * (laneSegments + 1);
  const lanesStart = 277;
  function engraving() {
    const geo = new THREE.BufferGeometry();
    const p = new THREE.BufferAttribute(new Float32Array((lanesStart + MAX_SHOT_LANES * laneSize) * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const colours = [], indices = [];
    for (let i = 0; i <= 48; i++) {
      colours.push(.25,.032,.03, 1,.12,.04, 1,.5,.15, 1,1,.85, 1,.78,.3);
      if (i === 48) break;
      for (const offset of [0,1,3]) {
        const j = i * 5 + offset;
        indices.push(j,j+1,j+5, j+1,j+6,j+5);
      }
    }
    for (let i = 0; i < 8; i++) {
      const j = 245 + i * 3;
      indices.push(j,j+1,j+2);
      colours.push(1,1,.77, 1,.36,.13, 1,.36,.13);
    }
    for (let i = 0; i < 2; i++) {
      const j = 269 + i * 4;
      indices.push(j,j+1,j+2, j+1,j+3,j+2);
      colours.push(.8,.15,.026, 1,.27,.06, .8,.15,.026, 1,.27,.06);
    }
    // One beam for a single shot, three for a fan. Keep them in the
    // existing pooled geometry so busy waves still cost one draw per tell.
    for (let lane = 0; lane < MAX_SHOT_LANES; lane++) {
      for (let i = 0; i <= laneSegments; i++) {
        const j = lanesStart + lane * laneSize + 2 * i;
        if (i < laneSegments) indices.push(j,j+1,j+2, j+1,j+3,j+2);
        colours.push(1,.34,.08, 1,.94,.63);
      }
    }
    geo.setIndex(indices);
    geo.setAttribute("position", p);
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colours,3));
    return geo;
  }
  function mark(e, m, ground) {
    const mesh = e.telegraph;
    if (!mesh) return;
    const move = enemyMove(e);
    const {t, at} = m;
    const volley = move?.kind === "fire";
    const end = volley ? DRAGON_VOLLEY_TIMES.at(-1) : at;
    if (!move || !at || e.stunned > 0 || t > end + .19) return release(mesh);
    if (mesh.geometry === rest) mesh.geometry = pool.pop() || engraving();
    mesh.visible = true;
    const p = mesh.geometry.attributes.position;
    const progress = unit(t / at);
    const radial = move.arc === PI;
    const half = move.arc;
    const reach = attackReach(move,e.radius);
    const scale = e.group.scale.x;
    const range = reach / scale;
    const inner = (move.inner || 0) / scale;
    const head = move.inner ? inner + .32 : Math.min(range * .67, mesh.userData.radius);
    const centreZ = move.atTarget ? -e.aimDistance / scale : 0;
    const sweep = head + (range - head) * progress;
    const {x,y,z} = e.group.position;
    const a = e.group.rotation.y;
    const c = cos(a) * scale, s = sin(a) * scale;
    function vertex(i, dx, dz) {
      dz += centreZ;
      const offset = ground ? ground(x + c*dx + s*dz, z - s*dx + c*dz) - y : -y;
      p.setXYZ(i,dx,(offset + .051) / scale,dz);
    }
    function plot(i, angle, r) {
      vertex(i, sin(angle) * r, -cos(angle) * r);
    }
    for (let i = 0; i <= 48; i++) {
      const j = 5 * i, a = (i / 24 - 1) * half;
      plot(j,a,range - .168);
      plot(j+1,a,range - .109);
      plot(j+2,a,range);
      plot(j+3,a,sweep - .085);
      plot(j+4,a,sweep);
    }
    for (let i = 0; i < 8; i++) {
      const a = ((i + .5) / 4 - 1) * half;
      const width = radial ? .102 : move.ranged ? .023 : Math.min(.063,half / 9);
      const j = 245 + i * 3;
      plot(j,a,sweep);
      plot(j+1,a-width,sweep - .318);
      plot(j+2,a+width,sweep - .318);
    }
    // Border both sides of a slash wedge. Hide those edges on radial tells.
    for (let i = 0; i < 2; i++) {
      const j = 269 + i * 4;
      const side = i === 0 ? -1 : 1;
      const edge = side * half;
      if (radial) {
        for (let k = 0; k < 4; k++) plot(j+k,0,0);
        continue;
      }
      plot(j,edge,head);
      plot(j+1,edge-side*.052/head,head);
      plot(j+2,edge,range);
      plot(j+3,edge-side*.052/range,range);
    }
    // During acquisition only the short arrow turns. The straight lanes
    // appear at commitment, including the dragon's two later side shots.
    const tracking = canTrackShot(move, e.attackTimer);
    const spread = move.spread || DRAGON_VOLLEY_SPREAD;
    // A pressure ring uses the three idle lane strips for its inner rim.
    const lanes = move.inner ? 3 : !move.ranged || tracking ? 0 : volley || move.spread ? spread.length : 1;
    for (let lane = 0; lane < lanes; lane++) {
      if (move.inner) {
        for (let i = 0; i <= laneSegments; i++) {
          const j = lanesStart + lane * laneSize + 2 * i;
          const a = 2 * PI * (lane + i/laneSegments) / lanes;
          plot(j,a,inner + .09);
          plot(j+1,a,inner);
        }
        continue;
      }
      const [mx,,mz] = move.muzzle;
      const angle = Math.atan2(-mx, (e.aimDistance || 10) / scale + mz) - spread[lane];
      const dx = sin(angle), dz = -cos(angle);
      for (let i = 0; i <= laneSegments; i++) {
        const j = lanesStart + lane * laneSize + 2 * i;
        const d = (1 + Math.max(15,e.aimDistance || 0) * i / laneSegments) / scale;
        const w = (.068 - .038 * i / laneSegments) / scale;
        vertex(j,   mx + dx*d + dz*w, mz + dz*d - dx*w);
        vertex(j+1, mx + dx*d - dz*w, mz + dz*d + dx*w);
      }
    }
    const hidden = (MAX_SHOT_LANES - lanes) * laneSegments * 6 + (radial && !lanes ? 12 : 0);
    mesh.geometry.setDrawRange(0, mesh.geometry.index.count - hidden);
    p.needsUpdate = true;
    mesh.material.opacity = (tracking ? .64 : .79 + .21 * progress) * (1 - ease(end, end + .19, t));
    mesh.material.color.setRGB(1, .37 + .63 * ease(.5,.92,progress), .31 + .69 * progress);
  }
  return { mark, warning, release };
}

export function createEnemyMotion(THREE) {
  const poses = new WeakMap();
  const { mark, warning, release } = warnings(THREE);
  const up = new THREE.Vector3(0,1,0);
  const tmp = new THREE.Vector3(), end = new THREE.Vector3(), elbow = new THREE.Vector3();
  const origin = new THREE.Vector3();

  function span(mesh, start, tip, length = mesh.geometry.parameters.height) {
    mesh.position.addVectors(start,tip).multiplyScalar(.5);
    tmp.subVectors(tip,start);
    mesh.scale.y = tmp.length() / length;
    mesh.quaternion.setFromUnitVectors(up,tmp.normalize());
  }

  function pivot(parent, y, z, children) {
    const joint = new THREE.Group();
    joint.position.set(0,y,z);
    for (const child of children) {
      child.position.sub(joint.position);
      joint.add(child);
    }
    parent.add(joint);
    return joint;
  }

  // Bind once. All motion is below the network/physics root, preserving
  // world hit volumes, projectile origins and the health billboard.
  function bind(e) {
    const seed = e.bobSeed ?? e.walkTime ?? 0;
    const m = { time: seed, pace: seed, beat: e.wingTime || 0, hurt: 1, health: e.health,
      move: 0, side: 1, strafe: 0, forward: 0, stagger: 0 };
    poses.set(e, m);
    if (e.type === "dragon" && !e.telegraph) {
      e.telegraph = warning(1.2);
      e.group.add(e.telegraph);
    }
    if (e.telegraph) e.group.addEventListener("removed", () => release(e.telegraph));
    if (e.delvePose || e.type === "sandViper" || e.type === "wisp") return m;
    if (e.type === "dragon") {
      m.tail = pivot(e.group,0,.88,[e.tailSegmentsGroup,e.tailTip,...e.spineSpikes.children.filter(s => s.position.z > 1)]);
    }
    const legs = e.legs || e.quadrupedLegs || (e.leftLeg ? [e.leftLeg,e.rightLeg] : []);
    m.hip = e.type === "dragon" ? 0 : e.type === "spider" ? .52 : e.leftLeg.position.y;
    m.core = pivot(e.group,m.hip,0,e.group.children.filter(c => c !== e.healthRoot && c !== e.telegraph && !legs.includes(c)));
    if (e.type === "bonewarden") {
      const arm = e.leftArm;
      m.shoulder = pivot(m.core,1.64 - m.hip,0,[arm]);
      m.shoulder.position.x = arm.position.x;
      arm.position.x = 0;
    }
    if (e.bow) {
      const {string,bowPivot} = e.bow;
      m.thread = string.clone();
      bowPivot.add(m.thread);
    }
    if (e.type === "spider") return m;
    m.feet = legs.map(leg => {
      const [upper,lower,foot] = e.quadrupedLegs
        ? [leg.children[0],null,leg.children[1]]
        : [leg.children[0],leg.children.at(-2),leg.children.at(-1)];
      return { leg,upper,lower,foot,ankle:foot.position.clone(), socket:leg.position.clone() };
    });
    return m;
  }

  // Stance advances linearly against travel. The returning foot arcs up on
  // the swing only, with the knee leading and the other sole bearing weight.
  function stride(phase) {
    const t = phase % 1;
    return t < .5 ? 1 - 4 * t : 2 * ease(.5,1,t) - 1;
  }
  // Heights are in model space under the parent's world yaw and scale.
  function floorOffset(e,m,x,z) {
    const p = e.group.position;
    const dx = x*m.cos + z*m.sin, dz = z*m.cos - x*m.sin;
    return (m.ground(p.x + dx,p.z + dz) - p.y) / e.group.scale.x;
  }
  function step(e, m, i, phase, shift, lift) {
    const { leg, upper, lower, foot, ankle, socket } = m.feet[i];
    const swing = Math.max(0,-sin(phase*2*PI));
    const travel = stride(phase) * m.stride;
    const x = m.strafe * travel * .72, z = -m.forward * travel + shift;
    const y = swing * swing * m.move * (lower ? .166 : .127) + lift;
    leg.position.copy(socket);
    leg.position.y += m.drop + (lower ? 0 : -socket.z * sin(m.core.rotation.x));
    foot.position.set(ankle.x + x, ankle.y + y + socket.y - leg.position.y, ankle.z + z);
    if (m.ground) {
      const px = socket.x + x, pz = socket.z + foot.position.z;
      const h = floorOffset(e,m,px,pz);
      foot.position.y += h;
      foot.rotation.set(-Math.atan((floorOffset(e,m,px,pz+.12)-h)/.12),0,
        Math.atan((floorOffset(e,m,px+.12,pz)-h)/.12));
    }
    end.copy(foot.position);
    end.z -= ankle.z * .42;
    end.y += .024;
    if (lower) {
      const bend = Math.sqrt(Math.max(0, ankle.y ** 2 - end.lengthSq())) * .49;
      elbow.copy(end).multiplyScalar(.5);
      elbow.z -= bend + .052;
      span(upper,elbow,origin);
      span(lower,end,elbow);
    } else {
      span(upper,end,origin);
      const spur = leg.children[2];
      spur.position.y = upper.position.y;
      spur.position.z = upper.position.z;
    }
  }

  function archer(e,m) {
    const {hand,string,bowPivot,arrow} = e.bow;
    const pull = m.load + m.hit;
    const release = accent(m.t,STRIKE_AT.draw,.72,1) * (m.at ? 1 : 0);
    m.core.rotation.set(-.056*m.move + .034*pull + .093*release + .19*m.reel,
      .177*pull + .056*release, -.04*pull + .121*m.reel);
    m.core.position.z = -.126*pull;
    e.bowArmL.rotation.x = -.9 - .06 * pull - .04 * release;
    e.bowArmR.rotation.x = -.55 - .55 * pull - .28 * release;
    e.bowArmR.rotation.y = PI + .865 + .366 * pull + .545 * release;
    const nock = tmp.set(0,0,0);
    hand.localToWorld(nock);
    bowPivot.worldToLocal(nock);
    arrow.visible = m.at > 0 && m.t < STRIKE_AT.draw && !e.stunned;
    if (arrow.visible) elbow.copy(nock);
    else elbow.set(0,0,-.214);
    span(string,elbow,end.set(0,.623,-.214));
    span(m.thread,elbow,end.set(0,-.623,-.214));
    arrow.position.copy(elbow);
    arrow.quaternion.setFromUnitVectors(up,end.set(-.035,0,.05).sub(elbow).normalize());
  }

  function walker(e, m) {
    const bog = e.type === "bogLurker", bone = e.type === "bonewarden";
    const { load, hit, fall, heavy, move, reel, time, core } = m;
    const swing = cos(m.pace * 2*PI) * move;
    const rock = sin(m.pace * 2*PI) * move;
    const push = heavy ? 1.2 : 1;
    m.drop = -.013 + .014 * sin(3*time) - .063 * Math.abs(swing)
      - (bog ? .083 : .058) * load - .058 * fall - .058 * reel;
    core.position.set(rock * (bog ? .095 : .046),m.hip + m.drop,.074 * load - .127 * hit + .072 * reel);
    core.rotation.set(-.074 * move + .14 * load - .24 * hit - .19 * fall + .21 * reel,
      .132 * swing - (heavy ? .25 : .48) * load + .25 * hit + .45 * fall,
      -.054 * rock + .08 * load - .094 * fall + .169 * reel * m.side);
    step(e,m,0,m.pace,-.112*(hit+fall),.082*load);
    step(e,m,1,m.pace+.5,.121*load,.035*fall);
    if (e.bow) return archer(e,m);
    const free = m.shoulder || e.leftArm;
    free.rotation.x = (bog ? .23 : .36) - .39 * swing + .73 * load - .32 * hit + .29 * reel;
    free.rotation.z = (bone ? 0 : bog ? -.284 : -.12) - .28 * load - .29 * hit;
    const hand = e.weaponPivot;
    if (bog) {
      // A broad side rake or a two-shoulder heave. The claw hangs down
      // at rest, unlike the raider and warden's forward-facing grips.
      hand.rotation.set(.19 + .36*swing + (heavy ? 2.23 : .95)*load + 1.35*hit + .47*fall,
        -.3 - .27*load + .69*hit + .86*fall, -.7 + .68*load - .18*hit - .26*fall);
      if (heavy) free.rotation.x += 1.14*load + 1.36*hit + .49*fall;
    } else {
      hand.position.z = (bone ? -.02 : -.04) + .125 * load - (bone ? .344 : .447) * hit - .152 * fall;
      hand.position.y = (bone ? 1.5 : 1.36) - m.hip + .04 * rock + .283*push*load - .103*fall;
      hand.rotation.set(-.12 + .115*swing + (heavy ? 1.49 : bone ? .25 : .51)*load
          + (heavy ? .18 : .23)*hit - (bone ? .11 : .26)*fall + .18*reel,
        -.3 - (heavy ? .12 : .78)*load + .45*hit + (heavy ? .52 : 1.08)*fall,
        -.7 + (heavy ? .61 : -.43)*load + .38*hit + .49*fall);
    }
  }

  function beast(e,m) {
    const {core,time,move,load,hit,fall,reel,heavy} = m;
    const bounce = sin(m.pace * PI * 4);
    m.drop = .054 * move * bounce - .109 * load + .041 * hit - .081 * fall;
    core.position.set(0,m.hip + m.drop,.064*load - .129*hit);
    core.rotation.set(.07*move*bounce - .095*load + .086*hit - .134*fall + .116*reel,
      .085*move*sin(m.pace*2*PI),.079*reel*m.side);
    e.headPivot.rotation.set(.061*sin(4*time) + (heavy ? .41 : -.23)*load - .22*hit - .22*fall + .24*reel,
      -.52*load + .12*hit + .48*fall,.12*load - .16*fall);
    e.jaw.rotation.x = -.34*load - .09*hit;
    e.tail.rotation.z = .13*sin(time*3.6) + .21*load - .23*hit;
    for (let i=0; i<4; i++) {
      const front = i < 2;
      const phase = m.pace + (i===1 || i===2 ? .5 : 0) + (front ? 0 : .055);
      step(e,m,i,phase,front ? -.12*hit : .086*load,front ? .11*hit : 0);
    }
  }

  function spider(e,m) {
    const {core,load,hit,fall,reel,move} = m;
    const bob = .031 * move * sin(4*PI*m.pace) + .013 * sin(4*m.time);
    const rise = bob - .174 * load + .249 * hit - .095 * fall + .086 * reel;
    const shift = .097 * load - .238 * hit;
    core.position.set(0,m.hip + rise,shift);
    e.healthRoot.position.y = 1.38 + .29*hit;
    core.rotation.x = .16 * load - .182 * hit - .097 * fall + .144 * reel;
    for (let i = 0; i < e.legs.length; i+=2) {
      const leg = e.legs[i], rig = leg.userData.spiderRig;
      const {side,index,toe,elbow:knee,foot} = rig;
      const phase = m.pace + index * .48 + (side < 0 ? .5 : 0);
      const sweep = stride(phase) * m.stride * m.forward;
      const z = -.46 + index * .25;
      leg.position.set(side*.24,m.hip + rise - z*sin(core.rotation.x),z+shift);
      const lift = Math.max(0,-sin(phase*2*PI)) * move * .134 + hit * (index < 2 ? .34 : .155);
      rig.knee.position.set(knee.x + side*.133*load,knee.y + lift*.38 - rise*.45,knee.z - sweep*.46);
      const dx = toe.x + .124*side*load;
      const dz = toe.z - sweep - shift - (index < 2 ? .39 : -.13)*hit;
      const h = m.ground ? floorOffset(e,m,leg.position.x + dx,leg.position.z + dz) : 0;
      foot.position.set(dx, .025 + lift + h - leg.position.y,dz).sub(rig.knee.position);
      span(rig.upper,origin,rig.knee.position,rig.upperLength);
      span(rig.shin,foot.position,origin,rig.lowerLength);
    }
  }

  function viper(e,m) {
    const { move,load,hit,fall,time,reel } = m;
    const phase = m.pace * 2*PI + time * 1.7;
    // Start the wave at the neck and pass it back through the tail.
    for (let i = 0; i < e.segments.length; i++) {
      const part = e.segments[i];
      const a = phase + i * .648;
      part.position.x = sin(a) * (.082 + .17*move) * (1 - i*.075) + .091*load*sin(i*1.22);
      part.rotation.y = -.23*move*cos(a) - .113*load*cos(i*1.22);
    }
    e.neckPivot.rotation.set(-.2 + .057*sin(time*3) + .437*load - .276*hit - .129*fall + .28*reel,
      .088*sin(phase + 3) - .262*load, .09*sin(phase) + .25*reel*m.side);
    e.tongue.visible = !m.at && sin(time*4) > .48;
    e.tongue.scale.z = .52 + .44*sin(29*time);
    e.mouthGlow.visible = m.load + m.hit > .14;
    e.mouthGlow.scale.setScalar(.48 + .94*load + 1.65*hit);
  }

  function wisp(e,m) {
    const {time,move,reel,load,hit,fall} = m;
    const pulse = e.state === "pulse";
    const flash = hit + .42*fall;
    const swell = 1 + .073*sin(time*4) - .12*load + .16*flash;
    e.floatRoot.position.set(.06*sin(time*2.4),.996 + .112*sin(time*3.2) + .12*load - .095*flash - .116*reel,
      pulse ? 0 : .099*load - .244*hit);
    e.floatRoot.scale.set(swell + .18*flash, swell + .15*load - .179*flash, swell);
    e.floatRoot.rotation.set(-.168*m.forward*move + .13*reel, .115*sin(time*2.15), -.23*m.strafe*move + .09*cos(time*2.4) + .41*reel);
    e.core.scale.setScalar(1 + .136*sin(time*6.1) + .78*load + .99*hit);
    e.core.material.opacity = .81 + .142*sin(time*5.1);
    e.shell.scale.setScalar(1 + .063*cos(time*5) + .162*flash);
    e.ringA.rotation.set(PI*.5 + .28*sin(time*3) - load,0,time*1.62);
    e.ringB.rotation.set(time*1.45,PI*.5 * (1 - load),.1);
    e.ringC.rotation.set(PI*.36 - load,.58*cos(time*1.44),time*1.7);
    e.ringA.scale.setScalar(1 + (pulse ? 1.08 : .22)*hit);
    e.ringC.scale.setScalar(1 + .36*load + .39*hit);
    for (const [i,spark] of e.sparks.entries()) {
      const a = time*1.56 + i*PI*.5 + 1.75*(load + hit);
      const r = .61 + .058*sin(time*2+i) - .425*load + .51*hit;
      spark.position.set(cos(a)*r,.133*sin(a*2),sin(a)*r - (pulse ? 0 : .64*load));
    }
    for (const [i,mote] of e.trail.entries()) {
      const d = (i+1)*.24;
      mote.position.set(-m.strafe*d*move,.073*sin(time*5-i) - .08*d,m.forward*d*move);
      mote.scale.setScalar((1 - i*.149)*move);
    }
    for (const [i,ember] of e.embers.entries()) {
      const f = (time*.61+i/3)%1;
      const angle = time + i*2*PI/3;
      ember.position.set(cos(angle)*.332,-.39 + f*1.15,sin(angle)*.332);
      ember.material.opacity = .81*sin(f*PI);
    }
  }

  function dragon(e,m,dt) {
    const {time,core,move,t,reel} = m;
    const burning = e.state === "fire" && !e.stunned;
    let blast = 0, inhale = 0, turn = 0;
    // Three bright lozenges count down the volley over the dragon's crest.
    for (const [i,gem] of e.volleyLights.entries()) {
      const at = DRAGON_VOLLEY_TIMES[i];
      gem.visible = burning && t < at;
      if (gem.visible) {
        const top = e.healthRoot.userData.frame.scale.y / 2;
        gem.position.set((i-1)*.26, top + .24 + .06*sin(t*8+i),0);
        gem.scale.setScalar(ease(.012*i,.15,t) * (.72 + .66 * ease(at-.17,at,t)));
      }
    }
    if (burning) {
      inhale = accent(t,0,.371,.5);
      for (const [i,at] of DRAGON_VOLLEY_TIMES.entries()) {
        blast += accent(t,at-.073,at,at+.091);
        turn += (i === 1 ? .088 : i === 2 ? -.088 : 0) * accent(t,at-.092,at,at+.089);
      }
    }
    // A fast downstroke and a longer, folded recovery stroke. Roll into
    // the direction of travel in local space, even while circling a target.
    m.beat += dt * (6.61 + 3.62*move + 1.69*inhale);
    const flap = sin(m.beat + .326*sin(m.beat));
    const lift = .394 + (.483 + .103*move)*flap - .133*inhale;
    const sweep = .156*cos(m.beat) + .132*move + .17*blast;
    e.leftWing.rotation.set(.066 + .095*cos(m.beat),sweep,lift);
    e.rightWing.rotation.set(.066 + .095*cos(m.beat),-sweep,-lift);
    core.position.set(0,.085*cos(m.beat) + .111*inhale,.143*inhale - .095*blast);
    core.rotation.set(.029*sin(m.beat-.48) - .054*m.forward*move + .119*inhale - .117*blast + .094*reel,
      turn, -.131*m.strafe*move + .083*reel*m.side);
    m.tail.rotation.set(-.071*cos(m.beat-1.32) + .097*inhale, .194*sin(time*3.1) - .19*m.strafe*move,0);
    const breath = ease(.112,.48,t) * (1 - ease(DRAGON_VOLLEY_TIMES.at(-1),1,t));
    const open = burning ? .46*breath + .52*blast + .314*inhale : 0;
    e.lowerJaw.rotation.x = -.061 - .034*sin(time*2) - .85*open;
    e.mouthGlow.visible = open > .097;
    e.mouthGlow.scale.setScalar(.36 + 1.34*open + .933*blast);
    e.mouthGlow.material.opacity = unit(.36 + .77*open);
  }

  function pose(e,dt,ground) {
    const m = poses.get(e) || bind(e);
    m.time += dt;
    if (e.health < m.health) {
      m.hurt = 0;
      m.side *= -1;
    }
    m.health = e.health;
    m.hurt += dt;
    m.reel = accent(m.hurt,0,.057,.29);
    m.stagger += ((e.stunned > 0 ? 1 : 0) - m.stagger) * (1 - Math.exp(-dt*17));
    m.reel = Math.max(m.reel,.56*m.stagger);

    m.heavy = e.attackType === "heavy";
    m.at = STRIKE_AT[e.state === "attack" ? e.attackType : e.state] || 0;
    m.t = m.at ? unit(e.attackTimer / Math.max(.001,e.attackDuration)) : 0;
    const at = m.at || 1, t = m.t;
    const weight = 1 - m.stagger*.74;
    const strike = ease(at*(m.heavy ? .747 : .618),at,t);
    const follow = ease(at,at+.143,t);
    m.load = ease(0,.62*at,t) * (1 - strike) * weight;
    m.hit = strike * (1 - follow) * weight;
    m.fall = follow * (1 - ease(at+.164,1,t)) * weight;
    const v = e.velocity;
    const speed = Math.hypot(v.x,v.z);
    const a = e.group.rotation.y;
    const approach = 1 - Math.exp(-dt*16);
    m.strafe += (((v.x*cos(a)-v.z*sin(a))/Math.max(.1,speed)) - m.strafe)*approach;
    m.forward += ((-(v.x*sin(a)+v.z*cos(a))/Math.max(.1,speed)) - m.forward)*approach;
    m.ground = ground;
    m.cos = cos(a)*e.group.scale.x;
    m.sin = sin(a)*e.group.scale.x;
    const pace = unit(speed / Math.max(.01,e.speed)) * weight * (m.at ? .19 : 1);
    m.move += (pace - m.move) * approach;
    if (e.type === "spider" && speed < .01) m.move = 0;
    const cadence = e.type === "spider" ? .182 : e.type === "sandViper" ? .51 : e.type === "briarBeast" ? .272 : .307;
    m.stride = cadence * (.61 + m.move*.39) * ease(0,.25,m.move);
    m.pace += dt * Math.min(4.2,speed / (4 * Math.max(cadence*.64,m.stride) * e.group.scale.x));
    if (e.delvePose) e.delvePose(e,m,floorOffset,stride);
    else if (e.type === "dragon") dragon(e,m,dt);
    else if (e.type === "sandViper") viper(e,m);
    else if (e.type === "wisp") wisp(e,m);
    else if (e.type === "briarBeast") beast(e,m);
    else if (e.type === "spider") spider(e,m);
    else walker(e,m);
    mark(e,m,ground);
  }
  return { pose, warning };
}
