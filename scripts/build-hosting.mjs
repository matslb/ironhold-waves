import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, sep } from "node:path";

// The 16 game files from Firebase release 4f12baa415e6e2d1, verified against production.
const fable = "86ced4224dd1e26be6de3a2e252c5bab3ff78306";
const git = (...args) => execFileSync("git", args, { maxBuffer: 4 * 1024 * 1024 });
const legacy = git("ls-tree", "-r", "--name-only", fable, "--", "index.html", "src", "styles")
  .toString().trim().split("\n");
const files = new Map();
for (const path of legacy) {
  // With clean URLs and no trailing slash, /fable resolves relative URLs at
  // the site root. Keep the old HTML, module graph and asset URLs intact.
  files.set(path === "index.html" ? "fable.html" : path, git("show", fable + ":" + path));
}

const current = new Map();
const hash = createHash("sha256");
for (const dir of ["src", "styles", "assets"]) {
  for (const file of readdirSync(dir, { recursive: true }).sort()) {
    const path = join(dir, file).split(sep).join("/");
    if (!/^(src\/.+\.js|src\/vendor\/three-LICENSE\.txt|styles\/.+\.css|assets\/textures\/.+\.jpg)$/.test(path)) continue;
    const data = readFileSync(path);
    current.set(path, data);
    hash.update(path).update("\0").update(String(data.length)).update("\0").update(data);
  }
}

// A single content-based prefix also invalidates transitive ES module imports.
const prefix = "game-" + hash.digest("hex").slice(0, 16);
const html = readFileSync("index.html", "utf8");
if (!html.includes("<head>") || html.includes("<base ")) throw Error("Check the entry page asset base");
files.set("index.html", html.replace("<head>", '<head>\n  <base href="/' + prefix + '/">'));
for (const [path, data] of current) files.set(join(prefix, path), data);

const output = "dist/hosting";
rmSync(output, { recursive: true, force: true });
for (const [path, data] of files) {
  const target = join(output, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, data);
}
console.log("Built / (" + prefix + ") and /fable (" + fable.slice(0, 7) + "), " + files.size + " files.");
