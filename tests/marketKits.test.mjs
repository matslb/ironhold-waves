import assert from "node:assert/strict";
import test from "node:test";
import { defaultWeaponByCharacter, equipmentDefs, defaultCombatTuning } from "../src/content/rpg.js";
import { marketKits, kitColors } from "../src/content/marketKits.js";
import { helpSourceLabels } from "../src/content/help.js";
import { marketState, tradeItem, readPurse } from "../src/systems/market.js";
import { resolveStrike, resolveCrest, rollDamage } from "../src/systems/combat.js";
import { resolveKitStrike, tickKitStatus } from "../src/systems/kitCombat.js";

const foe = (x=0) => ({health:130, maxHealth:130, position:{x,z:0}, group:{position:{x,y:1,z:0}},
  state:"chase", velocity:{x:0,z:0}});
const primary = {knight:"slash", wizard:"lightning", sentinel:"thrust", ranger:"arrow"};
function hit(id, enemy, options={}) {
  const kit = marketKits[id];
  const {technique="", action=primary[kit.character], distance=1, source="a", guarded=false,
    nearby=[], blocked=false} = options;
  const attack = {action, technique, tuning:{...defaultCombatTuning, ...kit.tuning, kit}};
  const reward = resolveStrike(enemy, attack, distance, 20, guarded);
  if (guarded) resolveCrest(enemy,0,reward);
  const world = {enemies:[enemy,...nearby], wallBetween:()=>blocked, active:e=>!e.away,
    ignite:(e,t)=>e.burn=t.pierceBurnTicks*t.pierceBurnTickDamage};
  const other = resolveKitStrike(enemy,attack,reward,distance,source,world);
  if (reward.affix) {
    // Reusing this attack against another enemy cannot trigger the effect again.
    const repeat = {damage:20, precise:true, mana:0, guard:0};
    resolveKitStrike(foe(),attack,repeat,distance,source,world);
    assert.equal(repeat.affix,undefined,id);
  }
  return {...reward,other};
}

for (const [character,weapon] of Object.entries(defaultWeaponByCharacter)) {
  test(character+" can preview, buy and re-equip ten personal weapons without duplicating purchases",()=>{
    const context = { character, weapon, level:30, busy:false };
    let purse = readPurse({balance:3000});
    const state = marketState(purse,context);
    assert.equal(state.equippedName,equipmentDefs[weapon].name);
    const kits = state.items.filter(it=>it.category==="Kits");
    assert.deepEqual(kits.map(kit=>kit.affix),Object.keys(kitColors));
    assert.deepEqual(kits.map(kit => kit.level), [4,6,10,12,14,16,18,22,24,28]);
    const baseHit = kit => rollDamage(primary[character], {...defaultCombatTuning, ...kit.tuning}, () => .5);
    const starterHit = baseHit(equipmentDefs[weapon]);
    for (const kit of kits) {
      assert.equal(kit.level, kit.weaponLevel);
      assert.ok(baseHit(marketKits[kit.id]) >= starterHit, kit.id);
      if (kit.level >= 12) assert.ok(baseHit(marketKits[kit.id]) >= starterHit + 2, kit.id);
      assert.ok(kit.detail && kit.summary && kit.character === character);
      assert.equal(kit.weaponLevel, marketKits[kit.id].level);
      assert.equal(helpSourceLabels[kit.id],"Market");
      assert.equal(tradeItem(purse,kit.id,{...context,character:"other"}),null);
      assert.equal(tradeItem(purse,kit.id,{...context,busy:true}),null);
      assert.equal(tradeItem(readPurse({balance:kit.price-1}),kit.id,context),null);
      const balance = purse.balance;
      assert.equal(tradeItem(purse,kit.id,{...context,level:kit.level-1}),null);
      assert.equal(tradeItem(purse,kit.id,{...context,level:undefined}),null);
      assert.equal(purse.balance,balance);
      assert.equal(tradeItem(purse,kit.id,{...context,level:kit.level}).owned,false);
      purse = readPurse(JSON.parse(JSON.stringify(purse)));
      assert.equal(tradeItem(purse,kit.id,{...context,weapon:kit.id}),null);
      assert.equal(tradeItem(purse,kit.id,context).owned,true);
      assert.equal(purse.balance,balance-kit.price);
      assert.ok(!("weapon" in purse));
    }
    assert.equal(purse.owned.length,10);
  });

  test(character+" triggers every advertised effect with a legal hit, never with a spent shot",()=>{
    const id = affix=>character+"_"+affix;
    const enemy = foe(), nearby=[foe(2)];
    function precise(affix) {
      if (character==="wizard") enemy.sparkTime=2;
      return hit(id(affix),enemy,{nearby,...({
        knight:{technique:"riposte"}, wizard:{action:"burst"}, ranger:{technique:"draw"},
        sentinel:{distance:3}
      })[character]});
    }
    assert.equal(precise("cinder").affix,"cinder");
    assert.equal(enemy.burn,6);
    const gale = hit(id("gale"),foe());
    assert.equal(gale.affix,"gale");
    assert.ok(gale.guard>=4 || gale.mana>=4);
    assert.equal(hit(id("gale"),foe(),{distance:5.1}).affix,undefined);
    const arc = ["wizard","knight"].includes(character) ? hit(id("storm"),foe(),{nearby}) : precise("storm");
    assert.equal(arc.other,nearby[0]);
    assert.equal(hit(id("rime"),enemy).affix,"rime");
    assert.equal(enemy.chill,1.8);
    tickKitStatus(enemy,1.81);
    assert.equal(enemy.chill,0);
    const [start,finish] = {knight:["slash","bash"], wizard:["burst","lightning"],
      ranger:["arrow","pierce"], sentinel:["shove","thrust"]}[character];
    const target=foe();
    assert.equal(hit(id("thorn"),target,{action:start}).label,"Briar set");
    assert.equal(hit(id("thorn"),target,{action:finish}).damage,39);
    assert.equal(precise("dawn").heal,6);
    assert.equal(precise("dawn").heal,undefined);
    assert.equal(hit(id("dusk"),{...foe(),health:52}).damage,20);
    assert.equal(hit(id("dusk"),{...foe(),health:51}).damage,34);
    assert.equal(hit(id("stone"),{...foe(),state:"attack"}).damage,33);
    assert.equal(hit(id("stone"),foe(),{guarded:true}).damage,12);
    const twin=foe();
    const shot = character==="ranger" ? {technique:"draw"} : {};
    assert.equal(hit(id("echo"),twin,shot).label,"First echo");
    assert.equal(hit(id("echo"),twin,shot).label,"Echo +13");
    const pull = character==="ranger" ? precise("void") :
      hit(id("void"),foe(),{action:marketKits[id("void")].trigger,nearby});
    assert.equal(pull.affix,"void");
    assert.ok(nearby[0].velocity.x < 0);
    for (const affix of Object.keys(kitColors)) {
      assert.equal(hit(id(affix),foe(),{technique:"spent",nearby}).affix,undefined);
      if (affix!=="stone") assert.equal(hit(id(affix),foe(),{guarded:true,nearby}).affix,undefined);
    }
  });
}

