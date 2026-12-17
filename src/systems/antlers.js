// Shared by the trail markers, the wild stag and the articulated mount.
const brass=0xf4bb56, cream=0xfff2cd;
export function antlers(rod,y,z,scale,facing=1) {
  for (const s of [-1,1]) {
    const a = (x,h,d) => [s*x*scale,y+h*scale,z+d*scale*facing];
    rod(a(.2,0,0),a(.75,.66,-.16),.11*scale,brass,.08*scale);
    rod(a(.75,.66,-.16),a(1.52,1.04,-.38),.095*scale,brass,.062*scale);
    rod(a(1.52,1.04,-.38),a(1.83,1.81,-.22),.07*scale,cream,.007);
    rod(a(.68,.61,-.16),a(.49,1.49,.32),.076*scale,cream,.007);
    rod(a(1.14,.86,-.24),a(1.16,1.88,.02),.07*scale,cream,.008);
    rod(a(1.15,1.41,-.1),a(.91,1.76,-.03),.046*scale,cream,.007);
  }
}
