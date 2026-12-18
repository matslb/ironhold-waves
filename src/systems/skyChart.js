const {sin,cos,PI}=Math;
const gold="#ffd673",mint="#79fff2",pearl="#fff4cf",red="#ff765e",ink="#101a32";

// The chart faces the camera. It zooms from the full archipelago to an
// encounter, then to the actual island outline and individual plates on foot.
export function skyChart(layer) {
  const map=document.createElement("canvas");
  map.width=map.height=320;
  map.className="sky-chart";
  layer.append(map);
  const c=map.getContext("2d");
  const circle=(x,y,r,fill,stroke,w=1)=>{
    c.beginPath(); c.arc(x,y,r,0,PI*2);
    if (fill) {c.fillStyle=fill;c.fill();}
    if (stroke) {c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
  };
  function shape(p,fill,stroke,w) {
    c.beginPath();
    for (const [x,y] of p) c.lineTo(x,y);
    c.closePath();
    c.fillStyle=fill; c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
  }
  function draw(air,site,sites,gates,yaw,chimes) {
    const p=site.plan;
    const local=air.foot, close=local || site.active;
    const center=close?p:{x:0,z:0};
    const scale=local ? (p.rim ? 137/Math.max(...p.rim) : 137/p.radius) : close ? 2 : 137/Math.max(340,Math.hypot(air.x,air.z)+18);
    const point=pos=>{
      const x=pos.x-center.x,z=pos.z-center.z;
      return [(x*cos(yaw)-z*sin(yaw))*scale,(x*sin(yaw)+z*cos(yaw))*scale];
    };
    c.setTransform(1,0,0,1,160,160);
    c.clearRect(-160,-160,320,320);
    circle(0,0,154,"#09172ae0","#302032",9);
    circle(0,0,152,null,gold,4);
    circle(0,0,143,null,"#adcfe862",2);
    for(let i=0;i<24;i++){
      const a=PI*i/12;
      circle(143*cos(a),143*sin(a),i%6?1.7:4,null,pearl,2);
    }
    if (close) {
      if (p.rim) shape(p.rim.map((r,i)=>{
        const a=i*2*PI/p.rim.length-yaw;
        return [r*scale*sin(a),r*scale*cos(a)];
      }),"#255460","#75aba2",3);
      else circle(0,0,p.radius*scale,"#35315c","#b0ade3",3);
      const q=site.trial;
      if (!site.clear) {
        for(const f of site.foes) if (f.hp>0){
          const [x,y]=point(f);
          circle(x,y,12,red,air.target===f?pearl:ink,4);
          if(f.mode==="windup" || (!p.pack && f.wait<.8)) circle(x,y,18,null,red,3);
        }
        for (const s of site.shots) {
          const [x,y]=point(s);
          if (Math.hypot(x,y)<145) circle(x,y,4,"#ffa69a");
        }
      } else if (q && !q.solved && !chimes.includes(p.id)) {
        q.pads.forEach((pad,i)=>{
          const [x,y]=point(pad),bright=q.note===i || q.lights[i];
          circle(x,y,16,bright ? (q.note===i?gold:mint):ink,bright?pearl:"#bdbaca",2);
          c.fillStyle=bright?ink:pearl;
          c.font="bold 19px system-ui"; c.textAlign="center"; c.textBaseline="middle";
          c.fillText(pad.number,x,y,26);
        });
      }
      if (site.clear && !site.harvested && !chimes.includes(p.id)) circle(0,0,10,p.pack?mint:gold,ink,3);
    } else {
      for (const gate of gates) if(!gate.wait) circle(...point(gate),3.5,mint);
      for(const s of sites) {
        const [x,y]=point(s.plan);
        const done=s.harvested || chimes.includes(s.plan.id);
        if(s.plan.pack) circle(x,y,9,done?ink:"#e58763",pearl,2);
        else shape([[x,y-16],[x+11,y],[x,y+16],[x-11,y]],done?mint:gold,ink,3);
      }
    }
    const [x,y]=point(air);
    shape([[x,y-17],[x+12,y+13],[x,y+8],[x-12,y+13]],"#ffffff",ink,5);
  }
  let wait=0,focus;
  return function update(air,site,sites,gates,yaw,chimes,dt) {
    if (map.hidden===!!site) map.hidden=!site;
    const mode=air.foot ? "foot" : site?.active ? "battle" : "sky";
    if (site && (focus!==mode || (wait-=dt)<=0)) {
      focus=mode;
      draw(air,site,sites,gates,yaw,chimes);
      wait=.066;
    }
  };
}
