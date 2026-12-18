import { validPvpDefeat } from "../core/pvpLedger.js";
import { createPeerLink } from "./peerLink.js";

const guestKinds = new Set(["hello", "state", "action", "chat", "ping", "dropPotion", "potionPickup",
  "arenaStartRequest", "arenaLeaveRequest", "arenaDefeated", "delveSeal", "pvpDefeat"]);
function validSeal(message) {
  return typeof message.site === "string" && message.site.length < 48 && (message.index === 0 || message.index === 1);
}
function validState(state) {
  if (!state || typeof state !== "object" || Array.isArray(state)) return false;
  if (state.character != null && !["knight", "ranger", "wizard", "sentinel"].includes(state.character)) return false;
  if (state.name != null && typeof state.name !== "string") return false;
  if (state.passage && !["arrival", "death", "rise"].includes(state.passage.kind)) return false;
  return ["x", "z", "yaw", "vx", "vz", "health", "maxHealth", "horseX", "horseZ", "horseYaw", "airY"].every(
    key => state[key] == null || Number.isFinite(state[key]) && Math.abs(state[key]) < 100000
  );
}

const privateKinds = new Set(["welcome", "kick", "playerDamage", "enemyReward", "arenaQueued"]);
const isFrame = m => m.kind === "world" || (m.kind === "state" && !m.defense);
const frameKey = m => m.kind + "/" + m.id;
const parse = raw => {
  try { return JSON.parse(raw); } catch { return null; }
};
const ignore = () => {};

