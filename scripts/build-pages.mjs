/**
 * Builds the browser-only web preview for GitHub Pages: https://yarnaveen.github.io/Vibly/
 *
 * GitHub Pages cannot run the server, so the preview is a static export of the same UI with an
 * in-browser demo backend (src/demo/backend.ts) instead of the API. Server-only parts (API routes,
 * the proxy, public token pages) are left out of the copy that gets built.
 *
 *   node scripts/build-pages.mjs              -> builds in a temporary copy, output in ./out-pages
 *   node scripts/build-pages.mjs --in-place   -> CI: builds the checkout itself (it is thrown away)
 * Env: PAGES_BASE (default /Vibly)
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const inPlace = process.argv.includes("--in-place");
const base = (process.env.PAGES_BASE || "/Vibly").replace(/\/$/, "");
const SKIP = new Set(["node_modules", ".next", ".next-share", ".git", "data", "out", "out-pages", ".pages-build"]);

let dir = root;
if (!inPlace) {
  // The copy lives inside the project so it resolves the project's node_modules (Turbopack
  // does not follow linked node_modules). Without its own lockfile, the project stays the root.
  dir = path.join(root, ".pages-build");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir);
  for (const entry of fs.readdirSync(root)) if (!SKIP.has(entry) && entry !== "package-lock.json") fs.cpSync(path.join(root, entry), path.join(dir, entry), { recursive: true });
}
const rm = (p) => fs.rmSync(path.join(dir, p), { recursive: true, force: true });

// Server-only parts are not part of the static preview.
for (const p of ["src/app/api", "src/proxy.ts", "src/app/join", "src/app/s", "src/app/site", "src/app/u"]) rm(p);

// Campaign pages: pre-render the demo campaign(s) recorded in the fixtures.
const fixtures = JSON.parse(fs.readFileSync(path.join(dir, "src/demo/fixtures.json"), "utf8"));
const ids = Object.keys(fixtures.get).filter((k) => /^\/api\/campaigns\/[^/]+$/.test(k)).map((k) => k.split("/").pop());
fs.writeFileSync(path.join(dir, "src/app/(app)/campaigns/[id]/layout.tsx"),
  `export const dynamicParams = false;\nexport function generateStaticParams() {\n  return ${JSON.stringify((ids.length ? ids : ["demo"]).map((id) => ({ id })))};\n}\nexport default function L({ children }: { children: React.ReactNode }) {\n  return children;\n}\n`);

execSync("npx next build", {
  cwd: dir, stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "1", NEXT_PUBLIC_STATIC_DEMO: "1", NEXT_PUBLIC_BASE_PATH: base, NEXT_TELEMETRY_DISABLED: "1" },
});

const out = path.join(dir, "out");
fs.writeFileSync(path.join(out, ".nojekyll"), "");
// GitHub Pages shows 404.html for unknown paths: send visitors to the app.
fs.writeFileSync(path.join(out, "404.html"), `<!doctype html><meta charset="utf-8"><title>NFC Marketing Mitra</title><script>location.replace(${JSON.stringify(base + "/")});</script>`);
if (!inPlace) {
  const dest = path.join(root, "out-pages");
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(out, dest, { recursive: true });
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`\nWeb preview ready in ${dest} (base ${base}/)`);
} else {
  console.log(`\nWeb preview ready in ${out} (base ${base}/)`);
}
