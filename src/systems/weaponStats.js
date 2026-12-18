import { abilityDisplayNames, abilityUnlockLevels, equipmentDefs, weaponLevel } from "../content/rpg.js?v=20261216-duel";
import { helpSourceLabels } from "../content/help.js?v=20261216-duel";
import { ARC_DAMAGE, GALE_GAIN } from "../content/marketKits.js";
import { drawDamage, QUICK_RANGE, resolveStrike, rollDamage, sweepProfile, TIP_DISTANCE } from "./combat.js";

const effects = {
  cinder: ["Burn", "Burn ticks three times, so you can switch targets while the fire finishes a foe."],
  gale: ["Knockback", "The extra recovery stacks with the normal hit reward. Use the push to make space."],
  storm: ["Lightning arc", "The arc jumps once to the nearest visible, unshielded foe. The total counts one direct hit and one arc, even if the attack hits a group."],
  rime: ["Chill", "Chilled foes can still attack if you stay within reach."],
  thorn: ["Combo", "The first move marks a foe. Land the second move before the mark fades to consume it."],
  dawn: ["Healing", "Switch targets after healing. Hitting the same enemy again gives no more health."],
  dusk: ["Finisher", "The foe must already be under the health threshold when the hit lands."],
  stone: ["Counter", "Strike before the enemy attacks. A raised guard takes double chip damage instead."],
  echo: ["Echo", "Each pair starts a new count. Both hits must land before the timer runs out."],
  void: ["Vortex", "Draws in moving foes, even if the main target falls. Attacking foes and dragons resist the pull."]
};

const preciseHits = {
  knight: "Slash after a successful parry to riposte.",
  wizard: "Detonate a marked foe with Burst or Crown of Storms to trigger Overload.",
  ranger: "Release Quick Shot at full draw.",
  sentinel: "Thrust from at least " + TIP_DISTANCE + " m away to land a tip strike."
};

// Show situational totals separately from the base stats. Use the actual
// strike rules with a fresh target, including a full draw or a tip strike.
function specialEffect(kit, primary, tuning) {
  if (!kit.affix) return null;
  const [name, hint] = effects[kit.affix];
  let total = "";
  if (kit.affix === "storm") {
    const draw = primary === "arrow";
    const distance = primary === "thrust" ? TIP_DISTANCE : 0;
    function hit(roll) {
      const attack = { action:primary, tuning, technique:draw ? "draw" : "" };
      const damage = rollDamage(primary, tuning, () => draw ? .5 : roll);
      return resolveStrike({}, attack, distance, damage).damage + ARC_DAMAGE;
    }
    const low = hit(0), high = hit(1 - Number.EPSILON);
    total = (low === high ? low : low + "–" + high) + " damage across 2 foes";
  } else if (kit.affix === "gale" && primary === "slash") {
    total = (tuning.guardOnSlashHit + GALE_GAIN) + " Guard up close";
  }
  return { name, hint, total, affix:kit.affix };
}

const rounded = n => Math.round(n * 100) / 100;
const tenths = n => Math.round(n * 10) / 10;
// Compare the same precision we show. A higher score always means better,
// including stats that improve when the cost or wait time decreases.
function amount(n, unit = "") {
  return { value:n + unit, score:n };
}

function cost(n, unit) {
  return { value:n + unit, score:-n };
}

function damage(action, tuning) {
  const low = rollDamage(action, tuning, () => 0);
  const high = low + tuning[action + "DamageSpread"] - 1;
  return { value:low + "–" + high, score:(low + high) / 2 };
}

