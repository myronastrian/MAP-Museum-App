// Captures iPhone screenshots of the live app and reports broken images.
import { chromium, devices } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = process.env.APP_URL || 'https://myronastrian.github.io/MAP-Museum-App/';
const OUT = process.env.OUT || 'shots';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const report = [];
for (const scheme of ['light', 'dark']) {
  const ctx = await browser.newContext({ ...devices['iPhone 15 Pro'], colorScheme: scheme });
  const page = await ctx.newPage();
  const failed = new Set();
  page.on('requestfailed', (r) => failed.add(r.url() + ' ' + (r.failure()?.errorText || '')));
  page.on('response', (r) => { if (r.status() >= 400) failed.add(r.url() + ' ' + r.status()); });
  page.on('pageerror', (e) => report.push(`[${scheme}] pageerror ${e}`));
  const views = [
    ['home', '', 0], ['home-2', '', 900], ['home-3', '', 1800],
    ['collection', '#/collection', 0], ['album-baranger', '#/album/252', 0], ['album-am', '#/album/1', 0],
    ['baranger', '#/baranger', 0], ['baranger-2', '#/baranger', 700], ['baranger-themes', '#/baranger?view=themes', 700],
    ['search', '#/search?q=coca', 0], ['story', '#/story', 0],
  ];
  for (const [name, hash, y] of views) {
    await page.goto(BASE + hash, { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(1500);
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(1200);
    const imgs = await page.evaluate(() => {
      const all = [...document.images];
      return { total: all.length, broken: all.filter((i) => i.complete && !i.naturalWidth).map((i) => i.currentSrc || i.src).slice(0, 5) };
    });
    report.push(`[${scheme}] ${name}: ${imgs.total} imgs, ${imgs.broken.length} broken ${imgs.broken.join(' ')}`);
    await page.screenshot({ path: `${OUT}/${scheme}-${name}.png` });
  }
  // open the viewer
  await page.goto(BASE + '#/album/252', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(1500);
  await page.click('#grid button >> nth=0').catch(() => {});
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/${scheme}-viewer.png` });
  report.push(`[${scheme}] failed requests:\n  ` + [...failed].slice(0, 30).join('\n  '));
  await ctx.close();
}
await browser.close();
writeFileSync(`${OUT}/report.txt`, report.join('\n'));
console.log(report.join('\n'));