// The host simulates one world. Each guest has an authenticated, private
// Firebase mailbox in each direction, also used to negotiate a direct link.
// A new membership nonce fences off old offers, frames and unclaimed rewards.
export function createRoomConnection({
  service: { uid, db, sdk }, code, host, hello, onStatus, onReady, onMessage,
  onLeave = ignore, onRoute = ignore, createLink = createPeerLink, clock = globalThis
}) {
  const room = path => sdk.ref(db, "coop/" + code + (path ? "/" + path : ""));
  const read = async path => (await sdk.get(room(path))).val();
  const peers = new Map();
  const listeners = [];
  let generation = 0, ready = false, ended = false, online = false, started = false;
  let hostId, seat, disconnect, connectedListener, deadline, periodic, retry;
  let owned = false;

  function removePeer(peer) {
    peers.delete(peer.id);
    for (const unsubscribe of peer.listeners) unsubscribe();
    peer.link.close();
    if (ready) onRoute();
  }

  function reset() {
    generation++;
    ready = false;
    clock.clearTimeout(deadline);
    clock.clearTimeout(retry);
    clock.clearInterval(periodic);
    for (const unsubscribe of listeners.splice(0)) unsubscribe();
    for (const peer of peers.values()) removePeer(peer);
  }

  function release(index) {
    return host ? sdk.remove(room()) : sdk.update(room(), {
      ["members/" + uid]: null, ["seats/" + index]: null
    });
  }

  function end() {
    if (ended) return;
    ended = true;
    connectedListener?.();
    reset();
    if (owned && online) {
      const hook = disconnect;
      release(seat).then(() => hook?.cancel()).catch(ignore);
    }
  }

  function fail(text) {
    if (ended) return;
    end();
    onStatus(text, true);
  }

  function armDeadline() {
    clock.clearTimeout(deadline);
    deadline = clock.setTimeout(() => fail(host ? "Room unavailable. Try again." : "No host response. Check the code."), 15000);
  }

  function open() {
    ready = true;
    clock.clearTimeout(deadline);
    clock.clearInterval(periodic);
    onReady();
  }

  function send(peer, body) {
    const frame = isFrame(body);
    const raw = JSON.stringify({ nonce: peer.nonce, seq: ++peer.seq, body });
    if (peer.link.open) {
      if (frame && peer.link.congested) return;
      if (peer.link.send(raw, frame)) return;
    }
    if (!frame) {
      peer.write("event", raw).catch(ignore);
      return;
    }
    // Bound outstanding writes separately for each slow guest. Actions and
    // rewards never wait behind this queue, and superseded poses expire.
    if (peer.pending >= 2) {
      peer.latest.set(frameKey(body), body);
      return;
    }
    peer.pending++;
    peer.write("frame", raw).catch(ignore).finally(() => {
      peer.pending--;
      if (peer.latest.size && peers.get(peer.id) === peer) {
        // Flush the oldest waiting stream first. A busy third player
        // must not supersede the host's monster snapshot, or vice versa.
        const [key, next] = peer.latest.entries().next().value;
        peer.latest.delete(key);
        send(peer, next);
      }
    });
  }

  function broadcast(message, except) {
    const target = message.kind === "pong" ? message.to : privateKinds.has(message.kind) ? message.targetId : null;
    for (const peer of peers.values()) {
      if (peer.id !== except && (!host || !target || target === peer.id)) send(peer, message);
    }
  }

  function receive(peer, raw) {
    if (peers.get(peer.id) !== peer) return;
    const packet = parse(raw);
    if (!packet || packet.nonce !== peer.nonce || !Number.isSafeInteger(packet.seq)) return;
    const message = packet.body;
    if (!message || typeof message.kind !== "string") return;
    if (message.state != null && !validState(message.state)) return;
    if (message.kind === "state" && !message.state) return;
    if (host) {
      // Sender identity is the authenticated seat, never a field in a
      // guest's packet. Replayed actions get the same checks as live ones.
      if (!guestKinds.has(message.kind) || (message.kind === "delveSeal" && !validSeal(message))
          || (message.kind === "pvpDefeat" && !validPvpDefeat(message))) return;
      message.id = peer.id;
      if (message.state) message.state.id = peer.id;
      if (message.kind === "hello" && !message.state) return;
      if (message.recent) {
        message.recent = Array.isArray(message.recent)
          ? message.recent.slice(0, 24).filter(e => {
            if (e?.kind === "delveSeal") return validSeal(e);
            if (e?.kind === "pvpDefeat") return validPvpDefeat(e);
            return e?.kind === "action" && validState(e.state);
          })
          : [];
      }
    } else {
      if (!ready) {
        if (message.kind !== "welcome" || message.id !== hostId || message.targetId !== uid || !message.state) return;
        open();
      }
      if (message.kind === "peerLeft") {
        peer.frames.set("state/" + message.peerId, packet.seq);
        onLeave(message.peerId);
        return;
      }
    }
    if (isFrame(message)) {
      const key = frameKey(message);
      if (packet.seq <= (peer.frames.get(key) || 0)) return;
      peer.frames.set(key, packet.seq);
    }
    onMessage(message, raw.length);
    if (!host || !ready || peers.get(peer.id) !== peer) return;
    // The host already publishes the resolved result of guest actions.
    // Forward only poses, parries and chat, never a second attack.
    if (message.kind === "chat") broadcast(message, peer.id);
    if ((message.kind === "state" || message.kind === "hello") && message.state) {
      const pose = { kind: "state", id: peer.id, state: message.state, mode: message.mode, defense: message.defense };
      broadcast(pose, peer.id);
    }
  }

  function attach(id, nonce) {
    const path = "links/" + (host ? id : uid) + "/";
    const out = path + (host ? "toGuest/" : "toHost/");
    const incoming = path + (host ? "toHost/" : "toGuest/");
    const peer = {
      id, nonce, seq: 0, pending: 0, latest: new Map(), frames: new Map(), listeners: [],
      write: (leaf, raw) => sdk.set(room(out + leaf), raw)
    };
    peers.set(id, peer);
    peer.link = createLink({
      host,
      signal: body => peer.write("signal", JSON.stringify({ nonce, body })),
      onData: raw => receive(peer, raw),
      onChange: () => {
        if (peers.get(id) !== peer) return;
        peer.latest.clear();
        if (ready) onRoute();
      }
    });
    peer.link.start();
    for (const leaf of ["signal", "event", "frame"]) {
      peer.listeners.push(sdk.onValue(room(incoming + leaf), snapshot => {
        const raw = snapshot.val();
        if (!raw || peers.get(id) !== peer) return;
        if (leaf !== "signal") return receive(peer, raw);
        const packet = parse(raw);
        if (packet?.nonce === nonce) peer.link.accept(packet.body);
      }, ignore));
    }
    return peer;
  }

  async function reclaim(id, kick = false) {
    const gen = generation;
    const seats = await read("seats");
    if (generation !== gen || (!kick && peers.has(id))) return;
    const changes = { ["links/" + id]: null };
    if (kick) changes["members/" + id] = null;
    for (const [slot, player] of Object.entries(seats || {})) {
      if (player === id) changes["seats/" + slot] = null;
    }
    await sdk.update(room(), changes);
  }

  function roster(members) {
    for (const peer of peers.values()) {
      if (members[peer.id]) continue;
      removePeer(peer);
      for (const other of peers.values()) other.latest.delete("state/" + peer.id);
      onLeave(peer.id);
      broadcast({ kind: "peerLeft", id: uid, peerId: peer.id });
      reclaim(peer.id).catch(ignore);
    }
    for (const [id, raw] of Object.entries(members)) {
      const member = parse(raw);
      if (!member || typeof member.nonce !== "string" || !member.nonce || member.hello?.kind !== "hello"
          || !validState(member.hello.state)) {
        reclaim(id, true).catch(ignore);
        continue;
      }
      const previous = peers.get(id);
      if (previous?.nonce === member.nonce) continue;
      if (previous) removePeer(previous);
      const peer = attach(id, member.nonce);
      receive(peer, JSON.stringify({ nonce: member.nonce, seq: 0, body: member.hello }));
    }
    if (ready) onRoute();
  }

  async function create(gen) {
    try {
      await sdk.set(room(), { host: uid, heartbeat: sdk.serverTimestamp() });
    } catch {
      if (generation !== gen) return;
      if (!owned || await read("host") !== uid) {
        if (generation === gen) fail("Room code taken. Host a new room.");
        return;
      }
      await sdk.set(room("heartbeat"), sdk.serverTimestamp());
    }
    if (gen !== generation) {
      if (ended) release().catch(ignore);
      return;
    }
    owned = true;
    disconnect = sdk.onDisconnect(room());
    await disconnect.remove();
    if (gen !== generation) return;
    open();
    periodic = clock.setInterval(() => {
      sdk.set(room("heartbeat"), sdk.serverTimestamp()).catch(() => {
        if (gen === generation) fail("Room expired. Host a new room.");
      });
    }, 20000);
    listeners.push(sdk.onValue(room("members"), snapshot => {
      if (gen === generation) roster(snapshot.val() || {});
    }, () => { if (gen === generation) fail("Room expired. Host a new room."); }));
  }

  async function join(gen) {
    const id = await read("host");
    if (generation !== gen) return;
    if (!id && hostId) {
      retry = clock.setTimeout(() => connect(gen), 900);
      return;
    }
    if (!id || id === uid || (hostId && id !== hostId)) return fail("Room not found. Check the code.");
    hostId = id;
    const nonce = globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
    const member = JSON.stringify({ nonce, hello: parse(hello()) });
    for (let attempt = 0; attempt < 4; attempt++) {
      const seats = await read("seats") || {};
      if (generation !== gen) return;
      const slots = [0, 1, 2, 3, 4, 5, 6];
      seat = slots.find(i => seats[i] === uid) ?? slots.find(i => !seats[i]);
      if (seat == null) return fail("Room full. Try another code.");
      try {
        await sdk.update(room(), { ["members/" + uid]: member, ["seats/" + seat]: uid });
        break;
      } catch (error) {
        if (gen !== generation) return;
        if (attempt === 3) throw error;
      }
    }
    if (generation !== gen) {
      if (ended) release(seat).catch(ignore);
      return;
    }
    owned = true;
    disconnect = sdk.onDisconnect(room("members/" + uid));
    await disconnect.remove();
    if (generation !== gen) return;
    periodic = clock.setInterval(() => {
      if (!ready && gen === generation) broadcast(parse(hello()));
    }, 3000);
    attach(id, nonce);
    listeners.push(sdk.onValue(room("host"), snapshot => {
      if (gen !== generation || snapshot.val() === hostId) return;
      reconnect();
    }, ignore));
    listeners.push(sdk.onValue(room("members/" + uid), snapshot => {
      if (gen !== generation || snapshot.val()) return;
      read("host").then(current => {
        if (gen === generation && current === hostId) fail("Removed by host");
      }).catch(ignore);
    }, ignore));
  }

  function connect(gen) {
    if (gen !== generation) return;
    (host ? create(gen) : join(gen)).catch(() => {
      if (generation === gen) fail("Couldn't open room. Try again.");
    });
  }

  function reconnect() {
    reset();
    armDeadline();
    onStatus("Reconnecting…", false);
    if (online) retry = clock.setTimeout(() => connect(generation), 600);
  }

  function start() {
    if (started || ended) return;
    started = true;
    armDeadline();
    connectedListener = sdk.onValue(sdk.ref(db, ".info/connected"), snapshot => {
      if (ended || online === !!snapshot.val()) return;
      online = !!snapshot.val();
      if (online) connect(generation);
      else reconnect();
    }, () => fail("Room unavailable. Try again."));
  }

  return {
    start, end,
    publish(raw) {
      if (!ready) return;
      const message = parse(raw);
      if (!message?.kind) return;
      broadcast(message);
      if (host && message.kind === "kick" && peers.has(message.targetId)) reclaim(message.targetId, true).catch(ignore);
    },
    get direct() { return peers.size > 0 && [...peers.values()].every(peer => peer.link.open); },
    get route() { return this.direct ? "Direct" : [...peers.values()].some(peer => peer.link.open) ? "Mixed" : "Firebase"; },
    get congested() {
      return peers.size > 0 && [...peers.values()].every(peer => peer.link.open ? peer.link.congested : peer.pending >= 2);
    }
  };
}