// Use the candidate's combat profile, including the hero's training, perks,
// apparel and boons. Previewing a weapon never equips it, even temporarily.
export function weaponReadout(id, guide, level, tuning, stats, unlocked = false) {
  const kit = equipmentDefs[id];
  const { resource, character } = guide;
  const known = skill => unlocked || abilityUnlockLevels[skill] <= level;
  const trained = !!kit.upgrade && level >= kit.upgrade.level;
  const modifiers = Object.keys(kit.tuning);
  if (trained) modifiers.push(...Object.keys(kit.upgrade.changes));
  const rows = [];
  const add = (name, value, hint, prefix) => rows.push({
    name, ...(typeof value === "number" ? amount(value) : value), hint,
    relevant:prefix && modifiers.some(key => key.startsWith(prefix))
  });
  const seconds = n => rounded(n) + " s";
  const metres = n => amount(rounded(n), " m");
  const primary = guide.abilities[0].id;
  const recovery = amount(tenths(stats.manaRegen), "/s");
  if (character === "wizard") {
    add("Bolt damage", damage(primary, tuning), "On an unmarked foe within " + QUICK_RANGE + " m. Repeat bolts on a mark deal half damage.");
    add("Bolt range", metres(tenths(tuning.lightningSpeed * tuning.lightningLife)), "Maximum flight distance. Curving uses some of it. Damage falls beyond " + QUICK_RANGE + " m.");
    add("Magica recovery", recovery, "Magica restored each second between attacks. The first bolt on an unmarked foe also returns 8.");
    add("Bolt homing", rounded(tuning.lightningTurnRate), "Higher values turn bolts more sharply toward a nearby target.", "lightningTurnRate");
    add("Burst damage", damage("burst", tuning), "Burst consumes a mark for 30 extra damage.", "burstDamage");
    if (known("frostbind")) add("Frostbind", amount(rounded(tuning.frostbindStun), " s stun"), "Freezes foes in a line. Ready again in " + seconds(tuning.frostbindCooldown) + ".", "frostbindCooldown");
    if (known("stormcrown")) add("Storm damage", damage("stormcrown", tuning), "Base hit before detonating any marks.", "stormcrown");
  } else if (character === "knight") {
    add("Slash damage", damage(primary, tuning), "Normal hit before a riposte or opening bonus.");
    add("Slash reach", metres(sweepProfile(primary, tuning).reach), "Measured to the enemy’s centre. A riposte reaches farther.");
    add("Guard on hit", tuning.guardOnSlashHit, "Guard restored per connected slash, even if it hits several foes.");
    if (known("bash")) add("Bash damage", damage("bash", tuning), "A successful bash stuns for " + seconds(sweepProfile("bash", tuning).stun) + ".", "bashDamage");
    if (known("resolve")) add("Resolve", amount(rounded(tuning.resolveDuration), " s"), "Regain Guard while blocking. Ready again in " + seconds(tuning.resolveCooldown) + ".", "resolve");
    if (known("sweep")) add("Sweep damage", damage("sweep", tuning), "Base hit against each foe in the arc.", "sweepDamage");
  } else if (character === "ranger") {
    const shot = rollDamage(primary, tuning, () => .5);
    add("Full draw damage", Math.round(drawDamage({ action:primary, technique:"draw" }, shot)), "Damage from a steady gold shot. Full draws cost no Focus and ignore distance falloff.");
    add("Arrow speed", amount(tuning.arrowSpeed, " m/s"), "Speed at full draw. Faster arrows need less lead.");
    add("Arrow range", metres(tuning.arrowSpeed * tuning.arrowLife), "Maximum flight distance for a fully drawn Quick Shot.", "arrowLife");
    add("Focus recovery", recovery, "Focus restored each second when neither attacking nor rolling.", "kitManaRegen");
    if (known("pierce")) {
      const impact = Math.round(drawDamage({action:"pierce", shotPower:1}, rollDamage("pierce", tuning, () => .5)));
      const burn = tuning.pierceBurnTicks * tuning.pierceBurnTickDamage;
      add("Flaming Arrow", impact, "Full draw impact plus " + burn + " burn damage for " + (impact + burn) + " total per foe.", "pierceDamage");
    }
    if (known("parting")) add("Parting Shot", cost(rounded(tuning.partingCooldown), " s"), "Time before you can leap away again.", "partingCooldown");
    if (known("heartseeker")) add("Heartseeker", rollDamage("heartseeker", tuning, () => .5), "Full draw damage. Ready again in " + seconds(tuning.heartseekerCooldown) + ".", "heartseeker");
  } else {
    add("Thrust damage", damage(primary, tuning), "Strike from at least " + TIP_DISTANCE + " m for 65% extra damage and 6 Vigor.");
    add("Thrust reach", metres(sweepProfile(primary, tuning).reach), "Longer reach makes it easier to land a tip strike.");
    add("Shove stun", amount(rounded(sweepProfile("shove", tuning).stun), " s"), "Stops a foe so you can line up a thrust.");
    add("Shove damage", damage("shove", tuning), "Damage dealt as you push an enemy back.", "shoveDamage");
    add("Vigor recovery", recovery, "Vigor returns every second, even while you attack.", "kitManaRegen");
    if (known("moulinet")) add("Moulinet radius", metres(sweepProfile("moulinet", tuning).reach), "Hits all around you. Ready again in " + seconds(tuning.moulinetCooldown) + ".", "moulinet");
    if (known("hook")) add("Pull cooldown", cost(rounded(tuning.hookCooldown), " s"), "Time before you can draw another foe into reach.", "hookCooldown");
    if (known("skewer")) add("Skewer damage", damage("skewer", tuning), "Base hit on each foe along the charge.", "skewer");
  }
  add("Max " + resource, stats.maxGuard || stats.maxMana, "Your total reserve with this weapon, including gear and boons.", character === "knight" ? "kitGuardBonus" : "kitManaBonus");
  add("Max health", stats.maxHealth, "Your total HP with this weapon and your current apparel.", "kitHealth");
  add("Foot speed", amount(rounded(stats.kitMoveSpeedMul * 100), "%"), "Movement relative to normal walking speed, before terrain or temporary effects.", "kitMoveSpeed");
  for (const ability of guide.abilities) {
    const key = ability.id + (resource === "Magica" ? "Mana" : resource) + "Cost";
    if (known(ability.id) && key in tuning) {
      add(ability.touch + " cost", cost(tuning[key], " " + resource),
        ability.id === "arrow" ? "A steady full draw is free." : "Includes your weapon, training and perks.", key);
    }
  }
  const pending = guide.abilities.filter(({id}) => !known(id) && modifiers.some(key => key.startsWith(id)));
  const effect = specialEffect(kit, primary, tuning);
  const tips = [kit.trigger === "precise" && preciseHits[character], effect?.hint, ...pending.map(({id}) =>
    abilityDisplayNames[id] + " bonuses apply when you learn the skill at hero level " + abilityUnlockLevels[id] + ".")];
  return { id, name:kit.name, effect, summary:kit.summary, detail:kit.detail, rows,
    level:weaponLevel(kit, level), traitGuide:tips.filter(Boolean).join(" "), source:helpSourceLabels[id], upgrade:kit.upgrade, trained };
}
