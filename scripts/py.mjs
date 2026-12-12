// Runs the Python pipeline (`python -m pipeline …`) with the repo's .venv when there is one.
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

const py = existsSync(".venv/bin/python") ? ".venv/bin/python" : "python3";
const r = spawnSync(py, ["-m", "pipeline", ...process.argv.slice(2)], { stdio: "inherit" });
process.exit(r.status ?? 1);
