// firebase emulators:exec --project demo-ironhold --only auth,database "node --test tests/database.rules.mjs"
import assert from "node:assert/strict";
import test from "node:test";

function loopback(name) {
  const value = process.env[name];
  assert.match(value || "", /^(localhost|127\.0\.0\.1):\d+$/, "Run with the local Auth and Database emulators.");
  return "http://" + value;
}

const auth = loopback("FIREBASE_AUTH_EMULATOR_HOST");
const db = loopback("FIREBASE_DATABASE_EMULATOR_HOST");
const timestamp = { ".sv": "timestamp" };
const owner = Symbol("local emulator fixture");

async function anonymous() {
  const response = await fetch(auth + "/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: '{"returnSecureToken":true}'
  });
  assert.equal(response.status, 200);
  const { localId, idToken } = await response.json();
  assert.ok(localId && idToken);
  return { uid: localId, token: idToken };
}

// Only the time-travel fixture uses emulator admin access. The REST emulator
// treats Bearer headers as privileged, so client tests use Firebase's auth parameter.
async function request(user, method, path, body, status = 200) {
  const url = new URL(path + ".json", db);
  url.searchParams.set("ns", "demo-ironhold-default-rtdb");
  const headers = { "Content-Type": "application/json" };
  if (user === owner) headers.Authorization = "Bearer owner";
  else if (user) url.searchParams.set("auth", user.token);
  const response = await fetch(url, { method, headers, body: JSON.stringify(body) });
  const result = await response.json();
  if (status === "race") {
    assert.ok(response.status === 200 || response.status === 401);
    return response.status;
  }
  assert.equal(response.status, status, method + " " + path);
  if (status === 401) assert.equal(result.error, "Permission denied");
  return result;
}

const denied = (user, method, path, body) => request(user, method, path, body, 401);
const claim = user => ({ host: user.uid, heartbeat: timestamp });
const hello = JSON.stringify({ kind: "hello", name: "Guest" });
const join = (user, slot) => ({ ["members/" + user.uid]: hello, ["seats/" + slot]: user.uid });
const leave = (user, slot) => ({ ["members/" + user.uid]: null, ["seats/" + slot]: null });

test("room creation, host presence and deletion are scoped to one authenticated owner", async () => {
  const host = await anonymous(), guest = await anonymous(), path = "/coop/0123";
  await denied(null, "PUT", path, claim(host));
  await denied(host, "PUT", "/coop/12A3", claim(host));
  await denied(host, "PUT", path, claim(guest));
  await denied(host, "PUT", path, { ...claim(host), heartbeat: Date.now() + 60000 });
  await denied(host, "PUT", path, { ...claim(host), extra: true });
  await denied(host, "PUT", path, { ...claim(host), members: { [guest.uid]: hello } });
  await denied(host, "PUT", path, { ...claim(host), links: { [guest.uid]: { toGuest: { event: "x" } } } });
  await denied(guest, "PATCH", path, join(guest, 0));
  await request(host, "PUT", path, claim(host));
  await denied(guest, "PUT", path, claim(guest));
  await denied(guest, "DELETE", path);
  await denied(guest, "PUT", path + "/heartbeat", timestamp);
  await denied(host, "DELETE", path + "/heartbeat");
  await denied(host, "PUT", path + "/host", guest.uid);
  await denied(host, "GET", "/coop");
  await denied(guest, "GET", path);
  await denied(null, "GET", path + "/host");
  assert.equal(await request(guest, "GET", path + "/host"), host.uid);
  await request(host, "PUT", path + "/heartbeat", timestamp);
  assert.ok(await request(guest, "GET", path + "/heartbeat") > 0);
  await request(host, "DELETE", path);
  assert.equal(await request(guest, "GET", path + "/host"), null);
});

