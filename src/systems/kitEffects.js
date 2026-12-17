// One print pass for all kit impacts. Cut ribbons, four-sided shards and
// segmented arcs live in world space so a spinning camera cannot drag them.
import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { kitColors } from "../content/marketKits.js";

const { sin, cos, PI, min, max } = Math;
const turn = 2 * PI;
const vector = () => new THREE.Vector3();
const limit = 16;
// A full storm has three local forks (6 segments each) and a 14-segment chain.
const maxVertices = (3*6+14)*8*3;
const inks = (life, shadow, ink, edge) => ({
  life, shadow:new THREE.Color(shadow), ink:new THREE.Color(ink), edge:new THREE.Color(edge)
});
const palette = {
  cinder: inks(.53, 0xc93118, kitColors.cinder, 0xffe570),
  gale:   inks(.42, 0x087e83, kitColors.gale, 0xdcfff1),
  storm:  inks(.34, 0x2150cd, kitColors.storm, 0xe5fcff),
  rime:   inks(.58, 0x2863ab, kitColors.rime, 0xf2ffff),
  thorn:  inks(.54, 0x215031, kitColors.thorn, 0xe0fa70),
  dawn:   inks(.49, 0xdd7e1a, kitColors.dawn, 0xfff8c4),
  dusk:   inks(.45, 0x870c43, kitColors.dusk, 0xff8967),
  stone:  inks(.52, 0x88432d, kitColors.stone, 0xffcf81),
  echo:   inks(.57, 0x7952c5, kitColors.echo, 0xffecff),
  void:   inks(.51, 0x311654, kitColors.void, 0xeb91ff)
};
const valid = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);

