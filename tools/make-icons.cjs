// Makes the clone's icons from Shopify's own bag glyph (the user asked for that logo, 2026-11-29;
// DESIGN.md "App icon"). Run from the repo root with the clone served:
//   python tools/serve.py && node tools/make-icons.cjs
//
// Two sets, because the two places want opposite things:
// - Home Screen (assets/icon-180/192/256/512.png): iOS composites nothing, so these are the bag on a white
//   tile. 180 is the apple-touch-icon, 192 and 512 the manifest, 256 the icon OneSignal puts on a push.
// - Browser tab (assets/favicon-32/64.png): transparent, so the bag sits on whatever colour the tab is --
//   a white square looks like a sticker on a dark theme. assets/favicon.svg is the glyph itself and is what
//   a modern browser actually uses; the PNGs are the fallback.
const fs = require('node:fs');
const path = require('node:path');
const { launch } = require('./browser.cjs');

const GLYPH = 'https://shopify-assets.shopifycdn.com/shopifycloud/web/assets/v1/vite/client/en/assets/shopify-glyph-color-2026-65613845c170.svg';
const OUT = path.join(__dirname, '..', 'assets');
const show = f => console.log(`assets/${f}  ${Math.round(fs.statSync(path.join(OUT, f)).size / 1024)} KB`);

(async () => {
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });

  // The bag fills 80% of the tile. Live's own favicon leaves about that much air around it, and at 62% the
  // Home Screen icon read as a small logo adrift on a card.
  const draw = (bg, pct) => `<style>html,body{margin:0;height:100%}
    body{display:grid;place-items:center;background:${bg}}
    img{width:${pct}%;height:${pct}%;object-fit:contain}</style><img src="${GLYPH}" />`;

  for (const [markup, sizes, name, clear] of [
    [draw('#fff', 80), [512, 256, 192, 180], s => `icon-${s}.png`, false],
    [draw('transparent', 92), [64, 32], s => `favicon-${s}.png`, true],
  ]) {
    await page.setContent(markup);
    await page.waitForSelector('img');
    await page.waitForFunction(() => { const i = document.querySelector('img'); return i.complete && i.naturalWidth > 0; });
    for (const size of sizes) {
      await page.setViewportSize({ width: size, height: size });
      await page.screenshot({ path: path.join(OUT, name(size)), omitBackground: clear });
      show(name(size));
    }
  }

  await browser.close();
  // The SVG goes down as it is: sharp at any size and transparent already.
  const svg = await fetch(GLYPH).then(r => r.text());
  fs.writeFileSync(path.join(OUT, 'favicon.svg'), svg);
  show('favicon.svg');
})().catch(e => { console.error(e); process.exit(1); });
