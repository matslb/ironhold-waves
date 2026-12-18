import { deepGates } from "../content/raids.js";

// Turn off the regional lanes and skirt the village lots. Offset the two
// mouths whose original search centres can overlap Briarfall and Mistfen.
const approaches = {
  mint:    {via:[[-66,124],[-55,150],[-45,171],[-38,203],[-51,236],[-50,259],[-42,277]]},
  orchard: {via:[[268,-102],[272,-132],[269,-154],[277,-185],[309,-187]], dz:-18},
  furnace: {via:[[-245,-182],[-263,-169],[-291,-167],[-317,-183]]},
  keel:    {via:[[-291,164],[-292,180],[-306,195],[-320,220]], dz:40},
  zenith:  {via:[[260,171],[273,155],[291,141],[316,136],[334,145],[342,165],[342,198]]}
};

// The road terminus, travel pin and interaction point sit on the same
// flagstones. Keep the final straight aligned with the arch as bends round.
const gates = deepGates.map(({id,x,z})=>{
  const {via,dz=0}=approaches[id];
  z+=dz;
  const [u,v]=via.at(-1);
  const yaw=Math.atan2(u-x,v-z), fx=Math.sin(yaw), fz=Math.cos(yaw);
  const at=(side,forward)=>({x:x+side*fz+forward*fx,z:z-side*fx+forward*fz});
  return {id,x,z,yaw,at,entry:at(0,2.5)};
});

export function raidRoads() {
  return gates.map(gate=>({
    gate, width:2.7,
    points:[...approaches[gate.id].via.map(([x,z])=>({x,z})),gate.entry]
  }));
}

// Continue the grade under the full arch without paving over its floor.
export const raidAprons = gates.map(gate=>({points:[gate.entry,gate],width:11}));

export function reservedForRaid(x,z) {
  return gates.some(g=>(x-g.x)**2+(z-g.z)**2<9**2);
}

export function raidLanding(plan,ground) {
  const gate=gates.find(g=>g.id===plan.id);
  const y=ground(gate.x,gate.z);
  const rise=(side,forward)=>{
    const p=gate.at(side,forward);
    return ground(p.x,p.z)-y;
  };
  return {...gate,y,rise};
}
