// Auftrag 447: Zeile „Ein Kunstprojekt von cleebration“ im Fuß von Startseite und Bar-Seiten.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
for (const s of ["src/app/page.js", "src/app/bar/[slug]/page.js"]) test(`Fuß ${s}`, () => {
  const js = readFileSync(new URL(`../${s}`, import.meta.url), "utf8");
  const fuss = js.slice(js.indexOf("<footer"), js.indexOf("</footer>"));
  assert.ok(fuss.includes('Ein Kunstprojekt von <a href="https://www.cleebration.com"'));
});
