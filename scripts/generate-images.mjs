#!/usr/bin/env node
/**
 * Lieblingsbars: fehlende Bar-Bilder per Gemini-API erzeugen (Auftrag 550)
 *
 * Nutzung (Schlüssel aus .env.local oder Umgebung, wird nie ausgegeben):
 *   node scripts/generate-images.mjs --mode probe          # 5 Probebilder
 *   node scripts/generate-images.mjs --mode rest           # alle übrigen fehlenden Bilder
 *   node scripts/generate-images.mjs --mode rest --dry-run # nur anzeigen, nichts erzeugen/bezahlen
 *   optional: --slug <slug>   --max <n>
 *
 * - Prompts: data/image-prompts.json (slug -> Prompt, aus der Wortbedeutung geschrieben)
 * - Bild: 16:9, 1K, JPEG -> public/bars/{slug}.jpg  (nur wenn die Datei noch fehlt)
 * - Kosten: Zähler in scripts/generate-cost.json (über alle Läufe), HARTE Grenze MAX_EUR (Standard 15)
 * - Modell / Preis überschreibbar per Umgebung: GEMINI_IMAGE_MODEL, PRICE_PER_IMAGE_EUR, MAX_EUR
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

// .env.local lesen (nur GEMINI_API_KEY; Wert wird nie ausgegeben)
function loadEnvLocal() {
  const p = path.join(ROOT, '.env.local');
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, 'utf-8').split('\n')) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
loadEnvLocal();

const arg = (n, d = null) => {
  const i = process.argv.indexOf(n);
  return i >= 0 ? process.argv[i + 1] : d;
};
const MODE = arg('--mode', 'probe');
const DRY_RUN = process.argv.includes('--dry-run');
const ONLY_SLUG = arg('--slug');
const MAX_N = arg('--max') ? parseInt(arg('--max')) : Infinity;

// Modell laut Übergabe (Preisseite 2026-11-29): gemini-nano-banana-2.1; Aufruf laut Doku: Interactions-API.
const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-2.1';
// Preis je 1K-Bild: Übergabe nennt 0,0336 $ (nano-banana-2.1); die offizielle Preisseite listet dieses Modell
// beim Abruf nicht -> konservativ mit dem höchsten 1K-Preis der Familie (0,067 $, gemini-3.1-flash-image) rechnen
// und 1 $ = 1 € setzen (Dollar-Betrag als Euro behandeln = Sicherheitsaufschlag).
const PRICE_EUR = parseFloat(process.env.PRICE_PER_IMAGE_EUR || '0.067');
const MAX_EUR = parseFloat(process.env.MAX_EUR || '15');
const IMAGE_SIZE = '1K';
const ASPECT = '16:9';
const PROBE_SLUGS = ['unsichtbar', 'rockbar', 'schwimmbar', 'verformbar', 'abzaehlbar'];
const MAX_TRIES = 3; // 1 Versuch + höchstens 2 Wiederholungen je Bild

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY && !DRY_RUN) {
  console.error('FEHLER: GEMINI_API_KEY fehlt (.env.local)');
  process.exit(2);
}

const bars = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/bars.json'), 'utf-8'));
const prompts = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/image-prompts.json'), 'utf-8'));
const outDir = path.join(ROOT, 'public/bars');
fs.mkdirSync(outDir, { recursive: true });

const costPath = path.join(ROOT, 'scripts/generate-cost.json');
let ledger = { spent_eur: 0, images: 0, model: MODEL, price_per_image_eur: PRICE_EUR, runs: [] };
if (fs.existsSync(costPath)) ledger = { ...ledger, ...JSON.parse(fs.readFileSync(costPath, 'utf-8')) };
const saveLedger = () => fs.writeFileSync(costPath, JSON.stringify(ledger, null, 2));
const run = { start: new Date().toISOString(), mode: MODE, images: 0, spent_eur: 0, model: MODEL };

async function generate(prompt) {
  const resp = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': API_KEY,
      'Api-Revision': '2026-05-20',
    },
    body: JSON.stringify({
      model: MODEL,
      input: prompt,
      response_format: { type: 'image', mime_type: 'image/jpeg', aspect_ratio: ASPECT, image_size: IMAGE_SIZE },
    }),
  });
  if (!resp.ok) {
    const err = (await resp.text()).replace(API_KEY, '***').slice(0, 300);
    const e = new Error(`Gemini ${resp.status}: ${err}`);
    e.status = resp.status;
    throw e;
  }
  const data = await resp.json();
  let b64 = data.output_image?.data;
  if (!b64) {
    for (const s of data.steps || []) {
      for (const c of s.content || []) if (c.type === 'image' && c.data) b64 = c.data;
    }
  }
  if (!b64) throw new Error(`Kein Bild in Antwort: ${JSON.stringify(Object.keys(data))}`);
  return Buffer.from(b64, 'base64');
}

function toJpegIfNeeded(buf, outPath) {
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8;
  if (isJpeg) { fs.writeFileSync(outPath, buf); return; }
  const isPng = buf[0] === 0x89 && buf[1] === 0x50;
  if (!isPng) throw new Error('Unbekanntes Bildformat in Antwort');
  const tmp = outPath + '.png';
  fs.writeFileSync(tmp, buf);
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '85', tmp, '--out', outPath], { stdio: 'ignore' });
  fs.renameSync(tmp, path.join(ROOT, 'scripts', path.basename(tmp))); // nie löschen: PNG-Original aufbewahren
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const missing = bars.filter((b) => !fs.existsSync(path.join(outDir, `${b.slug}.jpg`)));
const noPrompt = missing.filter((b) => !prompts[b.slug]);
if (noPrompt.length) { console.error(`FEHLER: kein Prompt für ${noPrompt.map((b) => b.slug).join(', ')}`); process.exit(2); }

let todo;
if (ONLY_SLUG) todo = missing.filter((b) => b.slug === ONLY_SLUG);
else if (MODE === 'probe') todo = PROBE_SLUGS.map((s) => missing.find((b) => b.slug === s)).filter(Boolean);
else if (MODE === 'rest') todo = missing;
else { console.error('FEHLER: --mode probe|rest'); process.exit(2); }
todo = todo.slice(0, MAX_N);

console.log(`Modell ${MODEL} · ${IMAGE_SIZE} ${ASPECT} · Preisannahme ${PRICE_EUR} EUR/Bild · Grenze ${MAX_EUR} EUR`);
console.log(`Bars ohne Bild: ${missing.length} · in diesem Lauf: ${todo.length} · bisher verbraucht: ${ledger.spent_eur.toFixed(3)} EUR`);
console.log(`Obergrenze dieses Laufs: ${(todo.length * PRICE_EUR).toFixed(2)} EUR (ohne Wiederholungen)`);
if (DRY_RUN) { todo.forEach((b) => console.log('  [trocken]', b.slug)); process.exit(0); }

let stop = null, consecutiveErrors = 0;
for (const bar of todo) {
  const outPath = path.join(outDir, `${bar.slug}.jpg`);
  let ok = false;
  for (let t = 1; t <= MAX_TRIES && !ok; t++) {
    if (ledger.spent_eur + PRICE_EUR > MAX_EUR) { stop = `KOSTENGRENZE ${MAX_EUR} EUR erreicht`; break; }
    process.stdout.write(`  ${bar.name} (Versuch ${t})... `);
    try {
      const buf = await generate(prompts[bar.slug]);
      // bezahlt wird für gelieferte Bilder: sofort verbuchen, bevor etwas anderes schiefgehen kann
      ledger.spent_eur = +(ledger.spent_eur + PRICE_EUR).toFixed(4); ledger.images += 1;
      run.images += 1; run.spent_eur = +(run.spent_eur + PRICE_EUR).toFixed(4);
      saveLedger();
      toJpegIfNeeded(buf, outPath);
      ok = true; consecutiveErrors = 0;
      console.log(`ok (${Math.round(fs.statSync(outPath).size / 1024)} KB)`);
      await sleep(1500);
    } catch (e) {
      console.log(`Fehler ${e.message}`);
      if (e.status === 402 || e.status === 401 || e.status === 403) { stop = `ABBRUCH ${e.status} (Guthaben/Schlüssel)`; break; }
      if (e.status === 404 || e.status === 400) consecutiveErrors += 1;
      await sleep(e.status === 429 ? 20000 : 3000);
    }
  }
  if (stop) break;
  if (!ok) consecutiveErrors += 1;
  if (consecutiveErrors >= 3) { stop = 'ABBRUCH: 3 Fehler in Folge'; break; }
}

run.end = new Date().toISOString(); run.stop = stop;
ledger.runs.push(run); saveLedger();
const left = bars.filter((b) => !fs.existsSync(path.join(outDir, `${b.slug}.jpg`))).length;
console.log(`\nERGEBNIS: neu ${run.images} Bilder · Kosten dieser Lauf ${run.spent_eur.toFixed(3)} EUR · gesamt ${ledger.spent_eur.toFixed(3)} von ${MAX_EUR} EUR · noch ohne Bild: ${left}`);
if (stop) { console.log(stop); process.exit(3); }
