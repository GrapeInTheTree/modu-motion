// npm run render -- <video-id>          → out/<video-id>.mp4   (1080×1920 H.264, AAC 320k)
// npm run still  -- <video-id>          → out/<video-id>-thumb.png
// npm run render                        → list the videos
// Extra Remotion flags pass through, e.g. `npm run render -- realtor-ai-assistants --scale=0.5`.
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const still = args[0] === "--still";
const [id, ...extra] = still ? args.slice(1) : args;
const run = (cmd) => {
  const r = spawnSync("npx", cmd, { stdio: "inherit" });
  if (r.status) process.exit(r.status);
};

if (!id) {
  run(["remotion", "compositions", "src/index.ts"]);
  process.exit(0);
}
if (still) {
  run(["remotion", "still", "src/index.ts", `${id}-thumb`, `out/${id}-thumb.png`, ...extra]);
} else {
  run(["remotion", "render", "src/index.ts", id, `out/${id}.mp4`, "--codec=h264", "--crf=18", "--audio-codec=aac", "--audio-bitrate=320k", ...extra]);
}
