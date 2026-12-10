/**
 * Exports the sample websites as one self-contained static folder, for use in other projects
 * (e.g. D:/AIAgentforContactingClients) or any static host.
 *
 *   node scripts/build-samples.mjs [destination]
 *     destination  default: D:/AIAgentforContactingClients/sample-websites
 *   Env: SAMPLES_BASE  URL path the folder is served from (default /sample-websites)
 *
 * Result:  <base>/            gallery of all sites
 *          <base>/<slug>/     each website (home-interiors, furniture, health-clinic, portfolio,
 *                             restaurant, cafe, fashion, jewellery, play-school, fitness)
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const dest = path.resolve(process.argv[2] || "D:/AIAgentforContactingClients/sample-websites");
const base = (process.env.SAMPLES_BASE || "/sample-websites").replace(/\/$/, "");
const LIVE = "https://yarnaveen.github.io/Vibly";
const SKIP = new Set(["node_modules", ".next", ".next-share", ".git", "data", "out", "out-pages", ".pages-build", ".samples-build"]);

// 1 · a throwaway copy inside the project (so it resolves node_modules)
const dir = path.join(root, ".samples-build");
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir);
for (const e of fs.readdirSync(root)) if (!SKIP.has(e) && e !== "package-lock.json") fs.cpSync(path.join(root, e), path.join(dir, e), { recursive: true });

// 2 · keep only the sample sites: src/app/work/[slug] becomes src/app/[slug]
const app = path.join(dir, "src/app");
const slugDir = path.join(dir, ".slug");
fs.cpSync(path.join(app, "work/[slug]"), slugDir, { recursive: true });
for (const e of fs.readdirSync(app)) if (!["layout.tsx", "globals.css", "icon.svg"].includes(e)) fs.rmSync(path.join(app, e), { recursive: true, force: true });
fs.cpSync(slugDir, path.join(app, "[slug]"), { recursive: true });
fs.rmSync(slugDir, { recursive: true, force: true });
fs.rmSync(path.join(dir, "src/proxy.ts"), { force: true });

// 3 · links that pointed into the Vibly app: back -> this gallery, "Make mine" -> live contact page
const patch = (file, pairs) => {
  const p = path.join(dir, file);
  let s = fs.readFileSync(p, "utf8");
  for (const [a, b] of pairs) { if (!s.includes(a)) throw new Error(`${file}: "${a}" not found`); s = s.split(a).join(b); }
  fs.writeFileSync(p, s);
};
patch("src/components/work/kit.tsx", [
  ['<Link href="/#work"', '<Link href="/"'],
  ['> Vibly</Link>', '> All samples</Link>'],
  ['<Link href="/contact"', `<Link href="${LIVE}/contact/" target="_blank"`],
]);

// 4 · build
execSync("npx next build", {
  cwd: dir, stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "1", NEXT_PUBLIC_BASE_PATH: base, NEXT_TELEMETRY_DISABLED: "1" },
});
const out = path.join(dir, "out");

// 5 · copy what the sites need into the destination
fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
let slugs = fs.readdirSync(out).filter((e) => fs.existsSync(path.join(out, e, "index.html")) && !e.startsWith("_") && e !== "404");
for (const e of ["_next", "icon.svg", ...slugs]) fs.cpSync(path.join(out, e), path.join(dest, e), { recursive: true });
for (const v of ["living-room", "india-woman", "saree"]) {
  fs.mkdirSync(path.join(dest, "videos/ai"), { recursive: true });
  fs.copyFileSync(path.join(root, `public/videos/ai/${v}.mp4`), path.join(dest, `videos/ai/${v}.mp4`));
}
for (const v of ["jeweller-showroom", "bride-jewellery", "bride-look", "silk-saree-portrait", "wedding-couple", "diwali-diya", "yellow-saree", "green-saree-twirl"]) { // AI clips used by the jewellery site
  fs.mkdirSync(path.join(dest, "videos/demo"), { recursive: true });
  fs.copyFileSync(path.join(root, `public/videos/demo/${v}.mp4`), path.join(dest, `videos/demo/${v}.mp4`));
}
fs.cpSync(path.join(root, "public/work"), path.join(dest, "work"), { recursive: true }); // cut-out images (fitness coach)
fs.mkdirSync(path.join(dest, "previews"), { recursive: true });
for (const s of slugs) {
  const shot = path.join(root, `public/sites/${s}.jpg`);
  if (fs.existsSync(shot)) fs.copyFileSync(shot, path.join(dest, `previews/${s}.jpg`));
}

// 6 · gallery page + readme
// names come from src/content/work.ts: slug: "x", kind: "..", name: "..", label: "..", city: ".."
const workSrc = fs.readFileSync(path.join(root, "src/content/work.ts"), "utf8");
const meta = Object.fromEntries([...workSrc.matchAll(/slug: "([^"]+)",[^\n]*?name: "([^"]+)", label: "([^"]+)", city: "([^"]+)"/g)].map(([, slug, name, label, city]) => [slug, { name, label, city }]));
const order = [...workSrc.matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]);
slugs.sort((a, b) => order.indexOf(a) - order.indexOf(b));
const card = (s, i) => {
  const w = meta[s] || { name: s, label: s, city: "" };
  return `<a class="card" href="./${s}/" style="--d:${i * 60}ms">
      <div class="shot"><img src="./previews/${s}.jpg" alt="${w.name} website" loading="lazy"></div>
      <div class="meta"><span class="n">${String(i + 1).padStart(2, "0")}</span><div><b>${w.name}</b><small>${w.label}${w.city ? " · " + w.city : ""}</small></div><span class="go">Open →</span></div>
    </a>`;
};
fs.writeFileSync(path.join(dest, "index.html"), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sample websites · Vibly</title><link rel="icon" href="./icon.svg">
<style>
*{box-sizing:border-box;margin:0}body{font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;background:#f3efe7;color:#171512;padding:48px 24px 80px}
.wrap{max-width:1240px;margin:auto}header{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:16px;margin-bottom:36px}
h1{font-size:clamp(34px,5vw,64px);letter-spacing:-.045em;line-height:1;font-weight:600}h1 span{background:linear-gradient(90deg,#f97316,#ec4899 55%,#8b5cf6);-webkit-background-clip:text;color:transparent}
p.sub{color:#0009;max-width:420px;line-height:1.5}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:22px}
.card{display:block;text-decoration:none;color:inherit;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 20px 50px -30px #0006;outline:1px solid #0000000d;transition:transform .35s,box-shadow .35s;animation:in .7s both var(--d)}
.card:hover{transform:translateY(-4px);box-shadow:0 30px 60px -28px #0008}
.shot{height:300px;overflow:hidden;background:#eee}.shot img{width:100%;display:block;transition:transform 6s ease-in-out}.card:hover .shot img{transform:translateY(calc(-100% + 300px))}
.meta{display:flex;align-items:center;gap:14px;padding:16px 18px}.n{font-size:13px;color:#0006;font-variant-numeric:tabular-nums}
.meta b{display:block;font-size:18px;letter-spacing:-.02em}.meta small{color:#0008;font-size:13px}.go{margin-left:auto;font-size:13px;font-weight:600;background:#171512;color:#fff;padding:8px 14px;border-radius:99px}
@keyframes in{from{opacity:0;transform:translateY(16px)}}
</style></head><body><div class="wrap">
<header><h1>Sample websites<br><span>made with Vibly.</span></h1><p class="sub">${slugs.length} complete websites for sample businesses. Hover a card to preview the page, click to open the live site.</p></header>
<div class="grid">
    ${slugs.map(card).join("\n    ")}
</div></div></body></html>
`);
fs.writeFileSync(path.join(dest, "README.md"), `# Sample websites (made with Vibly)

${slugs.length} static websites, exported from the Vibly project with \`node scripts/build-samples.mjs\`.
Re-run that command after changing the sites to refresh this folder.

| Page | URL path |
|---|---|
| Gallery of all sites | \`${base}/\` |
${slugs.map((s) => `| ${meta[s]?.name ?? s} | \`${base}/${s}/\` |`).join("\n")}

**The folder must be served at \`${base}/\`** (the pages load their scripts from that path):

- Inside a Next.js app: copy this folder into its \`public/\` folder, then open \`http://localhost:<port>${base}/\`.
- Quick preview: from the folder *above* this one run \`npx serve .\` and open \`http://localhost:3000${base}/\`.
- Opening \`index.html\` directly from disk (file://) will not work.

The "Make mine" button on each site opens the live contact page: ${LIVE}/contact/
Photos load from Pexels (internet needed); videos are in \`videos/\`.
`);

fs.rmSync(dir, { recursive: true, force: true });
console.log(`\nSample websites ready in ${dest} (serve at ${base}/): ${slugs.join(", ")}`);
