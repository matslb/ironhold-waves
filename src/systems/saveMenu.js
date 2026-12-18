import { firebaseProfile } from "./firebaseSession.js";
import { createCloudSave, readSave } from "./cloudSave.js";

const activeKey = "ironholdCloudUser";
const slot = uid => "ironholdJourney:" + uid;
const messages = {
  checking: "Checking cloud save…", synced: "Cloud saved", pending: "Saved on device",
  offline: "Offline · saved on device", saving: "Saving…", conflict: "Choose a save",
  error: "Sync paused · retry"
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

export function setupSaveMenu({ checkpoint, guest, fresh, apply, describe, canApply, hint }) {
  const byId = id => document.getElementById(id);
  const dialog = byId("saveDialog"), button = byId("saveAccount"), login = byId("googleLogin");
  const signOut = byId("cloudLogout"), retry = byId("retrySave"), copy = byId("copyGuest");
  const notice = byId("saveNotice");
  const saveNow = byId("saveNow"), pauseSave = byId("pauseSaveNow");
  let requested = false, feedbackTimer;
  const feedback = { saving: "Saving…", synced: "Cloud saved", offline: "Offline", checking: "Checking…", error: "Retry cloud save" };
  let service, uid, sync, busy = false, problem = "", cached = true;
  let subscriptions = [], signingOut = false;
  const online = () => navigator.onLine;
  const status = () => sync?.status();
  const name = () => service?.auth.currentUser?.uid === uid ? service?.auth.currentUser?.email : "";

  function render() {
    const state = status();
    const conflict = state === "conflict";
    const text = !cached ? "Device save failed" : messages[state];
    button.querySelector("span").textContent = sync ? text : "Cloud saves";
    saveNow.hidden = false;
    pauseSave.hidden = !sync;
    if (requested && state === "synced" && !feedbackTimer) {
      feedbackTimer = setTimeout(() => {
        requested = false;
        feedbackTimer = null;
        render();
      }, 2500);
    }
    for (const action of [saveNow, pauseSave]) {
      action.disabled = busy || (requested && state === "saving") || (conflict && action === pauseSave);
      action.querySelector("span").textContent = conflict
        ? action === pauseSave ? "Resolve on title screen" : "Choose a save"
        : (requested && feedback[state]) || "Save to cloud";
    }
    button.dataset.warning = String(conflict || !!problem || !cached);
    hint(sync ? text : "Saved locally", conflict || !cached || state === "error" || state === "offline");
    byId("saveIdentity").textContent = name() || (sync ? "Google account" : "Play on another device");
    byId("saveInfo").textContent = conflict ? "Two devices made progress. Choose which journey to keep on both."
      : state === "pending" && cached ? "Saved on this device. Use Save to cloud to upload now, or wait for the next automatic save."
      : sync?.local.dirty ? "This journey hasn’t synced yet. Keep this device until it uploads."
      : sync ? "Sign out to return to your separate guest journey."
      : "Sign in to sync heroes, quests and gear. Your guest journey stays on this device.";
    byId("guestOption").hidden = !!sync || !guest();
    copy.disabled = busy;
    byId("saveChoices").hidden = !conflict;
    if (conflict) {
      byId("deviceSummary").textContent = summary(sync.local);
      byId("cloudSummary").textContent = summary(sync.remote);
    }
    login.hidden = !!sync;
    login.disabled = busy || !service || !online();
    retry.hidden = busy || !online() || !(problem || state === "error" || state === "offline");
    signOut.hidden = !sync;
    signOut.disabled = busy || state === "saving" || (!cached && sync?.local.dirty);
    byId("closeSave").disabled = signingOut;
    byId("closeSave").textContent = busy && !signingOut ? "Cancel" : "Done";
    notice.textContent = problem || (busy ? "Connecting…" : !online() && !sync ? "Connect to sign in."
      : sync ? text : "");
  }

  function summary(record) {
    const time = new Date(record.updatedAt).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
    return describe(readSave(record)) + " · " + time;
  }

  function detach() {
    for (const stop of subscriptions) stop();
    subscriptions = [];
  }

  function store(record) {
    try {
      localStorage.setItem(slot(uid), JSON.stringify(record));
      cached = true;
    } catch { cached = false; }
  }

  function activate(id, record) {
    const save = readSave(record);
    uid = id;
    sync = createCloudSave({ initial: record, store, notify: render, canApply, apply });
    store(record);
    try { localStorage.setItem(activeKey, uid); } catch { cached = false; }
    apply(save);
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
    const ref = sdk.ref(db, "saves/" + uid);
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
      if (snapshot.val()) current.connect(send);
      else current.disconnect();
    }));
  }

  async function run(action) {
    if (busy) return;
    busy = true;
    problem = "";
    render();
    try {
      await action();
    } catch (error) {
      problem = error.code === "auth/popup-closed-by-user" ? "Sign-in cancelled."
        : error.code === "auth/popup-blocked" ? "Allow pop-ups for Ironhold and try again."
        : "Couldn’t connect. Check your connection and retry.";
    } finally {
      busy = false;
      render();
    }
  }

  function prepare() {
    if (!online()) return;
    return run(async () => {
      service = await withTimeout(firebaseProfile());
      if (sync) watch();
    });
  }

  login.onclick = () => run(async () => {
    const { auth, authSDK, sdk, db } = service;
    const provider = new authSDK.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const { user } = await authSDK.signInWithPopup(auth, provider);
    const remote = (await withTimeout(sdk.get(sdk.ref(db, "saves/" + user.uid)))).val();
    if (!dialog.open || !canApply() || auth.currentUser?.uid !== user.uid) return;
    let saved;
    try { saved = JSON.parse(localStorage.getItem(slot(user.uid))); } catch { /* unavailable */ }
    // A pending offline journey belongs only to this Google account.
    if (saved?.dirty) activate(user.uid, saved);
    else if (remote) activate(user.uid, { ...remote, dirty: false });
    else {
      const existing = copy.checked && guest();
      activate(user.uid, { payload: JSON.stringify(existing || fresh()), revision: 0,
        updatedAt: Date.now(), dirty: !!existing });
    }
    watch();
  });

  signOut.onclick = () => {
    signingOut = true;
    run(logout).finally(() => { signingOut = false; render(); });
  };
  async function logout() {
    if (!service) service = await withTimeout(firebaseProfile());
    if (service.auth.currentUser?.uid === uid) await service.authSDK.signOut(service.auth);
    detach();
    sync.stop();
    try {
      if (localStorage.getItem(activeKey) === uid) localStorage.removeItem(activeKey);
      if (!sync.local.dirty) localStorage.removeItem(slot(uid));
    } catch { /* browser storage unavailable */ }
    requested = false;
    sync = uid = null;
    problem = "";
    cached = true;
    apply(guest() || fresh());
  }
  byId("keepCloud").onclick = () => sync.resolve(false);
  byId("keepDevice").onclick = () => sync.resolve(true);
  button.onclick = () => {
    dialog.showModal();
    render();
    if (!service) prepare();
  };
  saveNow.onclick = pauseSave.onclick = () => {
    if (!sync || status() === "conflict") {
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
  dialog.addEventListener("cancel", event => { if (signingOut) event.preventDefault(); });
  dialog.addEventListener("keydown", event => event.stopPropagation());
  byId("closeSave").onclick = () => { if (!signingOut) dialog.close(); };
  window.addEventListener("online", () => { if (sync || dialog.open) prepare(); });
  window.addEventListener("offline", () => { sync?.disconnect(); render(); });

  // Start immediately from this account's last checkpoint, including offline.
  // Guest-only launches never initialize the Firebase SDK.
  try {
    const id = localStorage.getItem(activeKey);
    const record = id && JSON.parse(localStorage.getItem(slot(id)));
    if (record) activate(id, record);
  } catch { /* A damaged cache cannot replace a guest or cloud journey. */ }
  if (sync) prepare();
  render();
  return {
    save(payload) {
      if (!sync) return false;
      sync.save(payload);
      return true;
    },
    landing() {
      sync?.reconcile();
      if (status() === "conflict" && !dialog.open) dialog.showModal();
    }
  };
}
