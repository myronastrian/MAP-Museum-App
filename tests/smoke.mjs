// Smoke test: loads every main screen on an emulated iPhone and fails on JS errors.
// Usage: serve the repo on :8080, then `npm test`.
import { chromium, devices } from 'playwright';

const BASE = process.env.APP_URL || 'http://localhost:8080/';
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['iPhone 15 Pro'] });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

const check = async (hash, selector) => {
  await page.goto(BASE + hash);
  await page.waitForSelector(selector, { timeout: 15000 });
  console.log('ok', hash || '/');
};

await check('', '.hero h1');
await check('#/collection', '.cats .cat');
await page.click('.cats .cat >> nth=0');
await page.waitForSelector('.large-title');
await check('#/search?q=coca', '#results');
await check('#/saved', '.large-title');
await check('#/story', '.prose');
await check('#/baranger', '.bx-title');
await page.waitForTimeout(500);
const models = Number(await page.textContent('.bx-ringnum b'));
console.log('Baranger models parsed:', models);
if (process.env.CI && !(models >= 50)) errors.push(`only ${models} Baranger models parsed`);

const manifest = await (await page.request.get(BASE + 'manifest.webmanifest')).json();
if (manifest.display !== 'standalone') errors.push('manifest display is not standalone');
const sw = await page.request.get(BASE + 'sw.js');
if (!sw.ok()) errors.push('sw.js missing');

await browser.close();
if (errors.length) {
  console.error('Errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('Smoke test passed');
