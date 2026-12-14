/* Pollack Advertising Museum brand: the MAP seal (sunburst, ring, monogram),
   used by the launch intro, the home header, the footer and the splash screens.
   scripts/build-brand.mjs writes the intro markup into index.html from this file. */

// rays: alternating long and short spokes, like the deco sunburst on the app icon
function rays(n = 56, r0 = 66, long = 97, short = 86) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r1 = i % 2 ? short : long;
    const f = (v) => (100 + v).toFixed(2);
    out += `<line style="--i:${i}" x1="${f(Math.cos(a) * r0)}" y1="${f(Math.sin(a) * r0)}" x2="${f(Math.cos(a) * r1)}" y2="${f(Math.sin(a) * r1)}"/>`;
  }
  return out;
}

export function seal({ id = 'seal', withRays = true, cls = '' } = {}) {
  return `<svg class="seal ${cls}" viewBox="0 0 200 200" aria-hidden="true">
  <defs>
    <linearGradient id="${id}-g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff1c9"/><stop offset=".38" stop-color="#f1cf86"/><stop offset=".62" stop-color="#d6a24b"/><stop offset="1" stop-color="#f6dc9b"/>
    </linearGradient>
  </defs>
  ${withRays ? `<g class="rays" stroke="url(#${id}-g)">${rays()}</g>` : ''}
  <circle class="sring" cx="100" cy="100" r="58" fill="none" stroke="url(#${id}-g)" stroke-width="3.2" pathLength="100"/>
  <circle class="sring2" cx="100" cy="100" r="52.5" fill="none" stroke="url(#${id}-g)" stroke-width=".8" opacity=".7" pathLength="100"/>
  <text class="mono" x="100" y="116.5" text-anchor="middle" fill="url(#${id}-g)">MAP</text>
</svg>`;
}

export const WORDMARK = 'Pollack Advertising Museum';

// the launch intro shown on cold start (static copy lives in index.html)
export function introMarkup() {
  return `<div id="intro" class="intro" aria-hidden="true">
  <div class="in-glow"></div>
  <div class="in-mark">${seal({ id: 'in' })}</div>
  <div class="in-word"><b>Pollack Advertising Museum</b><span>Guinness World Record Collection</span></div>
</div>`;
}
