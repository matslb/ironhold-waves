// Only online play loads Firebase. Hosting supplies its public web config at
// runtime, so previews and installed versions never bundle credentials.
let pending;
async function connect() {
  const cdn = "https://www.gstatic.com/firebasejs/13.5.1/";
  const [appSDK, authSDK, sdk, response] = await Promise.all([
    import(cdn + "firebase-app.js"), import(cdn + "firebase-auth.js"),
    import(cdn + "firebase-database.js"), fetch("/__/firebase/init.json", { cache: "no-store" })
  ]);
  const config = await response.json();
  if (config.projectId !== "ironhold-waves" || !config.apiKey) throw Error("Check the hosting project");
  const app = appSDK.getApps().length ? appSDK.getApp() : appSDK.initializeApp({
    ...config, databaseURL: "https://ironhold-waves-default-rtdb.europe-west1.firebasedatabase.app"
  });
  const auth = authSDK.initializeAuth(app, { persistence: authSDK.browserSessionPersistence });
  await auth.authStateReady();
  const user = auth.currentUser || (await authSDK.signInAnonymously(auth)).user;
  const db = sdk.getDatabase(app);
  return { uid: user.uid, sdk, db };
}

export function firebaseSession() {
  return pending ??= connect().catch(error => {
    pending = null;
    throw error;
  });
}
