// Each trial belongs to a single visit. Only the awarded chime is saved.
const notes=[392,494,587,784];
const melody=[1,3,0,2];
const numeral=["I","II","III","IV","V","VI"];
const pools=[true,false,true,false,true,false];
const bearings=["north","east","south","west"];
const links=[0,1,2];

export function newTrial(plan) {
  const echo=plan.id==="bell", tide=plan.id==="tide";
  const pads=echo ? [[-10,-8],[10,-8],[10,8],[-10,8]] :
    tide ? pools.map((_,i)=>[13*Math.sin(i*Math.PI/3),-13*Math.cos(i*Math.PI/3)]) :
    [[-11,0],[-11,-11],[0,-11]];
  return {
    kind:plan.id, pads:pads.map(([x,z],i)=>({x:x+plan.x,z:z+plan.z,number:numeral[i],flash:0})),
    lights:echo ? notes.map(()=>false) : tide ? pools.slice() : [false,false,false],
    heard:false, turns:[2,0,3], solved:false, touching:-1, progress:0, playback:0, note:-1, mistakes:0
  };
}

function preview(trial) {
  trial.playback=3.2;
  trial.progress=0;
  trial.note=-1;
  trial.lights.fill(false);
}

// Edge-trigger all floor plates. A long press or a noisy thumb at the
// boundary must not rotate a mirror twice.
export function stepTrial(site,air,dt,cue) {
  const {trial:q,plan}=site;
  if (!air.foot || air.deck!==plan || !site.clear || q.solved) return;
  for (const p of q.pads) p.flash=Math.max(0,p.flash-dt);
  const inside=(p,r)=>Math.hypot(p.x-air.x,p.z-air.z)<=r;
  if (q.kind==="bell" && q.playback>0) {
    q.playback=Math.max(0,q.playback-dt);
    const note=melody[Math.floor((3.2-q.playback)/.8)] ?? -1;
    if (q.note!==note && note>=0) cue("note",notes[note],q.pads[note]);
    q.note=note;
    if (!q.playback) q.heard=true;
    return;
  }
  if (q.touching>=0 && inside(q.pads[q.touching] || plan,2.65)) return;
  const hit=q.pads.findIndex(p=>inside(p,2.1));
  const center=inside(plan,2.4);
  q.touching=center ? q.pads.length : hit;
  if (q.kind==="bell" && ((center && !q.progress) || (hit>=0 && !q.heard))) { preview(q); return; }
  if (hit<0) return;
  const pad=q.pads[hit];
  pad.flash=.52;
  if (q.kind==="bell") {
    if (hit!==melody[q.progress]) {
      cue("miss",196,pad);
      q.mistakes++;
      preview(q);
      return;
    }
    q.lights[hit]=true;
    q.progress++;
    cue("note",notes[hit],pad);
  } else if (q.kind==="tide") {
    for (const i of [(hit+5)%6,hit,(hit+1)%6]) {
      q.lights[i]=!q.lights[i];
      q.pads[i].flash=.5;
    }
    q.progress=q.lights.filter(Boolean).length;
    q.mistakes++;
    cue("tide",294+49*q.progress,pad);
  } else {
    const before=q.progress;
    q.turns[hit]=(q.turns[hit]+1)%4;
    q.progress=0;
    for (const i of links) {
      q.lights[i]=q.progress===i && q.turns[i]===links[i];
      if(q.lights[i]) q.progress++;
    }
    q.mistakes=q.progress>before ? 0 : q.mistakes+1;
    cue("mirror",330+110*q.progress,pad);
  }
  q.solved=q.lights.every(Boolean);
  if (q.solved) cue("open",784,plan);
}

export function trialHint(q) {
  if (q.solved) return ["Seal open","Walk to the golden chime"];
  if (q.kind==="bell") {
    if (!q.heard && !q.playback) return ["The sleeping bells","Step into the centre to listen"];
    if (q.playback>0) return ["Listen · "+(numeral[q.note] || "…"),"Watch the bells, then repeat"];
    const hint=q.mistakes>=2 ? melody.map(i=>numeral[i]).join(" · ") : q.progress ? "Follow the remaining notes" : "Centre replays the melody";
    return ["Echo the bells · "+q.progress+"/4",hint];
  }
  if (q.kind==="tide") return ["Fill all pools · "+q.lights.filter(Boolean).length+"/6",
    q.mistakes>=5 ? "Opposite pools flip all six" : "Each step flips its pool and both neighbours"];
  const i=q.progress;
  const hint=q.mistakes>=3 ? "Turn "+numeral[i]+" to face "+bearings[links[i]] : "Step to turn · Link I, II, III and centre";
  return ["Route lightning · "+i+"/3",hint];
}

export function trialTarget(site) {
  const q=site.trial;
  if (q.solved) return site.plan;
  if (q.kind==="crown") return q.pads[q.progress];
  if (q.kind==="bell") return q.pads[q.note] || (q.heard ? null : site.plan);
  return null;
}
