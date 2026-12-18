import { landmarkTreasures } from "./borderlands.js";
import { mothCaches } from "./mothCaches.js";
import { marketKits } from "../content/marketKits.js";
import { abilityUnlockLevels, apparelDefs, equipmentDefs, weaponLevel } from "../content/rpg.js";

// Prices and payouts are in crowns. The purse and purchases travel with
// the save. Each class keeps its own choice of stat-bearing apparel.
export const questPay = 15;
export const vaultPay = 25;
export const altarPay = (tier, rank = 0) => 10 + 5 * tier + 4 * rank;
export const huntPay = xp => Math.min(8, Math.max(1, Math.floor(xp / 9)));
export const wavePay = (wave, oath, flawless) => 4 + Math.min(10, wave) + (oath ? 4 : 0) + (flawless ? 2 : 0);

export const barding = {
  scale: { name:"Windscale", price:65, summary:"+8% riding speed", speed:1.08 },
  plate: { name:"Citadel Plate", price:85, summary:"−30% damage taken while riding", damage:.7 },
  briarweave: { name:"Briarweave", level:8, price:120, speed:1.04, damage:.85,
    summary:"+4% speed, −15% damage taken while riding" },
  breakwater: { name:"Breakwater Mail", level:14, price:155, damage:.8, knockback:.4,
    summary:"−60% knockback, −20% damage taken while riding" },
  sunhawk: { name:"Sunhawk Harness", level:20, price:195, speed:1.14, damage:1.15,
    summary:"+14% speed, +15% damage taken while riding" },
  frosthart: { name:"Frosthart Guard", level:26, price:245, damage:.75, stun:.5,
    summary:"−50% stun time, −25% damage taken while riding" }
};

const stock = [
  ["plain", "Outfits", "House colors", 0, "Your original colors"],
  ["pine", "Outfits", "Pinewatch", 65, "Evergreen cloth & gilt trim"],
  ["rose", "Outfits", "Redthorn", 130, "Crimson & midnight blue"],
  ["star", "Outfits", "Starwarden", 260, "Indigo & starlit silver"],
  ["reed", "Outfits", "Reed Heron", 95, "Marsh silk & a white heron", 6],
  ["kiln", "Outfits", "Kiln Keeper", 155, "Oxhide & a copper flame", 12],
  ["nautilus", "Outfits", "Choir Diver", 215, "Sea glass & a spiral shell", 18],
  ["antler", "Outfits", "Pale Hart", 290, "Winter wool & antlers of gold", 24],
  ...Object.entries(apparelDefs).filter(([, item]) => item.price)
    .map(([id, item]) => [id, "Apparel", item.name, item.price, item.summary, item.level]),
  ["saddle", "Coats", "Natural coat", 0, "Your mount’s original colors"],
  ["pearl", "Coats", "River Pearl", 35, "Ivory & turquoise"],
  ["ember", "Coats", "Embermane", 60, "Charcoal & fire gold"],
  ["orchid", "Coats", "Twilight Orchid", 90, "Violet & lavender"],
  ["unarmored", "Armor", "Travel saddle", 0, "Standard riding speed"],
  ...Object.entries(barding).map(([id, item]) => [id, "Armor", item.name, item.price, item.summary, item.level])
].map(([id, category, name, price, summary, level = 1]) => ({id, category, name, price, summary, level}));
stock.unshift(...Object.entries(marketKits).map(([id, kit]) => ({id, category:"Kits", ...kit})));
const slots = {Kits:"weapon", Outfits:"skin", Coats:"coat", Armor:"armor", Apparel:"apparel"};
export const marketApparel = stock.filter(item => item.category === "Apparel").map(item => item.id);

// A pair in each dungeon and a trail linking the five valley beacons.
// Dungeon positions are in the local frame of their hall.
const beaconTreasure = (theme, name, value, x, z) =>
  ({ id:theme, theme, name, value, x, z, set:"Beacons", beacon:true });
const hallTreasure = (theme, side, name, value, x, z) =>
  ({ id:theme + "-" + side, theme, name, value, x, z, set:theme, beacon:false });
export const hoards = [
  beaconTreasure("mill", "Miller’s change", 10, 4.2, 2.6),
  beaconTreasure("thorn", "Briar brooch", 12, -4, -3),
  beaconTreasure("fen", "Amber clasp", 12, 4.2, 2),
  beaconTreasure("pine", "Silver torc", 12, -4.4, 2.6),
  beaconTreasure("sun", "Sunstone", 12, -4, -2.5),
  hallTreasure("tide", "west", "Bell silver", 8, 14, -16),
  hallTreasure("tide", "east", "Diver’s pearls", 8, -14, -25),
  hallTreasure("sun", "east", "Sun disc", 10, -16, -8),
  hallTreasure("sun", "west", "Royal seal", 10, 17, -36),
  hallTreasure("frost", "east", "Ice opal", 12, -17, -20),
  hallTreasure("frost", "west", "Stag crown", 12, 17, -6),
  ...mothCaches,
  ...landmarkTreasures
];

