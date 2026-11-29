#!/usr/bin/env node
/**
 * Spielt angepasste Bar-Texte ein: data/bar-texte-neu.json = { "<slug>": { concept, tagline, blogTitle, blogContent,
 * signatureDrink, signatureDrinkDescription, tweet, instagram, facebook } } (nur gesetzte Felder werden übernommen).
 * Die Texte schreibt Claude NACH Ansicht der Bilder (zum Bild passend). Ohne Datei: Exit 4.
 *   node scripts/apply-texts.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const tp = path.join(ROOT, 'data/bar-texte-neu.json');
if (!fs.existsSync(tp)) { console.error('data/bar-texte-neu.json fehlt'); process.exit(4); }
const texts = JSON.parse(fs.readFileSync(tp, 'utf-8'));
const fp = path.join(ROOT, 'data/bars.json');
const bars = JSON.parse(fs.readFileSync(fp, 'utf-8'));
const FIELDS = ['concept','tagline','blogTitle','blogContent','signatureDrink','signatureDrinkDescription','tweet','instagram','facebook','imagePrompt'];
let n = 0;
for (const b of bars) {
  const t = texts[b.slug]; if (!t) continue;
  for (const f of FIELDS) if (typeof t[f] === 'string' && t[f].trim()) b[f] = t[f];
  n++;
}
fs.writeFileSync(fp, JSON.stringify(bars, null, 2));
console.log(`Texte eingespielt: ${n} Bars`);