test("the shop retains weapon ratings when stock is locked, affordable, owned or equipped", () => {
  const purse = readPurse({balance:300});
  const context = {character:"knight", weapon:"knight_arming_sword", level:1};
  const preview = () => marketState(purse,context).items.find(item => item.id === "knight_storm");
  assert.equal(preview().weaponLevel, 10);
  assert.equal(preview().blocked, "Requires hero Lv 10");
  context.level = 10;
  assert.equal(preview().weaponLevel, 10);
  assert.equal(preview().locked, false);
  tradeItem(purse,"knight_storm",context);
  assert.equal(preview().owned, true);
  assert.equal(preview().weaponLevel, 10);
  context.weapon = "knight_storm";
  assert.equal(preview().equipped, true);
  assert.equal(preview().weaponLevel, 10);
  assert.ok(marketState(purse,context).items.filter(item => item.category !== "Kits")
    .every(item => item.weaponLevel === undefined));
});

test("Kestrel and Thunderedge trigger at the distances shown on their cards", () => {
  assert.equal(hit("knight_gale",foe(),{distance:2}).guard,10);
  assert.equal(hit("knight_gale",foe(),{distance:2.01}).guard,6);
  assert.equal(hit("knight_storm",foe(),{nearby:[foe(5)]}).label,"Arc +10");
  assert.equal(hit("knight_storm",foe(),{nearby:[foe(5.01)]}).other,undefined);
});

test("combos belong to one player, expire on time and cannot be spent twice",()=>{
  const e=foe();
  const slash=source=>hit("knight_echo",e,{source}).damage;
  assert.equal(slash("a"),20);
  assert.equal(slash("b"),20);
  tickKitStatus(e,2.39);
  assert.equal(slash("a"),33);
  assert.equal(slash("a"),20);
  tickKitStatus(e,.02);
  assert.equal(slash("b"),20);
  hit("knight_thorn",e);
  tickKitStatus(e,3);
  assert.equal(hit("knight_thorn",e,{action:"bash"}).damage,20);
});

test("arcs and pulls respect dungeon walls, shielded foes, range, activity and windups",()=>{
  const shield={...foe(1),vanguard:true}, windup={...foe(2),state:"attack"};
  const near=foe(3), far=foe(5.1), away={...foe(2.1),away:true};
  const nearby=[shield,near,far,away];
  assert.equal(hit("knight_storm",foe(),{nearby,blocked:true}).other,undefined);
  assert.equal(hit("knight_storm",foe(),{nearby}).other,near);
  hit("knight_void",foe(),{nearby:[...nearby,windup],action:"bash"});
  for (const e of [shield,far,away,windup]) assert.equal(e.velocity.x,0);
  assert.ok(near.velocity.x<0);
});
