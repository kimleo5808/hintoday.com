#!/usr/bin/env node
// One-time (re-runnable) builder for the shared country fact base used by all
// "guess the country" games (Tradle, Globle, Worldle).
//
// Merges three free, no-key sources into src/data/countries/facts.json:
//   1. mledoze/countries  -> name, ISO2/ISO3, continent(region), subregion,
//                            capital, borders, flag emoji (restcountries' upstream
//                            static dataset; restcountries removed its /all endpoint)
//   2. OEC members table  -> OEC country id (needed for the export API)
//   3. Tradle CSV         -> the set of countries Tradle actually uses (coverage check)
//
// Output is committed to the repo; games read the static JSON at build time, so
// there is zero runtime dependency on these APIs. Re-run only to refresh.
//
// Usage: node scripts/build-country-facts.mjs

import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../src/data/countries');
const OUT_FILE = path.join(OUT_DIR, 'facts.json');

const REST = 'https://raw.githubusercontent.com/mledoze/countries/master/countries.json';
const OEC_MEMBERS =
  'https://api-v2.oec.world/tesseract/members?cube=trade_i_baci_a_92&level=Exporter+Country&format=jsonrecords';
const TRADLE_CSV = 'https://games.oec.world/en/tradle/data.new.csv';
// mledoze has no population; samayo/country-json provides it by country name.
const POP_URL = 'https://raw.githubusercontent.com/samayo/country-json/master/src/country-by-population.json';

async function getJson(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'hintoday-bot/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}
async function getText(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'hintoday-bot/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function main() {
  console.log('Fetching country dataset (mledoze/countries)…');
  const rc = await getJson(REST);

  console.log('Fetching OEC members…');
  const members = await getJson(OEC_MEMBERS);
  // OEC id = 2-letter continent prefix + lowercase ISO3, e.g. "euesp". Index by ISO3.
  const oecByIso3 = new Map();
  for (const m of members.members ?? []) {
    const key = String(m.key ?? '').toLowerCase();
    if (key.length >= 5) oecByIso3.set(key.slice(2), key); // last 3 = iso3
  }
  console.log(`  OEC ids indexed: ${oecByIso3.size}`);

  console.log('Fetching Tradle CSV (coverage check)…');
  const csv = await getText(TRADLE_CSV);
  const tradleIso2 = new Set(
    csv
      .trim()
      .split('\n')
      .slice(1)
      .map((line) => line.split(',')[1]?.trim().toLowerCase())
      .filter(Boolean),
  );
  console.log(`  Tradle uses ${tradleIso2.size} distinct countries`);

  console.log('Fetching population (samayo/country-json)…');
  const popRaw = await getJson(POP_URL);
  const popByName = new Map(
    (popRaw ?? []).filter((p) => p.country && typeof p.population === 'number').map((p) => [p.country.toLowerCase(), p.population]),
  );

  // ISO3(upper) -> ISO2(lower), to turn restcountries `borders` (ISO3) into ISO2.
  const iso3ToIso2 = new Map();
  for (const c of rc) if (c.cca3 && c.cca2) iso3ToIso2.set(c.cca3, c.cca2.toLowerCase());

  const facts = {};
  let missingOec = 0;
  for (const c of rc) {
    const iso2 = String(c.cca2 ?? '').toLowerCase();
    const iso3 = String(c.cca3 ?? '');
    if (!iso2 || !iso3) continue;
    const name = c.name?.common ?? iso2.toUpperCase();
    const oecId = oecByIso3.get(iso3.toLowerCase()) ?? null;
    if (!oecId && tradleIso2.has(iso2)) missingOec++;
    facts[iso2] = {
      name,
      iso2,
      iso3,
      oecId, // may be null for a few territories not in BACI
      continent: c.region ?? null,
      region: c.subregion ?? null,
      capital: Array.isArray(c.capital) ? c.capital[0] ?? null : null,
      borders: (c.borders ?? []).map((b) => iso3ToIso2.get(b) ?? b.toLowerCase()),
      flag: c.flag ?? null, // emoji
      firstLetter: name[0]?.toUpperCase() ?? '',
      // Extra fields for the Globle country file card:
      population: popByName.get(name.toLowerCase()) ?? null,
      area: typeof c.area === 'number' ? c.area : null,
      languages: c.languages ? Object.values(c.languages) : [],
      currencies: c.currencies ? Object.values(c.currencies).map((x) => x?.name).filter(Boolean) : [],
      inTradle: tradleIso2.has(iso2),
    };
  }

  // Report Tradle answer countries that failed to resolve (need manual attention).
  const uncovered = [...tradleIso2].filter((i) => !facts[i]);
  if (uncovered.length) console.warn(`  ! Tradle countries missing from restcountries: ${uncovered.join(', ')}`);
  if (missingOec) console.warn(`  ! Tradle countries with no OEC id: ${missingOec}`);

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(facts, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${Object.keys(facts).length} countries → ${path.relative(process.cwd(), OUT_FILE)}`);
}

main().catch((err) => {
  console.error(`FATAL: ${err.message}`);
  process.exit(1);
});
