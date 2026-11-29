#!/usr/bin/env node
/**
 * Schreibt src/lib/bar-images.js neu: LOCAL_IMAGES = alle Slugs, zu denen public/bars/{slug}.jpg existiert
 * (nur Bilder > 20 KB, damit kein Müll eingeblendet wird). Bestehende Reihenfolge bleibt, neue kommen in bars.json-Reihenfolge dazu.
 *   node scripts/update-local-images.mjs [--dry-run]
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(ROOT, 'src/lib/bar-images.js');
const src = fs.readFileSync(file, 'utf-8');
const [head, tail] = src.split('export function');
const old = [...head.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
const bars = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/bars.json'), 'utf-8'));
const ok = (s) => { const p = path.join(ROOT, 'public/bars', `${s}.jpg`); return fs.existsSync(p) && fs.statSync(p).size > 20 * 1024; };
const list = old.filter(ok);
for (const b of bars) if (ok(b.slug) && !list.includes(b.slug)) list.push(b.slug);
const rows = [];
for (let i = 0; i < list.length; i += 10) rows.push('  ' + list.slice(i, i + 10).map((s) => `"${s}"`).join(',') + ',');
const out = `// Bars with locally generated images (in /public/bars/)\nexport const LOCAL_IMAGES = new Set([\n${rows.join('\n')}\n]);\n\nexport function${tail}`;
console.log(`LOCAL_IMAGES: ${old.length} -> ${list.length} (neu ${list.length - old.filter(ok).length})`);
if (!process.argv.includes('--dry-run')) fs.writeFileSync(file, out);
