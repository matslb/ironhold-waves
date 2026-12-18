import { createWoodcraft, ink, gold, cream, red, teal } from "./woodcraft.js";
import { landmarks } from "./borderlands.js";
import { seededRandom } from "../core/math.js";

const tau=2*Math.PI;
const timber=0x63393a, plank=0xb76536, slate=0x475375, silver=0x96abbc;
const glass=0x54efd9, lilac=0xbe9bff, ember=0xff6226;
const dyes={copper:ember,glass,heath:lilac,rowan:gold};
const passDyes={amberArch:gold,thornbell:0xfa81bf,reedmill:teal,frostforge:0x95ddfc};

export function buildLandmarks(root,{ground,collider,blocked}) {
  const {joint,band,block,chip,hoop,link,sun,inlay}=createWoodcraft();
  const random=seededRandom("valley:ore");
  const rotors=[];
  function seam(p,x,z,size,tint) {
    const ore=joint(p,x,0,z);
    ore.scale.setScalar(size);
    chip(ore,slate,0,.15,0,1.3,.68,1);
    for (let i=-1;i<=1;i++) {
      const crystal=joint(ore,i*.51,.15,.12*i);
      crystal.rotation.z=-i*.44;
      const h=i===0 ? 1.89 : 1.1;
      band(crystal,tint,0,h/2,0,.29,.42,h,1,5);
      band(crystal,i===0?cream:tint,0,h+.24,0,.045,.29,.5,1,5);
      inlay(crystal,"shard"+tint+":"+Math.abs(i));
    }
    return ore;
  }
  function plinth(p,x,z,size) {
    band(p,slate,x,.23,z,size*.91,size,.65,1,8);
    band(p,silver,x,.55,z,size*.97,size,.16,1,8);
  }
  function pier(p,x,z,h,r,tint) {
    plinth(p,x,z,r*1.56);
    band(p,timber,x,h/2,z,r*.84,r,h,1,8);
    for (const y of [.92,h-.79,h-.22]) band(p,y<1?ink:gold,x,y,z,r*1.07,r*1.07,.21);
    band(p,tint,x,h-.52,z,r*.99,r*.99,.33);
  }
  function wheel(p,y,z,r,tint,sails) {
    const rotor=joint(p,0,y,z);
    rotors.push(rotor);
    if (!sails) {
      hoop(rotor,ink,0,0,0,r);
      hoop(rotor,gold,0,0,.37,r*.91);
    }
    for (let i=0;i<(sails?4:12);i++) {
      const spoke=joint(rotor,0,0,0);
      spoke.rotation.z=tau*i/(sails?4:12);
      block(spoke,timber,0,r*.56,0,.22,r*1.17,.33);
      if (sails) {
        for (let k=0;k<6;k++) block(spoke,k===5 || k===1?tint:cream,
          .67,r*(.34+k*.138),0,1.42,r*.125,.17);
        block(spoke,gold,1.32,r*.69,0,.12,r*.92,.22);
      } else {
        block(spoke,plank,0,r*1.08,0,r*.32,.24,1.22);
        chip(spoke,tint,0,r*.7,.17,.43,.56,.39);
      }
      inlay(spoke,"paddle"+tint+sails);
    }
    chip(rotor,ink,0,0,0,1.23,1.23,.79);
    sun(rotor,0,0,.86,.92);
    inlay(rotor,"hub"+tint+sails);
  }

  for (const site of landmarks) {
    const {x,z,id,set,form:kind}=site, tint=dyes[set] ?? passDyes[id];
    const p=joint(root,x,ground(x,z),z);
    p.name=site.name;
    // Local +Z faces the approaching traveller. Only the solid supports
    // block feet, leaving the centre and the spans under arches open.
    const yaw=p.rotation.y=Math.atan2(-x,-z), c=Math.cos(yaw), s=Math.sin(yaw);
    const solid=(u,v,r)=>collider(x+c*u+s*v,z-s*u+c*v,r,"structure");
    for (let i=0;i<14;i++) {
      const a=i*tau/14;
      const flag=block(p,i%3===0?tint:slate,1.96*Math.sin(a),.03,1.96*Math.cos(a),.77,.095,.4);
      flag.rotation.y=a;
    }
    for (const side of [-1,1]) {
      const u=side*5.4;
      if (set==="glass" || set==="copper" || set==="heath") {
        seam(p,u,1,side>0?1.2:.83,tint);
        solid(u,1,side>0?1.28:.9);
      } else {
        pier(p,u,1,3.2,.34,tint);
        chip(p,tint,u,3.56,1,.4,.72,.4);
        solid(u,1,.54);
      }
    }
    if (kind==="arch") {
      for (const side of [-1,1]) {
        for (let j=0;j<5;j++) {
          const w=1.68-j*.13;
          const rock=band(p,j%2?slate:0x31566a,side*(3.76-.06*j),.83+1.74*j,-2,w*.85,w,1.95,1.24,7);
          rock.rotation.y=side*j*.24;
        }
        seam(p,side*3.36,-.6,1.13,tint);
        solid(side*3.7,-1.75,1.83);
      }
      for (let j=-4;j<=4;j++) {
        const a=j*.34;
        const stone=block(p,j===0?tint:j%2?slate:silver,3.48*Math.sin(a),8+3.48*Math.cos(a),-2,
          j===0?1.4:1.28,j===0?2.8:2.04,j===0?3.04:j%2?2.55:2.72);
        stone.rotation.z=-a;
      }
      hoop(p,gold,0,8.6,-2,1.5);
      chip(p,tint,0,8.6,-2,.83,1.64,.85);
    } else if (kind==="wheel" || kind==="mill") {
      const sails=kind==="mill";
      if (sails) {
        band(p,cream,0,4.5,-5.3,1.85,2.86,9);
        for (const y of [1.4,6.7,9]) band(p,timber,0,y,-5.3,3.1-.1*y,3.1-.1*y,.44);
        band(p,red,0,10.2,-5.3,.74,2.66,2.6);
        block(p,timber,0,1.44,-2.68,1.7,2.9,.35);
        chip(p,gold,.39,1.32,-2.44,.16,.16,.14);
        solid(0,-5.3,2.87);
      } else {
        for (const side of [-1,1]) {
          pier(p,side*3.7,-5.5,8,.62,tint);
          link(p,plank,[side*3.7,1,-5.5],[0,6,-5.5],.43);
          solid(side*3.7,-5.5,1);
        }
        block(p,timber,0,6,-5.5,9,.74,.88);
        for (let i=-2;i<=2;i++) solid(i*1.76,-3.9,1.03);
      }
      const axle=sails?-2.36:-3.8;
      link(p,ink,[0,sails?8:6,-6],[0,sails?8:6,axle],.49);
      wheel(p,sails?8:6,axle,sails?5.32:4.58,tint,sails);
    } else if (kind==="crane" || kind==="bell") {
      const bell=kind==="bell";
      for (const side of [-1,1]) {
        const u=side*3.34,h=bell?10:side<0?12:8.62;
        pier(p,u,-3.6,h,.57,tint);
        solid(u,-3.6,.91);
        const brace=bell?10:side<0?7.26:8.1;
        link(p,plank,[u,brace-2.8,-3.6],[u*.46,brace,-3.6],.26);
      }
      if (bell) {
        block(p,timber,0,9.96,-3.6,9.2,.7,1.2);
        for (const side of [-1,1]) {
          block(p,slate,side*2.27,11.02,-3.6,5.32,.64,3.36).rotation.z=-side*.35;
        }
        hoop(p,gold,0,9,-3.6,.82);
        band(p,0xbd6536,0,6.8,-3.6,1,1.81,3.46);
        band(p,gold,0,5.28,-3.6,1.89,2.24,.75);
        band(p,tint,0,6,-3.6,1.72,1.8,.37);
        chip(p,gold,0,4.56,-3.6,.58,.77,.58);
        sun(p,0,7,-2.16,.9);
      } else {
        link(p,timber,[-5.2,6.36,-3.6],[5,9,-3.6],.48,.36);
        for (const u of [-5,4.6]) link(p,ink,[-3.34,11.7,-3.6],[u,u<0?6.44:8.85,-3.6],.1);
        hoop(p,gold,4.54,8.8,-3.6,.66);
        link(p,ink,[4.54,8.8,-3.6],[4.54,4.1,-3.6],.1);
        for (const side of [-1,1]) link(p,ink,[4.54,4.1,-3.6],[4.54+side,3,-3.6],.08);
        band(p,plank,4.54,2.26,-3.6,1.27,.91,1.68);
        for (const y of [1.64,2.96]) band(p,ink,4.54,y,-3.6,1.3,1.25,.2);
        seam(p,4.54,-3.6,.65,tint).position.y=2.89;
        solid(4.54,-3.6,1.26);
      }
    } else if (kind==="forge") {
      const furnace=joint(p,0,0,-5.54);
      for (let i=0;i<8;i++) {
        const r=Math.max(1.42,3.1-i*.37);
        band(furnace,i%2?slate:0x38455a,0,.78+i*1.52,0,r-.24,r,1.62,1,8);
        band(furnace,i%3?ink:gold,0,1.44+i*1.52,0,r,r+.05,.24,1,8);
      }
      band(furnace,ink,0,12,0,1.85,1.85,.6);
      for (let i=-2;i<=2;i++) chip(furnace,tint,i*.52,12.6,0,.66,1.61-.52*Math.abs(i),.63);
      block(furnace,ink,0,1.67,2.54,3.35,3.45,1.1);
      block(furnace,tint,0,1.6,3.11,2.7,2.82,.11);
      for (let i=-2;i<=2;i++) block(furnace,ink,i*.49,1.58,3.21,.14,2.93,.22);
      sun(furnace,0,4.59,2.05,.91);
      solid(0,-5.54,3.06);
      for (const side of [-1,1]) {
        pier(p,side*4,-4.7,5.2,.68,tint);
        solid(side*4,-4.7,1);
      }
    } else if (kind==="dial") {
      plinth(p,0,-4.4,2.28);
      band(p,slate,0,1.58,-4.4,1.15,1.9,2.04);
      hoop(p,gold,0,6.4,-4.4,4.35);
      hoop(p,tint,0,6.4,-4.4,3.28).rotation.y=.82;
      hoop(p,silver,0,6.4,-4.4,3.64).rotation.x=1.16;
      sun(p,0,6.4,-4.4,1.75);
      for (let i=0;i<12;i++) chip(p,i%3?cream:tint,4.43*Math.sin(i*tau/12),
        6.4+4.43*Math.cos(i*tau/12),-4.4,.49,.49,.49);
      solid(0,-4.4,2.28);
    } else if (kind==="hives") {
      for (let i=-1;i<=1;i++) {
        const u=i*3.77;
        pier(p,u,-5,5.7,.34,cream);
        solid(u,-5,1.57);
        for (let j=0;j<6;j++) band(p,j%2?gold:plank,u,.57+j*.65,-5,1.42-.1*j,1.58-.1*j,.72);
        chip(p,ink,u,1.21,-3.49,.47,.48,.2);
        band(p,red,u,4.72,-5,.31,1.86,1.32);
      }
      block(p,timber,0,5.77,-5,10,.3,.42);
      sun(p,0,6.36,-4.78,1.37);
    } else if (kind==="cart") {
      for (const side of [-1,1]) {
        for (const dx of [-2,2]) {
          hoop(p,ink,dx,1.21,-4.46+side*1.46,1.16);
          for (let i=0;i<4;i++) block(p,plank,dx,1.21,-4.46+side*1.46,.14,2.28,.22).rotation.z=i*tau/8;
        }
        for (let i=0;i<3;i++) block(p,i%2?timber:plank,0,1.57+i*.53,-4.46+side*1.25,6.6,.46,.31);
      }
      for (let i=-1;i<=1;i++) {
        solid(i*2,-4.46,1.66);
        if (set==="rowan") {
          band(p,plank,i*2,2.81,-4.46,.89,.9,3);
          for (const y of [1.9,3.96]) band(p,ink,i*2,y,-4.46,.96,.96,.26);
          for (let j=-1;j<=1;j++) chip(p,j?red:gold,i*2+j*.49,4.34,-4.46,.34,.39,.36);
        } else seam(p,i*2,-4.46,1.34,tint).position.y=1.85;
      }
      block(p,timber,0,1.35,-4.46,6.5,.41,2.71);
    }
  }
  // Smaller veins point to the two workings on either side of the rivers.
  for (const sign of [-1,1]) {
    for (let i=0;i<100;i++) {
      const x=sign*(286+random()*154), z=(random()-.5)*204;
      if (blocked(x,z) || Math.abs(ground(x-1,z)-ground(x+1,z))>1.5 || Math.abs(ground(x,z-1)-ground(x,z+1))>1.5) continue;
      const size=.48+random()*.89;
      const ore=seam(root,x,z,size,sign>0?ember:random()<.4?lilac:glass);
      ore.position.y=ground(x,z)-.18;
      ore.rotation.y=random()*tau;
      collider(x,z,size*.91,"rock");
    }
  }
  return rotors;
}
