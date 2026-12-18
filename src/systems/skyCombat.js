import { ARC_DAMAGE } from "../content/marketKits.js";
import { Vector3 } from "../vendor/three-0.160.0.module.min.js";
import { resolveStrike, tickEnemyCombat } from "./combat.js";
import { resolveKitStrike, tickKitStatus } from "./kitCombat.js";
import { attacking, keepOnDeck, recover } from "./skyWilds.js";

// The beasts live in island coordinates. Present only this landing's bodies
// to the normal aiming, sweep, projectile and kit rules, never to the valley
// loot, PvP or network simulation. Attack warning radii are much wider than bodies.
const bodies={ram:[1.04,2.55], spindle:[.95,1.96], brute:[1.43,4.1]};
export function islandCombat(site,origin,events) {
  const {plan}=site;
  const targets=plan.pack ? site.foes.map(beast=>{
    const [radius,height]=bodies[beast.type];
    const position=new Vector3();
    // Dawn heals once per beast, even if the player calls their mount
    // during a fight. Other transient effects end on remount.
    return {beast,radius,height,type:beast.type,position,group:{position},velocity:new Vector3(),
      get dawn(){return beast.dawn;}, set dawn(ids){beast.dawn=ids;},
      get health(){return beast.hp;}, get maxHealth(){return beast.health;}, get dead(){return !beast.hp;}};
  }) : [];
  const world={
    enemies:targets, active:()=>true, wallBetween:()=>false,
    ignite(enemy,tuning) {
      enemy.burn={time:tuning.pierceBurnTickInterval,interval:tuning.pierceBurnTickInterval,
        remaining:tuning.pierceBurnTicks,damage:tuning.pierceBurnTickDamage};
    }
  };

  function hit(enemy,amount,reward) {
    const b=enemy.beast;
    if (!b.hp || amount<=0) return;
    b.hp=Math.max(0,b.hp-amount);
    b.flash=.14;
    events.hit(b,amount,reward);
    if (!site.clear && targets.every(e=>e.dead)) {
      site.clear=true;
      events.clear(plan);
    }
  }
  function strike(enemy,attack,distance,damage,direction,push=0,stun=0) {
    if (enemy.dead || site.clear) return;
    const b=enemy.beast;
    const reward=resolveStrike(enemy,attack,distance,damage);
    const arc=resolveKitStrike(enemy,attack,reward,distance,attack.sourceId,world);
    if (reward.affix==="gale") push+=9;
    if (reward.affix==="void") push=0;
    stun=Math.max(stun,reward.stun);
    if (stun>0) {
      if (attacking(b)) reward.label ||= "Interrupt";
      recover(b,Math.max(b.mode==="rest" ? b.timer : 0,Math.min(1.6,stun)));
    }
    if (!attacking(b)) enemy.velocity.addScaledVector(direction,push);
    if (attack.action==="pierce") world.ignite(enemy,attack.tuning);
    hit(enemy,reward.damage,reward);
    if (arc) hit(arc,ARC_DAMAGE);
  }
  function update(dt) {
    for (const enemy of targets) {
      const b=enemy.beast;
      if (enemy.dead) continue;
      tickEnemyCombat(enemy,dt);
      tickKitStatus(enemy,dt);
      const burn=enemy.burn;
      if (burn && (burn.time-=dt)<=0) {
        burn.time+=burn.interval;
        if (--burn.remaining<=0) enemy.burn=null;
        hit(enemy,burn.damage);
      }
      // A missed slam or rush leaves one punish window, just like in the valley.
      if (b.mode==="rest" && enemy.state!=="rest") enemy.openTime=b.timer;
      enemy.state=b.mode==="windup" ? "attack" : b.mode==="hunt" ? "chase" : b.mode;
      b.slow=enemy.chill>0;
      b.burning=!!enemy.burn && !enemy.dead;
      b.marked=enemy.sparkTime>0;
      b.open=enemy.openTime>0;
      // A committed attack keeps its painted destination until interrupted.
      if (attacking(b)) enemy.velocity.set(0,0,0);
      else {
        b.x+=enemy.velocity.x*dt;
        b.z+=enemy.velocity.z*dt;
        enemy.velocity.multiplyScalar(Math.exp(-6*dt));
        keepOnDeck(b,plan,2.5);
      }
      enemy.position.set(b.x,b.y+b.lift,b.z).add(origin);
    }
  }
  update(0);
  return {targets,strike,update,floor:plan.y+origin.y};
}
