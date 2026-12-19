import { smoothstep } from "../core/math.js";

const wispGlow = { color:0x8affd2, intensity:1.25, distance:5.5, decay:1.9 };

// Three specializes lit materials for the number of visible lights. Keep the
// same two lights in the scene even when neither is illuminating anything.
export function createLocalLights(THREE, scene) {
  const slots = Array.from({length:2}, () => {
    const light = new THREE.PointLight(0xffffff, 0, 1);
    scene.add(light);
    return { light, owner:null, actor:null, glow:null, score:Infinity, distanceSq:0 };
  });
  const [a,b] = slots;

  function consider(actor, glow, player) {
    if (!glow || !actor.group.visible || !actor.group.parent) return;
    const p = actor.position || actor.group.position;
    const distanceSq = (p.x-player.x)**2 + (p.z-player.z)**2;
    if (distanceSq >= 24*24) return;
    // A small preference for current sources avoids flicker in a close pack.
    const score = distanceSq * (actor === a.owner || actor === b.owner ? .8 : 1);
    const slot = a.score > b.score ? a : b;
    if (score >= slot.score) return;
    slot.score = score;
    slot.actor = actor;
    slot.glow = glow;
    slot.distanceSq = distanceSq;
  }

  return function updateLocalLights(game, player) {
    for (const enemy of game.enemies) {
      if (enemy.type === "wisp" && !enemy.dead) consider(enemy, wispGlow, player);
    }
    for (const shot of game.fireballs) consider(shot, shot.glow, player);
    for (const shot of game.playerProjectiles) consider(shot, shot.glow, player);
    for (const drop of game.potions) consider(drop, drop.glow, player);
    if (game.explorationGroup?.visible) {
      for (const item of game.questItems) if (!item.light.unlit) consider(item, item.light, player);
    }
    for (const slot of slots) {
      const { light, actor, glow } = slot;
      slot.owner = actor;
      slot.actor = slot.glow = null;
      slot.score = Infinity;
      if (!actor) {
        light.intensity = 0;
        continue;
      }
      const anchor = actor.floatRoot || actor.group;
      anchor.localToWorld(light.position.set(0, glow.height || 0, 0));
      light.color.setHex(glow.color);
      light.distance = glow.distance;
      light.decay = glow.decay;
      light.intensity = glow.intensity * (1-smoothstep(14,24,Math.sqrt(slot.distanceSq)));
    }
  };
}
