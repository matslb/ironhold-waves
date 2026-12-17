// Firebase Hosting supplies the public web config only when a player opts in.
let loading, room, profile;
async function load() {
  const cdn = "https://www.gstatic.com/firebasejs/13.5.1/";
  const [appSDK, authSDK, sdk, response] = await Promise.all([
    import(cdn + "firebase-app.js"), import(cdn + "firebase-auth.js"),
    import(cdn + "firebase-database.js"), fetch("/__/firebase/init.json", { cache: "no-store" })
  ]);
  const config = await response.json();
  if (config.projectId !== "ironhold-waves" || !config.apiKey) throw Error("Check the hosting project");
  config.databaseURL = "https://ironhold-waves-default-rtdb.europe-west1.firebasedatabase.app";
  return { appSDK, authSDK, sdk, config };
}

// A room gets an anonymous identity per session, even for signed-in players.
// Changing the save account must never change a room seat or reveal an account ID.
async function connect(cloud) {
  const { appSDK, authSDK, sdk, config } = await (loading ??= load().catch(error => {
    loading = null;
    throw error;
  }));
  const app = appSDK.initializeApp(config, cloud ? "journeys" : "[DEFAULT]");
  const auth = cloud ? authSDK.getAuth(app) :
    authSDK.initializeAuth(app, { persistence: authSDK.browserSessionPersistence });
  await auth.authStateReady();
  const db = sdk.getDatabase(app);
  if (cloud) return { auth, authSDK, sdk, db };
  const user = auth.currentUser || (await authSDK.signInAnonymously(auth)).user;
  return { uid: user.uid, sdk, db };
}

export function firebaseSession() {
  return room ??= connect(false).catch(error => {
    room = null;
    throw error;
  });
}

export function firebaseProfile() {
  return profile ??= connect(true).catch(error => {
    profile = null;
    throw error;
  });
}