const maxCrowns = 999999;
export function readPurse(raw, quests = {}) {
  // Credit completed writs from saves made before the market opened.
  const legacy = raw == null ? Object.values(quests).filter(q => q.state === "done").length * questPay : 0;
  const balance = Number.isSafeInteger(raw?.balance) ? Math.max(0, raw.balance) : legacy;
  const picked = key => Array.isArray(raw?.[key]) ? raw[key] : [];
  const owned = stock.filter(item => item.price && picked("owned").includes(item.id)).map(item => item.id);
  const found = hoards.filter(item => picked("found").includes(item.id)).map(item => item.id);
  const purse = { balance: Math.min(balance, maxCrowns), owned, found, skin:"", coat:"", armor:"" };
  for (const {id, category} of stock) {
    const slot = slots[category];
    if (slot !== "apparel" && slot !== "weapon" && owned.includes(id) && raw[slot] === id) purse[slot] = id;
  }
  return purse;
}

export function credit(purse, value) {
  if (!Number.isSafeInteger(value) || value <= 0) return 0;
  const paid = Math.min(maxCrowns - purse.balance, value);
  purse.balance += paid;
  return paid;
}

export function treasureCount(purse, set) {
  const all = hoards.filter(item => item.set === set);
  return { count: all.filter(item => purse.found.includes(item.id)).length, total: all.length };
}

export function collectHoard(purse, id, companion = "") {
  const treasure = hoards.find(item => item.id === id);
  if (!treasure || purse.found.includes(id) || (treasure.moth && companion !== "glowroot")) return null;
  purse.found.push(id);
  const {count, total} = treasureCount(purse, treasure.set);
  const bonus = count === total ? (treasure.moth ? 25 : treasure.beacon ? 20 : 8) : 0;
  return { count, total, bonus, amount: credit(purse, treasure.value + bonus) };
}

export function marketState(purse, {character, weapon, level, apparel, hasMount, busy}, notice = "") {
  const items = stock.filter(item => !item.character || item.character === character).map(item => {
    const slot = slots[item.category];
    const needsMount = !hasMount && (slot === "coat" || slot === "armor");
    const current = slot === "weapon" ? weapon : slot === "apparel" ? apparel : purse[slot];
    const equipped = !needsMount && current === (item.price ? item.id : "");
    // The level gates the purchase. Shared apparel and earlier purchases
    // remain wearable by their owners after a class change or save import.
    const owned = !item.price || purse.owned.includes(item.id);
    const unlock = Math.max(item.level || 1, abilityUnlockLevels[item.trigger] || 1);
    const locked = !owned && (!Number.isFinite(level) || level < unlock) && unlock > 1;
    const blocked = busy ? "Finish your move first"
      : locked ? (slot === "weapon" ? "Requires hero Lv " : "Unlocks at level ") + unlock
      : needsMount ? "Visit Rowan in East Meadow for a mount" : "";
    const offer = { ...item, level:unlock, equipped, owned, locked, blocked };
    if (slot === "weapon") offer.weaponLevel = weaponLevel(item, level);
    return offer;
  });
  return {balance:purse.balance, items, notice, character, equippedName:equipmentDefs[weapon]?.name};
}

// Changing owned colors or tack is an inventory operation. This path
// must never debit crowns or unlock stock, even for a stale journal row.
export function equipOwnedStyle(purse, id, context) {
  const item = marketState(purse, context).items.find(it => it.id === id);
  if (!item?.owned || item.equipped || item.blocked) return null;
  const slot = slots[item.category];
  if (slot !== "skin" && slot !== "armor" && slot !== "coat") return null;
  purse[slot] = item.price ? id : "";
  return item;
}

// Re-check a selection against the current save. A stale or repeated click
// can neither spend twice nor equip an unowned item.
export function tradeItem(purse, id, context) {
  const item = marketState(purse, context).items.find(it => it.id === id);
  if (!item || item.equipped || item.blocked) return null;
  if (!item.owned) {
    if (purse.balance < item.price) return null;
    purse.balance -= item.price;
    purse.owned.push(id);
  }
  const slot = slots[item.category];
  if (slot !== "apparel" && slot !== "weapon") purse[slot] = item.price ? id : "";
  return item;
}