test("seven distinct seats pair atomically with private membership, even during reconnect", async () => {
  const host = await anonymous(), guests = await Promise.all(Array.from({ length: 8 }, anonymous));
  const path = "/coop/3270", [first, second] = guests, last = guests.at(-1);
  const member = path + "/members/" + first.uid;
  await request(host, "PUT", path, claim(host));
  await denied(host, "PATCH", path, join(host, 0));
  await denied(first, "PUT", member, hello);
  await denied(first, "PUT", path + "/seats/0", first.uid);
  await denied(first, "PATCH", path, join(second, 0));
  await denied(first, "PATCH", path, { ...join(first, 0), "seats/1": first.uid });
  await denied(first, "PATCH", path, { ...join(first, 0), ["members/" + first.uid]: "x".repeat(4097) });
  await denied(first, "PATCH", path, { ...join(first, 0), ["members/" + first.uid]: { hello } });
  const competing = await Promise.all([first, second].map(user => request(user, "PATCH", path, join(user, 0), "race")));
  assert.deepEqual(competing.toSorted(), [200, 401]);
  const winner = competing[0] === 200 ? first : second;
  await request(winner, "PATCH", path, leave(winner, 0));
  await request(first, "PATCH", path, join(first, 0));
  await denied(second, "PATCH", path, join(second, 0));
  await denied(second, "GET", member);
  await denied(first, "GET", path + "/members");
  assert.equal(await request(first, "GET", member), hello);
  await denied(host, "PUT", member, hello);
  await denied(first, "DELETE", path + "/seats/0");
  await denied(second, "PATCH", path, leave(first, 0));
  await Promise.all(guests.slice(1, 7).map((user, i) => request(user, "PATCH", path, join(user, i + 1))));
  await denied(last, "PATCH", path, join(last, 7));
  assert.equal(Object.keys(await request(host, "GET", path + "/members")).length, 7);
  await request(host, "PATCH", path, leave(first, 0));
  await request(first, "PATCH", path, leave(first, 0));
  await request(last, "PATCH", path, join(last, 0));
  await denied(first, "PATCH", path, leave(first, 0));
  assert.equal((await request(first, "GET", path + "/seats"))[0], last.uid);
  await request(last, "DELETE", path + "/members/" + last.uid);
  await denied(last, "PUT", path + "/links/" + last.uid + "/toHost/event", "after disconnect");
  await request(last, "PATCH", path, join(last, 0));
  await denied(host, "DELETE", path + "/seats/0");
  await request(last, "DELETE", path + "/members/" + last.uid);
  await request(host, "DELETE", path + "/seats/0");
  await request(host, "DELETE", path);
});

test("only the registered peer and host can exchange scoped, bounded messages", async () => {
  const host = await anonymous(), guest = await anonymous(), other = await anonymous();
  const path = "/coop/2222", link = path + "/links/" + guest.uid;
  await request(host, "PUT", path, claim(host));
  await denied(guest, "PUT", link + "/toHost/signal", "before join");
  await denied(host, "PUT", link + "/toGuest/event", "before join");
  await request(guest, "PATCH", path, join(guest, 0));
  await request(other, "PATCH", path, join(other, 1));
  await request(other, "PUT", "/coop/9999", claim(other));
  await denied(guest, "PUT", "/coop/9999/links/" + guest.uid + "/toHost/event", "unrelated");
  await request(other, "DELETE", "/coop/9999");
  await denied(guest, "PUT", link, { toHost: { event: "x" } });
  await denied(guest, "GET", link);
  for (const [direction, sender, receiver] of [["toHost", guest, host], ["toGuest", host, guest]]) {
    const mailbox = link + "/" + direction;
    await denied(sender, "PUT", mailbox, { event: "x" });
    await denied(sender, "PUT", mailbox + "/unrecognized", "x");
    await denied(sender, "PUT", mailbox + "/frame", { state: 1 });
    await denied(other, "PUT", mailbox + "/signal", "x");
    await denied(receiver, "PUT", mailbox + "/event", "x");
    await denied(sender, "GET", mailbox);
    await denied(other, "GET", mailbox);
    for (const [key, limit] of [["signal", 32768], ["frame", 262144], ["event", 65536]]) {
      const leaf = mailbox + "/" + key;
      await request(sender, "PUT", leaf, key);
      assert.equal(await request(receiver, "GET", leaf), key);
      await denied(sender, "PUT", leaf, "x".repeat(limit + 1));
    }
    assert.equal((await request(receiver, "GET", mailbox)).event, "event");
  }
  await denied(guest, "DELETE", link);
  await request(guest, "PATCH", path, leave(guest, 0));
  await denied(guest, "GET", link + "/toGuest");
  await denied(host, "GET", link + "/toHost");
  await denied(guest, "PUT", link + "/toHost/event", "after leave");
  await request(host, "DELETE", link);
  await request(host, "DELETE", path);
});

test("a stale room can only be reclaimed empty, with no inherited host or guest authority", async () => {
  const first = await anonymous(), next = await anonymous(), guest = await anonymous();
  const path = "/coop/7373", link = path + "/links/" + guest.uid;
  await request(first, "PUT", path, claim(first));
  await request(guest, "PATCH", path, join(guest, 0));
  await request(first, "PUT", link + "/toGuest/event", "old");
  await request(owner, "PUT", path + "/heartbeat", Date.now() - 91000);
  await denied(first, "PUT", path + "/heartbeat", timestamp);
  await denied(guest, "GET", link + "/toGuest");
  await denied(guest, "PUT", link + "/toHost/frame", "old");
  await denied(next, "PATCH", path, claim(next));
  await request(next, "PUT", path, claim(next));
  assert.equal(await request(next, "GET", path + "/members"), null);
  await denied(first, "DELETE", path);
  await denied(first, "PUT", path + "/heartbeat", timestamp);
  await denied(guest, "GET", link + "/toGuest");
  await request(guest, "PATCH", path, join(guest, 0));
  assert.equal(await request(guest, "GET", link + "/toGuest"), null);
  await request(next, "DELETE", path);
});

