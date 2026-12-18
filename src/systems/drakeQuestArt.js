import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { createWoodcraft, gold, cream, teal, ink, amber } from "./woodcraft.js";
import { advanceMount } from "./valleyMotion.js";
import { heatRadius, ventRadius, perchRadius, warmup } from "./drakeQuest.js";

export function broodArt(parent, quest, brood, origin, ground, goods, folk) {
  const { joint, chip, block, band, inlay } = createWoodcraft();
  const root = joint(parent,0,0,0);
  root.visible = false;
  const light = color => new THREE.MeshBasicMaterial({color,toneMapped:false});
  const glow = light(0xffdd74), flame = light(0xff7036);
  // Lay each edge on the actual road grade. A flat disc sinks into the
  // slope or floats above the downhill side of a bend.
  function trace(base,p,radius,color) {
    const geometry = new THREE.RingGeometry(radius-.07,radius,48);
    const pos = geometry.attributes.position;
    for (let i=0;i<pos.count;i++) {
      const dx = pos.getX(i), dz = -pos.getY(i);
      pos.setXYZ(i,dx,ground(p.x+dx,p.z+dz)-base.position.y+.11,dz);
    }
    const circle = new THREE.Mesh(geometry,color);
    base.add(circle);
    return circle;
  }
  const marks = brood.points.map((p,i)=>{
    const base = joint(root,p.x-origin.x,ground(p.x,p.z),p.z-origin.z);
    const ring = trace(base,p,perchRadius,glow);
    const plume = joint(base,0,3,0);
    plume.scale.setScalar(1.32);
    // A split, gilded flight feather on a turquoise vane.
    block(plume,gold,0,0,0,.042,1.12,.045);
    for (let row=0;row<5;row++) {
      for (const side of [-1,1]) {
        const w = .21-.022*row;
        chip(plume,row === 4 ? cream : side === 1 ? teal : gold,
          side*w*.71,row*.16-.23,0,w,.125,.077).rotation.z = side*.55;
      }
    }
    inlay(plume,"quill");
    chip(plume,glow,0,-.69,0,.11,.18,.11);
    return {base,ring,plume};
  });
  const nest = marks[0].base;
  const warmth = trace(nest,brood.points[0],heatRadius,glow);
  const flare = trace(nest,brood.points[0],ventRadius,flame);
  band(nest,ink,0,.05,0,.74,.62,.18);
  band(nest,amber,0,.16,0,.62,.68,.08);
  for (let i=0;i<12;i++) {
    const a=i*Math.PI/6;
    chip(nest,i%2 ? 0x635669 : 0x4b4353,Math.sin(a)*.69,.16,Math.cos(a)*.69,.2,.17,.26).rotation.y=a;
  }
  inlay(nest,"coals");
  const egg = joint(nest,0,.19,0);
  egg.scale.setScalar(1.35);
  goods.questItem(egg,"skyDrake",glow);
  const sparks = Array.from({length:9},(_,i)=>{
    const angle=i*Math.PI*2/9;
    return chip(egg,flame,.37*Math.sin(angle),.1,.37*Math.cos(angle),.052,.114,.052);
  });
  const chick = folk.drake(true);
  root.add(chick.group);

  function paint(dt,time,quiet,player) {
    const stage = quest.progress;
    root.visible = (quest.state === "active" || quest.state === "ready") && stage >= 2
      && Math.hypot(player.x-nest.position.x-origin.x,player.z-nest.position.z-origin.z) < 105;
    if (!root.visible) return;
    const t = quiet ? 0 : time;
    const hot = brood.heat >= warmup;
    egg.visible = stage === 2;
    warmth.visible = egg.visible && !hot;
    flare.visible = egg.visible && hot;
    egg.rotation.z = quiet ? 0 : Math.sin(t*13)*(.01+.035*brood.breaths+brood.heat*.03);
    sparks.forEach((spark,i)=>{
      spark.material = i%3 < brood.breaths ? glow : flame;
      spark.position.y = .13+(.09+.09*Math.sin(t*6+i*2))*(hot ? 3 : 1);
      spark.scale.y = hot ? .24 : .11;
    });
    marks.forEach(({ring,plume},i)=>{
      const selected = quest.state === "active" && !egg.visible && !brood.lost && i === brood.index();
      ring.visible = plume.visible = selected;
      plume.position.y = 3+.12*Math.sin(t*3);
      plume.rotation.set(0, Math.atan2(player.x-brood.points[i].x,player.z-brood.points[i].z),-.32,"YXZ");
    });
    chick.group.visible = stage >= 3;
    if (!chick.group.visible) return;
    let {x,z,yaw} = brood.chick;
    if (stage === 3) {
      // Keep the wing tips out of the chase camera behind the player.
      x -= .7;
      z -= 1.05;
    } else if (stage === 4) {
      // Fly alongside the runner, leaving a clear view down the course.
      x += .64;
      z += 1.38;
    }
    const lift = advanceMount(chick,brood.racing ? 6 : 2,quiet ? 0 : dt*1.42,yaw);
    chick.group.position.set(x-origin.x,ground(x,z)+lift+(stage === 4 ? .72 : 0),z-origin.z);
  }
  return {root,paint};
}