export function createKitEffects(scene) {
  const geometry = new THREE.BufferGeometry();
  const buffer = size => new THREE.BufferAttribute(new Float32Array(limit*maxVertices*size), size).setUsage(THREE.DynamicDrawUsage);
  const positions = buffer(3), colors = buffer(4);
  const attributes = [positions,colors];
  geometry.setAttribute("position",positions);
  geometry.setAttribute("color",colors);
  const material = new THREE.MeshBasicMaterial({
    side:THREE.DoubleSide, transparent:true, vertexColors:true, depthWrite:false, toneMapped:false
  });
  material.forceSinglePass = true;
  const layer = new THREE.Mesh(geometry,material);
  layer.name = "Suncrest • kit strikes";
  layer.frustumCulled = layer.visible = false;
  layer.renderOrder = 4;
  geometry.setDrawRange(0,0);
  scene.add(layer);

  // Slots own their endpoints. A projectile or a fallen foe can disappear
  // on the same tick its effect begins. Replace the oldest in a large crowd.
  const slots = Array.from({length:limit}, () => ({ origin:vector(), link:vector(), life:0 }));
  let next = 0;
  function strike(affix, point, target, quiet = false) {
    if (typeof affix !== "string" || !Object.hasOwn(palette,affix) || !valid(point)) return;
    const slot = slots[next];
    next = (next+1)%limit;
    slot.affix = affix;
    slot.origin.copy(point);
    slot.quiet = quiet;
    slot.age = 0;
    slot.life = quiet ? .29 : palette[affix].life;
    slot.link.set(0,0,0);
    if (valid(target) && Math.hypot(point.x-target.x,point.y-target.y,point.z-target.z) < 24) slot.link.subVectors(target,point);
  }

  const axis = vector(), across = vector(), normal = vector();
  const heel = vector(), l = vector(), r = vector(), u = vector(), d = vector();
  const a = vector(), b = vector(), c = vector(), zero = vector();
  const rim = vector(), root = vector(), outer = vector(), inner = vector();
  let origin, tint, alpha, count;

  function vertex(p, colour) {
    positions.setXYZ(count,p.x+origin.x,p.y+origin.y,p.z+origin.z);
    colors.setXYZW(count++,colour.r,colour.g,colour.b,alpha);
  }
  function face(p,q,s,colour,middle=colour,end=colour) {
    vertex(p,colour);
    vertex(q,middle);
    vertex(s,end);
  }

  function polar(out, angle, radius, y) {
    return out.set(cos(angle)*radius,y,sin(angle)*radius);
  }

  // Faceted kite. A short tip makes a tumbling rock, a longer one a
  // needle. Orthogonal shoulders keep the stamp crisp even seen edge-on.
  function shard(from,to,width,shoulder=.26) {
    axis.subVectors(to,from).normalize();
    if (Math.abs(axis.y) > .95) across.set(0,0,1);
    else across.set(-axis.z,0,axis.x);
    normal.crossVectors(axis,across).normalize();
    across.crossVectors(normal,axis).multiplyScalar(width);
    heel.lerpVectors(from,to,shoulder);
    l.copy(heel).add(across);
    r.copy(heel).sub(across);
    u.copy(heel).addScaledVector(normal,width*.8);
    d.copy(heel).addScaledVector(normal,-width*.8);
    face(l,u,to,tint.edge); face(u,r,to,tint.ink,tint.ink,tint.edge);
    face(r,d,to,tint.shadow,tint.shadow,tint.ink); face(d,l,to,tint.ink,tint.ink,tint.edge);
    face(l,u,from,tint.ink); face(u,r,from,tint.shadow);
    face(r,d,from,tint.shadow); face(d,l,from,tint.shadow);
  }

  // Tilt in the vertical plane, then rotate about the victim. An open arc
  // tapers at either end. A closed one is a fluted seal.
  function ribbon(radius,y,tilt,yaw,start,span,width,rise=0) {
    const closed = span === turn;
    const steps = closed ? 20 : 12;
    const x = cos(yaw), z = sin(yaw);
    for (let i=0; i<=steps; i++) {
      const t = i/steps;
      const angle = start+span*t;
      const v = cos(angle), w = sin(angle)*cos(tilt), h = sin(angle)*sin(tilt);
      const cut = width*(closed ? 1 : sin(t*PI));
      outer.set(v*x-w*z,h,v*z+w*x);
      inner.copy(outer).multiplyScalar(radius-cut);
      outer.multiplyScalar(radius);
      outer.y += y + rise*t;
      inner.y += y + rise*t + cut*.58;
      if (i) {
        face(rim,outer,inner,tint.edge,tint.edge,tint.ink);
        face(inner,root,rim,tint.ink,tint.ink,tint.edge);
      }
      rim.copy(outer);
      root.copy(inner);
    }
  }

  function fork(to,strength) {
    const steps = min(14,4+Math.ceil(to.length()));
    a.set(0,0,0);
    for (let i=1; i<=steps; i++) {
      b.copy(to).multiplyScalar(i/steps);
      if (i<steps) {
        b.x += .17*cos(i*2.43);
        b.z += .16*sin(i*2.43);
        b.y += .24*(i%2 ? 1 : -.58);
      }
      shard(a,b,strength,.45);
      a.copy(b);
    }
  }

  function paint(slot) {
    origin = slot.origin;
    tint = palette[slot.affix];
    const age = slot.age/slot.life;
    const t = slot.quiet ? .31 : age;
    const bloom = 1-(1-t)**4;
    const fade = 1-t*t;
    alpha = min(1,(1-age)*2.4)*(slot.quiet ? .71 : 1);
    const linked = slot.link.lengthSq() > .01;
    if (linked && slot.affix !== "storm") shard(zero,slot.link,.075*fade,.5);
    switch (slot.affix) {
      case "cinder":
        // A broken crown of fire climbs in staggered tongues.
        for (let i=0; i<9; i++) {
          const angle = turn*i/9 + .42*t;
          const height = .4 + (i%3)*.24 + .34*sin(7*t+i);
          polar(a,angle,.44+.3*bloom,-.56+t*.82);
          polar(b,angle+.29,.61+.52*bloom,a.y+height*fade+.38);
          shard(a,b,.22*fade);
          c.copy(b).multiplyScalar(1.2);
          c.y += t*.68+.15;
          shard(b.lerp(c,.56),c,.063*fade);
        }
        break;
      case "gale":
        for (let i=0; i<3; i++) {
          ribbon(.42+1.44*bloom,-.6+i*.3,.2,i*turn/3,4.4*t,2.91,.23*fade,.71);
        }
        break;
      case "storm":
        for (let i=0; i<3; i++) {
          fork(polar(c,turn*i/3,.63+.86*bloom,i===0 ? 1.16 : -.58),.124*fade);
        }
        if (linked) fork(slot.link,.15*fade);
        break;
      case "rime":
        for (let i=0; i<8; i++) {
          const angle = turn*i/8;
          polar(a,angle,.49,-.74);
          polar(b,angle,.57+bloom*(i%2 ? .94 : .48),a.y+bloom*(i%2 ? .98 : 1.82));
          shard(a,b,.206*fade,.33);
        }
        break;
      case "thorn":
        for (let i=0; i<2; i++) {
          const start = i*PI+.8*t;
          ribbon(.93,-.72,0,0,start,4.2*bloom,.26*fade,1.53*bloom);
          for (let j=1; j<=4; j++) {
            const angle = start+1.05*j*bloom;
            polar(a,angle,.86,-.76+.38*j*bloom);
            polar(b,angle+.13,1.35,a.y+(j%2 ? .44 : -.34));
            shard(a,b,.15*fade);
          }
        }
        break;
      case "dawn":
        ribbon(.73+.24*bloom,.13,.3,.4,0,turn,.12*fade);
        for (let i=0; i<16; i++) {
          const angle = turn*i/16+.3*t;
          polar(a,angle,.65,.12);
          polar(b,angle,.84+bloom*(i%2 ? .48 : .88),i%2 ? -.58 : .86);
          shard(a,b,.109*fade);
        }
        break;
      case "dusk":
        for (let sign=-1; sign<=1; sign+=2) {
          ribbon(1.42,.11,.82*sign,1.4,sign*PI/2+t*2.7,4.4,.39*fade);
        }
        break;
      case "stone":
        for (let i=0; i<10; i++) {
          const angle = turn*i/10;
          const y = -.62+(4.2+i%3)*t-6.26*t*t;
          polar(a,angle,.45+t*1.29,y);
          polar(b,angle+.28,.72+t*1.29,y+.32+.18*cos(i*3+t*6));
          shard(a,b,(i%2 ? .22 : .14)*fade,.49);
        }
        break;
      case "echo":
        for (let i=0; i<2; i++) {
          const delay = max(0,t-i*.18);
          const height = .08+i*.27;
          ribbon(.65+1.01*delay,height,.37,.3,0,turn,.18*fade);
          ribbon(.65+1.01*delay,height,1.2,1.7,0,turn,.094*fade);
        }
        break;
      case "void":
        for (let i=0; i<5; i++) {
          const angle = turn*i/5+2.8*t;
          const radius = 1.86-1.42*t;
          ribbon(radius,-.3,.54,angle,0,1.4,.31*fade);
          polar(a,angle,radius,.18);
          polar(b,angle+.28,radius*.44,-.1);
          shard(a,b,.152*fade);
        }
        break;
    }
  }

  function update(dt) {
    count = 0;
    for (const slot of slots) {
      if (!slot.life) continue;
      slot.age += dt;
      if (slot.age >= slot.life) slot.life = 0;
      else paint(slot);
    }
    layer.visible = count > 0;
    geometry.setDrawRange(0,count);
    if (count) {
      for (const attr of attributes) {
        attr.clearUpdateRanges();
        attr.addUpdateRange(0,count*attr.itemSize);
        attr.needsUpdate = true;
      }
    }
  }
  function clear() {
    next = 0;
    for (const slot of slots) slot.life = 0;
    layer.visible = false;
    geometry.setDrawRange(0,0);
  }
  return {strike,update,clear};
}
