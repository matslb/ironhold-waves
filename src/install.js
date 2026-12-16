// Only the versioned Hosting build supplies a worker. Keep local editing uncached.
const worker = document.currentScript.dataset.worker;
if (worker && "serviceWorker" in navigator) {
  navigator.serviceWorker.register(worker, { scope: "/", updateViaCache: "none" })
    .catch(() => console.warn("Ironhold could not prepare offline play."));
}

const install = document.getElementById("installGame");
const instructions = document.getElementById("installHelp");
const standalone = matchMedia("(display-mode: standalone)");
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const safari = /Macintosh/.test(navigator.userAgent) && /Version\/\d+.*Safari/.test(navigator.userAgent);
let promptEvent;
let installed = navigator.standalone || standalone.matches;

function syncInstall() {
  install.hidden = installed || standalone.matches || !(promptEvent || ios || safari);
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  promptEvent = event;
  syncInstall();
});
window.addEventListener("appinstalled", () => {
  installed = true;
  promptEvent = null;
  syncInstall();
});
standalone.addEventListener("change", syncInstall);
install.addEventListener("click", async () => {
  if (promptEvent) {
    const event = promptEvent;
    promptEvent = null;
    syncInstall();
    await event.prompt();
    return;
  }
  instructions.querySelector("p").textContent = ios
    ? "In Safari, tap Share → Add to Home Screen. Turn on Open as Web App if shown, then tap Add."
    : "In Safari, choose File → Add to Dock, then click Add.";
  instructions.showModal();
});
syncInstall();
