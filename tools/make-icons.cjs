// Makes the home-screen icons from the same glyph the sidebar uses (the user asked for that icon, 2026-11-29;
// DESIGN.md "App icon"). Run from the repo root with the clone served:
//   python tools/serve.py && node tools/make-icons.cjs
// It writes assets/icon-180.png (apple-touch-icon), icon-192.png and icon-512.png (the manifest), and
// icon-256.png (the notification icon OneSignal shows).
const fs = require('node:fs');
const path = require('node:path');
const { launch } = require('./browser.cjs');

const GLYPH = 'https://shopify-assets.shopifycdn.com/shopifycloud/web/assets/v1/vite/client/en/assets/shopify-glyph-color-2026-65613845c170.svg';
const OUT = path.join(__dirname, '..', 'assets');

(async () => {
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  // A white tile with the glyph at 62% of it, which is roughly how iOS composes an app icon.
  await page.setContent(`<style>html,body{margin:0;height:100%}
    body{display:grid;place-items:center;background:#fff}
    img{width:62%;height:62%;object-fit:contain}</style><img src="${GLYPH}" />`);
  await page.waitForSelector('img');
  await page.waitForFunction(() => { const i = document.querySelector('img'); return i.complete && i.naturalWidth > 0; });
  for (const size of [512, 256, 192, 180]) {   // 256 is the size OneSignal wants for a notification icon
    await page.setViewportSize({ width: size, height: size });
    await page.screenshot({ path: path.join(OUT, `icon-${size}.png`), omitBackground: false });
    console.log(`assets/icon-${size}.png  ${Math.round(fs.statSync(path.join(OUT, `icon-${size}.png`)).size / 1024)} KB`);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
