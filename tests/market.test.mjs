import { payout } from "../src/systems/crownring.js";
import { xpForLevel, maxLevel } from "../src/content/rpg.js";
import test from "node:test";
import assert from "node:assert/strict";
import { barding, hoards, credit, readPurse, collectHoard, marketState, tradeItem, equipOwnedStyle, questPay, wavePay, altarPay, vaultPay } from "../src/systems/market.js";

const ready = { hasMount:true, level:maxLevel, apparel:"", busy:false };

test("old saves receive completed quest pay once and invalid purchases can't equip", () => {
  const quests = { a:{state:"done"}, b:{state:"ready"} };
  const purse = readPurse(undefined,quests);
  assert.equal(purse.balance,questPay);
  assert.deepEqual(readPurse(purse,quests),purse);
  const corrupt = readPurse({balance:-8, skin:"plate", coat:"star", armor:"scale",
    owned:["plate","plate","star","unknown"], found:["mill",null,"mill","unknown"]});
  assert.equal(corrupt.balance,0);
  assert.deepEqual(corrupt.owned,["star","plate"]);
  assert.deepEqual(corrupt.found,["mill"]);
  assert.equal(corrupt.armor+corrupt.skin+corrupt.coat,"");
  for (const value of [null, -1, 1.5, Infinity, "10"]) assert.equal(credit(purse,value),0);
});

test("treasure is personal, persists across reloads, and each set pays a single bonus", () => {
  let purse = readPurse();
  const guest = readPurse();
  for (const set of ["Beacons","tide","sun","frost"]) {
    const group = hoards.filter(t => t.set === set);
    assert.equal(group.length,set==="Beacons"?5:2);
    for (const [i, t] of group.entries()) {
      const before = purse.balance;
      const {amount,bonus,count} = collectHoard(purse,t.id);
      assert.equal(amount,t.value+bonus);
      assert.equal(count,i+1);
      assert.equal(bonus>0,i===group.length-1);
      purse = readPurse(JSON.parse(JSON.stringify(purse)));
      assert.equal(collectHoard(purse,t.id),null);
      assert.equal(purse.balance,before+amount);
      assert.equal(collectHoard(guest,t.id).amount,amount);
    }
  }
  assert.equal(collectHoard(purse,"extra"),null);
  assert.equal(guest.balance,purse.balance);
});

test("one vault starts a savings goal, further quests and oaths pay for gear", () => {
  const purse = readPurse();
  credit(purse,altarPay(1)+vaultPay);
  assert.equal(tradeItem(purse,"sash",ready),null);
  credit(purse,5*questPay);
  assert.equal(tradeItem(purse,"sash",{...ready,level:4}),null);
  assert.ok(tradeItem(purse,"sash",{...ready,level:5}));
  assert.equal(tradeItem(purse,"plate",ready),null);
  assert.ok(wavePay(3,true,true)>wavePay(3,true,false));
  assert.ok(wavePay(3,true,false)>wavePay(3,false,false));
  assert.ok(altarPay(3)>altarPay(1));
});

test("market checks ownership, mount, timing and price before spending, then switches freely", () => {
  const purse = readPurse();
  for (const item of marketState(purse,ready).items.filter(it=>it.price)) {
    assert.equal(tradeItem(purse,item.id,ready),null);
    credit(purse,item.price);
    assert.equal(tradeItem(purse,item.id,{...ready,busy:true}),null);
    if (["Coats","Armor"].includes(item.category)) {
      assert.equal(tradeItem(purse,item.id,{...ready,hasMount:false}),null);
    }
    assert.equal(purse.balance,item.price);
    assert.ok(tradeItem(purse,item.id,ready));
    assert.equal(purse.balance,0);
    assert.equal(tradeItem(purse,item.id,{...ready,apparel:item.id}),null);
  }
  assert.equal(purse.owned.length,19 + Object.keys(barding).length);
  assert.ok(tradeItem(purse,"unarmored",ready));
  assert.ok(tradeItem(purse,"plate",ready));
  assert.ok(tradeItem(purse,"pine",ready));
  const saved = readPurse(purse);
  assert.equal(saved.armor,"plate");
  assert.equal(saved.skin,"pine");
  assert.equal(saved.coat,"orchid");
  assert.equal(saved.balance,0);
  assert.equal(tradeItem(saved,"constructor",ready),null);
});

test("journal style changes reject purchases, other gear and blocked swaps without altering the purse", () => {
  const purse = readPurse({balance:5000, owned:["pine","pearl","scale","sash","knight_void"]});
  const before = readPurse(purse);
  const context = {...ready, character:"knight"};
  for (const id of ["rose","ember","plate","sash","knight_void","unknown"]) {
    assert.equal(equipOwnedStyle(purse,id,context),null,id);
  }
  for (const id of ["pine","pearl","scale"]) {
    assert.equal(equipOwnedStyle(purse,id,{...context,busy:true}),null,id);
  }
  for (const id of ["pearl","scale"]) {
    assert.equal(equipOwnedStyle(purse,id,{...context,hasMount:false}),null,id);
  }
  assert.deepEqual(purse,before);
});

