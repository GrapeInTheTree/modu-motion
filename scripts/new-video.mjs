// npm run new -- <slug> "<제목>"   → scaffolds src/videos/<slug> from templates/video and registers it.
// slug: lowercase words joined by hyphens, e.g. "tax-season-teaser". It is also the Remotion composition id.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [slug, title = slug] = process.argv.slice(2);
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('usage: npm run new -- <slug> "<title>"   (slug like "tax-season-teaser")');
  process.exit(1);
}
const dst = join("src", "videos", slug);
if (existsSync(dst)) {
  console.error(`${dst} already exists`);
  process.exit(1);
}
const exportName = slug.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
cpSync(join("templates", "video"), dst, { recursive: true });
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const f of walk(dst)) {
  writeFileSync(f, readFileSync(f, "utf8").replaceAll("__SLUG__", slug).replaceAll("__TITLE__", title).replaceAll("__EXPORT__", exportName));
}
mkdirSync(join("public", "videos", slug, "vo"), { recursive: true });
writeFileSync(join("public", "videos", slug, "vo", ".gitkeep"), "");

const reg = join("src", "videos", "index.ts");
let src = readFileSync(reg, "utf8");
src = src.replace(/(\nexport const VIDEOS)/, `import { ${exportName} } from "./${slug}";\n$1`);
src = src.replace(/export const VIDEOS: VideoDef\[\] = \[([^\]]*)\];/, (_, list) => `export const VIDEOS: VideoDef[] = [${list.trim()}, ${exportName}];`);
writeFileSync(reg, src);
console.log(`created ${dst} — open it in the studio: npm run studio`);
