import { test } from "node:test";
import assert from "node:assert/strict";
import { pauseSummary } from "../src/systems/pauseMenu.js";
import { createPvpLedger } from "../src/core/pvpLedger.js";

const solo = { role:null, mode:"coop", progress:"12 / 65 XP to level 2" };
const pvp = { role:"host", mode:"pvp", localId:"a" };
const ledger = limit => {
  const log = createPvpLedger(() => 1);
  log.configure(limit);
  log.track("a", "Mara");
  log.track("b", "Beren");
  return log;
};

test("solo gives the route or exploration progress and never retains old room controls", () => {
  const view = pauseSummary({...solo, mode:"pvp", board:ledger(0).snapshot()});
  assert.equal(view.title, "Solo journey");
  assert.equal(view.detail, solo.progress);
  assert.equal(view.exit, "Return to title");
  assert.equal(view.map, true);
  assert.ok(!view.rules && !view.scores && !view.stats && !view.yield);
  const tracked = pauseSummary({...solo, route:"The Last Post", distance:"90 m N"});
  assert.equal(tracked.objective, "The Last Post");
  assert.equal(tracked.detail, "90 m N");
});

test("co-op, friendly fire and protected areas use the room rules and correct exit", () => {
  const board = ledger(5).snapshot();
  const host = pauseSummary({...pvp, board, mode:"coop"});
  assert.equal(host.title, "Co-op");
  assert.equal(host.exit, "Close room");
  assert.match(host.detail, /shared XP/);
  const guest = {role:"join", board, mode:"friendly"};
  const view = pauseSummary(guest);
  assert.equal(view.title, "Friendly fire");
  assert.equal(view.exit, "Leave room");
  assert.match(view.detail, /1 HP/);
  assert.match(pauseSummary({...guest, protectedHere:true}).detail, /Protected/);
  for (const row of [host, view]) assert.ok(!row.stats && !row.scores && !row.yield);
});

test("open play follows the local seat and distinguishes waiting, safe areas and active combat", () => {
  const log = ledger(0);
  const summary = data => pauseSummary({...pvp, board:log.snapshot(), ...data});
  assert.match(summary({board:null}).objective, /Syncing/);
  assert.match(summary().objective, /Waiting/);
  log.startRound();
  assert.equal(summary().topic, "Round 1 · Open play");
  assert.match(summary().detail, /active/);
  assert.match(summary({protectedHere:true}).detail, /Protected/);
  assert.equal(summary().stats.id, "a");
  assert.equal(summary({localId:"c"}).stats, undefined);
  assert.doesNotMatch(summary().objective, /#1/);
  assert.match(summary().scores, /event log/);
});

test("knockouts, results and rematches refresh without stale rank or guest rematch prompts", () => {
  const log = ledger(5);
  const host = () => pauseSummary({...pvp, board:log.snapshot()});
  const guest = () => pauseSummary({...pvp, board:log.snapshot(), role:"join", localId:"b"});
  log.startRound();
  assert.match(host().topic, /First to 5/);
  for (let i=1;i<=5;i++) {
    const hit = log.issue("a","b","life-"+i,"Slash");
    log.confirm("b", { hit:hit.id, assists:[] });
    assert.equal(host().stats.kos, i);
    assert.equal(guest().stats.deaths, i);
    if (i < 5) assert.match(guest().objective, /#2/);
  }
  assert.equal(host().objective, "You won!");
  assert.match(host().scores, /rematch/);
  assert.equal(guest().objective, "Mara won");
  assert.doesNotMatch(guest().scores, /rematch/);
  log.startRound();
  assert.match(host().topic, /Round 2/);
  assert.equal(host().stats.kos, 0);
  assert.equal(guest().stats.deaths, 0);
  assert.doesNotMatch(host().scores, /rematch/);
});

test("Crownring follows the local wave, bell and bonus instead of offering exploration actions", () => {
  const ring = { phase:"wave", wave:2, localXpEarned:120, pot:30, oath:true };
  const active = pauseSummary({...solo,ring});
  assert.equal(active.title, "Crownring");
  assert.equal(active.objective, "Wave 2");
  assert.match(active.detail, /30 XP at stake · Blood oath/);
  assert.equal(active.yield, "Yield trial");
  assert.equal(active.map, false);
  const bell = pauseSummary({...solo,ring:{...ring,phase:"intermission"}});
  assert.match(bell.objective, /3/);
  assert.match(bell.yield, /Bank 30 XP/);
});

test("an encounter in a PvP room takes priority without losing access to standings", () => {
  const log = ledger(5);
  log.startRound();
  const activity = {topic:"Raid · Lv 50",objective:"The Inverted Spire",detail:"Strike to interrupt"};
  const view = pauseSummary({...pvp,board:log.snapshot(),activity});
  assert.equal(view.objective, activity.objective);
  assert.equal(view.detail, activity.detail);
  assert.equal(view.map, false);
  assert.ok(!view.stats && view.scores && !view.yield);
  const soloRaid = pauseSummary({...solo,activity});
  assert.equal(soloRaid.topic, activity.topic);
  assert.ok(!soloRaid.scores);
});
