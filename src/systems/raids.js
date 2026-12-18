import { setEnemyHealth } from "./difficulty.js";
import { hashString } from "../core/math.js";
import { caveLayout, cavePoint, layouts, raidSites } from "./caverns.js";

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const spot=p=>({x:Math.round(p.x*10)/10,z:Math.round(p.z*10)/10});
const sizeOf=n=>Math.min(8,Math.max(1,n));
const bossScale=n=>1+.58*(sizeOf(n)-1);

// Only a party of returning veterans raises a gate above its original
// level. First clears and mixed-level groups retain the advertised stakes.
export function veteranLevel(plan,party) {
  if (!party.length || !party.every(p=>p.cleared===plan.id && p.level>=Math.max(30,plan.level))) return 0;
  return Math.min(50,...party.map(p=>p.level));
}

export function beginDescent(site, seed, count, veteran=0) {
  const {index,id}=site.plan;
  const variant=(hashString(seed+id)+(site.cycle || 0))%layouts.length;
  site.plan=caveLayout(index,sizeOf(count),variant);
  site.stocked=true;
  site.warned=false;
  site.vacant=0;
  site.run={ size:sizeOf(count), phase:0, cast:null, delay:2, ward:0, spring:null,
    turn:0, veteran, guards:[0,0], complete:false, locks:[0,0], summoned:false };
  if (site.plan.raid) site.mask=0;
}

// A returning party can recover a wipe for 90 seconds. Never move a wall
// mid-fight or re-roll dead packs when attendance changes.
export function resetDescent(site) {
  site.cycle=(site.cycle || 0)+1;
  site.stocked=false;
  site.run=null;
  site.plan=raidSites[site.plan.index];
  if (site.plan.raid) site.mask=0;
}

export function tuneCaveFoe(enemy,site,guardian) {
  const {plan,run}=site;
  // Tier and factory rolls already account for most of a regular foe.
  const growth=Math.max(0,plan.level-25)/25;
  const health=guardian ? (plan.raid ? 3.2+growth*1.55 : 2.2+plan.index*.32)
    : 1+Math.min(3,plan.index)*.08+growth*.34;
  const rise=Math.max(0,run.veteran-plan.level);
  enemy.level=plan.level+rise;
  enemy.soloHealth=Math.round(enemy.maxHealth*health+rise*(guardian ? 20 : 3));
  enemy.maxHealth=enemy.health=Math.round(enemy.soloHealth*(guardian ? bossScale(run.size) : 1));
  enemy.damageMul=(enemy.damageMul || 1)*(plan.index===2 ? 1.12 : 1+growth*.24)+rise*.027;
  enemy.xpMul*=(guardian ? 2.5+plan.level*.055 : 1+growth*.85)*(1+rise*.035);
}

export function raidStrike(enemy, action, reward) {
  const {run,plan}=enemy.delveRoom;
  if (!run || !(reward.damage>0)) return 0;
  const boss=enemy.type===plan.guardian;
  if (enemy.quarry>0) reward.damage=Math.round(reward.damage*1.2);
  if (["arrow","pierce","heartseeker","parting"].includes(action)) {
    if (!(enemy.quarry>0)) reward.label ||= "Marked +20%";
    enemy.quarry=4;
  }
  if (action==="bash") {
    run.ward=8;
    reward.label ||= "Party ward";
  }
  if (action==="burst" && !run.spring && !(run.cooldown>0)) {
    run.spring={...spot(enemy.position),left:4};
    run.cooldown=12;
    reward.label ||= "Wellspring";
  }
  const shove=action==="shove";
  if (boss && run.cast?.kind==="sunder") run.cast.hits+=shove ? 3 : 1;
  if (shove) {
    enemy.openTime=Math.max(enemy.openTime || 0,1.6);
    reward.label ||= "Exposed";
    return .8;
  }
  return 0;
}

const instructions={
  scatter:"Leave red circles",
  refuge:"Enter blue shelter",
  haven:"Gather on gold",
  sunder:"Strike to interrupt"
};

export function raidText(site,boss) {
  const {run,plan}=site;
  if (!run) return "Rally here · Walk on to begin";
  const {cast,size}=run;
  if (run.complete && site.mask===3) return "Cleared · Take the deep ascent";
  if (cast) {
    const hits=cast.kind==="sunder" ? " "+Math.min(cast.hits,cast.need)+"/"+cast.need : "";
    return instructions[cast.kind]+hits+" · "+cast.left.toFixed(1)+"s"+(run.ward>0 ? " · Ward" : "");
  }
  const bank=site.mask===3 ? 2 : site.mask ? 1 : 0;
  const marks=run.spring ? " · Heal in green" : run.ward>0 ? " · Ward" : boss?.quarry>0 ? " · Marked" : "";
  if (boss && (boss.health<boss.maxHealth || run.phase)) {
    return plan.boss+" · "+Math.ceil(boss.health*100/boss.maxHealth)+"% · P"+(run.phase+1)+marks;
  }
  const progress=run.locks.find(value=>value>0 && value<1);
  if (progress) return "Attuning · "+Math.floor(progress*100)+"%";
  const label=run.veteran ? "Veteran "+run.veteran : layouts[plan.variant];
  return label+" · "+(size===1 ? "Solo" : size+" heroes")+" · "+bank+"/2 "+(plan.raid ? "stones" : "fragments")+marks;
}

