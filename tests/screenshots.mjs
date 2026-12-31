// Captures iPhone screenshots of the live app and reports broken images.
import { chromium, devices } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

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
  // keep a copy of every museum photo so the app can be previewed offline (SAVE_IMG=dir)
  if (process.env.SAVE_IMG) page.on('response', async (r) => {
    const u = new URL(r.url());
    if (u.hostname !== 'pollackmuseum.com' || !/\.(jpe?g|png|webp)$/i.test(u.pathname) || r.status() !== 200) return;
    try { const f = process.env.SAVE_IMG + u.pathname; mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, await r.body()); } catch {}
  });
  const views = [
    ['home', '', 0], ['home-2', '', 900], ['home-3', '', 1800],
    ['collection', '#/collection', 0], ['album-baranger', '#/album/252', 0], ['album-am', '#/album/1', 0],
    ['baranger', '#/baranger', 0], ['baranger-2', '#/baranger', 700], ['baranger-themes', '#/baranger?view=themes', 700],
    ['search', '#/search?q=coca', 0], ['story', '#/story', 0],
    ['play', '#/play', 0], ['play-2', '#/play', 800], ['quiz-year', '#/play/year', 0], ['quiz-brand', '#/play/brand', 0],
  ];
  // the launch intro plays once per session
  await page.goto(BASE, { waitUntil: 'load' }).catch(() => {});
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${scheme}-intro.png` });
  await page.waitForTimeout(3000);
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
  // the Baranger Theater and Wander feeds
  for (const [name, hash, sel] of [['theater', '#/baranger', '#theater'], ['wander', '#/play', '#openWander']]) {
    await page.goto(BASE + hash, { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(1500);
    await page.click(sel).catch(() => {});
    await page.waitForTimeout(3500);
    await page.screenshot({ path: `${OUT}/${scheme}-${name}.png` });
  }
  // answer a quiz round
  await page.goto(BASE + '#/play/year', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(2000);
  await page.click('.q-opt >> nth=1').catch(() => {});
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/${scheme}-quiz-answer.png` });
  report.push(`[${scheme}] failed requests:\n  ` + [...failed].slice(0, 30).join('\n  '));
  await ctx.close();
}
// the desktop layout
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  page.on('pageerror', (e) => report.push(`[desktop] pageerror ${e}`));
  const views = [['home', '', 0], ['home-2', '', 1000], ['explore', '#/explore', 0], ['baranger', '#/baranger', 0], ['play', '#/play', 0], ['about', '#/about', 0]];
  for (const [name, hash, y] of views) {
    await page.goto(`${BASE}?nointro${hash}`, { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(1200);
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/desktop-${name}.png` });
  }
  await page.goto(`${BASE}?nointro#/baranger`, { waitUntil: 'networkidle' }).catch(() => {});
  await page.click('.bx-card >> nth=5').catch(() => {});
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${OUT}/desktop-piece.png` });
}
await browser.close();
writeFileSync(`${OUT}/report.txt`, report.join('\n'));
console.log(report.join('\n'));
