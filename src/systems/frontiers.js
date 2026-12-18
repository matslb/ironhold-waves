import { deepGates } from "../content/raids.js";

// The first station gives a route into each region. Progress is personal,
// so a group can stop for one member's missing task without replaying it.
export const frontiers=[
  {id:"relay", title:"The Last Post", giver:"South Road", level:27,
    body:"Carry the mint’s dispatch between the three courier posts. Ride or run. If a leg expires, pick up the copy at the last post.",
    objective:"Deliver the dispatch", reward:"Mint couriers relieved", rewardXp:310,
    stations:[[-35,169],[-93,218],[-66,266]], color:0xffbd45, guards:["barbarian","banditArcher"]},
  {id:"graft", title:"The Wood Remembers", giver:"Briarfall", level:32,
    body:"Come on foot to the three living grafts. Stand still without fighting for two seconds at each one to coax the roots into bloom.",
    objective:"Tend the grafts", reward:"Briarfall in bloom", rewardXp:395,
    stations:[[263,-296],[308,-252],[341,-196]], color:0xff97de, guards:["briarBeast","spider"]},
  {id:"prism", title:"Catch the Last Sun", giver:"Amber Dunes", level:37,
    body:"Turn the three sun mirrors on foot. Face east at the first, south at the second and west at the third, then use the mirror.",
    objective:"Align the sun mirrors", reward:"Furnace mirrors aligned", rewardXp:485,
    stations:[[-184,-344],[-245,-300],[-302,-254]], color:0xff692a, guards:["sandViper","sunScorpion"]},
  {id:"vigil", title:"A Bell for the Missing", giver:"Mistfen", level:42,
    body:"On foot, guard each of the three bells for four seconds. Drive enemies beyond twelve metres to let the souls cross.",
    objective:"Keep vigil at each bell", reward:"Three ferries safely home", rewardXp:575,
    stations:[[-291,309],[-346,261],[-378,212]], color:0x47ffde, guards:["bogLurker","bellDiver"]},
  {id:"vaults", title:"The Sky Beneath", giver:"Dragonspine", level:48,
    body:"The peak crystals hum just above the snow. Jump beside each spire on foot to strike its hanging star.",
    objective:"Jump through the stars", reward:"Dragonspine sky chart", rewardXp:685,
    stations:[[202,366],[259,331],[315,272]], color:0xafcaff, guards:["bonewarden","frostHart"]}
].map(def=>({...def,target:def.stations.length}));

export const gatesQuest={id:"deepGates",title:"Five Crowns Below",giver:"Deep gates",
  body:"Claim the deep ascent in each of the five raids. Fight alone or rally at the entrance with companions. The stones and guardian belong to the whole party.",
  objective:"Claim the five raid mantles",target:deepGates.length,reward:"Keeper of the Five Gates",rewardXp:950};

const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const faces=["east","south","west"];
export function frontierJobs(sites,quests) {
  const jobs=frontiers.filter(f=>sites?.[f.id]?.length===f.target).map(def=>({
    ...def,points:sites[def.id],quest:quests.find(q=>q.id===def.id)
  })).filter(job=>job.quest);
  const gates=quests.find(q=>q.id===gatesQuest.id);
  let nextGate, relay=0, context={}, hold=0, anchor;
  function target(q) {
    if (q?.state!=="active") return null;
    if (q===gates) return nextGate?.entry;
    const job=jobs.find(j=>j.quest===q);
    if (!job) return null;
    return job.points[q.progress-(q.id==="relay" && q.progress && !relay ? 1 : 0)];
  }
  function hint(q) {
    if (q?.state!=="active") return "";
    if (q===gates) return nextGate?.plan.name || "";
    const n=q.progress;
    switch (q.id) {
      case "relay": return relay ? "Deliver · "+Math.ceil(relay)+"s" : "Take dispatch";
      case "graft": return "Stand still · "+(2-hold).toFixed(1)+"s";
      case "prism": return "Face "+faces[n]+" · Align mirror";
      case "vigil": return context.threat ? "Clear enemies within 12 m" : "Hold the bell · "+(4-hold).toFixed(1)+"s";
      case "vaults": return "Jump beside star "+(n+1);
      default: return "";
    }
  }
  function event(q,point,text,extra={}) {
    return {id:q.id,point,text,...extra};
  }
  function start(q,point) {
    q.heard=true;
    q.state="active";
    return event(q,point,q.title+" · "+hint(q),{changed:true,discovered:true});
  }
  function advance(q,p) {
    hold=0;
    anchor=null;
    const completed=++q.progress>=q.target;
    if (completed) q.state="done";
    return event(q,p,completed ? q.reward : hint(q),{completed,changed:true});
  }
  function nearby(pos) {
    return jobs.find(({quest:q})=>q.state==="active" && gap(pos,target(q))<3.8);
  }
  function prompt(pos) {
    const q=nearby(pos)?.quest;
    if (!q) return "";
    if (q.id==="relay") return relay ? "Deliver dispatch" : "Take dispatch";
    if (q.id==="prism" && !context.mounted) return hint(q);
    return "";
  }
  function interact(pos) {
    const job=nearby(pos);
    if (!job || !prompt(pos)) return;
    const q=job.quest, point=target(q);
    if (q.id==="prism") {
      if (Math.cos(context.yaw+(q.progress+1)*Math.PI/2)<.83)
        return event(q,point,"Turn to face "+faces[q.progress]);
      return advance(q,point);
    }
    const copy=q.progress>0 && !relay;
    const next=job.points[q.progress+(copy ? 0 : 1)];
    relay=next ? Math.ceil(10+gap(point,next)/3) : 0;
    return copy ? event(q,point,hint(q)) : advance(q,point);
  }
  function recordGates(caves,clears,entered=false) {
    if (!gates || gates.state==="done") return;
    const raids=caves.filter(s=>s.plan.raid);
    nextGate=raids.find(s=>!clears[s.plan.id]);
    const count=raids.filter(s=>clears[s.plan.id]).length;
    if (!count && !entered) return;
    gates.progress=count;
    if (count===gates.target) {
      gates.state="done";
      return event(gates,null,gates.reward,{completed:true,changed:true});
    }
    if (gates.state==="available") return start(gates,nextGate?.entry);
  }
  function update(dt,pos,actions) {
    context=actions;
    if (relay>0 && (relay=Math.max(0,relay-dt))===0) {
      const q=jobs.find(j=>j.id==="relay").quest;
      return event(q,target(q),"Dispatch lost · Collect a copy at the last post");
    }
    for (const job of jobs) {
      if (job.quest.state==="available" && job.points.some(p=>gap(pos,p)<11)) return start(job.quest,job.points[0]);
    }
    const q=nearby(pos)?.quest;
    if (!q || actions.mounted) { hold=0; anchor=null; return; }
    const point=target(q);
    if (q.id==="vaults" && actions.rise>.45) return advance(q,point);
    if (q.id!=="graft" && q.id!=="vigil") return;
    if (q.id==="graft" ? actions.attacking || actions.rolling || (anchor && gap(pos,anchor)>.25) : actions.threat) {
      hold=0;
      anchor=null;
      return;
    }
    anchor ||= {x:pos.x,z:pos.z};
    hold+=dt;
    if (hold>=(q.id==="graft" ? 2 : 4)) return advance(q,point);
  }
  return {update,target,hint,prompt,interact,recordGates};
}
