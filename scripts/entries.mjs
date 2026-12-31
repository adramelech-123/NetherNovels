import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

// Give every known URL a physical entry point as well as Netlify's SPA fallback.
// All pages share TanStack Start's shell, modules, fonts and cover files.
const out = "dist/client";
const html = readFileSync(join(out, "index.html"), "utf8");
const data = JSON.parse(readFileSync("src/data.json", "utf8"));
const paths = new Set([
  "browse",
  "compare",
  "popular/manga",
  "popular/graphic",
  "rankings/manga",
  "rankings/graphic",
]);
const images = new Set();
for (const m of data) {
  assert(/^b?[0-9]+$/.test(String(m.id)));
  for (const section of ["series", "covers", "compare"])
    paths.add(section + "/" + m.id);
  for (const volume of m.v) {
    const id = volume[2];
    assert(/^\d+$/.test(id));
    const path = join(out, "covers", id.slice(-2), id + ".webp");
    assert(existsSync(path), "Missing cover " + path);
    images.add(path);
  }
}
assert.equal(paths.size, 6 + data.length * 3);
assert.equal(
  readFileSync(join(out, "_redirects"), "utf8").trim().split(/\s+/).join(" "),
  "/* /index.html 200",
);
for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
  if (url.includes(".") && !url.includes("?"))
    assert(existsSync(join(out, url)), url);
}
for (const path of paths) {
  const dir = join(out, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}
console.log(
  "Verified",
  images.size,
  "covers and wrote",
  paths.size + 1,
  "entry pages.",
);
