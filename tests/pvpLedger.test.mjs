import test from "node:test";
import assert from "node:assert/strict";
import { createPvpLedger } from "../src/core/pvpLedger.js";

function room(limit = 0) {
  let time = 0;
  const ledger = createPvpLedger(() => time);
  ledger.configure(limit);
  ledger.track("a", "Alden");
  ledger.track("b", "Briar");
  ledger.track("c", "Sella");
  ledger.startRound();
  return {
    ledger,
    wait: ms => { time += ms; },
    score: id => ledger.snapshot().standings.find(player => player.id === id),
    knockOut(attacker, victim, life, assists = []) {
      const hit = ledger.issue(attacker, victim, life, "Slash");
      assert.ok(hit);
      assert.equal(ledger.confirm(victim, { hit: hit.id, assists }), true);
      return hit;
    }
  };
}

test("scores use a live host-issued blow and the defender's seat exactly once per life", () => {
  const { ledger, score, wait } = room();
  const one = ledger.issue("a", "b", "life");
  const two = ledger.issue("c", "b", "life");
  assert.equal(ledger.confirm("a", { hit: one.id, assists: [] }), false);
  assert.equal(ledger.confirm("b", { hit: 999, assists: [] }), false);
  assert.equal(ledger.confirm("b", { hit: one.id, assists: [null] }), false);
  assert.equal(ledger.confirm("b", { hit: one.id, assists: [] }), true);
  assert.equal(ledger.confirm("b", { hit: one.id, assists: [] }), false);
  assert.equal(ledger.confirm("b", { hit: two.id, assists: [] }), false);
  assert.equal(ledger.issue("a", "b", "life"), null);
  assert.equal(score("a").kos, 1);
  assert.equal(score("b").deaths, 1);
  assert.equal(score("c").kos, 0);
  assert.equal(ledger.issue("a", "a", "life"), null);

  const late = ledger.issue("a", "b", "new-life");
  wait(4_001);
  assert.equal(ledger.confirm("b", { hit: late.id, assists: [] }), false);
});

test("assists use matching recent contacts, and the log records first blood, streak and shutdown", () => {
  const { ledger, knockOut, score, wait } = room();
  const stale = ledger.issue("a", "b", "old");
  wait(10_001);
  knockOut("c", "b", "old", [stale.id]);
  assert.equal(score("a").assists, 0);
  assert.equal(ledger.snapshot().history.at(-1).firstBlood, true);

  const previous = ledger.issue("c", "b", "another");
  const teammate = ledger.issue("c", "b", "fresh");
  const elsewhere = ledger.issue("c", "a", "fresh");
  knockOut("a", "b", "fresh", [previous.id, teammate.id, elsewhere.id, teammate.id]);
  assert.equal(score("c").assists, 1);
  knockOut("a", "b", "third");
  knockOut("a", "b", "fourth");
  assert.equal(ledger.snapshot().history.at(-1).streak, 3);
  knockOut("b", "a", "losing-streak");
  const last = ledger.snapshot().history.at(-1);
  assert.equal(last.streak, 0);
  assert.equal(last.shutdown, 3);
  assert.equal(score("a").streak, 0);
  assert.equal(score("a").rank, 1);
});

test("a knockout target ends scoring, and a rematch keeps round wins and history", () => {
  const { ledger, knockOut, score } = room(5);
  const stale = ledger.issue("c", "a", "stale");
  for (let i = 1; i <= 5; i++) knockOut("a", "b", "life-" + i);
  assert.deepEqual(ledger.snapshot().winner, { id: "a", name: "Alden" });
  assert.equal(ledger.snapshot().history.at(-1).kind, "win");
  assert.equal(ledger.issue("a", "b", "another"), null);
  assert.equal(ledger.confirm("a", { hit: stale.id, assists: [] }), false);
  assert.equal(ledger.configure(10), false);
  const version = ledger.snapshot().version;
  assert.equal(ledger.startRound(), true);
  assert.equal(ledger.startRound(), false);
  const snapshot = ledger.snapshot();
  assert.equal(snapshot.round, 2);
  assert.equal(snapshot.limit, 5);
  assert.equal(snapshot.winner, null);
  assert.ok(snapshot.version > version);
  assert.deepEqual([score("a").kos, score("b").deaths, score("a").wins], [0, 0, 1]);
  assert.equal(snapshot.history.filter(event => event.kind === "ko").length, 5);
  assert.equal(ledger.confirm("a", { hit: stale.id, assists: [] }), false);
});

test("default names stay distinguishable, away scores survive rejoining, and the log is bounded", () => {
  const { ledger, knockOut, score } = room();
  ledger.track("a", "Player");
  ledger.track("b", "Player");
  ledger.track("c", "Player");
  assert.deepEqual(["a", "b", "c"].map(id => score(id).name), ["Player", "Player #2", "Player #3"]);
  for (let i = 0; i < 50; i++) knockOut("a", "b", "life-" + i);
  assert.equal(ledger.snapshot().history.length, 40);
  ledger.leave("a");
  assert.equal(score("a").present, false);
  ledger.track("a", "Player");
  assert.equal(score("a").present, true);
  assert.equal(score("a").kos, 50);
  assert.equal(score("a").name, "Player");
});
