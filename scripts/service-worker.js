// The hosting build prepends the release name and its exact file list.
const cachePrefix = "ironhold-solo-";
const cacheName = cachePrefix + release;
const paths = new Set(files);

async function prepare() {
  const cache = await caches.open(cacheName);
  try {
    await cache.addAll(files);
    // Firebase rewrites missing assets to index.html with a 200 status.
    // A partial or mixed release must never displace the last playable one.
    const html = await (await cache.match("/")).text();
    if (!html.includes('<base href="/' + release + '/">')) throw Error("Release changed during install");
    for (const path of files) {
      if (path === "/") continue;
      const asset = await cache.match(path);
      if (!asset || asset.headers.get("Content-Type")?.includes("text/html")) {
        throw Error("Missing game file " + path);
      }
    }
  } catch (error) {
    await caches.delete(cacheName);
    throw error;
  }
}

self.addEventListener("install", event => event.waitUntil(prepare()));

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(cachePrefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function launch(request) {
  try {
    const response = await fetch(request);
    if (response.ok) return response;
    return await caches.match("/", { cacheName }) || response;
  } catch (error) {
    const saved = await caches.match("/", { cacheName });
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Leave Fable, its unprefixed modules and online play on the network.
  if (request.mode === "navigate") {
    if (url.pathname === "/" || url.pathname === "/index.html") event.respondWith(launch(request));
    return;
  }
  // The content-based directory already versions every module, including ?v imports.
  if (url.pathname !== "/" && paths.has(url.pathname)) {
    event.respondWith(caches.match(url.pathname, { cacheName }).then(hit => hit || fetch(request)));
  }
});
