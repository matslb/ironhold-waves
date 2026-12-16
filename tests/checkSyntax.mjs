import { readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";

for (const dir of ["src", "src/config", "src/core", "src/content", "src/systems"]) {
  for (const file of readdirSync(dir)) {
    if (file.endsWith(".js")) execFileSync(process.execPath, ["--check", dir + "/" + file], { stdio: "inherit" });
  }
}
