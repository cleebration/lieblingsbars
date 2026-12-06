// Auftrag 447: Vorschaubild für geteilte Links (og:image + twitter:card) auf Startseite und Bar-Seiten.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
const lies = (s) => readFileSync(new URL(`../${s}`, import.meta.url), "utf8");
test("Bild public/og-image.jpg da (JPEG, 1200×630)", () => {
  const b = readFileSync(new URL("../public/og-image.jpg", import.meta.url));
  assert.equal(b[0], 0xff); assert.equal(b[1], 0xd8);
  assert.ok(statSync(new URL("../public/og-image.jpg", import.meta.url)).size < 400000);
  // SOF0/SOF2-Marker suchen und Größe lesen
  let i = 2, w = 0, h = 0;
  while (i < b.length) { const m = b[i + 1]; const len = b.readUInt16BE(i + 2); if (m === 0xc0 || m === 0xc2) { h = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); break; } i += 2 + len; }
  assert.equal(w, 1200); assert.equal(h, 630);
});
test("Startseite: metadataBase, og:image, twitter:card", () => {
  const js = lies("src/app/layout.js");
  assert.ok(js.includes('metadataBase: new URL("https://lieblingsbars.cleebration.com")'));
  assert.ok(js.includes('url: "/og-image.jpg", width: 1200, height: 630'));
  assert.ok(js.includes('card: "summary_large_image"'));
});
test("Bar-Seiten: eigenes Bild, sonst og-image", () => {
  const js = lies("src/app/bar/[slug]/page.js");
  assert.ok(js.includes('images: [{ url: getBarImageUrl(bar) || "/og-image.jpg"'));
  assert.ok(js.includes('card: "summary_large_image"'));
});
