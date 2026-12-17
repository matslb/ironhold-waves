import * as THREE from "../vendor/three-0.160.0.module.min.js";
import { familiars } from "./familiars.js";

// Bake each moving part into one vertex-painted mesh. The four sets of
// geometry are shared by rescues, companions and other players' companions.
const cuts = new Map();
const enamel = new THREE.MeshStandardMaterial({vertexColors:true, flatShading:true, roughness:.84,
  emissive:0x171428, emissiveIntensity:.42});
const stone = new THREE.DodecahedronGeometry(1);
const point = new THREE.OctahedronGeometry(1);
const ink = 0x212139, ivory = 0xffedc1, brass = 0xffb64c;
function carve(key, draw) {
  if (!cuts.has(key)) {
    const xyz = [], rgb = [], v = new THREE.Vector3(), paint = new THREE.Color(), pose = new THREE.Object3D();
    function part(color,x,y,z,w,h,d,roll=0,pitch=0,yaw=0,shape=point) {
      pose.position.set(x,y,z);
      pose.rotation.set(pitch,yaw,roll);
      pose.scale.set(w,h,d);
      pose.updateMatrix();
      const vertices = shape.attributes.position;
      paint.setHex(color);
      for (let i=0;i<vertices.count;i++) {
        v.fromBufferAttribute(vertices,i).applyMatrix4(pose.matrix);
        xyz.push(v.x,v.y,v.z);
        rgb.push(paint.r,paint.g,paint.b);
      }
    }
    draw(part, (color,x,y,z,w,h,d) => part(color,x,y,z,w,h,d,0,0,0,stone));
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(xyz,3));
    geometry.setAttribute("color",new THREE.Float32BufferAttribute(rgb,3));
    geometry.computeVertexNormals();
    cuts.set(key,geometry);
  }
  return new THREE.Mesh(cuts.get(key),enamel);
}

function fox(root) {
  const rust = 0xc64622, flame = 0xff862c;
  const body = carve("fox",(cut,round)=>{
    round(rust,0,.4,.04,.22,.22,.43);
    round(flame,0,.63,-.34,.31,.27,.28);
    cut(ivory,0,.36,-.29,.22,.27,.15);
    cut(ivory,0,.56,-.56,.21,.12,.17);
    round(ink,0,.58,-.69,.055,.045,.046);
    for (const s of [-1,1]) {
      cut(ink,s*.19,.84,-.33,.125,.235,.1,-s*.25);
      cut(flame,s*.19,.82,-.385,.082,.16,.08,-s*.25);
      cut(ivory,s*.18,.56,-.48,.17,.11,.1,s*.35);
      round(ink,s*.135,.67,-.563,.046,.058,.04);
      cut(brass,s*.135,.68,-.59,.022,.036,.021);
    }
    cut(brass,0,.76,-.57,.043,.074,.026);
  });
  root.add(body);
  const tail = carve("brush",cut=>{
    cut(rust,0,.13,.27,.166,.166,.37,0,-.52);
    cut(flame,0,.31,.52,.23,.22,.42,0,-.7);
    cut(ivory,0,.49,.73,.155,.145,.29,0,-.76);
  });
  tail.position.set(0,.39,.3);
  body.add(tail);
  const legs = [];
  for (const s of [-1,1]) for (const end of [-1,1]) {
    const leg = carve("paw",(cut,round)=>{
      cut(rust,0,-.106,0,.095,.196,.108);
      round(ink,0,-.27,-.016,.07,.111,.08);
    });
    leg.position.set(s*.123,.37,end*.237);
    root.add(leg);
    legs.push({leg,phase:s*end});
  }
  return (time,step,speed,pulse)=>{
    body.position.y = .012*Math.sin(time*3)+speed*.046*Math.abs(Math.sin(step));
    body.rotation.x = pulse*.19;
    tail.rotation.y = .34*Math.sin(time*3.6);
    tail.rotation.x = -.12*Math.cos(time*2)-pulse*.4;
    for (const {leg,phase} of legs) {
      leg.rotation.x = phase*speed*.72*Math.cos(step);
      leg.position.y = .37+.085*speed*Math.max(0,phase*Math.sin(step));
    }
  };
}

