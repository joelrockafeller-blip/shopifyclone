// Fetches a photo for every product in every shop preset (shops.js) and writes them into assets/shops/, plus
// shop-photos.js (the handle -> file map the presets read) and assets/shops/credits.json (where each photo came
// from and under which licence). Run it from the repo root with the clone served:
//   python tools/serve.py          # http://127.0.0.1:4190
//   node tools/fetch-shop-images.cjs            # all shops
//   node tools/fetch-shop-images.cjs watches tea  # just these
//
// Photos come from Openverse (api.openverse.org), which only indexes openly licensed work; we ask for the
// commercial-use, modification-allowed set. One search per shop category, not per product, so a shop's rings and
// its earrings get their own pictures without running up the search count. Every photo's title, creator, licence
// and page is recorded in credits.json — the clone is local only, so nothing is republished, but we keep the
// provenance anyway. Searches are cached in tools/.shop-photo-cache.json; delete it to search again.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { launch, openAdmin } = require('./browser.cjs');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'shops');
const CACHE = path.join(__dirname, '.shop-photo-cache.json');
const UA = 'shopify-admin-clone-local/1.0 (local development clone; contact via the repository)';
const only = process.argv.slice(2);

const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
// Openverse without an API key has a small daily allowance. Once it has turned us away twice in a row we stop
// asking for the rest of the run and take everything from Wikimedia Commons, which has no such limit.
let openverse = true, refusals = 0;
const saveCache = () => fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Openverse, then Wikimedia Commons if Openverse turns us away or has nothing.
async function search(term, fallbackTerm) {
  if (cache[term] && cache[term].length) return cache[term];
  let hits = [];
  for (let attempt = 0; openverse && attempt < 2 && !hits.length; attempt++) {
    const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(term)}&license_type=commercial-modification&extension=jpg&page_size=12&mature=false`;
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.status === 429) {
      if (++refusals >= 2) { openverse = false; console.log('  Openverse is rate limiting us; Wikimedia Commons for the rest of this run'); break; }
      console.log('  rate limited, waiting 20s');
      await sleep(20000);
      continue;
    }
    if (!r.ok) break;
    const j = await r.json();
    refusals = 0;
    hits = (j.results || []).map(x => ({
      url: x.url, title: x.title || term, creator: x.creator || 'Unknown', licence: `CC ${(x.license || '').toUpperCase()} ${x.license_version || ''}`.trim(),
      page: x.foreign_landing_url || x.url, source: x.source || 'openverse',
    }));
  }
  // Commons search is literal, so "jewellery rings" can land on rubber ring gaskets. Rank what comes back by how
  // much of the query the file's own name carries, and drop the kinds of file that are never a product photo.
  const NOT_A_PHOTO = /(map|diagram|chart|logo|icon|seal|flag|coat of arms|poster|stamp|banknote|signature|plaque|sign|patent|graph|schematic)/i;
  const rank = (list, q) => {
    const words = q.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    return list
      .filter(h => !NOT_A_PHOTO.test(h.title))
      .map(h => ({ h, score: words.filter(w => h.title.toLowerCase().includes(w)).length + (/\.jpe?g$/i.test(h.title) ? 0.5 : 0) }))
      .sort((a, b) => b.score - a.score)
      .map(x => x.h);
  };
  for (const q of [term, fallbackTerm].filter(Boolean)) {
    if (hits.length) break;
    const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=${encodeURIComponent('filetype:bitmap ' + q)}&gsrnamespace=6&gsrlimit=24&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=800`;
    let r;
    for (let attempt = 0; attempt < 3; attempt++) {
      r = await fetch(api, { headers: { 'User-Agent': UA } });
      if (r.ok) break;
      console.log(`  Commons said ${r.status}, waiting ${4 * (attempt + 1)}s`);
      await sleep(4000 * (attempt + 1));
    }
    if (!r || !r.ok) continue;
    const pages = Object.values(((await r.json()).query || {}).pages || {});
    hits = rank(pages.filter(p => p.imageinfo).map(p => {
      const i = p.imageinfo[0], m = i.extmetadata || {};
      const strip = v => v ? String(v.value).replace(/<[^>]*>/g, '').trim() : '';
      return { url: i.thumburl || i.url, title: p.title.replace(/^File:/, ''), creator: strip(m.Artist) || 'Unknown', licence: strip(m.LicenseShortName) || 'see page', page: i.descriptionurl, source: 'wikimedia' };
    }), q);
    await sleep(1200);
  }
  // An empty answer is not cached, so a later run can try again.
  if (hits.length) { cache[term] = hits; saveCache(); }
  await sleep(1200);
  return hits;
}

(async () => {
  const browser = await launch();
  const { page } = await openAdmin(browser);
  const shops = await page.evaluate(() => window.Shops.all());
  await browser.close();

  fs.mkdirSync(OUT, { recursive: true });
  const credits = fs.existsSync(path.join(OUT, 'credits.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'credits.json'), 'utf8')) : {};
  const jobs = [];

  for (const s of shops) {
    if (only.length && !only.includes(s.id)) continue;
    console.log(`${s.label} (${s.id})`);
    fs.mkdirSync(path.join(OUT, s.id), { recursive: true });
    const byCategory = {};
    s.products.forEach(p => (byCategory[p[3]] = byCategory[p[3]] || []).push(p));
    for (const [category, items] of Object.entries(byCategory)) {
      const term = `${s.photo} ${category.toLowerCase()}`;
      const hits = await search(term, s.photo);
      if (!hits.length) { console.log(`  no photos for "${term}"`); continue; }
      items.forEach((p, i) => {
        const hit = hits[i % hits.length];
        const key = `${s.id}/${slug(p[0])}`;
        jobs.push({ key, url: hit.url, out: path.join(OUT, s.id, slug(p[0]) + '.jpg') });
        credits[key] = { product: p[0], term, title: hit.title, creator: hit.creator, licence: hit.licence, page: hit.page, source: hit.source };
      });
      console.log(`  ${category}: ${items.length} from ${hits.length} hits`);
    }
  }

  fs.writeFileSync(path.join(OUT, 'credits.json'), JSON.stringify(credits, null, 1));
  fs.writeFileSync(path.join(__dirname, '.shop-photo-jobs.json'), JSON.stringify(jobs));
  console.log(`\n${jobs.length} photos to fetch; handing over to Python to download and crop them`);
  const py = spawnSync('python', [path.join(__dirname, 'crop-shop-images.py'), path.join(__dirname, '.shop-photo-jobs.json')], { stdio: 'inherit' });
  if (py.status !== 0) process.exit(py.status || 1);

  // The map the presets read: only the photos that actually landed.
  const map = {};
  Object.keys(credits).sort().forEach(key => { if (fs.existsSync(path.join(OUT, key + '.jpg'))) map[key] = `assets/shops/${key}.jpg`; });
  const lines = Object.entries(map).map(([k, v]) => `  '${k}': '${v}',`).join('\n');
  fs.writeFileSync(path.join(ROOT, 'shop-photos.js'),
    '// Written by tools/fetch-shop-images.cjs — do not edit by hand.\n' +
    '// A photo for each shop preset product (shops.js), fetched from Openverse under licences that allow use and\n' +
    '// change, cropped square and kept in assets/shops/. Where a product is missing here, the preset draws its own\n' +
    '// tile instead. assets/shops/credits.json says where each one came from.\n' +
    `window.ShopPhotos = {\n${lines}\n};\n`);
  console.log(`shop-photos.js written: ${Object.keys(map).length} photos`);
})().catch(e => { console.error(e); process.exit(1); });
