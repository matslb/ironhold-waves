import test from "node:test";
import assert from "node:assert/strict";
import { hoards, credit, readPurse, collectHoard, marketState, tradeItem, questPay, wavePay, altarPay, vaultPay } from "../src/systems/market.js";

const ready = { hasMount:true, apparel:"", busy:false };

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

test("first vault pays for useful gear, high tier items reward exploring or taking an oath", () => {
  const purse = readPurse();
  credit(purse,altarPay(1)+vaultPay);
  assert.ok(tradeItem(purse,"sash",ready));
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
  assert.equal(purse.owned.length,10);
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