async function google(id) {
  const token = JSON.stringify({ sub: id, email: id + "@example.test", email_verified: true });
  const response = await fetch(auth + "/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=demo", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requestUri: "http://localhost",
      postBody: new URLSearchParams({ providerId: "google.com", id_token: token }).toString(),
      returnSecureToken: true })
  });
  assert.equal(response.status, 200);
  const { localId, idToken } = await response.json();
  assert.ok(localId && idToken);
  return { uid: localId, token: idToken };
}

test("only the Google owner can read and advance a private save across devices", async () => {
  const alice = await google("alice"), other = await google("other"), guest = await anonymous();
  const path = "/saves/" + alice.uid;
  const save = { revision: 1, payload: '{"version":3}', updatedAt: timestamp };
  await denied(guest, "PUT", "/saves/" + guest.uid, save);
  await denied(guest, "GET", "/saves/" + guest.uid);
  await denied(alice, "PUT", path, { ...save, revision: 2 });
  await request(alice, "PUT", path, save);
  for (const stranger of [null, guest, other]) {
    await denied(stranger, "GET", path);
    await denied(stranger, "PUT", path, { ...save, revision: 2 });
  }
  await denied(alice, "GET", "/saves");
  await denied(alice, "DELETE", path);
  const second = await google("alice");
  assert.equal((await request(second, "GET", path)).payload, save.payload);
  for (const patch of [{ revision: 3 }, { payload: {} }, { payload: "" }, { payload: "x".repeat(262145) },
    { extra: true }, { updatedAt: 0 }]) {
    await denied(second, "PUT", path, { ...save, revision: 2, ...patch });
  }
  const write = payload => request(alice, "PUT", path, { ...save, revision: 2, payload }, "race");
  assert.deepEqual((await Promise.all([write("first"), write("second")])).sort(), [200, 401]);
  assert.equal((await request(second, "GET", path)).revision, 2);
});

test("a Google account can use five independent save slots", async () => {
  const player = await google("slots"), other = await google("other-slots"), guest = await anonymous();
  const legacy = "/saves/" + player.uid;
  const path = "/saveSlots/" + player.uid;
  const save = { revision: 1, payload: '{"version":3}', updatedAt: timestamp };

  await request(player, "PUT", legacy, save);
  for (const slot of [2, 3, 4, 5]) {
    await request(player, "PUT", path + "/" + slot, save);
    assert.equal((await request(player, "GET", path + "/" + slot)).revision, 1);
  }
  const slotTwo = path + "/2";
  await request(player, "PUT", slotTwo, { ...save, revision: 2, payload: "new checkpoint" });
  assert.equal((await request(player, "GET", legacy)).revision, 1);
  assert.equal((await request(player, "GET", path + "/3")).revision, 1);
  await denied(player, "PUT", slotTwo, save);
  await denied(player, "DELETE", slotTwo);
  for (const slot of [0, 1, 6]) await denied(player, "PUT", path + "/" + slot, save);
  for (const stranger of [null, other, guest]) {
    await denied(stranger, "GET", slotTwo);
    await denied(stranger, "PUT", slotTwo, { ...save, revision: 3 });
  }
  await denied(guest, "PUT", "/saveSlots/" + guest.uid + "/2", save);
});

test("only the Google owner can clear an occupied slot and stale revisions cannot revive it", async () => {
  const player = await google("delete-saves"), other = await google("other-delete-saves");
  const save = { revision: 1, payload: '{"version":3}', updatedAt: timestamp };
  const deleted = { revision: 2, updatedAt: timestamp, deleted: true };
  for (const path of ["/saves/" + player.uid, "/saveSlots/" + player.uid + "/2"]) {
    await request(player, "PUT", path, save);
    await denied(other, "PUT", path, deleted);
    await denied(player, "PUT", path, { ...deleted, revision: 1 });
    await denied(player, "PUT", path, { ...deleted, payload: save.payload });
    await denied(player, "PUT", path, { ...deleted, deleted: false });
    await denied(player, "PUT", path, { ...deleted, extra: true });
    await denied(player, "PUT", path, { ...deleted, updatedAt: 0 });
    await request(player, "PUT", path, deleted);
    const empty = await request(player, "GET", path);
    assert.deepEqual(Object.keys(empty).sort(), ["deleted", "revision", "updatedAt"]);
    assert.equal(empty.deleted, true);
    await denied(player, "DELETE", path);
    await denied(player, "PUT", path, { ...save, revision: 2 });
    await request(player, "PUT", path, { ...save, revision: 3 });
    const recreated = await request(player, "GET", path);
    assert.equal(recreated.payload, save.payload);
    assert.equal(Object.hasOwn(recreated, "deleted"), false);
  }
});

test("an owner can clear a locally created save before its first upload", async () => {
  const player = await google("clear-pending-save");
  const path = "/saveSlots/" + player.uid + "/5";
  const first = { revision: 1, updatedAt: timestamp, deleted: true };
  await request(player, "PUT", path, first);
  await denied(player, "PUT", path, { revision: 1, updatedAt: timestamp, payload: "stale checkpoint" });
  await request(player, "PUT", path, { ...first, revision: 2 });
  assert.equal((await request(player, "GET", path)).revision, 2);
});
