// Movement frames can be dropped. Send contacts immediately and
// repeat them on the next two regular frames, without extra publishes.
// Only short-lived combat events may be replayed, never room management.
const repeatable = new Set(["action", "effect", "playerDamage", "enemyReward", "arenaReward", "delveSeal", "pvpDefeat"]);
const frame = kind => kind === "world" || kind === "state";
const LIMIT = 24;

export function roomEvents(receive, now = Date.now) {
  const seen = new Set();
  const pending = [];
  const prefix = now().toString(36) + "/";
  let seq = 0;

  function deliver(event, bytes) {
    if (repeatable.has(event.kind) && typeof event.eventKey === "string") {
      const key = event.id + "/" + event.eventKey;
      if (seen.has(key)) return;
      seen.add(key);
      if (seen.size > 512) seen.delete(seen.values().next().value);
    }
    receive(event, bytes);
  }

  return {
    outgoing(message) {
      if (repeatable.has(message.kind)) {
        const event = { ...message, eventKey: prefix + ++seq };
        pending.push({ event, remaining: 2, expires: now() + 850 });
        if (pending.length > LIMIT) pending.shift();
        return event;
      }
      if (!frame(message.kind) || !pending.length) return message;
      const recent = [];
      const time = now();
      for (let i = pending.length - 1; i >= 0; i--) {
        const item = pending[i];
        if (time <= item.expires) recent.push(item.event);
        if (--item.remaining === 0 || time > item.expires) pending.splice(i, 1);
      }
      return recent.length ? { ...message, recent: recent.reverse() } : message;
    },
    incoming(message, bytes) {
      // Recover an earlier contact before applying the newer vitals and
      // poses. Use only the enclosing sender, even for relayed actions.
      if (frame(message.kind) && Array.isArray(message.recent)) {
        for (const event of message.recent.slice(0, LIMIT)) {
          if (repeatable.has(event?.kind) && typeof event.eventKey === "string") {
            deliver({ ...event, id: message.id, mode: message.mode }, 0);
          }
        }
      }
      deliver(message, bytes);
    }
  };
}
