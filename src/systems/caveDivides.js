// The same sampled faces separate the two walkable passages, occlude
// projectiles and appear on the map. Keep the foot of the rock flush with
// the collision edge even where the passage climbs across a saddle.
export function carveDivides(plan,{face,spire},random) {
  for (const divide of plan.divides) {
    for (const side of [-1,1]) {
      let last;
      for (let d=divide.start;d<=divide.end;d+=2) {
        const {leftRock,rightRock,y,height}=plan.sections[d/2];
        const x=side<0?leftRock:rightRock;
        const inset=side*Math.min(1,(rightRock-leftRock)*.21);
        const row=[[x,y-.35,-d],[x-inset*.3,y+height*.26,-d],
          [x-inset*(.5+.45*random()),y+height*.66,-d],[x,y+height+2,-d]];
        if (last) {
          for(let j=0;j<3;j++) face(last[j],row[j],row[j+1],last[j+1],plan.rock);
          if (inset && random()<.38) {
            const h=height*(.07+random()*.13);
            spire(x-inset*.12,y+height*.29,-d,.26,0,h,plan.glow,true,side*.32);
          }
        }
        last=row;
      }
    }
  }
}
