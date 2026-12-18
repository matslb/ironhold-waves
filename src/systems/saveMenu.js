import { firebaseProfile } from "./firebaseSession.js";
import { createCloudSave, readSave } from "./cloudSave.js";

const activeKey = "ironholdCloudUser";
const slots = [1, 2, 3, 4, 5];
const selectionKey = uid => "ironholdCloudSlot:" + uid;
// Slot 1 keeps its original cloud path and device cache.
const cacheKey = (uid, slot) => "ironholdJourney:" + uid + (slot === 1 ? "" : ":" + slot);
const savePath = (uid, slot) => slot === 1 ? "saves/" + uid : "saveSlots/" + uid + "/" + slot;

function selectedSlot(uid) {
  try {
    const saved = Number(localStorage.getItem(selectionKey(uid)));
    if (slots.includes(saved)) return saved;
  } catch { /* Browser storage unavailable. */ }
  return 1;
}

function cachedSave(uid, slot) {
  try {
    const record = JSON.parse(localStorage.getItem(cacheKey(uid, slot)));
    if (record) readSave(record);
    return record;
  } catch { return null; }
}
const messages = {
  checking: "Checking cloud save…", synced: "Cloud saved", pending: "Saved on device",
  offline: "Offline · saved on device", saving: "Saving…", conflict: "Resolve save conflict",
  error: "Cloud sync paused", deleted: "Save deleted on another device"
};

