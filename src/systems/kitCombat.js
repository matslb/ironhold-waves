import { ARC_DAMAGE, GALE_GAIN, galeRange } from "../content/marketKits.js";
import { crestRaised } from "./combat.js";

const primer = { knight:"slash", wizard:"burst", ranger:"arrow", sentinel:"shove" };
const windups = new Set(["attack","lunge","pulse","draw","spit","hex","fire"]);

export function tickKitStatus(enemy, dt) {
  if (enemy.chill > 0) enemy.chill = Math.max(0, enemy.chill - dt);
  if (!enemy.combos) return;
  for (const [id, combo] of enemy.combos) {
    if ((combo.time -= dt) <= 0) enemy.combos.delete(id);
  }
  if (!enemy.combos.size) enemy.combos = null;
}

function neighbors(enemy, world, pull) {
  const result = [];
  for (const other of world.enemies) {
    if (other === enemy || other.dead || other.entering || crestRaised(other) || !world.active(other)) continue;
    // Never drag a committed telegraph sideways or displace a flying boss.
    if (pull && (other.type === "dragon" || !["chase","patrol"].includes(other.state))) continue;
    const dx = enemy.position.x - other.position.x, dz = enemy.position.z - other.position.z;
    const d2 = dx*dx + dz*dz;
    if (d2 > 25 || (pull && d2 < 1) || world.wallBetween(enemy.position, other.position)) continue;
    result.push({other,dx,dz,d2});
  }
  return result.sort((a,b) => a.d2 - b.d2);
}

// Called after the crest and ring rules by the combat authority. A single
// swing or projectile may activate a weapon once, even in a packed group.
// Only the small reward record goes over the wire. The extra hit stays local.
export function resolveKitStrike(enemy, attack, reward, distance, sourceId, world) {
  const {action, technique, tuning:{kit}} = attack;
  if (!kit || attack.kitTriggered || technique === "spent" || !reward.damage) return;
  const {affix, character, trigger} = kit;
  if (reward.guarded && affix !== "stone") return;
  const matches = trigger === "any" || (trigger === "precise" ? reward.precise : action === trigger);
  const starting = affix === "thorn" && action === primer[character];
  if (!matches && !starting) return;

  let label, secondary;
  switch (affix) {
    case "cinder":
      if (reward.damage >= enemy.health) return;
      world.ignite(enemy, {pierceBurnTicks:3, pierceBurnTickDamage:2, pierceBurnTickInterval:.5}, sourceId);
      label = "Burn";
      break;
    case "gale":
      if (distance > galeRange(character)) return;
      reward[character === "knight" ? "guard" : "mana"] += GALE_GAIN;
      label = "Gale +" + GALE_GAIN;
      break;
    case "storm":
    case "void": {
      const pull = affix === "void";
      const nearby = neighbors(enemy, world, pull);
      if (!nearby.length) return;
      const {other} = nearby[0];
      const {x,y,z} = other.group.position;
      reward.link = {x, y:y+(other.type === "dragon" ? 0 : .85), z};
      if (pull) {
        for (const {other,dx,dz,d2} of nearby.slice(0,3)) {
          const impulse = Math.min(4, 14/Math.sqrt(d2));
          other.velocity.x += dx*impulse;
          other.velocity.z += dz*impulse;
          other.state = "chase";
          other.hitGrace = 3;
        }
        label = "Vortex";
      } else {
        secondary = other;
        label = "Arc +" + ARC_DAMAGE;
      }
      break;
    }
    case "rime":
      if (reward.damage >= enemy.health) return;
      enemy.chill = 1.8;
      label = "Chill";
      break;
    case "thorn":
    case "echo": {
      const echo = affix === "echo";
      const paired = enemy.combos?.get(sourceId)?.affix === affix;
      if (starting || (echo && !paired)) {
        if (reward.damage >= enemy.health) return;
        reward.comboTime = echo ? 2.4 : 3;
        (enemy.combos ??= new Map()).set(sourceId, {affix, time:reward.comboTime});
        label = echo ? "First echo" : "Briar set";
      } else {
        if (!paired) return;
        enemy.combos.delete(sourceId);
        reward.comboTime = 0;
        reward.damage += echo ? 13 : 19;
        label = echo ? "Echo +13" : "Thorns +19";
      }
      break;
    }
    case "dawn":
      if (enemy.dawn?.has(sourceId)) return;
      (enemy.dawn ??= new Set()).add(sourceId);
      reward.heal = 6;
      label = "Dawn";
      break;
    case "dusk":
      if (enemy.health >= enemy.maxHealth * .4) return;
      reward.damage += 14;
      label = "Reap +14";
      break;
    case "stone":
      if (reward.guarded) {
        reward.damage *= 2;
        label = "Guard chip";
      } else if (windups.has(enemy.state) && !enemy.attackHitDone) {
        reward.damage += 13;
        label = "Counter +13";
      } else return;
      break;
    default: return;
  }
  attack.kitTriggered = true;
  reward.affix = affix;
  reward.label = label;
  return secondary;
}