function flier(root,id) {
  const moth = id==="glowroot", owl = id==="blackice";
  const light = familiars[id].color;
  const blue = 0x27588c, plum = 0x57396f;
  const body = carve(id,(cut,round)=>{
    if (moth) {
      round(plum,0,0,0,.108,.118,.32);
      round(ivory,0,.03,-.18,.143,.142,.133);
      for (const s of [-1,1]) {
        cut(ink,s*.077,.05,-.282,.038,.059,.027);
        cut(brass,s*.096,.18,-.248,.025,.164,.027,-s*.41,-.4);
        round(light,s*.158,.32,-.31,.04,.04,.04);
      }
      cut(light,0,0,.244,.085,.085,.17);
    } else if (owl) {
      round(0x535384,0,-.02,0,.264,.314,.271);
      round(ivory,0,-.056,-.1,.195,.226,.198);
      round(0x968eca,0,.19,-.11,.34,.269,.252);
      for (const s of [-1,1]) {
        cut(light,s*.234,.384,-.088,.091,.229,.09,-s*.55);
        round(ink,s*.133,.195,-.301,.152,.145,.085);
        round(0x87ffff,s*.13,.184,-.37,.079,.077,.03);
        round(ink,s*.13,.18,-.393,.04,.047,.014);
        cut(ivory,s*.152,.295,-.38,.188,.059,.043,s*.32);
        cut(brass,s*.095,-.28,-.09,.061,.063,.082);
        cut(0x8986cc,s*.079,-.11,.36,.1,.068,.29,0,.24,s*.22);
      }
      cut(brass,0,.12,-.39,.056,.097,.057);
    } else {
      round(blue,0,0,0,.34,.135,.442);
      cut(light,0,.132,0,.132,.044,.307);
      for (const s of [-1,1]) {
        cut(brass,s*.226,.034,-.369,.065,.06,.25,0,-.12,-s*.21);
        round(ink,s*.155,.06,-.303,.07,.069,.071);
        round(ivory,s*.155,.084,-.35,.045,.045,.041);
      }
      cut(blue,0,0,.54,.052,.041,.46);
      cut(brass,0,0,.924,.066,.054,.141);
      cut(light,0,0,1.036,.034,.031,.088);
    }
  });
  root.add(body);
  const wings = [-1,1].map(s=>{
    const wing = carve(id+"-wing",(cut,round)=>{
      if (moth) {
        cut(plum,.3,0,-.15,.4,.056,.277,0,0,.47);
        cut(light,.315,.029,-.148,.331,.048,.225,0,0,.47);
        cut(0xab70ce,.262,0,.18,.298,.051,.208,0,0,-.55);
        cut(light,.27,.018,.29,.106,.039,.254,0,0,.22);
        round(plum,.39,.069,-.188,.09,.023,.095);
        round(brass,.39,.09,-.188,.049,.02,.052);
      } else if (owl) {
        cut(0x766daa,.254,0,0,.398,.109,.273);
        for (let i=0;i<5;i++) {
          cut(i%2 ? light : ivory,.48-.045*i,-.026,i*.1-.1,.395-.039*i,.064,.095,0,0,-.16*i);
        }
      } else {
        cut(blue,.29,0,.01,.54,.085,.378,0,0,-.13);
        cut(light,.535,0,.057,.391,.039,.16,0,0,-.17);
        cut(brass,.3,.062,-.012,.297,.029,.058,0,0,-.24);
        for (let i=0;i<3;i++) round(ivory,.2+i*.1,.058,.14,.027,.023,.027);
      }
    });
    wing.scale.x = s;
    wing.position.x = s*(moth ? .045 : .16);
    body.add(wing);
    return {wing,s};
  });
  return (time,step,speed,pulse)=>{
    const beat = moth ? 12 : owl ? 5 : 3;
    body.position.y = .094*Math.sin(time*2.8)+.04*Math.sin(time*beat);
    body.rotation.x = .08*Math.cos(time*2.8)-speed*.18+pulse*.32;
    for (const {wing,s} of wings) {
      wing.rotation.z = s*((moth ? .48 : .04)+Math.sin(time*beat)*(moth ? .76 : owl ? .62 : .34)+pulse*.4);
    }
  };
}

