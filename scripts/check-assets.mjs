// Fails if code references a file under public/ that doesn't exist (catches typos before a 3-minute render does).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
let missing = 0;
for (const file of walk("src").filter((f) => /\.tsx?$/.test(f))) {
  const src = readFileSync(file, "utf8");
  for (const m of src.matchAll(/staticFile\(["`]([^"`$]+)["`]\)/g)) {
    if (!existsSync(join("public", m[1]))) {
      console.error(`${file}: public/${m[1]} not found`);
      missing++;
    }
  }
  for (const m of src.matchAll(/<(?:AppIcon|IDCard)[^>]*\bfile="([^"]+)"/g)) {
    if (!existsSync(join("public", "apps", `${m[1]}.png`))) {
      console.error(`${file}: public/apps/${m[1]}.png not found`);
      missing++;
    }
  }
}
if (missing) process.exit(1);
console.log("assets ok");
