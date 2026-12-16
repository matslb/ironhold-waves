import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const read = path => readFileSync(new URL("../" + path, import.meta.url));
const worker = read("scripts/service-worker.js").toString();
const origin = "https://ironhold-game.web.app";

test("Ironhold launches at root with matching install icons", () => {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.id, "/");
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.some(icon => icon.purpose === "maskable"));
  for (const size of [192, 512]) {
    const icon = manifest.icons.find(i => i.sizes === size + "x" + size && i.purpose === "any");
    const png = read(icon.src.slice(1));
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
});

function simulate({ missing = false, mixed = false } = {}) {
  const release = "game-next";
  const files = ["/", "/game-next/src/main.js"];
  const cache = {
    addAll: async paths => assert.deepEqual(paths, files),
    match: async path => path === "/" || missing
      ? new Response('<base href="/' + (mixed ? "game-other" : release) + '/">', { headers: { "Content-Type": "text/html" } })
      : new Response("module")
  };
  const keys = new Set(["another-app", "ironhold-solo-game-prev"]);
  const caches = {
    open: async name => { keys.add(name); return cache; },
    keys: async () => [...keys],
    delete: async name => keys.delete(name),
    match: async (path, options) => keys.has(options.cacheName) ? cache.match(path) : undefined
  };
  const handlers = {};
  const self = {
    location: { origin },
    addEventListener: (name, fn) => { handlers[name] = fn; },
    clients: { claim: async () => {} }
  };
  const fetch = async () => { throw Error("offline"); };
  runInNewContext(worker, { self, caches, files, release, URL, fetch });
  function run(name, request) {
    let result;
    function capture(promise) { result = promise; }
    handlers[name]({ request, waitUntil: capture, respondWith: capture });
    return result;
  }
  return { run, keys, get: (path, mode = "navigate") => run("fetch", {
    method: "GET", url: new URL(path, origin).href, mode
  }) };
}

test("an incomplete or mixed download leaves the previous offline game intact", async () => {
  for (const fault of [{ missing: true }, { mixed: true }]) {
    const { run, keys } = simulate(fault);
    await assert.rejects(run("install"), /Missing game file|Release changed/);
    assert.deepEqual([...keys], ["another-app", "ironhold-solo-game-prev"]);
  }
});

test("offline fallback handles the game and versioned imports and leaves Fable alone", async () => {
  const { run, keys, get } = simulate();
  await run("install");
  await run("activate");
  assert.deepEqual([...keys], ["another-app", "ironhold-solo-game-next"]);
  assert.match(await (await get("/?solo")).text(), /game-next/);
  assert.equal(await (await get("/game-next/src/main.js?v=1", "cors")).text(), "module");
  assert.equal(get("/fable"), undefined);
  assert.equal(get("/src/main.js", "cors"), undefined);
  assert.equal(get("https://example.org/game-next/src/main.js", "cors"), undefined);
});