async function withTimeout(request) {
  let timer;
  try {
    return await Promise.race([request, new Promise((_, reject) => {
      timer = setTimeout(() => reject(Error("Cloud connection timed out")), 16000);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

export function setupSaveMenu({ checkpoint, guest, guestCheckpoint, eraseGuest, fresh, apply, describe, canApply, update, hint }) {
  const byId = id => document.getElementById(id);
  const dialog = byId("saveDialog"), button = byId("saveAccount"), login = byId("googleLogin");
  const signOut = byId("cloudLogout"), retry = byId("retrySave"), copy = byId("copyGuest");
  const notice = byId("saveNotice"), titleStatus = byId("titleSaveStatus");
  const confirmation = byId("confirmSaveChoice"), guestManage = byId("manageGuestSave");
  const deletePrompt = byId("deleteSavePrompt"), confirmDelete = byId("confirmDeleteSlot");
  const cancelDelete = byId("cancelDeleteSlot"), manageList = byId("manageSaveSlots"), done = byId("closeSave");
  const keepCloud = byId("keepCloud"), keepDevice = byId("keepDevice");
  const saveNow = byId("saveNow"), pauseSave = byId("pauseSaveNow");
  let requested = false, feedbackTimer;
  const feedback = { saving: "Saving…", synced: "Cloud saved", offline: "Offline", checking: "Checking…", error: "Retry cloud save" };
  let service, uid, activeSlot, sync, busy = false, problem = "", cached = true;
  let subscriptions = [], signingOut = false, choice, previewRequest = 0;
  let managingGuest = false, deleteChoice, deleting = false, deletingSlot, announcement = "";
  const online = () => navigator.onLine;
  const status = () => sync?.status();
  const name = () => service?.auth.currentUser?.uid === uid ? service?.auth.currentUser?.email : "";

  const slotList = byId("saveSlots"), titleSaves = byId("titleSaves");
  titleSaves.hidden = button.hidden = false;
  const hasProgress = record => record && !record.deleted && (record.revision > 0 || record.dirty);
  const preferDevice = (device, remote) => device && (remote === undefined ||
    (!remote?.deleted || device.revision >= remote.revision) &&
    (device.dirty || device.revision > (remote?.revision ?? 0)));

  function chooseRecord(device, remote) {
    if (preferDevice(device, remote)) return device;
    if (remote) return remote.deleted ? remote : { ...remote, dirty: false };
    return device || { payload: JSON.stringify(fresh()), revision: 0, updatedAt: Date.now(), dirty: false };
  }

  function journey() {
    if (!sync) return null;
    const empty = !hasProgress(sync.local);
    const synced = online() && status() === "synced";
    return {
      slot: activeSlot,
      empty,
      playable: !busy && !sync.hasConflict() && !sync.hasPendingDeletion() && (!empty || synced)
    };
  }
  const previews = new Map();
  const slotButtons = slots.map(slot => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "save-slot secondary";
    const title = document.createElement("strong");
    const hero = document.createTextNode("");
    const separator = document.createElement("span");
    const level = document.createElement("small");
    title.append(hero, separator, level);
    const details = document.createElement("span");
    item.append(title, details);
    item.onclick = () => {
      if (slot === activeSlot || busy || sync.uploading || !cached || dialog.open || !canApply()) return;
      run(() => switchSlot(slot));
    };
    slotList.append(item);
    return { slot, item, hero, separator, level, details };
  });

  const manageRows = [0, ...slots].map(slot => {
    const row = document.createElement("li");
    const label = document.createElement("div");
    const title = document.createElement("strong");
    const details = document.createElement("small");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "secondary";
    remove.dataset.deleteSlot = slot === 0 ? "guest" : String(slot);
    title.textContent = slot === 0 ? "Guest save" : "Slot " + slot;
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete " + title.textContent.toLowerCase());
    remove.onclick = () => promptDeletion(slot, remove);
    label.append(title, details);
    row.append(label, remove);
    manageList.append(row);
    return { row, slot, title, details, remove };
  });

  function slotData(slot) {
    const active = slot === activeSlot;
    const device = active ? sync.local : cachedSave(uid, slot);
    const remote = active ? sync.remote : previews.get(slot);
    const record = active || preferDevice(device, remote) ? device : remote || device;
    return { active, device, remote, record };
  }

  function titleMessage(state, conflict) {
    if (problem && !dialog.open) return problem;
    if (!sync) return "";
    if (busy) return "Loading saves…";
    if (conflict) return "Slot " + activeSlot + " needs attention in Manage saves.";
    if (state === "deleted") return messages.deleted;
    if (!cached) return "Progress couldn’t be saved on this device.";
    if (state === "error") return "Sync paused. Retry in Manage saves.";
    if (!online()) return hasProgress(sync.local) ? "Offline · Continue with your device save" : "Connect to start a cloud journey.";
    if (journey().empty && state !== "synced") return "Checking Slot " + activeSlot + "…";
    if (sync.local.dirty) return "Slot " + activeSlot + " is waiting to sync.";
    return "";
  }

  function render() {
    const state = status();
    const conflict = !!sync?.hasConflict();
    const text = !cached ? "Device save failed" : conflict ? messages.conflict : messages[state];
    const hasGuest = !sync && !!guestCheckpoint();
    titleSaves.dataset.signedIn = String(!!sync);
    byId("titleSaveHeading").textContent = sync ? "Cloud saves" : "Guest save";
    byId("guestSaveLocation").hidden = !!sync;
    guestManage.hidden = !hasGuest;
    button.textContent = sync ? "Manage saves" : "Sign in";
    button.dataset.warning = String(conflict || state === "error" || !cached);
    const message = titleMessage(state, conflict);
    titleStatus.hidden = !sync && !message;
    if (titleStatus.textContent !== message) titleStatus.textContent = message;
    slotList.hidden = !sync;
    if (sync && canApply()) renderSlots();

    saveNow.hidden = !sync?.local.dirty || conflict || !!deleteChoice;
    pauseSave.hidden = !sync;
    if (requested && state === "synced" && !feedbackTimer) {
      feedbackTimer = setTimeout(() => {
        requested = false;
        feedbackTimer = null;
        render();
      }, 2500);
    }
    for (const action of [saveNow, pauseSave]) {
      action.disabled = busy || (requested && state === "saving") || conflict || state === "deleted" || !online();
      action.querySelector("span").textContent = conflict || state === "deleted" ? "Check save on title screen"
        : (requested && feedback[state]) || "Sync Slot " + (activeSlot ?? "");
    }
    hint(sync ? text : "Saved locally", conflict || !cached || state === "error" || state === "offline" || state === "deleted");

    if (dialog.open) {
      const signIn = !sync && !managingGuest;
      byId("saveHeading").textContent = signIn ? "Sign in to cloud saves" : "Manage saves";
      byId("saveIdentity").textContent = sync ? name() || "Google account" : "";
      byId("saveInfo").textContent = signIn ? "Use up to five cloud saves across devices. Your guest save stays here."
        : sync && !online() ? "Connect to delete a cloud save."
        : conflict ? "Slot " + activeSlot + " has two versions. Choose which one to keep."
        : "";
      manageList.hidden = signIn || !!deleteChoice;
      if (!manageList.hidden) renderManagement();
      byId("guestOption").hidden = !signIn || !hasGuest;
      copy.disabled = busy;
      byId("saveChoices").hidden = !conflict || !!deleteChoice;
      if (choice && (!conflict || choice.local !== sync.local || choice.remote !== sync.remote)) choice = null;
      confirmation.hidden = !choice;
      keepCloud.disabled = keepDevice.disabled = busy || sync?.uploading;
      keepCloud.setAttribute("aria-pressed", String(choice?.useDevice === false));
      keepDevice.setAttribute("aria-pressed", String(choice?.useDevice === true));
      if (conflict) {
        byId("deviceSummary").textContent = summary(sync.local);
        byId("cloudSummary").textContent = summary(sync.remote);
      }
      login.hidden = !signIn;
      login.disabled = busy || !service || !online();
      retry.hidden = busy || !online() || !!deleteChoice || !(problem || state === "error" || state === "offline");
      signOut.hidden = !sync || !!deleteChoice;
      signOut.disabled = busy || sync?.uploading || (!cached && sync?.local.dirty);
      deletePrompt.hidden = !deleteChoice;
      confirmDelete.disabled = cancelDelete.disabled = busy;
      done.hidden = !!deleteChoice;
      done.disabled = signingOut;
      notice.textContent = problem || announcement || (busy ? deleting ? "Deleting save…" : "Connecting…"
        : signIn && !online() ? "Connect to sign in." : "");
    }
    update();
  }

  function saveLabel({ hero, level }) {
    return hero + " - lvl " + level;
  }

  function questCount(save) {
    return save.quests + (save.quests === 1 ? " quest" : " quests");
  }

  function saveSummary(save) {
    return saveLabel(save) + " · " + questCount(save);
  }

  function renderSlots() {
    for (const { slot, item, hero, separator, level, details } of slotButtons) {
      const { active, device, remote, record } = slotData(slot);
      const occupied = hasProgress(record);
      const empty = !occupied && (remote === null || !!record?.deleted);
      const state = occupied ? record.dirty ? "Local" : "Saved" : empty ? "Empty" : online() ? "Check" : "Offline";
      const save = occupied ? describe(readSave(record)) : null;
      hero.data = save ? save.hero : "Slot " + slot;
      separator.textContent = save ? " - " : "";
      level.hidden = !save;
      level.textContent = save ? "lvl " + save.level : "";
      details.textContent = state;
      item.classList.toggle("occupied", occupied);
      item.classList.toggle("local", state === "Local");
      item.setAttribute("aria-pressed", String(active));
      item.dataset.empty = String(empty);
      const label = "Slot " + slot + ", " + (save ? saveSummary(save) + ", " : "") + state;
      item.title = label;
      item.setAttribute("aria-label", label);
      item.disabled = !active && !online() && !device;
      item.setAttribute("aria-disabled", String(item.disabled || busy || sync.uploading || !cached));
    }
  }

  function renderManagement() {
    for (const { row, slot, title, details, remove } of manageRows) {
      row.hidden = sync ? slot === 0 : slot !== 0;
      if (row.hidden) continue;
      if (slot === 0) {
        const saved = guest();
        details.textContent = saved ? saveSummary(describe(saved)) + " · On this device" : "No guest save";
        remove.hidden = !saved;
      } else {
        const { active, remote, record } = slotData(slot);
        const occupied = hasProgress(record);
        const empty = !occupied && (remote === null || !!record?.deleted);
        const save = occupied ? describe(readSave(record)) : null;
        title.textContent = save ? saveLabel(save) : "Slot " + slot;
        details.textContent = save ? "Slot " + slot + " · " + questCount(save) + " · "
          + (record.dirty ? "On this device" : savedTime(record))
          : empty ? "Empty" : online() ? "Save status unavailable" : "Unavailable offline";
        if (active) details.textContent += " · Selected";
        remove.hidden = !occupied;
      }
      remove.disabled = busy || (slot > 0 && !mayDeleteCloud(slot));
    }
  }

  function savedTime(record) {
    return new Date(record.updatedAt).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
  }

  function summary(record) {
    return saveSummary(describe(readSave(record))) + " · " + savedTime(record);
  }

  function detach() {
    for (const stop of subscriptions) stop();
    subscriptions = [];
  }

  function activate(id, slot, record) {
    const save = readSave(record);
    detach();
    sync?.stop();
    if (uid !== id) {
      previews.clear();
      previewRequest++;
    }
    choice = null;
    uid = id;
    activeSlot = slot;
    clearTimeout(feedbackTimer);
    feedbackTimer = null;
    requested = false;
    const store = checkpoint => {
      try {
        localStorage.setItem(cacheKey(id, slot), JSON.stringify(checkpoint));
        cached = true;
      } catch { cached = false; }
    };
    sync = createCloudSave({
      initial: record, store, notify: render, canApply,
      apply: save => apply(save || fresh())
    });
    store(record);
    if (cached) {
      try {
        localStorage.setItem(selectionKey(id), slot);
        localStorage.setItem(activeKey, id);
      } catch { cached = false; }
    }
    apply(save || fresh());
    render();
  }

  function watch() {
    detach();
    const { auth, authSDK, sdk, db } = service;
    if (auth.currentUser?.uid !== uid) {
      problem = "Sign out and reconnect your Google account.";
      sync.fail();
      return;
    }
    const ref = sdk.ref(db, savePath(uid, activeSlot));
    const current = sync;
    const send = (revision, payload) => sdk.set(ref, { revision, payload, updatedAt: sdk.serverTimestamp() });
    subscriptions.push(authSDK.onAuthStateChanged(auth, user => {
      if (user?.uid === uid || current !== sync) return;
      detach();
      problem = "Account changed. Sign out here to return to guest play.";
      current.fail();
    }));
    subscriptions.push(sdk.onValue(ref, snapshot => current.receive(snapshot.val()), () => current.fail()));
    subscriptions.push(sdk.onValue(sdk.ref(db, ".info/connected"), snapshot => {
      if (snapshot.val() && deletingSlot !== activeSlot) current.connect(send);
      else current.disconnect();
    }));
  }

  async function run(action, failure = "Couldn’t connect. Check your connection and retry.") {
    if (busy) return;
    busy = true;
    problem = announcement = "";
    render();
    try {
      await action();
    } catch (error) {
      problem = error.code === "auth/popup-closed-by-user" ? "Sign-in cancelled."
        : error.code === "auth/popup-blocked" ? "Allow pop-ups for Ironhold and try again."
        : failure;
    } finally {
      busy = false;
      render();
    }
  }

  async function fetchSlot(id, slot) {
    const { sdk, db } = service;
    const record = (await withTimeout(sdk.get(sdk.ref(db, savePath(id, slot))))).val();
    if (record) readSave(record);
    return record;
  }

  function refreshPreviews() {
    const id = uid;
    if (!canApply() || !online() || !id || service?.auth.currentUser?.uid !== id) return;
    const request = ++previewRequest;
    for (const slot of slots) {
      if (slot === activeSlot) continue;
      fetchSlot(id, slot).then(record => {
        if (request !== previewRequest || uid !== id || service.auth.currentUser?.uid !== id || slot === activeSlot) return;
        rememberPreview(id, slot, record);
        render();
      }).catch(() => { /* Opening the slot reports read errors. */ });
    }
  }

  async function switchSlot(slot) {
    if (slot === activeSlot || !canApply() || !cached || sync.uploading) return;
    const id = uid;
    let remote;
    if (online()) {
      service ??= await withTimeout(firebaseProfile());
      if (service.auth.currentUser?.uid !== id) throw Error("Account changed");
      const [target] = await Promise.all([fetchSlot(id, slot), withTimeout(sync.saveNow())]);
      remote = target;
      if (service.auth.currentUser?.uid !== id) throw Error("Account changed");
    }
    if (!canApply() || dialog.open || !cached || sync.uploading) return;
    const device = cachedSave(id, slot);
    if (remote === undefined && !device) throw Error("Save unavailable offline");
    const record = chooseRecord(device, remote);
    previews.set(activeSlot, sync.remote);
    activate(id, slot, record);
    if (service) watch();
  }

  function prepare() {
    if (!online()) return;
    return run(async () => {
      service = await withTimeout(firebaseProfile());
      if (sync) watch();
      refreshPreviews();
    });
  }

  login.onclick = async () => {
    await run(signIn);
    if (!sync || !dialog.open) return;
    dialog.close();
    const primary = byId("resumeGameButton").hidden ? byId("startSessionButton") : byId("resumeGameButton");
    (primary.disabled ? button : primary).focus();
  };

  async function signIn() {
    const { auth, authSDK } = service;
    const copyRequested = copy.checked;
    const provider = new authSDK.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const { user } = await authSDK.signInWithPopup(auth, provider);
    const slot = selectedSlot(user.uid);
    const remote = await fetchSlot(user.uid, slot);
    if (!dialog.open || !canApply() || auth.currentUser?.uid !== user.uid) return;
    let record = chooseRecord(cachedSave(user.uid, slot), remote);
    if (copyRequested && !hasProgress(record)) {
      const existing = guest();
      if (existing) record = { payload: JSON.stringify(existing), revision: record.revision,
        updatedAt: Date.now(), dirty: true };
    }
    copy.checked = false;
    activate(user.uid, slot, record);
    watch();
    refreshPreviews();
  }

  signOut.onclick = () => {
    signingOut = true;
    run(logout).finally(() => { signingOut = false; render(); });
  };
  async function logout() {
    if (!service && online()) service = await withTimeout(firebaseProfile());
    if (service?.auth.currentUser?.uid === uid) await service.authSDK.signOut(service.auth);
    detach();
    sync.stop();
    try {
      if (localStorage.getItem(activeKey) === uid) localStorage.removeItem(activeKey);
      for (const slot of slots) {
        const record = slot === activeSlot ? sync.local : cachedSave(uid, slot);
        if (!record?.dirty) localStorage.removeItem(cacheKey(uid, slot));
      }
    } catch { /* browser storage unavailable */ }
    requested = false;
    copy.checked = false;
    sync = uid = activeSlot = null;
    previews.clear();
    previewRequest++;
    problem = "";
    cached = true;
    apply(guest() || fresh());
    dialog.close();
  }
  function chooseVersion(useDevice) {
    if (!sync?.hasConflict() || !canApply()) return;
    choice = { useDevice, local: sync.local, remote: sync.remote };
    byId("saveChoiceWarning").textContent = useDevice
      ? "Replace the cloud version of Slot " + activeSlot + " with this device’s progress?"
      : "Replace this device’s progress in Slot " + activeSlot + " with the cloud version?";
    render();
    byId("cancelSaveChoice").focus();
  }
  keepCloud.onclick = () => chooseVersion(false);
  keepDevice.onclick = () => chooseVersion(true);
  byId("cancelSaveChoice").onclick = () => {
    const previous = choice?.useDevice ? keepDevice : keepCloud;
    choice = null;
    render();
    previous.focus();
  };
  byId("applySaveChoice").onclick = () => {
    if (!choice || choice.local !== sync.local || choice.remote !== sync.remote || !canApply()) return;
    const { useDevice } = choice;
    choice = null;
    sync.resolve(useDevice);
    byId("closeSave").focus();
  };
  function rememberPreview(id, slot, record) {
    previews.set(slot, record);
    if (!record?.deleted || record.revision <= (cachedSave(id, slot)?.revision ?? 0)) return;
    try { localStorage.setItem(cacheKey(id, slot), JSON.stringify(record)); }
    catch { /* The authoritative deletion is already saved in Firebase. */ }
  }

  function mayDeleteCloud(slot) {
    if (!online() || status() === "offline" || !uid || service?.auth.currentUser?.uid !== uid) return false;
    const { active, remote, record } = slotData(slot);
    return hasProgress(record) && remote !== undefined && !(active && (sync.uploading || sync.hasPendingDeletion()));
  }

  function promptDeletion(slot, trigger) {
    if (busy || !canApply()) return;
    if (slot > 0) {
      if (!mayDeleteCloud(slot)) return;
      const { device, record, remote } = slotData(slot);
      deleteChoice = { slot, trigger, id: uid, device, revision: remote?.revision ?? 0 };
      byId("deleteSaveWarning").textContent = "Delete the save in Slot " + slot + "?";
      byId("deleteSaveDetail").textContent = summary(record) + ". This permanently deletes the save on all devices.";
    } else {
      const payload = guestCheckpoint();
      if (!payload) return;
      deleteChoice = { slot, trigger, payload };
      byId("deleteSaveWarning").textContent = "Delete the guest save?";
      byId("deleteSaveDetail").textContent = "This permanently deletes the guest journey on this device.";
    }
    choice = null;
    problem = announcement = "";
    confirmDelete.textContent = slot > 0 ? "Delete Slot " + slot : "Delete guest save";
    render();
    cancelDelete.focus();
  }

  function cancelDeletion() {
    const previous = deleteChoice?.trigger;
    deleteChoice = null;
    render();
    previous?.focus();
  }

  async function deleteCloudSave({ slot, id, device, revision }) {
    const { sdk, db, auth } = service;
    const remote = await fetchSlot(id, slot);
    const target = slotData(slot);
    if (auth.currentUser?.uid !== id || !canApply() || !mayDeleteCloud(slot) ||
        (remote?.revision ?? 0) !== revision || target.device?.revision !== device?.revision ||
        target.device?.payload !== device?.payload) {
      if (auth.currentUser?.uid === id) {
        if (slot === activeSlot && (remote?.revision ?? 0) >= sync.local.revision) sync.receive(remote);
        else if (slot !== activeSlot) rememberPreview(id, slot, remote);
      }
      return false;
    }
    deletingSlot = slot;
    if (slot === activeSlot) sync.disconnect();
    const ref = sdk.ref(db, savePath(id, slot));
    try {
      // The revision in the confirmation is the only version the player approved.
      // Firebase may initially call the transaction with null before reading the slot.
      const result = await sdk.runTransaction(ref, current => {
        if (current && (current.revision !== revision || current.deleted !== remote?.deleted)) return;
        return { revision: revision + 1, updatedAt: sdk.serverTimestamp(), deleted: true };
      }, { applyLocally: false });
      const record = result.snapshot.val();
      if (slot === activeSlot) {
        if (record && record.revision > sync.local.revision) sync.receive(record);
      } else {
        rememberPreview(id, slot, record);
      }
      if (!result.committed) refreshPreviews();
      return result.committed;
    } finally {
      deletingSlot = undefined;
      if (slot === activeSlot) watch();
    }
  }

  cancelDelete.onclick = cancelDeletion;
  confirmDelete.onclick = () => {
    if (!deleteChoice || busy || !canApply()) return;
    run(async () => {
      const target = deleteChoice;
      deleting = true;
      render();
      try {
        if (target.slot === 0) {
          if (eraseGuest(target.payload)) {
            apply(fresh());
            announcement = "Guest save deleted.";
          } else problem = "The guest save changed. Review it before deleting.";
        } else if (await deleteCloudSave(target)) {
          announcement = "Slot " + target.slot + " deleted.";
        } else {
          problem = "That save changed. Review it before deleting.";
        }
      } finally {
        deleting = false;
        deleteChoice = null;
        render();
        done.focus();
      }
    }, "Couldn’t delete the save. Check your connection and try again.");
  };

  function openDialog(guestMode) {
    if (!canApply() || dialog.open || busy) return;
    managingGuest = guestMode;
    copy.checked = false;
    problem = announcement = "";
    dialog.showModal();
    render();
    if (sync) refreshPreviews();
    if (!login.hidden && !login.disabled) login.focus();
    else done.focus();
    if (!guestMode && !sync && !service) {
      prepare()?.then(() => {
        if (dialog.open && document.activeElement === done && !login.hidden && !login.disabled) login.focus();
      });
    }
  }

  button.onclick = () => openDialog(false);
  guestManage.onclick = () => openDialog(true);
  saveNow.onclick = pauseSave.onclick = () => {
    if (!sync || sync.hasConflict()) {
      if (canApply()) button.click();
      return;
    }
    clearTimeout(feedbackTimer);
    feedbackTimer = null;
    requested = true;
    checkpoint();
    sync.saveNow();
    if (status() === "error" && online()) prepare();
    render();
  };
  retry.onclick = prepare;
  dialog.addEventListener("cancel", event => {
    if (signingOut || deleting) event.preventDefault();
    else if (deleteChoice) {
      event.preventDefault();
      cancelDeletion();
    }
  });
  dialog.addEventListener("close", () => {
    choice = deleteChoice = null;
    announcement = "";
    render();
  });
  dialog.addEventListener("keydown", event => event.stopPropagation());
  done.onclick = () => { if (!signingOut && !deleting) dialog.close(); };
  window.addEventListener("online", () => { if (sync || dialog.open) prepare(); });
  window.addEventListener("offline", () => { sync?.disconnect(); render(); });

  // Start immediately from this account's last checkpoint, including offline.
  // Guest-only launches never initialize the Firebase SDK.
  try {
    const id = localStorage.getItem(activeKey);
    const slot = selectedSlot(id);
    const record = id && cachedSave(id, slot);
    if (record) activate(id, slot, record);
  } catch { /* A damaged cache cannot replace a guest or cloud journey. */ }
  if (sync) prepare();
  render();
  return {
    save(payload) {
      if (!sync) return false;
      sync.save(payload);
      return true;
    },
    journey,
    landing() {
      sync?.reconcile();
      refreshPreviews();
      render();
    }
  };
}