const gilded = enamel.clone();
gilded.emissive.setHex(0xff9c09);
gilded.emissiveIntensity = .7;
const goldGlow = new THREE.MeshBasicMaterial({color:0xffd052});
export function createFamiliar(id) {
  const group = new THREE.Group();
  group.name = familiars[id].name;
  const animate = id === "amber" ? fox(group) : flier(group,id);
  const beacon = new THREE.Mesh(point,goldGlow);
  beacon.position.y = .56;
  beacon.scale.set(.078,.16,.078);
  beacon.visible = false;
  group.add(beacon);
  return {id,group,animate,beacon,step:0,pulse:0,placed:false,goal:new THREE.Vector3()};
}

// Trail the outside shoulder, yielding to obstacles before rounding a
// corner. A transition between the valley and a cave snaps in one frame.
export function followHero(pet, owner, yaw, riding, dt, time, ground, blocked, gold, constrain) {
  const {group,goal,id} = pet;
  // The right shoulder camera aims past the hero. Give the wider
  // wings room outside its sight line even while drawing a bow.
  const side = riding ? 2.7 : id==="amber" ? 1.62 : 2.38;
  const back = riding ? 1.45 : .78;
  let dx, dz;
  if (gold) {
    dx = gold.x-owner.x;
    dz = gold.z-owner.z;
    const scale = Math.min(1,3.8/Math.max(.01,Math.hypot(dx,dz)));
    goal.set(owner.x+dx*scale,0,owner.z+dz*scale);
  } else {
    goal.set(owner.x+Math.cos(yaw)*side+Math.sin(yaw)*back,0,owner.z-Math.sin(yaw)*side+Math.cos(yaw)*back);
  }
  if (blocked(owner,goal)) {
    goal.set(owner.x-Math.cos(yaw)*side,0,owner.z+Math.sin(yaw)*side);
    if (blocked(owner,goal)) goal.copy(owner);
  }
  const p = group.position;
  const x = goal.x-p.x, z = goal.z-p.z;
  const dist = Math.hypot(x,z);
  const snap = !pet.placed || dist > 10 || blocked(owner,p);
  const amount = snap ? 1 : 1-Math.exp(-dt*(riding ? 7 : 5));
  const stride = snap ? 0 : amount*dist;
  p.x += x*amount;
  p.z += z*amount;
  constrain?.(p);
  p.y = ground(p.x,p.z)+(id==="amber" ? .008 : (riding ? 2.28 : 1.54));
  const heading = gold ? Math.atan2(-dx,-dz) : !snap && dist>.44 ? Math.atan2(-x,-z) : yaw;
  const turn = heading-group.rotation.y;
  group.rotation.y += Math.atan2(Math.sin(turn),Math.cos(turn))*(snap ? 1 : 1-Math.exp(-dt*10));
  pet.placed = true;
  pet.step += stride*2.6;
  if (pet.beacon.visible !== !!gold) {
    pet.beacon.visible = !!gold;
    group.children[0].traverse(node => { if (node.isMesh) node.material = gold ? gilded : enamel; });
  }
  pet.pulse = Math.max(0,pet.pulse-dt*3);
  pet.animate(time,pet.step,Math.min(1,stride/Math.max(.001,dt*3)),pet.pulse);
}
