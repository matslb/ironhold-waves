import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Exercise the same checks used to open a shop and to commit each purchase.
const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
function handler(name, env) {
  const start = main.indexOf("  function " + name + "(");
  assert.ok(start >= 0, name);
  const source = main.slice(start, main.indexOf("\n  }", start) + 4);
  return new Function(...Object.keys(env), "return " + source)(...Object.values(env));
}

test("a shop session requires a conversation with that specific, nearby merchant", () => {
  const pippa = {serviceType:"market"}, pell = {serviceType:"market"}, local = {};
  const game = {state:"playing", mode:"exploration", dialogNpc:pippa, npcs:[pippa,pell,local]};
  const questDialog = {open:true}, player = {health:1};
  const env = {game, questDialog, player, questChoice:null, inTalkingRange:()=>true, localPlayerInSharedActivity:()=>false};
  const canTrade = handler("canTradeWith", env);
  assert.equal(canTrade(pippa), true);
  assert.equal(canTrade(pell), false);
  game.dialogNpc = local;
  assert.equal(canTrade(local), false);
  game.dialogNpc = pell;
  assert.equal(canTrade(pippa), false);
  assert.equal(canTrade(pell), true);
  for (const change of [{inTalkingRange:()=>false}, {questChoice:{}}, {localPlayerInSharedActivity:()=>true}]) {
    assert.equal(handler("canTradeWith", {...env,...change})(pell), false);
  }
  questDialog.open = false;
  assert.equal(canTrade(pell), false);
  questDialog.open = true;
  player.health = 0;
  assert.equal(canTrade(pell), false);
  player.health = 1;
  game.npcs = [];
  assert.equal(canTrade(pell), false);
});

test("the field and journal show the same live balance after earnings, spending and a save change", () => {
  const progression = {exploration:{}};
  const purseBalance = {}, crownAmount = {}, crownUnit = {classList:{toggle(){}}};
  const update = handler("updateCrownBalance", {progression, purseBalance, crownAmount, crownUnit, displayedCrowns:undefined});
  for (const [balance, text] of [[0,"0 crowns"], [1000,"1,000 crowns"], [935,"935 crowns"], [1,"1 crown"], [999999,"999,999 crowns"]]) {
    progression.exploration.purse = {balance};
    update();
    assert.equal(crownAmount.textContent + crownUnit.textContent, text);
    assert.equal(purseBalance.textContent, text);
  }
});
