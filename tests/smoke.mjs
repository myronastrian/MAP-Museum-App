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
await page.click('#shareApp');
await page.waitForSelector('.share-sheet #shareText');
const sms = await page.getAttribute('#shareText', 'href');
if (!/^sms:&body=.*https?%3A%2F%2F/.test(sms)) errors.push(`bad text-a-friend link: ${sms}`);
await page.click('.sheet-backdrop');
console.log('ok share the app');
await page.click('[data-tour] >> nth=0');
await page.waitForSelector('.feed.is-tour .fd-slide img', { state: 'attached' });
console.log('ok guided tour');
await page.goBack();
await page.waitForFunction(() => !document.querySelector('.feed'));
await check('#/explore', '.colls .coll');
await page.click('.colls .coll >> nth=1');
await page.waitForSelector('.cover h1');
await page.click('.brand >> nth=0');
await page.waitForSelector('.cover h1');
await page.click('.wall a >> nth=0');
await page.waitForSelector('.piece-head h1');
console.log('ok piece page');
await check('#/explore?q=coca', '#results');
await check('#/saved', '.largetitle');
await check('#/about', '.prose');
await check('#/baranger', '.bx-title');
await page.waitForTimeout(500);
const models = Number(await page.textContent('.bx-ringnum b'));
console.log('Baranger models parsed:', models);
if (process.env.CI && !(models >= 50)) errors.push(`only ${models} Baranger models parsed`);

await page.click('#theater');
await page.waitForSelector('.feed .fd-slide img', { state: 'attached' });
console.log('ok Baranger Theater');
await page.goBack();
await page.waitForFunction(() => !document.querySelector('.feed'));
await check('#/play', '.theater-card');
await page.click('#openWander');
await page.waitForSelector('.feed.skin-wander .fd-slide');
console.log('ok Wander');
await check('#/play/year', '.q-opt');
await page.click('.q-opt >> nth=0');
await page.waitForSelector('#nextBtn');
console.log('ok Guess the Year');
await check('#/play/brand', '.q-opt');
console.log('ok Name That Brand');

const manifest = await (await page.request.get(BASE + 'manifest.webmanifest')).json();
if (manifest.display !== 'standalone') errors.push('manifest display is not standalone');
const sw = await page.request.get(BASE + 'sw.js');
if (!sw.ok()) errors.push('sw.js missing');

// desktop: top navigation, shelf arrows, keyboard search and the viewer's buttons
const wide = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
wide.on('pageerror', (e) => errors.push(`desktop: ${e}`));
await wide.goto(BASE + '?nointro');
await wide.waitForSelector('.nav-brand .seal');
await wide.click('.shelf-btn.next >> nth=0');
await wide.waitForFunction(() => document.querySelector('.shelf').scrollLeft > 100);
await wide.keyboard.press('/');
await wide.waitForFunction(() => document.activeElement?.id === 'q');
await wide.goto(BASE + '?nointro#/album/252');
await wide.waitForSelector('.bx-card');
await wide.click('.bx-card >> nth=0');
await wide.waitForSelector('.p-piece .piece-head h1');
await wide.click('#stage');
await wide.click('.lightbox .side-btn:not([disabled]) >> nth=-1');
await wide.keyboard.press('Escape');
await wide.waitForFunction(() => document.querySelector('#lightbox').hidden);
if (await wide.evaluate(() => document.documentElement.scrollWidth > innerWidth)) errors.push('desktop page scrolls sideways');
if (await page.isVisible('.nav-tools')) errors.push('desktop navigation is showing on iPhone');
console.log('ok desktop');

await browser.close();
if (errors.length) {
  console.error('Errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('Smoke test passed');
