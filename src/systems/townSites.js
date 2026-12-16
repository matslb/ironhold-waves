// World sites are independent of the dimensions of a house or a village.
// Keeping these offsets by stable id also lets an old save rejoin its town.
export const moves = {
  "village-0": [-18,-89],
  "village-1": [-82,0],
  "village-2": [88,50],
  "village-3": [-82,-55],
  "village-4": [-126,19],
  "village-5": [94,-25],
  crownford: [0,72],
  crownring: [96,0]
};

export function townSite(id,x,z) {
  const [dx,dz]=moves[id];
  return {x:x+dx,z:z+dz};
}

export const fordApproach = townSite("crownford",14,85);
export const ringApproach = {x:209,z:33};

// A character saved in a former town is placed on its clear entrance lane.
// Wilderness saves keep their original coordinates.
export function formerTown(towns,x,z) {
  return towns.find(t=>{
    const [dx,dz]=moves[t.id];
    const u=Math.abs(x-t.localX+dx), v=Math.abs(z-t.localZ+dz);
    if (t.id==="crownford") return u<=38 && v<=38;
    if (t.id==="crownring") return u<=30 && v<=28;
    return Math.hypot(u,v)<=t.radius;
  });
}