function startTrial(run,plan,boss,near) {
  const trials=plan.trials || [["scatter"],["sunder"],["haven"],["refuge"]][plan.index];
  const kind=trials[run.turn++%trials.length];
  const marks=kind==="scatter" ? near.map(t=>spot(t.position))
    : [spot(kind==="haven" ? near[0].position : boss.position)];
  return { kind, marks, radius:kind==="scatter" ? 3.8 : 5, left:kind==="sunder" ? 4.5 : 3.5,
    hits:0, need:2+near.length };
}

function resolveTrial(run,near,blast) {
  const {marks,radius,kind,hits,need}=run.cast;
  const within=t=>marks.some(p=>distance(t.position,p)<=radius);
  const group=near.filter(within).length;
  for (const target of near) {
    const safe=kind==="scatter" ? !within(target) : kind==="sunder" ? hits>=need
      : within(target) && (kind!=="haven" || group>=Math.min(2,near.length));
    if (!safe) blast(target,run.ward>0 ? .12 : .32);
  }
  run.ward=0;
  run.cast=null;
  run.delay=7-run.phase*1.5;
}

// Advance only on the host. The two ward stones require clearing their
// own patrols, then standing on either bank. A single hero may do both.
export function stepRaid(site,dt,party,foes,spawn,blast) {
  const {run,plan}=site;
  if (!run || !party.length || run.complete) return;
  run.ward=Math.max(0,run.ward-dt);
  run.cooldown=Math.max(0,(run.cooldown || 0)-dt);
  if (run.spring && (run.spring.left-=dt)<=0) run.spring=null;
  for (const e of foes) if (e.quarry>0) e.quarry-=dt;
  run.size=sizeOf(party.length);
  if (plan.raid && site.mask!==3) {
    for (let i=0;i<2;i++) {
      if (site.mask & (1<<i)) continue;
      const stone=cavePoint(site,plan.relics[i]);
      const held=party.some(t=>distance(t.position,stone)<=3.5);
      const room=i ? plan.packs.length-1 : 1;
      let guards=0;
      for (const foe of foes) if (foe.room===room) guards++;
      run.guards[i]=guards;
      run.locks[i]=held && !guards ? Math.min(1,run.locks[i]+dt/1.5) : 0;
      if (run.locks[i]===1) site.mask|=1<<i;
    }
    if (site.mask===3) {
      spawn(plan.spawns.find(s=>s.type===plan.guardian));
      run.summoned=true;
    }
    return;
  }
  const boss=foes.find(e=>e.type===plan.guardian);
  if (!boss) {
    if (!plan.raid || run.summoned) {
      run.complete=true;
      run.cast=null;
      run.spring=null;
      run.ward=0;
    }
    return;
  }
  const base=Math.round(boss.soloHealth*bossScale(run.size));
  if (base!==(boss.baseMaxHealth ?? boss.maxHealth)) setEnemyHealth(boss,{base});
  const near=party.filter(t=>distance(t.position,boss.position)<26);
  if (!near.length) {
    run.cast=null;
    run.delay=2;
    return;
  }
  const fraction=boss.health/boss.maxHealth;
  if (run.phase<2 && fraction<=(run.phase===0 ? .68 : .34)) {
    run.phase++;
    run.delay=0;
    if (plan.raid || run.size>1 || run.veteran) {
      const count=Math.min(4,Math.ceil(run.size/2));
      const types=plan.escort || plan.packs[0];
      const den=plan.spawns.find(s=>s.type===plan.guardian);
      for (let i=0;i<count;i++) {
        spawn({...den,x:den.x+(i%2 ? -1 : 1)*(6+Math.floor(i/2)*4),type:types[(i+run.phase)%types.length]});
      }
    }
  }
  if (run.cast) {
    const cast=run.cast;
    if (cast.kind==="sunder") cast.need=Math.min(cast.need,2+near.length);
    if ((cast.left-=dt)<=0 || cast.hits>=cast.need) {
      if (cast.hits>=cast.need) boss.stunned=2;
      resolveTrial(run,near,blast);
    }
  } else if ((run.delay-=dt)<=0) {
    run.cast=startTrial(run,plan,boss,near);
  }
}

// HP, positions and deaths are already part of the actor stream. Keep
// personal fragments local, and replicate only shared objectives and tells.
export function raidSnapshot(sites) {
  const out={};
  for (const {plan,mask,run} of sites) if (run) {
    out[plan.id]={veteran:run.veteran,guards:run.guards,size:plan.size,variant:plan.variant,party:run.size,phase:run.phase,ward:run.ward>0,
      mask:plan.raid ? mask : 0,locks:run.locks,complete:run.complete,cast:run.cast,spring:run.spring};
  }
  return out;
}

export function readRaid(site,data) {
  const plan=site.plan;
  if (!data || !Number.isInteger(data.size) || data.size!==sizeOf(data.size)
      || !Number.isInteger(data.variant) || !layouts[data.variant]) {
    if (site.run) resetDescent(site);
    return;
  }
  if (plan.size!==data.size || plan.variant!==data.variant)
    site.plan=caveLayout(plan.index,data.size,data.variant);
  site.stocked=true;
  if (plan.raid) site.mask=data.mask&3;
  const cast=data.cast;
  site.run={veteran:data.veteran,guards:data.guards || [0,0],size:data.party,phase:data.phase,ward:data.ward ? 1 : 0,complete:data.complete===true,
    locks:Array.isArray(data.locks) ? data.locks : [0,0], spring:data.spring,
    cast:cast && Array.isArray(cast.marks) && Number.isFinite(cast.left) ? cast : null};
}
