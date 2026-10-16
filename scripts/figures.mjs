#!/usr/bin/env node
// Build the agent-loop figure (dark + light) and stage artifacts + captures into public/.
import { readdirSync, cpSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const outputs = ["agent-loop.html", "agent-loop-light.html"];

const stages = {
  figures: join(ROOT, "public", "figures"),
  shots: join(ROOT, "public", "shots"),
};
for (const dir of Object.values(stages)) mkdirSync(dir, { recursive: true });

for (const args of [[], ["--light"]]) {
  const run = spawnSync(process.execPath, ["build.mjs", ...args], { cwd: ROOT, stdio: "inherit" });
  if (run.status !== 0) process.exit(run.status ?? 1);
}
for (const file of outputs) cpSync(join(ROOT, file), join(stages.figures, file));

for (const name of readdirSync(join(ROOT, "shots"))) {
  if (name.endsWith(".png")) cpSync(join(ROOT, "shots", name), join(stages.shots, name));
}
console.log(`[figures] staged ${outputs.length} artifacts + captures into public/`);
