// Shared Playwright launcher for the verify scripts.
// Uses CHROMIUM_EXECUTABLE when set; otherwise Playwright's own Chromium, or, if that build isn't downloaded,
// the newest Chromium already in the ms-playwright cache (so no download is needed to run the tests).
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE || 'playwright');

const BASE = process.env.CLONE_URL || 'http://127.0.0.1:4190/';

function cachedChromium() {
  const root = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  if (!fs.existsSync(root)) return undefined;
  const builds = fs.readdirSync(root).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => b.split('-')[1] - a.split('-')[1]);
  for (const b of builds) {
    const exe = path.join(root, b, 'chrome-win64', 'chrome.exe');
    if (fs.existsSync(exe)) return exe;
  }
  return undefined;
}

async function launch() {
  let executablePath = process.env.CHROMIUM_EXECUTABLE;
  if (!executablePath && !fs.existsSync(chromium.executablePath())) executablePath = cachedChromium();
  return chromium.launch({ executablePath });
}


// Opens the admin at a viewport and waits for the sidebar.
async function openAdmin(browser, width = 1920, height = 945) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE);
  await page.waitForSelector('#mainNav', { state: 'attached' });
  return { page, errors };
}

module.exports = { launch, openAdmin, BASE };
