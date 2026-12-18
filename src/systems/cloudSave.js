// The payload is the existing JSON save. Storing it as a string preserves
// empty arrays and nulls, which disappear in a Realtime Database object.
export function readSave(record) {
  if (!record || !Number.isSafeInteger(record.revision) || record.revision < 0) throw Error("Invalid save");
  if (Object.hasOwn(record, "deleted")) {
    if (record.deleted !== true || record.revision === 0 || Object.keys(record).length !== 3 ||
        Object.hasOwn(record, "payload") || !Number.isSafeInteger(record.updatedAt) || record.updatedAt < 0) {
      throw Error("Invalid save");
    }
    return null;
  }
  if (typeof record.payload !== "string" || record.payload.length > 262144) throw Error("Invalid save");
  const save = JSON.parse(record.payload);
  if (save?.version !== 3 || !save.exploration || !save.characters ||
      !["knight", "ranger", "wizard", "sentinel"].every(id => save.characters[id])) throw Error("Unknown save");
  return save;
}

const uploadIntervalMs = 60_000;

export function createCloudSave({ initial, store, apply, canApply, notify }) {
  let local = initial, remote, pending = null, deletion, write, error = false;
  let nextUploadAt = 0, uploadTimer = null;
  // Exploration timestamps also advance while the player stands still.
  const content = data => data.replace(/"updatedAt":\d+/, '"updatedAt":0');
  let connected = false, stopped = false, invalid = false;
  const conflict = () => !deletion && remote && remote.revision > local.revision && local.payload !== remote.payload;
  const status = () => deletion ? "deleted" : error || invalid ? "error" : !connected ? "offline" : pending ? "saving"
    : conflict() ? "conflict" : remote === undefined ? "checking" : local.dirty ? "pending" : "synced";

  function cache(record) {
    local = record;
    store(local);
  }

  function adopt(record) {
    cache(record.deleted ? record : { ...record, dirty: false });
    apply(readSave(record));
  }

  function cancelUploadTimer() {
    clearTimeout(uploadTimer);
    uploadTimer = null;
  }

  function reconcile() {
    if (stopped) return;
    if (deletion && canApply()) {
      const record = remote ?? deletion;
      deletion = undefined;
      nextUploadAt = 0;
      adopt(record);
    }
    if (pending) {
      notify();
      return;
    }
    if (remote && remote.revision > local.revision) {
      if (remote.payload === local.payload) cache({ ...remote, dirty: false });
      else if (!local.dirty && canApply()) adopt(remote);
    }
    notify();
    if (deletion || !connected || error || invalid || remote === undefined || !local.dirty || conflict()) {
      cancelUploadTimer();
      return;
    }

    // Keep a fixed deadline even during continuous play. Read the latest
    // device checkpoint and recheck the remote revision when it arrives.
    if (uploadTimer !== null) return;
    const delay = nextUploadAt - performance.now();
    if (delay <= 0) return flush();
    uploadTimer = setTimeout(() => {
      uploadTimer = null;
      reconcile();
    }, Math.ceil(delay));
  }

  // One write at a time. The server enforces exactly revision + 1, including
  // when two devices save before receiving each other's updates.
  async function flush() {
    const sent = pending = local;
    nextUploadAt = performance.now() + uploadIntervalMs;
    notify();
    try {
      await write(sent.revision + 1, sent.payload);
      if (stopped || deletion || local.revision > sent.revision) return;
      cache({ ...local, revision: sent.revision + 1, dirty: sent.payload !== local.payload });
    } catch {
      // Realtime Database rolls optimistic events back before rejecting.
      // An intervening save is a choice for the player, not a retry.
      if (!deletion && local.revision === sent.revision) {
        nextUploadAt = 0;
        error = !conflict();
      }
    } finally {
      pending = null;
      reconcile();
    }
  }

  return {
    status, hasConflict: conflict, hasPendingDeletion: () => !!deletion,
    get uploading() { return pending !== null; }, get local() { return local; }, get remote() { return remote; },
    connect(send) { write = send; connected = true; error = false; reconcile(); },
    disconnect() { connected = false; cancelUploadTimer(); notify(); },
    fail() { error = true; cancelUploadTimer(); notify(); },
    receive(record) {
      if (stopped) return;
      try {
        if (record) readSave(record);
        if ((record?.revision || 0) < Math.max(local.revision, deletion?.revision ?? 0)) throw Error("Unexpected rollback");
      } catch {
        cancelUploadTimer();
        invalid = true;
        remote = undefined;
        notify();
        return;
      }
      invalid = false;
      remote = record;
      if (record?.deleted && record.revision > local.revision && record.revision !== deletion?.revision) {
        // Keep the deletion even if another device recreates the slot while
        // this device is playing. A reload must not recover the old cache.
        deletion = record;
        cancelUploadTimer();
        store(deletion);
        error = false;
      }
      // onValue also reports our own optimistic write before the server ACK.
      if (!pending || deletion) reconcile();
    },
    save(payload) {
      if (stopped || deletion || (!local.deleted && content(payload) === content(local.payload))) return;
      cache({ revision: local.revision, updatedAt: Date.now(), payload, dirty: true });
      reconcile();
    },
    saveNow() {
      // A manual request advances just this deadline. If a newer checkpoint
      // is queued behind an in-flight write, its ACK will run reconcile.
      if (stopped || !local.dirty || pending?.payload === local.payload) return;
      cancelUploadTimer();
      nextUploadAt = 0;
      return reconcile();
    },
    reconcile,
    resolve(useDevice) {
      if (!canApply() || !conflict() || pending) return;
      if (useDevice) cache({ ...local, revision: remote.revision, dirty: true });
      else adopt(remote);
      reconcile();
    },
    stop() { stopped = true; cancelUploadTimer(); }
  };
}
