// Writes the launch intro into index.html from brand.js, and with `--images`
// renders the iOS splash screens from the intro's first frame so launch is seamless.
// Usage: node scripts/build-brand.mjs [--images]   (images need Playwright + a server on :8080)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { introMarkup } from '../brand.js';

const html = new URL('../index.html', import.meta.url);
let s = readFileSync(html, 'utf8');
s = s.replace(/<!--intro-->[\s\S]*?<!--\/intro-->/, `<!--intro-->\n${introMarkup()}\n<!--/intro-->`);
writeFileSync(html, s);
console.log('intro written to index.html');

if (process.argv.includes('--images')) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const dir = new URL('../splash/', import.meta.url);
  for (const f of readdirSync(dir)) {
    const m = f.match(/splash-(\d+)x(\d+)\.png/);
    if (!m) continue;
    const [w, h] = [Number(m[1]), Number(m[2])];
    const dpr = w >= 1100 && w < 1400 && h / w > 2 ? 3 : 2;
    const page = await browser.newPage({ viewport: { width: Math.round(w / dpr), height: Math.round(h / dpr) }, deviceScaleFactor: dpr });
    await page.goto('http://localhost:8080/?splash', { waitUntil: 'networkidle' });
    await page.screenshot({ path: new URL(f, dir).pathname });
    await page.close();
    console.log('splash', f);
  }
  await browser.close();
}
