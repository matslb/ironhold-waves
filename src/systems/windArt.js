import { trails, valleyRadius } from "./windTrails.js";
import { seededRandom } from "../core/math.js";

// Keep the gates open above a mounted rider. The brass chevrons below
// the lintel mark the narrow sweet spot for a full gust.
export function dressTrails(root, { THREE, m, group, box, post, cone, collider, ground, blocked, pine, oak, cactus, tree, rock, autumn, autumnTip }) {
  const random=seededRandom("outer-ranges");
  const gem=new THREE.OctahedronGeometry(1);
  const leaves=new THREE.DodecahedronGeometry(1);
  function jewel(base,mat,x,y,z,w,h,d=w,geo=gem) {
    const mesh=new THREE.Mesh(geo,mat);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    base.add(mesh);
    return mesh;
  }
  function ring(base,r,width,mat,x,y,z) {
    const wheel=new THREE.Mesh(new THREE.TorusGeometry(r,width,6,32),mat);
    wheel.position.set(x,y,z);
    base.add(wheel);
    return wheel;
  }
  function beam(base,a,b,w,mat) {
    const delta=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
    const piece=box(w,delta.length(),w,mat);
    piece.position.set(...a).addScaledVector(delta,.5);
    piece.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    base.add(piece);
  }
  const lamps=[], chimes=[];
  for (const t of trails) {
    const lit=new THREE.MeshBasicMaterial({color:t.hue});
    for (const [i,g] of t.gates.entries()) {
      const base=group(root,g.x,g.z,g.yaw);
      const end=i===0 || i===t.gates.length-1;
      const lamp=lit.clone();
      lamps.push({t,i,lamp});
      for (const sign of [-1,1]) {
        const x=sign*4.6;
        const px=g.x+x*Math.cos(g.yaw), pz=g.z-x*Math.sin(g.yaw);
        collider(px,pz,.52,"structure");
        const foot=ground(px,pz)-base.position.y;
        base.add(post(.16,.26,6.5-foot,6,m.wood,x,2.75+foot/2,0),
          post(.43,.51,1.8,6,m.darkStone,x,foot+.29,0),
          post(.46,.46,.22,6,m.gold,x,foot+1.14,0),
          cone(.34,1.21,6,lamp,x,6.44,0));
        beam(base,[x,4.13,0],[sign*3.25,5.68,0],.18,m.gold);
        base.add(box(.86,2.44,.085,end?m.cityBannerRed:m.cityRoof,x-sign*.71,4.32,0));
        jewel(base,lamp,x-sign*.71,4.1,0,.34,.6,.14);
        beam(base,[sign*1.82,5.68,0],[0,5.09,0],.22,lamp);
      }
      base.add(box(10.18,.24,.3,m.wood,0,5.72,0));
      jewel(base,lamp,0,5.77,0,.55,.83,.47);
      if (end) {
        base.add(box(10.7,.23,.59,m.gold,0,6,0));
        ring(base,1.02,.14,m.gold,0,6.72,0);
      }
    }

    // A small bell suspended in an open arch. The road offers a bearing,
    // but the player has to pick the bell out of the terrain.
    const c=t.chime;
    const bell=group(root,c.x,c.z,Math.atan2(t.x-c.x,t.z-c.z));
    const tone=lit.clone();
    chimes.push({c,tone,hue:t.hue});
    for (const side of [-1,1]) {
      const dx=side*2.82;
      collider(c.x+dx*Math.cos(bell.rotation.y),c.z-dx*Math.sin(bell.rotation.y),.67,"structure");
      bell.add(post(.41,.64,8.5,6,m.wood,dx,3.86,0),
        post(.62,.69,1.8,6,m.darkStone,dx,.79,0),
        box(.88,3.35,.1,m.cityBannerRed,dx+side*.68,5.88,0),
        cone(.76,2.1,6,m.gold,dx,9,0));
      jewel(bell,tone,dx+side*.68,5.8,0,.37,.71,.19);
    }
    bell.add(box(9,.47,.63,m.gold,0,7.79,0),
      post(.09,.09,1.5,6,m.wood,0,7,0),
      post(.53,1.12,1.55,8,m.gold,0,5.64,0),
      post(1.19,1.19,.23,8,tone,0,4.83,0));
    jewel(bell,tone,0,4.38,0,.32,.55);
    ring(bell,1.27,.18,m.gold,0,9.26,0);
    jewel(bell,tone,0,9.28,0,.56,.94);

    // Each landmark stands just beyond the last arch, facing the pass.
    const x=t.x+11*Math.sin(t.yaw), z=t.z+11*Math.cos(t.yaw);
    const base=group(root,x,z,t.yaw);
    function foundation(dx,r) {
      collider(x+dx*Math.cos(t.yaw),z-dx*Math.sin(t.yaw),r,"structure");
      base.add(post(r-.28,r,2.4,8,m.darkStone,dx,.06,0),post(r-.18,r-.18,.31,8,m.gold,dx,1.33,0));
    }
    if (t.id==="harp") {
      foundation(0,3.8);
      for (const side of [-1,1]) {
        beam(base,[0,1,0],[side*10,31,0],2.25,m.sandstone);
        beam(base,[0,1,-1.16],[side*10,31,-1.16],.32,m.gold);
        jewel(base,lit,side*10,31,0,1.79,3.8);
      }
      beam(base,[-9,27,0],[9,27,0],1.34,m.gold);
      for(let i=-7;i<=7;i+=2) beam(base,[i,1+Math.abs(i)*3,0],[i,27,0],.15,lit);
      ring(base,5.25,.48,m.gold,0,32,0);
      jewel(base,lit,0,32,0,3.62,3.62,1);
    } else if (t.id==="stars") {
      foundation(0,4.4);
      base.add(post(1.72,3.87,12,8,m.cityRoof,0,7,0),post(4,2,2,8,m.gold,0,13,0));
      for (let i=0;i<3;i++) {
        const orbit=ring(base,11-i*1.12,.46,i===1?lit:m.gold,0,24,0);
        orbit.rotation.set(i*.64,i*.32,i*.45);
        for(let j=0;j<6;j++){
          const a=j*Math.PI/3;
          jewel(orbit,lit,Math.cos(a)*(11-i*1.12),Math.sin(a)*(11-i*1.12),0,.81,1.23);
        }
      }
      jewel(base,lit,0,24,0,2.86,5.29);
    } else if (t.id==="tree") {
      foundation(0,4.8);
      base.add(post(1.9,4,23,7,m.wood,0,12,0));
      for(let i=0;i<11;i++) {
        const a=i*2.4,r=i<7?12:6, dx=Math.sin(a)*r,dz=Math.cos(a)*r,h=20+i*1.43;
        beam(base,[0,8+i,0],[dx,h,dz],2.14,m.wood);
        jewel(base,i<4?m.cityBannerRed:i<8?autumn:autumnTip,dx,h,dz,9,6.2,8,leaves);
        beam(base,[dx,h,dz],[dx,h-10,dz],.095,m.gold);
        jewel(base,lit,dx,h-10,dz,.82,1.51);
      }
    } else {
      for (const side of [-1,1]) {
        foundation(side*8,3.36);
        base.add(post(1.51,3,32,6,m.cityRoof,side*8,16.9,0),
          cone(2.4,9,6,m.pineSnow,side*8,36,0));
        for(let i=0;i<4;i++) jewel(base,lit,side*(8+i*1.22),10,0,1.5,13+i*2.7);
      }
      base.add(box(20,1.13,2.7,m.gold,0,29,0));
      for (const dx of [-4.4,0,4.4]) {
        const y=dx?17:12;
        base.add(post(.14,.14,29-y,6,m.gold,dx,(29+y)/2,0),
          post(.92,2.06,3.8,8,m.gold,dx,y,0),post(2.23,2.23,.45,8,lit,dx,y-1.9,0));
        jewel(base,lit,dx,y-2.8,0,.8,1.18);
      }
    }
  }

  // A separate stream keeps tree placement here independent of town seeds.
  for(let i=0;i<650;i++) {
    const a=random()*Math.PI*2, r=296+random()*(valleyRadius-304);
    const x=Math.sin(a)*r,z=Math.cos(a)*r;
    if (blocked(x,z) || ground(x,z)>19) continue;
    if (random()<.29) rock(root,x,z,random,random()<.36);
    else if (Math.abs(z)<100) tree(root,x,z,random);
    else if (z>0) (x>0?pine:tree)(root,x,z,random);
    else (x>0?oak:cactus)(root,x,z,random);
  }
  let last=null, count=-1;
  return function update(run,discovered) {
    if (count!==discovered.size) {
      for (const {c,tone,hue} of chimes) tone.color.setHex(discovered.has(c.id)?0x76ffcb:hue);
      count=discovered.size;
    }
    const target=run?.trail.gates[run.next];
    if (last===target) return;
    last=target;
    for (const {t,i,lamp} of lamps) {
      lamp.color.setHex(t.gates[i]===target ? 0x76ffcb : run?.trail===t && i<run.next ? 0x36586b : t.hue);
    }
  };
}