test("owned outfits, coats and armor switch freely to their defaults and back", () => {
  const purse = readPurse({balance:9, owned:["antler","pearl","frosthart"]});
  const before = readPurse(purse);
  const context = {...ready, level:1};
  const styles = [["skin","antler","plain"],["coat","pearl","saddle"],["armor","frosthart","unarmored"]];
  for (const [slot,id] of styles) {
    assert.equal(equipOwnedStyle(purse,id,context).id,id);
    assert.equal(purse[slot],id);
    assert.equal(equipOwnedStyle(purse,id,context),null);
  }
  assert.deepEqual(purse,{...before,skin:"antler",coat:"pearl",armor:"frosthart"});
  for (const [slot,id,base] of styles) {
    assert.equal(equipOwnedStyle(purse,base,{...context,busy:true}),null);
    assert.equal(purse[slot],id);
    assert.equal(equipOwnedStyle(purse,base,context).id,base);
    assert.equal(purse[slot],"");
  }
  assert.deepEqual(purse,before);
});

test("ten-wave runs fund the first kit, then leave meaningful spending choices through level 50", () => {
  const purse = readPurse();
  const stock = marketState(purse,{...ready,character:"knight"}).items;
  const kits = stock.filter(item => item.category === "Kits");
  const apparel = stock.filter(item => item.category === "Apparel");
  for (const [i, kit] of kits.entries()) {
    if (i) assert.ok(kit.level > kits[i-1].level && kit.price > kits[i-1].price);
  }
  let xp = 0;
  for (let run = 1; xp < xpForLevel(maxLevel); run++) {
    assert.ok(run <= 32);
    for (let wave = 1; wave <= 10; wave++) {
      xp += payout(wave,false,false).xp;
      credit(purse,wavePay(wave,false,false));
    }
    if (run === 1) {
      assert.ok(xp >= xpForLevel(kits[0].level) && xp < xpForLevel(8));
      assert.ok(purse.balance >= kits[0].price && purse.balance < kits[1].price);
      assert.ok(apparel.every(item => item.price > purse.balance));
    }
  }
  const total = items => items.reduce((sum, item) => sum + item.price, 0);
  assert.ok(purse.balance > total(apparel) + kits[0].price + kits.at(-1).price);
  assert.ok(purse.balance < total(kits) + total(apparel));
});

test("a purchase level never blocks re-equipping an old kit or shared apparel", () => {
  const purse = readPurse({owned:["knight_void","bracers"]});
  const context = {...ready,character:"knight",level:1};
  assert.ok(tradeItem(purse,"knight_void",context).owned);
  assert.ok(tradeItem(purse,"bracers",{...context,character:"wizard"}).owned);
  assert.equal(purse.balance,0);
});

test("market apparel reaches level 47 and cannot be bought one level early", () => {
  const offers = marketState(readPurse(), ready).items.filter(item => item.category === "Apparel");
  assert.equal(Math.max(...offers.map(item => item.level)), 47);
  for (const {id, level, price} of offers) {
    const purse = readPurse({balance:price});
    const early = {...ready, level:level - 1};
    assert.equal(marketState(purse,early).items.find(item => item.id === id).blocked, "Unlocks at level " + level);
    assert.equal(tradeItem(purse,id,early),null);
    assert.equal(purse.balance,price);
    assert.ok(tradeItem(purse,id,{...ready,level}));
    assert.equal(purse.balance,0);
  }
});

test("mount armor has separate purchase tiers, shares the coat and survives class changes", () => {
  const offers = marketState(readPurse(),ready).items.filter(item=>item.category==="Armor" && item.price);
  assert.deepEqual(offers.map(item=>item.id),Object.keys(barding));
  assert.deepEqual(offers.map(item=>item.level),[1,1,8,14,20,26]);
  for (const [i,item] of offers.entries()) {
    if (i) assert.ok(item.price > offers[i-1].price);
    const {id,price,level} = item;
    const purse = readPurse({owned:["pearl"],coat:"pearl",balance:price});
    if (level > 1) assert.equal(tradeItem(purse,id,{...ready,level:level-1}),null);
    assert.equal(tradeItem(purse,id,{...ready,level,hasMount:false}),null);
    assert.equal(purse.balance,price);
    assert.ok(tradeItem(purse,id,{...ready,level}));
    const saved = readPurse(JSON.parse(JSON.stringify(purse)));
    assert.equal(saved.balance,0);
    assert.equal(saved.armor,id);
    assert.ok(tradeItem(saved,"unarmored",ready));
    assert.equal(saved.armor,"");
    assert.ok(tradeItem(saved,id,{...ready,character:"ranger",level:1}).owned);
    assert.equal(saved.armor,id);
    assert.equal(saved.coat,"pearl");
    assert.equal(readPurse({armor:id}).armor,"");
  }
});
