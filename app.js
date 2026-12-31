/* Pollack Advertising Museum — app */
import { renderBaranger, parseBaranger, themeOf } from './baranger.js';
import { openFeed, closeFeed, feedOpen } from './feed.js';
import { renderPlay } from './play.js';
import { seal } from './brand.js';
import { STORIES, TOURS, storyFor } from './stories.js';
import { canSpeak, speak, stop as stopSpeech, speakingLabel, spokenDims } from './guide.js';
import { wide, mouse, tap, arrow, shelfArrows, bindKeys } from './desktop.js';

const M = window.MUSEUM;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const decode = (s) => String(s ?? '').replace(/&(#\d+|#x[0-9a-f]+|amp|lt|gt|quot|apos);/gi, (m, e) => {
  const k = e.toLowerCase();
  if (k[0] === '#') return String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : Number(k.slice(1)));
  return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[k];
});
const fmt = (n) => Number(n).toLocaleString('en-US');
const isStandalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- icons ---------- */
const I = {
  chev: '<svg class="chev" viewBox="0 0 8 13"><path d="m1.5 1.5 5 5-5 5"/></svg>',
  back: '<svg viewBox="0 0 12 21"><path d="M10 2 2 10.5 10 19"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.3-9.4C1.4 8 3.6 4.5 7.2 4.5c2 0 3.4 1.1 4.8 2.8 1.4-1.7 2.8-2.8 4.8-2.8 3.6 0 5.8 3.5 4.5 7.1C19.5 16.4 12 21 12 21z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 2.5 7.5 7l1.4 1.4L11 6.3V15h2V6.3l2.1 2.1L16.5 7zM5 10v10.5A1.5 1.5 0 0 0 6.5 22h11a1.5 1.5 0 0 0 1.5-1.5V10h-4v2h2v8H7v-8h2v-2z"/></svg>',
  sms: '<svg viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.6 3.4 6.1-.2 1.4-.9 2.7-1.9 3.6 2.1 0 3.9-.8 5.2-1.9 1 .2 2.1.3 3.3.3 5.5 0 10-3.6 10-8s-4.5-8-10-8z"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.6-3.6a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0zM8.5 19.5a4 4 0 0 1-2.8-6.8l2.4-2.4a1 1 0 1 1 1.4 1.4l-2.4 2.4a2 2 0 0 0 2.8 2.8l2.4-2.4a1 1 0 1 1 1.4 1.4l-2.4 2.4a4 4 0 0 1-2.8 1.2zm6.4-5.4a1 1 0 0 1-.7-1.7l2.4-2.4a2 2 0 0 0-2.8-2.8l-2.4 2.4a1 1 0 1 1-1.4-1.4l2.4-2.4a4 4 0 0 1 5.6 5.6l-2.4 2.4a1 1 0 0 1-.7.3z"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M17 3l4 4-4 4V8h-2.6l-3 3.4-1.3-1.5L13.5 6H17zM3 6h4.5l9 10H17v-3l4 4-4 4v-3h-1.4l-9-10H3zm0 10h3.6l2-2.3 1.4 1.5L7.4 18H3z"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M11 3h2v10.2l3.6-3.6L18 11l-6 6-6-6 1.4-1.4 3.6 3.6zM4 19h16v2H4z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m9 16.2-4.2-4.2-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>',
  trophy: '<svg viewBox="0 0 24 24"><path d="M7 3h10v2h4v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V17h3v2H8v-2h3v-2.1A5 5 0 0 1 7.4 12H7a4 4 0 0 1-4-4V5h4zm10 4v3a2 2 0 0 0 2-2V7zM5 7v1a2 2 0 0 0 2 2V7z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.5A2.5 2.5 0 1 0 12 11.5 2.5 2.5 0 0 0 12 6.5z"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><path d="M7 2h2v2h6V2h2v2h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3zm-2 8v9h14v-9z"/></svg>',
  info: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1 8v7h2v-7zm1-4a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 12 6z"/></svg>',
  expand: '<svg viewBox="0 0 24 24"><path d="M4 4h6v2H7.4l4 4L10 11.4l-4-4V10H4zm16 0v6h-2V7.4l-4 4-1.4-1.4 4-4H14V4zM4 20v-6h2v2.6l4-4 1.4 1.4-4 4H10v2zm16 0h-6v-2h2.6l-4-4 1.4-1.4 4 4V14h2z"/></svg>',
  plusbox: '<svg viewBox="0 0 24 24"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm6 4v4H7v2h4v4h2v-4h4v-2h-4V7z"/></svg>',
  search: '<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 2 2.9 6.9 7.1.6-5.4 4.7 1.6 7.3L12 17.7 5.8 21.5l1.6-7.3L2 9.5l7.1-.6z"/></svg>',
  gem: '<svg viewBox="0 0 24 24"><path d="M7 3h10l4 5.5L12 21 3 8.5zm1.1 2L5.9 8h3.3l1.4-3zm5.3 0 1.4 3h3.3l-2.2-3zm-2.4.4L9.6 8h4.8zM5.8 10l5 6.9L9.2 10zm5.4 0 .8 6.5.8-6.5zm3.6 0-1.6 6.9 5-6.9z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.1v13.8a.6.6 0 0 0 .9.5l10.8-6.9a.6.6 0 0 0 0-1L8.9 4.6a.6.6 0 0 0-.9.5z"/></svg>',
  headphones: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-9 9v6.5A2.5 2.5 0 0 0 5.5 21H8v-8H5v-1a7 7 0 0 1 14 0v1h-3v8h2.5a2.5 2.5 0 0 0 2.5-2.5V12a9 9 0 0 0-9-9z"/></svg>',
  route: '<svg viewBox="0 0 24 24"><path d="M6 3a3 3 0 0 1 1 5.8V13a3 3 0 0 0 3 3h4a5 5 0 0 1 5 5h-2a3 3 0 0 0-3-3h-4a5 5 0 0 1-5-5V8.8A3 3 0 0 1 6 3zm12 0a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/></svg>',
  theater: '<svg viewBox="0 0 24 24"><path d="M2 3h20v2c-2.5 0-3.5 2-3.5 6.5S20 19 22 21h-7c1-2 1.5-5 1.5-8S16 6 12 5c-4 1-4.5 5-4.5 8S8 19 9 21H2c2-2 3.5-5 3.5-9.5S4.5 5 2 5z"/></svg>',
};

/* ---------- toast ---------- */
let toastTimer;
function toast(msg, ms = 2200, onTap = null) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  t.classList.toggle('tappable', !!onTap);
  t.onclick = onTap;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.remove('show', 'tappable'); t.onclick = null; }, ms);
}

/* ---------- data ---------- */
const FALLBACK_TREE = {
  base: 'https://pollackmuseum.com/photos/', total: 7377, offline: true, roots: [252, 1, 165, 159],
  albums: {
    252: { n: 'Baranger', t: 148, i: 148, c: [], th: '_data/i/upload/2025/06/10/20250610112348-07c3e575-th.jpg' },
    1: { n: 'Miscellaneous-A-M', t: 4425, i: 0, c: [], th: '_data/i/galleries/Miscellaneous-A-M/E/Early-Times/Early-Times-Bourbon-12-x-13.5-x-6-th.jpg' },
    165: { n: 'Miscellaneous-N-Z', t: 2383, i: 0, c: [], th: '_data/i/galleries/Miscellaneous-N-Z/T/Triumph/Triumph-50-x-16-x-7-th.jpg' },
    159: { n: 'Slot-Machine', t: 421, i: 319, c: [], th: '_data/i/upload/2025/06/10/20250610132226-43243a5c-th.jpg' },
  },
};
let tree = null;
const albumCache = new Map();
let searchIndex = null;

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.status);
  return res.json();
}
async function loadTree() {
  if (tree) return tree;
  try { tree = await getJSON('data/tree.json'); } catch { tree = FALLBACK_TREE; }
  for (const a of Object.values(tree.albums)) a.n = decode(a.n);
  return tree;
}
async function loadAlbum(id) {
  id = Number(id);
  if (albumCache.has(id)) return albumCache.get(id);
  const imgs = await getJSON(`data/albums/${id}.json`);
  imgs.forEach((im) => { im.a = id; im.t = decode(im.t); });
  albumCache.set(id, imgs);
  return imgs;
}
async function loadSearch() {
  if (searchIndex) return searchIndex;
  const raw = await getJSON('data/search.json');
  searchIndex = raw.map(([id, t, a, sq]) => { t = decode(t); return { id, t, a, sq, k: norm(t) }; });
  return searchIndex;
}
const base = () => tree?.base || FALLBACK_TREE.base;
const src = (p) => (!p ? '' : /^https?:/.test(p) ? p : base() + p);
const museumImg = (f) => M.img + f;
const pieceUrl = (im) => `${base()}picture.php?/${im.id}/category/${im.a}`;
// a link into this app (what Share sends), without ?source=homescreen and other launch flags
const appHome = location.hostname.endsWith('.github.io') ? M.app : location.origin + location.pathname;
const appLink = (hash = location.hash) => `${appHome}${hash && hash !== '#' ? hash : ''}`;
const pieceLink = (im) => appLink(`#/piece/${im.a}/${im.id}`);
const coverOf = (a) => src(a?.cv || a?.th);
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/* ---------- names ---------- */
const ROOT_NAMES = { Baranger: 'Baranger Motions', 'Miscellaneous-A-M': 'Brands A–M', 'Miscellaneous-N-Z': 'Brands N–Z', 'Slot-Machine': 'Slot Machines' };
const ROOT_BLURBS = {
  Baranger: 'Animated jewelry-store window displays, 1937–1959',
  'Miscellaneous-A-M': 'Advertising statues, signs and figures',
  'Miscellaneous-N-Z': 'Advertising statues, signs and figures',
  'Slot-Machine': 'Vintage slot machines and trade stimulators',
};
function prettyName(n) {
  let s = decode(n || '');
  if (ROOT_NAMES[s]) return ROOT_NAMES[s];
  if (!/\s/.test(s)) s = s.replace(/(?<=[a-z])-(?=[a-z])/gi, ' ');
  return s.replace(/\s+/g, ' ').trim();
}
// "A", "Ba-Bi", "X-Y-Z": alphabetical folders in the gallery, not real brands
const isLetterNode = (a) => a && a.c.length > 0 && /^[A-Z][a-z]?(-[A-Z][a-z]?)*$/.test(a.n);
function parseTitle(raw) {
  const t = decode(raw);
  const b = /\bM[\s-]*\d/.test(t) ? parseBaranger(t) : null;
  if (b && (b.year || b.model)) return { name: b.name, dims: '', model: b.model, year: b.year, part: b.part };
  let s = t.replace(/\.(jpe?g|png|gif)$/i, '');
  if (!/\s/.test(s)) s = s.replace(/--+/g, ' – ').replace(/[-_]+/g, ' ');
  // gallery leftovers: "Johnnie Walker (2)", "Bostonians Boys (3) 11 x 17 x 10", "copy"
  s = s.replace(/\s*\(\d{1,2}\)\s*/g, ' ').replace(/\s+copy$/i, '');
  s = s.replace(/\s+/g, ' ').trim();
  let dims = '', year = null;
  const m = s.match(/\s*(\d*\.?\d+)\s*[x×]\s*(\d*\.?\d+)(?:\s*[x×]\s*(\d*\.?\d+))?\s*(?:in\.?|"|inches)?\s*$/i);
  const lead0 = (n) => (n[0] === '.' ? `0${n}` : n);
  if (m && m.index > 0) { dims = [m[1], m[2], m[3]].filter(Boolean).map(lead0).join(' × ') + ' in'; s = s.slice(0, m.index).trim(); }
  const y = s.match(/\b(18[5-9]\d|19\d\d)s?\b/);
  if (y) year = Number(y[1]);
  s = s.replace(/[\s,]+$/, '');
  return { name: s || t, dims, year };
}
function albumPath(id) {
  const out = [];
  let cur = Number(id);
  while (cur && tree.albums[cur]) { out.unshift({ id: cur, ...tree.albums[cur] }); cur = tree.albums[cur].p; }
  return out;
}
// nearest meaningful parent label for a piece (its brand)
function brandOf(albumId) {
  const path = albumPath(albumId).filter((a) => a.p && !isLetterNode(a));
  return path.length ? path[path.length - 1] : albumPath(albumId)[0];
}
const rootOf = (id) => albumPath(id)[0];
const baraRoot = () => tree.roots.find((id) => /baranger/i.test(tree.albums[id].n));
const brandRoots = () => tree.roots.filter((id) => /misc/i.test(tree.albums[id].n));
let brandCache = null;
function allBrands() {
  if (brandCache) return brandCache;
  const out = [];
  const walk = (id) => {
    const a = tree.albums[id];
    if (!a) return;
    if (isLetterNode(a) || !a.p) { a.c.forEach(walk); if (a.i > 0 && a.p && !isLetterNode(a)) out.push({ id, ...a }); return; }
    out.push({ id, ...a });
  };
  brandRoots().forEach(walk);
  brandCache = out.filter((b) => b.t > 0).sort((x, y) => prettyName(x.n).localeCompare(prettyName(y.n)));
  return brandCache;
}

/* ---------- saved & offline ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
let saved = store.get('map.saved', []);
const isSaved = (id) => saved.some((s) => s.id === id);
// saved pieces keep their photos in a cache the rolling photo cache never trims, so they really work offline
const photoUrls = (im) => [...new Set([im.sq, im.sm, im.xl].filter(Boolean).map((p) => src(p)))];
async function keepPhotos(urls, onEach) {
  if (!('caches' in window)) return;
  const cache = await caches.open('map-offline');
  for (const u of urls) {
    try { if (!(await cache.match(u))) await cache.put(u, await fetch(u, { mode: 'no-cors' })); } catch {}
    onEach?.();
  }
}
async function dropPhotos(urls) {
  if (!('caches' in window)) return;
  const cache = await caches.open('map-offline');
  await Promise.all(urls.map((u) => cache.delete(u).catch(() => {})));
}
const askPersist = () => navigator.storage?.persist?.().catch(() => {});
function toggleSaved(im) {
  if (isSaved(im.id)) {
    saved = saved.filter((s) => s.id !== im.id);
    toast('Removed from Saved');
    dropPhotos(photoUrls(im));
  } else {
    saved.unshift({ id: im.id, t: im.t, sq: im.sq, sm: im.sm, xl: im.xl, a: im.a, at: Date.now() });
    toast('Saved');
    askPersist();
    keepPhotos(photoUrls(im));
  }
  store.set('map.saved', saved);
  return isSaved(im.id);
}
/* passport: everything you look at gets a stamp */
const seen = new Set(store.get('map.seen', []));
const seenModels = new Set(store.get('map.seenModels', []));
const seenBrands = new Set(store.get('map.seenBrands', []));
let seenTimer = null;
let recent = store.get('map.recent', []);
function markSeen(im) {
  if (!im || im.local || im.id == null) return;
  seen.add(im.id);
  if (im.a && (im.sm || im.sq || im.xl)) {
    recent = [{ id: im.id, t: im.t, sq: im.sq, sm: im.sm, xl: im.xl, a: im.a }, ...recent.filter((r) => r.id !== im.id)].slice(0, 24);
  }
  const t = parseTitle(im.t);
  if (t.model) seenModels.add(t.model);
  else if (im.a && tree?.albums[im.a]) { const b = brandOf(im.a); if (b) seenBrands.add(b.id); }
  clearTimeout(seenTimer);
  seenTimer = setTimeout(() => {
    store.set('map.seen', [...seen].slice(-20000));
    store.set('map.seenModels', [...seenModels]);
    store.set('map.seenBrands', [...seenBrands]);
    store.set('map.recent', recent);
  }, 400);
}
function passport() {
  const best = store.get('map.best', {});
  const topScore = Math.max(-1, ...Object.values(best));
  const p = { pieces: seen.size, models: seenModels.size, brands: seenBrands.size, saved: saved.length };
  p.badges = [
    { name: 'First steps', how: 'Discover 10 pieces', on: p.pieces >= 10, icon: I.star },
    { name: 'Explorer', how: 'Discover 250 pieces', on: p.pieces >= 250, icon: I.pin },
    { name: 'Brand hopper', how: 'Visit 25 brands', on: p.brands >= 25, icon: I.shuffle },
    { name: 'Opening night', how: 'See 25 Baranger motions', on: p.models >= 25, icon: I.gem },
    { name: 'Full house', how: 'See every Baranger motion', on: p.models >= 140, icon: I.trophy },
    { name: 'Quiz whiz', how: 'Score 8 or more in a game', on: topScore >= 8, icon: I.check },
    { name: 'Tour guide', how: 'Finish a guided tour', on: toursDone().length >= 1, icon: I.headphones },
    { name: 'Docent', how: 'Finish every guided tour', on: TOURS.every((t) => toursDone().includes(t.id)), icon: I.route },
  ];
  return p;
}
const isSeenModel = (m) => seenModels.has(m);
const toursDone = () => store.get('map.tours', []);

/* ---------- stories, audio guide, tours ---------- */
const storyOfAlbum = (id) => { const b = id && tree?.albums[id] ? brandOf(id) : null; return b ? storyFor(b.n) : null; };
let nameIndex = null;
const albumByName = (n) => {
  if (!nameIndex) { nameIndex = new Map(); for (const [id, a] of Object.entries(tree.albums)) if (!nameIndex.has(a.n)) nameIndex.set(a.n, Number(id)); }
  return nameIndex.get(n) || null;
};
// every piece in an album, including its sub-albums
async function piecesOf(id) {
  const a = tree.albums[id];
  if (!a) return [];
  const out = a.i > 0 ? await loadAlbum(id).catch(() => []) : [];
  for (const c of a.c || []) out.push(...await piecesOf(c));
  return out.filter((im) => im.xl || im.sm);
}
// Fisher–Yates: every order equally likely
function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
window.mapShuffle = shuffle;
function narration(im, { story = true } = {}) {
  const t = parseTitle(im.t);
  if (t.model) {
    return `${t.name}. Baranger motion ${t.model.replace(/-/g, ' ')}${t.year ? `, from ${t.year}` : ''}. One of the ${M.baranger.designsMade} animated window displays Baranger Studios of South Pasadena designed between 1937 and 1959 and rented to jewelers. A small motor inside sets the figures moving in a gentle loop.`;
  }
  const brand = prettyName(brandOf(im.a)?.n || '');
  const parts = [`${t.name}.`];
  if (brand && !norm(t.name).includes(norm(brand))) parts.push(`From ${brand}.`);
  if (t.year) parts.push(`From around ${t.year}.`);
  if (t.dims) parts.push(`It measures ${spokenDims(t.dims)}.`);
  const st = story && storyOfAlbum(im.a);
  if (st) parts.push(st.body);
  return parts.join(' ');
}
// a Listen button that toggles the audio guide for one piece of text
function bindListen(btn, getText, label) {
  if (!btn) return;
  const paint = (on) => { btn.classList.toggle('on', on); btn.innerHTML = `${I.headphones} ${on ? 'Stop' : btn.dataset.label || 'Listen'}`; };
  paint(speakingLabel() === label);
  btn.addEventListener('click', () => {
    haptic();
    if (speakingLabel() === label) { stopSpeech(); return; }
    if (speak(getText(), { label, onend: () => { if (btn.isConnected) paint(false); } })) paint(true);
  });
}
function storyCard(st, brandName) {
  return `<section class="story rv-me">
    <div class="kicker">The story</div>
    <h2>${esc(st.line)}</h2>
    <p>${esc(st.body)}</p>
    <dl class="st-facts"><div><dt>Icon</dt><dd>${esc(st.mascot)}</dd></div><div><dt>Home</dt><dd>${esc(st.home)}</dd></div>${st.since ? `<div><dt>Since</dt><dd>${st.since}</dd></div>` : ''}</dl>
    ${canSpeak ? `<button class="pill ghost listen" id="listenStory" data-label="Listen to the story">${I.headphones} Listen to the story</button>` : ''}
  </section>`;
}
function tourInfo(t) {
  if (t.root) {
    const id = tree.roots.find((r) => t.root.test(tree.albums[r].n));
    return id ? { ids: [id], cover: coverOf(tree.albums[id]), stops: Math.min(16, tree.albums[id].t) } : null;
  }
  const ids = t.brands.map(albumByName).filter((id) => id && tree.albums[id].t > 0);
  return ids.length >= 3 ? { ids, cover: coverOf(tree.albums[ids[0]]), stops: ids.length * 2 } : null;
}
async function openTour(id, listen = canSpeak) {
  const t = TOURS.find((x) => x.id === id);
  const info = t && tourInfo(t);
  if (!info) return;
  let items = [];
  if (t.root) items = shuffle(await piecesOf(info.ids[0])).slice(0, 16);
  else for (const aid of info.ids) items.push(...shuffle(await piecesOf(aid)).slice(0, 2));
  if (!items.length) { toast(navigator.onLine ? 'The tour could not be loaded' : 'Connect once to take this tour'); return; }
  const firstOfBrand = (im, i) => { const b = brandOf(im.a)?.id; return items.findIndex((x) => brandOf(x.a)?.id === b) === i; };
  openFeed({
    skin: 'wander', tour: true, items, title: t.name, listen,
    narrate: (im, i) => `${i === 0 ? `${t.intro} ` : ''}Stop ${i + 1}. ${narration(im, { story: firstOfBrand(im, i) })}${i === items.length - 1 ? ' That’s the end of the tour. Thanks for visiting.' : ''}`,
    onLast: () => {
      const done = toursDone();
      if (!done.includes(t.id)) { store.set('map.tours', [...done, t.id]); setTimeout(() => toast(`Tour complete: ${t.name}`), 600); }
      $$(`[data-tour="${t.id}"]`).forEach((n) => n.classList.add('done'));
    },
  }, feedCtx());
}

let offlineAlbums = store.get('map.offline', {});
async function saveAlbumOffline(id, imgs, onProgress) {
  askPersist();
  const cache = await caches.open('map-offline');
  await cache.add(`data/albums/${id}.json`).catch(() => {});
  // the grid size and the full-screen size, so pieces look sharp offline too
  const queue = [...new Set(imgs.flatMap((im) => [im.sm || im.sq, im.xl]).filter(Boolean).map((p) => src(p)))];
  const total = queue.length;
  let done = 0;
  const worker = async () => {
    while (queue.length) {
      const u = queue.shift();
      try { if (!(await caches.match(u))) await cache.put(u, await fetch(u, { mode: 'no-cors' })); } catch {}
      onProgress(++done / total);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  offlineAlbums[id] = imgs.length;
  store.set('map.offline', offlineAlbums);
}
async function removeAlbumOffline(id) {
  let imgs = [];
  try { imgs = await loadAlbum(id); } catch {}
  const keep = new Set(saved.flatMap(photoUrls));
  await dropPhotos(imgs.flatMap(photoUrls).filter((u) => !keep.has(u)));
  await caches.open('map-offline').then((c) => c.delete(`data/albums/${id}.json`)).catch(() => {});
  delete offlineAlbums[id];
  store.set('map.offline', offlineAlbums);
}

/* ---------- photos that fail to load ---------- */
// pollackmuseum.com sometimes refuses a photo. Hide the broken-image glyph and its alt text,
// show the MAP seal instead, drop the bad copy from the photo cache and try once more.
document.addEventListener('error', (e) => {
  const el = e.target;
  if (!(el instanceof HTMLImageElement) || !el.currentSrc && !el.src) return;
  const u = el.currentSrc || el.src;
  el.classList.add('broken');
  el.closest('.ph')?.classList.add('failed');
  const purge = 'caches' in window ? caches.open('map-img').then((c) => c.delete(u)).catch(() => {}) : Promise.resolve();
  if (el.dataset.retried || !navigator.onLine || !/^https?:/.test(u)) return;
  el.dataset.retried = '1';
  purge.then(() => setTimeout(() => {
    if (!el.isConnected || (el.currentSrc || el.src) !== u) return;
    el.removeAttribute('src');
    el.src = u;
  }, 1200));
}, true);
document.addEventListener('load', (e) => {
  const el = e.target;
  if (el instanceof HTMLImageElement && el.classList.contains('broken')) { el.classList.remove('broken'); el.closest('.ph')?.classList.remove('failed'); }
}, true);

/* ---------- rendering helpers ---------- */
const img = (url, alt = '', eager = false) => (url ? `<img src="${esc(url)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : '');
const ph = (url, cls = '', alt = '', eager = false) => `<div class="ph ${cls}">${img(url, alt, eager)}</div>`;
function wireImages(root = view) {
  $$('img:not(.ok)', root).forEach((el) => {
    const done = () => el.classList.add('ok', 'loaded');
    if (el.complete && el.naturalWidth) done();
    else { el.addEventListener('load', done, { once: true }); el.addEventListener('error', () => el.classList.add('ok'), { once: true }); }
  });
}
function topbar({ title = '', back, right = '', over = false }) {
  return `<header class="topbar ${over ? 'over' : ''}"><div class="in">
    <div class="l">${back ? `<a class="backbtn" href="${back.href}" data-back>${I.back}<span>${esc(back.label)}</span></a>` : ''}</div>
    <div class="ttl">${esc(title)}</div>
    <div class="r">${right}</div>
  </div></header>`;
}
const pieceHref = (im) => `#/piece/${im.a}/${im.id}`;
function pieceCard(im, cls = '') {
  const { name, dims, year, model } = parseTitle(im.t);
  const sub = model ? `<em>${esc(model)}</em> ${year || ''}` : esc([year, dims].filter(Boolean).join(' · ') || prettyName(brandOf(im.a)?.n || ''));
  return `<a class="press ${cls}" href="${pieceHref(im)}">${ph(src(im.sm || im.sq), 'studio', name)}${isSaved(im.id) ? I.heart.replace('<svg', '<svg class="heart"') : ''}<div class="cap"><div class="t">${esc(name)}</div><div class="s">${sub}</div></div></a>`;
}
function emptyState(title, body, icon = I.star) {
  return `<div class="empty">${icon}<h3>${esc(title)}</h3><p>${esc(body)}</p></div>`;
}

/* ---------- Larger Text ---------- */
// iOS exposes the person's text size through the system body font; scale reading text with it
(function textSize() {
  if (!isIOS) return;
  const probe = document.createElement('span');
  probe.style.cssText = 'font: -apple-system-body; position: absolute; visibility: hidden';
  probe.textContent = 'x';
  document.body.append(probe);
  const px = parseFloat(getComputedStyle(probe).fontSize) || 17;
  probe.remove();
  const k = Math.min(1.4, Math.max(0.9, px / 17));
  document.documentElement.style.setProperty('--ts', k.toFixed(3));
})();

/* ---------- studio motion layer ---------- */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
// light haptic tick: iOS 18+ gives haptic feedback when a switch checkbox is toggled
const hapticEl = (() => {
  const l = document.createElement('label');
  l.setAttribute('aria-hidden', 'true');
  l.style.cssText = 'position:fixed;left:-100px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
  l.innerHTML = '<input type="checkbox" switch tabindex="-1">';
  document.body.append(l);
  return l;
})();
function haptic() {
  try { if (navigator.vibrate) navigator.vibrate(8); else if (isIOS) hapticEl.click(); } catch {}
}
window.mapHaptic = haptic;
// split a title into words that rise in one after another
function splitWords(el) {
  let i = 0;
  const walk = (node) => {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        if (!n.textContent.trim()) continue;
        const frag = document.createDocumentFragment();
        for (const part of parts) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(part); continue; }
          const w = document.createElement('span');
          w.className = 'w';
          w.style.setProperty('--i', i++);
          w.textContent = part;
          frag.append(w);
        }
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
    }
  };
  walk(el);
}
// count numbers up when they come into view
function countUp(el) {
  const to = Number(el.dataset.count);
  if (!to || reduceMotion) return;
  const dur = 1600, t0 = performance.now() + (parseFloat(getComputedStyle(el).getPropertyValue('--enter')) || 0) * 1000;
  el.textContent = '0';
  const step = (t) => {
    const p = Math.min(1, Math.max(0, (t - t0) / dur));
    el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 4))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
let revealIO = null;
function reveal(page, instant) {
  revealIO?.disconnect();
  $$('[data-count]', page).forEach((el) => (instant ? null : countUp(el)));
  if (instant || reduceMotion || !('IntersectionObserver' in window)) return;
  const sel = '.sec, .rv-me, .wall > *, .brands > *, .bx-grid > *, .bx-themes > *, .colls > *, .games > *, .badges > *, .list, .timeline .tl';
  const els = $$(sel, page).filter((el) => !el.closest('.hero') && !el.closest('#results'));
  els.forEach((el) => el.classList.add('rv'));
  $$('.shelf', page).forEach((sh) => [...sh.children].forEach((c, i) => { c.classList.add('rv-x'); c.style.setProperty('--rd', `${Math.min(i, 6) * 70}ms`); }));
  revealIO = new IntersectionObserver((entries) => {
    let n = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      if (!el.style.getPropertyValue('--rd')) el.style.setProperty('--rd', `${Math.min(n++, 8) * 55}ms`);
      el.classList.add('in');
      $$('.rv-x', el).forEach((c) => c.classList.add('in'));
      revealIO.unobserve(el);
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
  els.forEach((el) => revealIO.observe(el));
  // shelves outside a revealed section
  $$('.shelf', page).filter((sh) => !sh.closest('.rv')).forEach((sh) => { sh.classList.add('rv'); revealIO.observe(sh); });
}
// press-tilt: cards lean toward your finger with a soft highlight
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.tilt');
  if (!el || reduceMotion) return;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--mx', `${x * 100}%`);
  el.style.setProperty('--my', `${y * 100}%`);
  el.style.setProperty('--ry', `${(x - 0.5) * 7}deg`);
  el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`);
  el.classList.add('pressing');
  const up = () => { el.classList.remove('pressing'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('scroll', up); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('scroll', up, { passive: true, once: true });
}, { passive: true });
// the gold lens that glides under the active tab
const tabbar = $('.tabbar');
function moveLens(animate = true) {
  const a = $('.tabbar a.active');
  const lens = $('.tab-lens');
  tabbar.classList.toggle('no-lens', !a);
  if (!a || !lens) return;
  if (!animate) tabbar.classList.add('no-anim');
  lens.style.setProperty('--lx', `${a.offsetLeft + 2}px`);
  lens.style.setProperty('--lw', `${a.offsetWidth - 4}px`);
  if (!animate) requestAnimationFrame(() => requestAnimationFrame(() => tabbar.classList.remove('no-anim')));
}
addEventListener('resize', () => moveLens(false));
document.fonts?.ready.then(() => moveLens(false));
$('.nav-brand').innerHTML = `${seal({ id: 'nv', withRays: false })}<span>Pollack<em>Advertising Museum</em></span>`;
// launch intro: let it play once, tap to skip
const intro = $('#intro');
let introDone = !intro || !document.documentElement.classList.contains('intro-on') || document.documentElement.classList.contains('splash');
function endIntro(skip) {
  if (introDone) return;
  introDone = true;
  if (skip) intro.classList.add('skip');
  setTimeout(() => intro.classList.add('gone'), skip ? 320 : 0);
}
if (!introDone) {
  intro.addEventListener('pointerdown', () => endIntro(true));
  setTimeout(() => endIntro(false), 2550);
}

/* ---------- router ---------- */
const TAB_OF = { play: 'play', home: 'home', explore: 'explore', collection: 'explore', album: 'explore', search: 'explore', piece: null, baranger: 'baranger', saved: 'saved', about: 'home', story: 'home' };
let current = { key: null, depth: 0, name: null };
const scrollMemo = {};
let scrollHandler = null;
let popped = false;
addEventListener('popstate', () => { popped = true; });
addEventListener('scroll', () => scrollHandler && scrollHandler(), { passive: true });

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  return { name: parts[0] || 'home', args: parts.slice(1), params: new URLSearchParams(qs || ''), key: h || 'home' };
}
function depthOf(r) {
  if (r.name === 'album' && tree.albums[r.args[0]]) return albumPath(r.args[0]).length;
  if (r.name === 'piece') return 9;
  if (r.name === 'about' || r.name === 'story' || (r.name === 'play' && r.args[0])) return 1;
  return 0;
}
let lastTab = 'home';
async function route() {
  if (lb.open) closeLightbox(true);
  if (feedOpen()) closeFeed(true);
  closeSheet();
  const r = parseHash();
  if (current.key) scrollMemo[current.key] = scrollY;
  await loadTree();
  const depth = depthOf(r);
  const tab = TAB_OF[r.name] ?? lastTab;
  const anim = !current.key ? 'tab' : tab !== lastTab ? 'tab' : depth >= current.depth ? '' : 'back';
  const restore = popped && scrollMemo[r.key] != null;
  popped = false;
  current = { key: r.key, depth, name: r.name };
  lastTab = tab;
  document.body.dataset.page = r.name;
  const tabChanged = !$(`.tabbar a.active[data-tab="${tab}"]`);
  if (tabChanged && view.firstChild) haptic();
  const setTab = (animate) => {
    // on desktop About has its own link; on phones it lives under Today
    const lit = wide.matches && (r.name === 'about' || r.name === 'story') ? 'about' : tab;
    $$('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === lit));
    moveLens(animate);
  };
  scrollHandler = null;
  const page = document.createElement('div');
  page.className = `page ${anim} p-${r.name}${view.firstChild ? '' : ' first'}`;
  try {
    const fn = { home: pageHome, explore: pageExplore, collection: pageExplore, search: pageExplore, album: pageAlbum, piece: pagePiece, baranger: pageBaranger, play: pagePlay, saved: pageSaved, about: pageAbout, story: pageAbout }[r.name] || pageHome;
    await fn(page, r);
  } catch (err) {
    console.error(err);
    page.innerHTML = topbar({ back: { href: '#/', label: 'Today' } }) + `<div class="spacer-top"></div>` + emptyState('Couldn’t load this page', navigator.onLine ? 'Please try again in a moment.' : 'You’re offline and this page hasn’t been saved yet.');
  }
  const y = restore ? scrollMemo[r.key] : 0;
  // shared photo: grid card -> object page, and back again
  if (r.name === 'piece') { const st = $('.stage img', page); if (st && pendingShared) st.style.viewTransitionName = 'piece-img'; }
  else if (leavingPiece) {
    const back = $(`a[href^="#/piece/"][href$="/${leavingPiece}"] img`, page);
    const old = $('.stage img', view);
    if (back && old) { back.style.viewTransitionName = 'piece-img'; old.style.viewTransitionName = 'piece-img'; }
  }
  const swap = () => {
    if (anim !== 'back') $$('.hero h1, .cover h1, .largetitle, .piece-head h1, .bx-title', page).forEach(splitWords);
    setTab(!vtOn && !!view.firstChild);
    view.replaceChildren(page);
    shelfArrows(page);
    bindTopbar(page);
    wireImages(page);
    reveal(page, anim === 'back' || restore);
    scrollTo(0, y);
    announcePage(page);
  };
  const dir = anim === 'tab' ? 'tab' : anim === 'back' ? 'back' : 'fwd';
  const vtOn = !!(document.startViewTransition && !reduceMotion && view.firstChild);
  if (vtOn) {
    document.documentElement.dataset.dir = dir;
    document.documentElement.classList.add('vt');
    activeVT?.skipTransition();
    const vt = (activeVT = document.startViewTransition(swap));
    vt.ready.catch(() => {});
    vt.updateCallbackDone.catch(() => {});
    vt.finished.catch(() => {}).finally(() => {
      if (activeVT === vt) activeVT = null;
      $$('[style*="view-transition-name"]', view).forEach((el) => { el.style.viewTransitionName = ''; });
      document.documentElement.classList.remove('vt');
    });
  } else {
    swap();
    requestAnimationFrame(() => scrollTo(0, y));
  }
  pendingShared = false;
  leavingPiece = r.name === 'piece' ? r.args[1] : null;
}
function announcePage(page) {
  const h = $('h1', page) || $('.topbar .ttl', page);
  const name = (h?.textContent || '').replace(/\s+/g, ' ').trim();
  const isHome = page.classList.contains('p-home');
  document.title = isHome || !name ? 'Pollack Advertising Museum' : `${name} · Pollack Advertising Museum`;
  const a = $('#announce');
  if (a && !page.classList.contains('first')) a.textContent = isHome ? 'Today' : name;
}
let activeVT = null;
let pendingShared = false;
let leavingPiece = null;
// tag the tapped photo so it can grow into the object page
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#/piece/"]');
  if (!a) return;
  $$('[style*="view-transition-name"]', view).forEach((el) => { el.style.viewTransitionName = ''; });
  const im = a.querySelector('img');
  if (im) { im.style.viewTransitionName = 'piece-img'; pendingShared = true; }
}, true);
function bindTopbar(page) {
  const bar = $('.topbar', page) || document.createElement('div');
  const threshold = bar.classList.contains('over') ? Math.max(120, innerHeight * 0.32) : 24;
  const hero = $('.hero .ph img, .cover .ph img, .bx-stage', page);
  const copy = $('.hero .copy, .cover .copy', page);
  let ticking = false;
  const update = () => {
    bar.classList.toggle('scrolled', scrollY > threshold);
    if (reduceMotion || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = Math.max(0, scrollY);
      if (hero && y < innerHeight && !wide.matches) hero.style.translate = `0 ${y * 0.35}px`;
      if (copy && y < innerHeight) copy.style.opacity = String(Math.max(0, 1 - y / (innerHeight * 0.45)));
    });
  };
  update();
  scrollHandler = update;
}
addEventListener('hashchange', route);
$$('.tabbar a').forEach((a) => a.addEventListener('click', (e) => {
  if (a.classList.contains('active') && location.hash === a.getAttribute('href')) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }
}));
let navved = false;
addEventListener('hashchange', () => { navved = true; }, { once: true });
view.addEventListener('click', (e) => {
  if (e.target.closest('[data-back]') && navved && history.length > 1) { e.preventDefault(); history.back(); }
});

/* ---------- Today ---------- */
function seeded(seed) { let x = seed % 2147483647; return () => ((x = (x * 48271) % 2147483647) / 2147483647); }
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
async function randomPiece(rnd = Math.random, pool = null) {
  const ids = pool || Object.keys(tree.albums).map(Number).filter((id) => tree.albums[id].i > 0);
  if (!ids.length) throw new Error('no data');
  const total = ids.reduce((s, id) => s + tree.albums[id].i, 0);
  let r = rnd() * total, id = ids[0];
  for (const a of ids) { r -= tree.albums[a].i; if (r <= 0) { id = a; break; } }
  const imgs = await loadAlbum(id);
  return imgs[Math.floor(rnd() * imgs.length)];
}

async function pageHome(page) {
  const bId = baraRoot();
  const brands = allBrands();
  let motions = [];
  try { motions = bId ? (await loadAlbum(bId)).filter((im) => parseTitle(im.t).model) : []; } catch {}
  const distinctMotions = new Set(motions.map((m) => parseTitle(m.t).model)).size;
  const rnd = seeded(today());
  const heroPick = motions.length ? motions[Math.floor(rnd() * motions.length)] : null;
  const heroT = heroPick ? parseTitle(heroPick.t) : null;
  // the hero cycles through a few of today's highlights
  const heroSlides = heroPick ? [heroPick, ...shuffle(motions.filter((m) => m !== heroPick && (m.xl || m.sm)), rnd).slice(0, 3)] : [];
  const shelfMotions = shuffle(motions, rnd).slice(0, 10);
  const topBrands = brands.slice().sort((a, b) => b.t - a.t).slice(0, 14);
  const slotId = tree.roots.find((id) => /slot/i.test(tree.albums[id].n));
  const tours = TOURS.map((t) => ({ t, info: tourInfo(t) })).filter((x) => x.info);
  const mascots = shuffle(Object.keys(STORIES).map((n) => ({ n, id: albumByName(n), st: STORIES[n] })).filter((x) => x.id && tree.albums[x.id].t > 0), seeded(today() + 3)).slice(0, 12);
  let slots = [];
  try { slots = slotId && tree.albums[slotId].i ? shuffle(await loadAlbum(slotId), rnd).slice(0, 10) : []; } catch {}

  page.innerHTML = `
  <a class="hero" href="${heroPick ? pieceHref(heroPick) : '#/explore'}">
    ${heroSlides.map((im, i) => `<div class="slide ${i ? '' : 'on'}" data-i="${i}">${ph(i ? '' : src(im.xl || im.sm), '', parseTitle(im.t).name, !i)}</div>`).join('') || ph(museumImg(M.gallery[0]), '', 'The museum', true)}
    <div class="top"><span class="brandmark">${seal({ id: 'hm', withRays: false })}<span>Pollack<em>Advertising Museum</em></span></span><span class="info-slot" aria-hidden="true"></span></div>
    ${heroSlides.length > 1 ? `<div class="ticks">${heroSlides.map((_, i) => `<i class="${i ? '' : 'now'}"></i>`).join('')}</div>` : ''}
    <div class="copy">
      <span class="badge">${I.trophy} Guinness World Record</span>
      <h1>The world’s <i>largest</i> collection of advertising statues</h1>
      ${heroT ? `<span class="obj"><span>On view: <b>${esc(heroT.name)}${heroT.year ? `, ${heroT.year}` : ''}</b></span>${I.chev}</span>` : ''}
      <div class="statline">
        <div><b data-count="${M.record}">${fmt(M.record)}</b><span>statues</span></div>
        <div><b data-count="${brands.length || 220}">${fmt(brands.length || 220)}</b><span>brands</span></div>
        <div><b data-count="${distinctMotions || 146}">${distinctMotions || 146}</b><span>Baranger motions</span></div>
      </div>
    </div>
  </a>
  <button class="hero-share" id="shareApp" aria-label="Share the app">${I.share}</button>
  <a class="info hero-info" href="#/about" aria-label="About the museum">${I.info}</a>
  <div class="ticker" aria-hidden="true"><div class="tk-track">${[0, 1].map(() => `<span>${[
    ['Guinness World Record', `${fmt(M.record)} statues`],
    ['Mesa, Arizona', 'Fifty years of collecting'],
    ['Baranger Studios', `${distinctMotions || 146} motions`],
    ['Brands A to Z', `${fmt(brands.length || 220)} faces`],
    ['Slot machines', 'Cast iron & chrome'],
  ].map(([a, b]) => `<b>${esc(a)}</b>${esc(b)}<i>✦</i>`).join('')}</span>`).join('')}</div></div>
  <div class="pad">

    ${motions.length ? `<section class="sec">
      <a class="feature press tilt" href="#/baranger">
        ${ph(src(shelfMotions[0]?.xl || shelfMotions[0]?.sm), '', '')}
        <div class="txt"><div class="kicker">The crown jewels</div><div class="deco">Baranger Motions</div>
        <p>Animated window displays rented to jewelers from 1937 to 1959. The museum has ${distinctMotions} of the 167 ever made.</p>
        <span class="pill">Step inside</span></div>
      </a>
      <div class="shelf" style="margin-top:14px">${shelfMotions.slice(1).map((im) => pieceCard(im, 'motion-card')).join('')}</div>
    </section>` : ''}

    <section class="sec">
      <div class="duo">
        <button class="duo-card theater press tilt" id="homeTheater"><span class="ic">${I.theater}</span><b>Baranger Theater</b><span>Watch every motion, one by one</span></button>
        <button class="duo-card press tilt" id="homeWander"><span class="ic">${I.shuffle}</span><b>Wander</b><span>An endless stroll through the collection</span></button>
      </div>
      <a class="playstrip press" href="#/play"><span class="ic">${I.star}</span><div class="grow"><b>Games and your passport</b><span>Guess the Year, Name That Brand, badges</span></div>${I.chev}</a>
    </section>

    ${tours.length ? `<section class="sec">
      <div class="sechead"><div><h2>Guided tours</h2><div class="sub">${canSpeak ? 'Put on headphones. Each tour talks you through the pieces.' : 'Curated walks through the collection'}</div></div></div>
      <div class="shelf tours">${tours.map(({ t, info }, k) => `<button class="tour-card press tilt ${toursDone().includes(t.id) ? 'done' : ''}" data-tour="${t.id}">${ph(info.cover, '', '')}
        <span class="tc-num">0${k + 1}</span><span class="tc-done">${I.check} Completed</span>
        <div class="cap"><span class="k">${canSpeak ? `${I.headphones} Audio tour` : 'Tour'} · ${info.stops} stops</span><b>${esc(t.name)}</b><span>${esc(t.blurb)}</span></div></button>`).join('')}</div>
    </section>` : ''}

    <section class="sec">
      <div class="sechead"><div><h2>Object of the day</h2><div class="sub">A new piece every day. Shuffle for more.</div></div></div>
      <div class="daily" id="daily"><a class="ph studio" href="#/explore"></a><div class="row2"><div class="grow"><div class="t">&nbsp;</div><div class="s">&nbsp;</div></div><button class="shuffle" aria-label="Show another piece">${I.shuffle}</button></div></div>
    </section>

    ${topBrands.length ? `<section class="sec">
      <div class="sechead"><div><h2>Famous faces</h2><div class="sub">The biggest brands in the collection</div></div><a href="#/explore">All ${fmt(brands.length)}</a></div>
      <div class="shelf">${topBrands.map((b) => `<a class="brand-tile press" href="#/album/${b.id}">${ph(coverOf(b), 'studio', '')}<div class="cap"><div class="t">${esc(prettyName(b.n))}</div><div class="s">${fmt(b.t)} pieces</div></div></a>`).join('')}</div>
    </section>` : ''}

    ${mascots.length ? `<section class="sec">
      <div class="sechead"><div><h2>Meet the mascots</h2><div class="sub">The stories behind the faces</div></div></div>
      <div class="shelf">${mascots.map((x) => `<a class="mascot-tile press" href="#/album/${x.id}">${ph(coverOf(tree.albums[x.id]), 'studio', '')}<div class="cap"><div class="k">${esc(prettyName(tree.albums[x.id].n))}</div><div class="t">${esc(x.st.mascot)}</div><div class="s">${esc(x.st.line)}</div></div></a>`).join('')}</div>
    </section>` : ''}

    <section class="sec"><button class="fact press tilt" id="fact"><div class="k">Did you know</div><p></p><div class="more">${tap} for another</div></button></section>

    ${slots.length ? `<section class="sec">
      <div class="sechead"><div><h2>Slot machines</h2><div class="sub">Cast-iron one-armed bandits and trade stimulators</div></div><a href="#/album/${slotId}">See all</a></div>
      <div class="shelf">${slots.map((im) => pieceCard(im, 'brand-tile')).join('')}</div>
    </section>` : ''}

    <section class="sec">
      <div class="sechead"><div><h2>Inside the museum</h2><div class="sub">${esc(M.location)}</div></div></div>
      <div class="shelf" id="rooms">${M.gallery.map((f, i) => `<button class="room press" data-i="${i}" aria-label="Inside the museum, photo ${i + 1} of ${M.gallery.length}">${ph(museumImg(f), '', `Inside the Pollack Advertising Museum, photo ${i + 1}`)}</button>`).join('')}</div>
    </section>

    <section class="sec">
      <a class="collector press" href="#/about">${ph(museumImg(M.welcome.portrait), '', M.founder)}<div><div class="kicker">The collector</div><div class="t">${esc(M.founder)}</div><div class="s">Fifty years, one obsession</div></div>${I.chev}</a>
    </section>

    <section class="sec">
      <div class="sechead"><div><h2>In the press</h2></div><a href="#/about">More</a></div>
      <div class="shelf">${M.press.filter((p) => p.pages.length).map((p) => `<button class="clip press" data-press="${M.press.indexOf(p)}">${ph(museumImg(p.pages[0]))}<div class="cap"><div class="t">${esc(p.title)}</div><div class="s">${esc(p.pub)} · ${esc(p.date.replace(/^\w+ /, ''))}</div></div></button>`).join('')}</div>
    </section>
    ${footer()}
  </div>`;

  if (heroSlides.length > 1) heroCarousel(page, heroSlides);
  $('#shareApp', page).addEventListener('click', () => { haptic(); showShareAppSheet(); });
  $('#homeTheater', page)?.addEventListener('click', () => openTheater());
  $('#homeWander', page)?.addEventListener('click', () => openWander());
  $$('[data-tour]', page).forEach((b) => b.addEventListener('click', () => { haptic(); openTour(b.dataset.tour); }));
  $$('#rooms [data-i]', page).forEach((b) => b.addEventListener('click', () =>
    openLightbox(M.gallery.map((f, i) => ({ id: `g${i}`, t: 'Inside the Pollack Advertising Museum', xl: museumImg(f), local: true })), Number(b.dataset.i))));
  bindPress(page);
  const factEl = $('#fact', page);
  let fi = today() % M.facts.length;
  const showFact = () => { $('p', factEl).textContent = M.facts[fi++ % M.facts.length]; };
  showFact();
  factEl.addEventListener('click', () => { factEl.classList.remove('flip'); void factEl.offsetWidth; factEl.classList.add('flip'); showFact(); });

  const daily = $('#daily', page);
  const showDaily = async (r) => {
    const btn = $('.shuffle', daily);
    btn.classList.remove('spin'); void btn.offsetWidth; btn.classList.add('spin');
    try {
      const im = await randomPiece(r);
      const { name, dims, year } = parseTitle(im.t);
      const brand = brandOf(im.a);
      const link = $('a.ph', daily);
      link.href = pieceHref(im);
      link.innerHTML = img(src(im.xl || im.sm), name, true);
      $('.t', daily).textContent = name;
      $('.s', daily).textContent = [prettyName(brand?.n || ''), year, dims].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i && v !== name).join(' · ');
      wireImages(daily);
    } catch { daily.closest('.sec').hidden = true; }
  };
  $('.shuffle', daily).addEventListener('click', () => showDaily(Math.random));
  showDaily(seeded(today() + 7));
}

function heroCarousel(page, slides) {
  const hero = $('.hero', page);
  const DUR = 6500;
  let i = 0;
  const ticks = $$('.ticks i', hero);
  ticks.forEach((t) => t.style.setProperty('--dur', `${DUR}ms`));
  // the first slide waits for the intro to finish
  if (page.classList.contains('first') && document.documentElement.classList.contains('intro-on')) ticks[0].style.animationDelay = '1.7s';
  const load = (k) => {
    const box = $(`.slide[data-i="${k}"] .ph`, hero);
    if (box && !box.querySelector('img')) { box.innerHTML = img(src(slides[k].xl || slides[k].sm), parseTitle(slides[k].t).name); wireImages(box); }
  };
  load(1);
  const next = () => {
    if (!hero.isConnected) return clearInterval(timer);
    if (document.hidden || scrollY > innerHeight * 0.8) return;
    const k = (i + 1) % slides.length;
    load(k); load((k + 1) % slides.length);
    $$('.slide', hero).forEach((el) => el.classList.toggle('on', Number(el.dataset.i) === k));
    ticks.forEach((t, j) => { t.className = j < k ? 'done' : j === k ? 'now' : ''; t.style.animationDelay = ''; });
    const t = parseTitle(slides[k].t);
    hero.href = pieceHref(slides[k]);
    const obj = $('.obj', hero);
    if (obj) { obj.classList.add('swap'); setTimeout(() => { $('b', obj).textContent = `${t.name}${t.year ? `, ${t.year}` : ''}`; obj.classList.remove('swap'); }, 400); }
    i = k;
  };
  let timer;
  setTimeout(() => { timer = setInterval(next, DUR); }, page.classList.contains('first') && document.documentElement.classList.contains('intro-on') ? 1700 : 0);
}

function footer() {
  const when = tree.generated ? new Date(tree.generated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : null;
  return `<div class="foot">${seal({ id: 'ft' })}<div class="fw">Pollack Advertising Museum</div><div>${esc(M.location)}<br>${when ? `Collection updated ${esc(when)} · ` : ''}<a href="${M.site}" target="_blank" rel="noopener">pollackmuseum.com</a></div><div class="fine-print">Photos © ${new Date().getFullYear()} Pollack Advertising Museum. What you save, your passport and your scores stay on this device.</div></div>`;
}

/* ---------- Explore ---------- */
async function pageExplore(page, r) {
  const brands = allBrands();
  const q0 = r.params.get('q') || '';
  const colls = tree.roots.map((id) => ({ id, ...tree.albums[id] }));
  const groups = new Map();
  for (const b of brands) {
    const L = (prettyName(b.n)[0] || '#').toUpperCase().replace(/[^A-Z]/, '#');
    if (!groups.has(L)) groups.set(L, []);
    groups.get(L).push(b);
  }
  page.innerHTML = topbar({ title: 'Explore' }) + `<div class="spacer-top"></div>
  <div class="pad">
    <h1 class="largetitle">Explore</h1>
    <label class="search">${I.search}<input id="q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Brands, characters, years" value="${esc(q0)}"><button class="x" id="x" aria-label="Clear" ${q0 ? '' : 'hidden'}>×</button></label>
    <div id="sugg" class="chips sugg" ${q0 ? 'hidden' : ''}>${suggestions()}</div>
    <div id="results"></div>
    <div id="browse">
      <p class="lede count-note">${fmt(tree.total || colls.reduce((n, a) => n + a.t, 0))} pieces photographed so far, from the ${fmt(M.record)} Guinness counted.</p>
      <div class="colls">${colls.map((a) => `<a class="coll press tilt ${/baranger/i.test(a.n) ? 'deco' : ''}" href="${/baranger/i.test(a.n) ? '#/baranger' : `#/album/${a.id}`}">${ph(coverOf(a))}<div class="lbl"><b>${esc(prettyName(a.n))}</b><span>${fmt(a.t)} pieces</span></div></a>`).join('')}</div>
      ${brands.length ? `<div class="sechead sec" style="margin-bottom:0"><div><h2>All brands</h2><div class="sub">${fmt(brands.length)} brands and characters, A to Z</div></div></div>
      ${[...groups].map(([L, list]) => `<h3 class="letter" id="L-${L}">${L}</h3><div class="brands">${list.map((b) => `<a class="brand press" href="#/album/${b.id}">${ph(coverOf(b), 'studio')}<div class="cap"><div class="t">${esc(prettyName(b.n))}</div><div class="s">${fmt(b.t)}</div></div></a>`).join('')}</div>`).join('')}
      <div class="az" id="az">${[...groups.keys()].map((L) => `<span data-l="${L}">${L}</span>`).join('')}</div>` : (tree.offline ? emptyState('Brands need a connection', 'Connect to the internet once to load the full catalog.') : '')}
    </div>
  </div>`;

  const input = $('#q', page), out = $('#results', page), browse = $('#browse', page), x = $('#x', page), sugg = $('#sugg', page);
  sugg.addEventListener('click', (e) => {
    const c = e.target.closest('[data-q]');
    if (!c) return;
    input.value = c.dataset.q;
    rememberSearch(c.dataset.q);
    run();
  });
  // remember a search once you act on it: Enter, or opening a result
  out.addEventListener('click', (e) => { if (e.target.closest('a')) rememberSearch(input.value.trim()); });
  let timer, lastQ = null, limit = 120;
  const run = async (more = false) => {
    const q = input.value.trim();
    x.hidden = !q;
    if (q === lastQ && !more) return;
    if (q !== lastQ) limit = 120;
    lastQ = q;
    sugg.hidden = !!q;
    history.replaceState(history.state, '', q ? `#/explore?q=${encodeURIComponent(q)}` : '#/explore');
    current.key = parseHash().key;
    browse.hidden = !!q;
    if (!q) { out.innerHTML = ''; return; }
    const words = norm(q).split(' ').filter(Boolean);
    const match = (k) => words.every((w) => k.includes(w));
    const albums = Object.entries(tree.albums).filter(([, a]) => !isLetterNode(a) && match(norm(prettyName(a.n)))).slice(0, 30);
    let pieces = [], failed = false;
    try { pieces = (await loadSearch()).filter((p) => match(p.k)); } catch { failed = true; }
    if (input.value.trim() !== q) return;
    const shown = pieces.slice(0, limit);
    out.innerHTML = `
      ${albums.length ? `<div class="label">Brands &amp; collections</div><div class="list">${albums.map(([id, a]) => `<a class="row img" href="${/baranger/i.test(a.n) && !a.p ? '#/baranger' : `#/album/${id}`}">${ph(coverOf(a), 'th studio')}<div class="grow"><div class="t">${esc(prettyName(a.n))}</div><div class="s">${fmt(a.t)} pieces</div></div>${I.chev}</a>`).join('')}</div>` : ''}
      ${shown.length ? `<div class="label">${fmt(pieces.length)} ${pieces.length === 1 ? 'piece' : 'pieces'}${pieces.length > shown.length ? `, showing ${shown.length}` : ''}</div>
        <div class="wall">${shown.map((p) => { const { name, year, model } = parseTitle(p.t); return `<a class="press" href="#/piece/${p.a}/${p.id}">${ph(src(p.sq), 'studio', name)}<div class="cap"><div class="t">${esc(name)}</div><div class="s">${model ? `<em>${esc(model)}</em> ` : ''}${esc(year || prettyName(brandOf(p.a)?.n || ''))}</div></div></a>`; }).join('')}</div>` : ''}
      ${pieces.length > shown.length ? `<button class="pill ghost more-btn" id="moreRes">Show ${fmt(Math.min(120, pieces.length - shown.length))} more</button>` : ''}
      ${!albums.length && !shown.length ? emptyState(failed ? 'Search needs a connection' : 'No matches', failed ? 'Connect once to download the search index.' : `Nothing found for “${q}”.`, I.search.replace('style="', 'style="width:56px;height:56px;margin:0 auto 14px;display:block;stroke:#2c2c2e;')) : ''}`;
    wireImages(out);
    $('#moreRes', out)?.addEventListener('click', () => { limit += 120; run(true); });
  };
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 150); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { rememberSearch(input.value.trim()); input.blur(); } });
  x.addEventListener('click', (e) => { e.preventDefault(); input.value = ''; run(); input.focus(); });
  if (q0) await run();
  input.addEventListener('focus', () => loadSearch().catch(() => {}), { once: true });
  bindAZ(page);
}
const TRY = ['Coca-Cola', 'Mr. Peanut', 'Budweiser', 'Elsie', 'Michelin', 'Santa', '1950'];
function rememberSearch(q) {
  if (!q || q.length < 2) return;
  const list = store.get('map.searches', []).filter((x) => x.toLowerCase() !== q.toLowerCase());
  store.set('map.searches', [q, ...list].slice(0, 6));
}
function suggestions() {
  const recentQ = store.get('map.searches', []);
  const list = recentQ.length ? recentQ : TRY;
  return `<span class="sugg-k">${recentQ.length ? 'Recent' : 'Try'}</span>${list.map((q) => `<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join('')}`;
}
function bindAZ(page) {
  const az = $('#az', page);
  if (!az) return;
  let last = null;
  const go = (y) => {
    const el = document.elementFromPoint(az.getBoundingClientRect().left + 8, y);
    const L = el?.dataset?.l;
    if (L && L !== last) { last = L; $(`#L-${CSS.escape(L)}`, page)?.scrollIntoView({ block: 'start' }); }
  };
  az.addEventListener('touchstart', (e) => { e.preventDefault(); go(e.touches[0].clientY); }, { passive: false });
  az.addEventListener('touchmove', (e) => { e.preventDefault(); go(e.touches[0].clientY); }, { passive: false });
  az.addEventListener('touchend', () => { last = null; });
  az.addEventListener('click', (e) => go(e.clientY));
}

/* ---------- Album (brand) ---------- */
async function pageAlbum(page, r) {
  const id = Number(r.args[0]);
  const a = tree.albums[id];
  if (!a) {
    page.innerHTML = topbar({ back: { href: '#/explore', label: 'Explore' } }) + '<div class="spacer-top"></div>' + emptyState('Not available', tree.offline ? 'Connect to the internet to load the full catalog.' : 'This album may have moved.');
    return;
  }
  if (/baranger/i.test(a.n) && !a.p) { location.replace('#/baranger'); return; }
  if (isLetterNode(a) && !a.i && a.p) { location.replace(`#/album/${a.p}`); return; }
  const path = albumPath(id).filter((x) => !isLetterNode(x));
  const parent = path.length > 1 ? path[path.length - 2] : null;
  const back = parent ? { href: `#/album/${parent.id}`, label: prettyName(parent.n) } : { href: '#/explore', label: 'Explore' };
  const title = prettyName(a.n);
  // children, skipping alphabetical folders
  const kids = [];
  const collect = (cid) => { const k = tree.albums[cid]; if (!k) return; if (isLetterNode(k)) k.c.forEach(collect); else kids.push({ id: cid, ...k }); };
  a.c.forEach(collect);
  let imgs = [];
  if (a.i > 0) { try { imgs = await loadAlbum(id); } catch { imgs = null; } }

  const isRoot = !a.p;
  const story = storyFor(a.n);
  page.innerHTML = topbar({ title, back, over: true, right: imgs?.length ? `<button class="roundbtn" id="shareAlbum" aria-label="Share">${I.share}</button>` : '' }) + `
  <section class="cover">${ph(coverOf(a), 'studio', title, true)}
    <div class="copy"><div class="kicker">${esc(isRoot ? 'Collection' : prettyName(rootOf(id)?.n || ''))}</div><h1>${esc(title)}</h1>
    <div class="meta">${kids.length ? `${fmt(kids.length)} ${isRoot ? 'brands' : 'albums'} · ` : ''}${fmt(a.t)} ${a.t === 1 ? 'piece' : 'pieces'}${ROOT_BLURBS[a.n] ? ` · ${esc(ROOT_BLURBS[a.n])}` : ''}</div></div>
  </section>
  <div class="pad">
    ${imgs?.length ? `<div class="tools">
      <button class="pill" id="viewall">${I.expand} View all</button>
      <button class="pill ghost" id="offline" aria-label="${offlineAlbums[id] ? `Saved offline. ${tap} to remove the offline copy` : 'Save offline'}">${offlineAlbums[id] ? `${I.check} Saved offline` : `${I.down} Save offline`}</button>
    </div>` : '<div style="height:18px"></div>'}
    ${story ? storyCard(story, title) : ''}
    ${kids.length ? `<div class="brands" style="padding-right:0">${kids.map((k) => `<a class="brand press" href="#/album/${k.id}">${ph(coverOf(k), 'studio')}<div class="cap"><div class="t">${esc(prettyName(k.n))}</div><div class="s">${fmt(k.t)}</div></div></a>`).join('')}</div>` : ''}
    ${imgs === null ? emptyState('Photos unavailable', 'Connect to the internet to see this album.') : ''}
    ${imgs?.length ? `${kids.length ? '<div class="label">Pieces</div>' : ''}<div class="wall">${imgs.map((im) => pieceCard(im)).join('')}</div>` : ''}
    ${footer()}
  </div>`;

  if (story) bindListen($('#listenStory', page), () => `${title}. ${story.line}. ${story.body}`, `The story of ${title}`);
  if (imgs?.length) {
    $('#viewall', page).addEventListener('click', () => openLightbox(imgs, 0));
    $('#shareAlbum', page)?.addEventListener('click', () => share(`${title} · Pollack Advertising Museum`, appLink()));
    const off = $('#offline', page);
    off.addEventListener('click', async () => {
      if (off.disabled) return;
      if (offlineAlbums[id]) {
        off.disabled = true;
        await removeAlbumOffline(id);
        off.innerHTML = `${I.down} Save offline`;
        off.disabled = false;
        toast('Offline copy removed');
        return;
      }
      off.disabled = true;
      off.innerHTML = `${I.down} Saving <span class="prog">0%</span>`;
      await saveAlbumOffline(id, imgs, (p) => { const s = $('.prog', off); if (s) s.textContent = Math.round(p * 100) + '%'; });
      off.innerHTML = `${I.check} Saved offline`;
      off.disabled = false;
      toast(`${fmt(imgs.length)} pieces saved. ${tap} again to remove.`, 3000);
    });
  }
}

// two columns on iPhone; long values (sizes, collection names) get a full row so they never break mid-value
function factCells(facts) {
  const wide = facts.filter(([, v]) => String(v).length > 12);
  const narrow = facts.filter(([, v]) => String(v).length <= 12);
  const cell = ([k, v], w) => `<div class="${w ? 'wide' : ''}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`;
  return narrow.map((f, i) => cell(f, i === narrow.length - 1 && narrow.length % 2 === 1)).join('') + wide.map((f) => cell(f, true)).join('');
}
/* ---------- Piece ---------- */
async function pagePiece(page, r) {
  const aId = Number(r.args[0]), pid = Number(r.args[1]);
  let imgs = [];
  try { imgs = await loadAlbum(aId); } catch {}
  let idx = imgs.findIndex((im) => im.id === pid);
  const fromSaved = saved.find((s) => s.id === pid);
  const im = idx >= 0 ? imgs[idx] : fromSaved;
  if (!im) {
    page.innerHTML = topbar({ back: { href: `#/album/${aId}`, label: 'Back' } }) + '<div class="spacer-top"></div>' + emptyState('Piece unavailable', 'Connect to the internet to see this piece.');
    return;
  }
  if (idx < 0) { imgs = [im]; idx = 0; }
  const { name, dims, year, model, part } = parseTitle(im.t);
  const brand = brandOf(aId);
  const root = rootOf(aId);
  const isBara = !!model;
  const back = isBara ? { href: '#/baranger', label: 'Baranger' } : { href: `#/album/${aId}`, label: prettyName(brand?.n || 'Back') };
  const facts = [
    isBara ? ['Maker', 'Baranger Studios'] : ['Brand', prettyName(brand?.n || '')],
    model && ['Model', model],
    year && ['Year', String(year)],
    dims && ['Size', dims],
    !isBara && root && root.id !== brand?.id && ['Collection', prettyName(root.n)],
    part && ['View', part],
  ].filter(Boolean);
  const related = imgs.filter((x) => x.id !== im.id);
  const more = related.slice(Math.max(0, idx - 3)).concat(related.slice(0, Math.max(0, idx - 3))).slice(0, 12);
  const sameYear = isBara && year ? imgs.filter((x) => x.id !== im.id && parseTitle(x.t).year === year) : [];
  markSeen(im);
  const story = !isBara ? storyOfAlbum(aId) : null;
  let prevM = null, nextM = null, themes = [];
  let prevP = null, nextP = null;
  if (!isBara && imgs.length > 1) { prevP = imgs[idx - 1] || null; nextP = imgs[idx + 1] || null; }
  if (isBara) {
    const ms = (await motionList().catch(() => [])).slice().sort((a, b) => a.num - b.num || a.model.localeCompare(b.model));
    const k = ms.findIndex((x) => x.model === model);
    if (k >= 0) { prevM = ms[k - 1] || null; nextM = ms[k + 1] || null; themes = ms[k].themes; }
  }

  page.innerHTML = topbar({ title: name, back, over: true }) + `
  <div class="amb" aria-hidden="true">${img(src(im.sm || im.xl), '')}</div>
  <button class="stage" id="stage" aria-label="Open full screen">${img(src(im.xl || im.sm), name, true)}<span class="zoom">${I.expand}</span></button>
  <div class="pad">
    <div class="piece-head"><div class="kicker">${esc(isBara ? 'Baranger Motion' : prettyName(brand?.n || ''))}</div><h1>${esc(name)}</h1></div>
    <dl class="facts">${factCells(facts)}</dl>
    <div class="actions">
      <button class="pill ghost ${isSaved(im.id) ? 'on' : ''}" id="save">${I.heart} ${isSaved(im.id) ? 'Saved' : 'Save'}</button>
      <button class="pill ghost" id="share">${I.share} Share</button>
      ${isBara ? `<button class="pill ghost" id="watch">${I.play} Theater</button>` : `<button class="pill ghost" id="wander">${I.shuffle} Wander</button>`}
      ${canSpeak ? `<button class="pill ghost" id="listen" data-label="Listen">${I.headphones} Listen</button>` : ''}
    </div>
    ${story && brand ? `<a class="story mini press" href="#/album/${brand.id}"><div class="kicker">About ${esc(prettyName(brand.n))}</div><b>${esc(story.line)}</b><p>${esc(story.body.split(/(?<=\.)\s/)[0])}</p><span class="more">Read the story ${I.chev}</span></a>` : ''}
    ${isBara && themes.length ? `<div class="chips">${themes.map((t) => `<a class="chip" href="#/baranger?view=themes&theme=${t}">${esc(themeName(t))}</a>`).join('')}</div>` : ''}
    ${isBara ? `<p class="prose" style="margin-top:20px"><span style="color:var(--text-2);font-size:15px;line-height:1.5">One of ${M.baranger.designsMade} animated window displays Baranger Studios of South Pasadena designed between 1937 and 1959 and rented to jewelers, never sold. Each ran on a small electric motor in a repeating loop.</span></p>` : ''}
    ${prevM || nextM ? `<nav class="mnav">${prevM ? `<a class="press" href="${pieceHref(prevM)}"><span>${I.back} ${esc(prevM.model)}</span><b>${esc(prevM.name)}</b></a>` : '<span></span>'}${nextM ? `<a class="press nx" href="${pieceHref(nextM)}"><span>${esc(nextM.model)} ${I.chev}</span><b>${esc(nextM.name)}</b></a>` : '<span></span>'}</nav>` : ''}
    ${prevP || nextP ? `<nav class="mnav" aria-label="More from ${esc(prettyName(brand?.n || ''))}">${prevP ? `<a class="press" href="${pieceHref(prevP)}"><span>${I.back} Previous</span><b>${esc(parseTitle(prevP.t).name)}</b></a>` : '<span></span>'}${nextP ? `<a class="press nx" href="${pieceHref(nextP)}"><span>${idx + 2} of ${fmt(imgs.length)} ${I.chev}</span><b>${esc(parseTitle(nextP.t).name)}</b></a>` : '<span></span>'}</nav>` : ''}
  </div>
  <div class="pad below">
    ${sameYear.length ? `<section class="sec"><div class="sechead"><h2>Also from ${year}</h2></div><div class="shelf">${sameYear.map((x) => pieceCard(x, 'brand-tile')).join('')}</div></section>` : ''}
    ${more.length ? `<section class="sec"><div class="sechead"><h2>More ${isBara ? 'motions' : `from ${esc(prettyName(brand?.n || ''))}`}</h2>${isBara ? '<a href="#/baranger">See all</a>' : `<a href="#/album/${aId}">See all</a>`}</div><div class="shelf">${more.map((x) => pieceCard(x, 'brand-tile')).join('')}</div></section>` : ''}
    <p class="foot"><a href="${esc(pieceUrl(im))}" target="_blank" rel="noopener">View on pollackmuseum.com</a></p>
  </div>`;
  $('#stage', page).addEventListener('click', () => openLightbox(imgs, idx));
  const sv = $('#save', page);
  sv.addEventListener('click', () => { haptic(); const on = toggleSaved(im); sv.classList.toggle('on', on); sv.innerHTML = `${I.heart} ${on ? 'Saved' : 'Save'}`; });
  $('#share', page).addEventListener('click', () => share(`${name} · Pollack Advertising Museum`, pieceLink(im)));
  $('#watch', page)?.addEventListener('click', async () => {
    const ms = (await motionList().catch(() => [])).filter((x) => x.xl || x.sm).sort((a, b) => a.num - b.num);
    const k = ms.findIndex((x) => x.model === model);
    openTheater({ list: ms, start: Math.max(0, k) });
  });
  $('#wander', page)?.addEventListener('click', () => openWander());
  bindListen($('#listen', page), () => narration(im), name);
}

/* ---------- Baranger ---------- */
function pageBaranger(page, r) {
  return renderBaranger(page, r, { tree, loadAlbum, src, esc, fmt, img, ph, topbar, openLightbox, wireImages, I, toast, pieceHref, isSeenModel, openTheater, canSpeak, bindListen, setKey: (k) => { current.key = k; } });
}

/* ---------- shared: motions, theater, wander ---------- */
let motionCache = null;
async function motionList() {
  if (motionCache) return motionCache;
  const id = baraRoot();
  if (!id) return [];
  const imgs = await loadAlbum(id);
  const byModel = new Map();
  for (const im of imgs) {
    const p = parseBaranger(im.t);
    if (!p || byModel.has(p.model)) continue;
    byModel.set(p.model, { ...im, ...p, t: im.t, themes: themeOf(p.name, M.baranger.themes) });
  }
  motionCache = [...byModel.values()];
  return motionCache;
}
const themeName = (id) => M.baranger.themes.find((t) => t.id === id)?.name || '';
function describe(im) {
  const t = parseTitle(im.t);
  if (t.model) {
    const themes = im.themes || themeOf(t.name, M.baranger.themes);
    return { name: t.name, model: t.model, year: t.year, kicker: 'Baranger Motion', meta: 'Baranger Studios, South Pasadena', chips: themes.map(themeName).filter(Boolean) };
  }
  const brand = im.a && tree.albums[im.a] ? prettyName(brandOf(im.a)?.n || '') : '';
  return { name: t.name, kicker: brand && brand !== t.name ? brand : prettyName(rootOf(im.a)?.n || ''), meta: [t.year, t.dims].filter(Boolean).join(' · ') };
}
const feedCtx = () => ({ src, esc, parseTitle, pieceHref, isSaved, toggleSaved, share, pieceUrl: pieceLink, markSeen, describe, I });
async function openTheater({ list = null, start = 0, title = 'Baranger Theater' } = {}) {
  let items = list;
  if (!items) {
    try { items = (await motionList()).filter((m) => m.xl || m.sm); } catch { items = []; }
    // unseen motions first, in a fresh order each time
    items = shuffle(items).sort((a, b) => isSeenModel(a.model) - isSeenModel(b.model));
  }
  if (!items.length) { toast(navigator.onLine ? 'The motions could not be loaded' : 'Connect once to load the motions'); return; }
  openFeed({ skin: 'theater', items, start, title }, feedCtx());
}
const wanderPool = () => Object.keys(tree.albums).map(Number).filter((id) => tree.albums[id].i > 0);
async function wanderBatch(n = 10) {
  const out = [];
  const pool = wanderPool();
  for (let k = 0; k < n * 2 && out.length < n; k++) {
    try { const im = await randomPiece(Math.random, pool); if (im && (im.sm || im.xl) && !out.includes(im)) out.push(im); } catch {}
  }
  return out;
}
async function openWander(first = null) {
  const items = await wanderBatch(8);
  if (first) items.unshift(first);
  if (!items.length) { toast(navigator.onLine ? 'The collection could not be loaded' : 'Connect once to wander the collection'); return; }
  openFeed({ skin: 'wander', items, title: 'Wander', more: () => wanderBatch(10) }, feedCtx());
}
function topBrands() {
  return allBrands().filter((b) => b.i >= 3 && prettyName(b.n).length <= 22 && !/misc|other|unknown|various/i.test(b.n)).sort((a, b) => b.t - a.t).slice(0, 80);
}

/* ---------- Play ---------- */
function pagePlay(page, r) {
  return renderPlay(page, r, {
    tree, loadAlbum, src, esc, fmt, ph, topbar, I, toast, store, share, appLink, pieceHref, parseTitle, prettyName, coverOf,
    motions: () => motionList().catch(() => []), passport, markSeen, openTheater: () => openTheater(), openWander: () => openWander(),
    randomPiece: () => randomPiece(), topBrands,
  });
}

/* ---------- Saved ---------- */
async function pageSaved(page) {
  const off = Object.entries(offlineAlbums).filter(([id]) => tree.albums[id]);
  const pp = passport();
  let sort = store.get('map.savedSort', 'recent');
  let editing = false;
  const sorted = () => (sort === 'az' ? saved.slice().sort((x, y) => parseTitle(x.t).name.localeCompare(parseTitle(y.t).name)) : saved);
  const recentList = recent.filter((r) => !isSaved(r.id)).slice(0, 12);
  page.innerHTML = topbar({ title: 'Saved' }) + `<div class="spacer-top"></div>
  <div class="pad">
    <h1 class="largetitle">Saved</h1>
    <a class="pp-strip press" href="#/play"><div><b>${fmt(pp.pieces)}</b><span>discovered</span></div><div><b>${pp.models}</b><span>motions seen</span></div><div><b>${pp.badges.filter((b) => b.on).length}/${pp.badges.length}</b><span>badges</span></div>${I.chev}</a>
    <div id="savedBox"></div>
    ${recentList.length ? `<section class="sec"><div class="sechead"><div><h2>Recently viewed</h2><div class="sub">Pick up where you left off</div></div></div>
      <div class="shelf">${recentList.map((im) => pieceCard(im, 'brand-tile')).join('')}</div></section>` : ''}
    ${off.length ? `<div class="label">Albums saved for offline</div><div class="list" id="offList">${off.map(([id, n]) => `<div class="row img off-row"><a class="grow-link" href="#/album/${id}">${ph(coverOf(tree.albums[id]), 'th studio')}<div class="grow"><div class="t">${esc(prettyName(tree.albums[id].n))}</div><div class="s">${fmt(n)} pieces</div></div></a><button class="rm" data-rm="${id}">Remove</button></div>`).join('')}</div>
      <p class="fine" id="usage"></p>` : ''}
  </div>`;
  const box = $('#savedBox', page);
  const paint = () => {
    if (!saved.length) { box.innerHTML = emptyState('Nothing saved yet', `${tap} Save on any piece to keep it here, ready even without a connection.`, I.heart); return; }
    box.innerHTML = `<div class="saved-head"><p class="lede" style="margin:0">${fmt(saved.length)} ${saved.length === 1 ? 'piece' : 'pieces'}, ready offline</p>
      <div class="saved-tools"><div class="seg mini" role="group" aria-label="Sort">${[['recent', 'Recent'], ['az', 'A–Z']].map(([k, l]) => `<button data-sort="${k}" class="${sort === k ? 'on' : ''}" aria-pressed="${sort === k}">${l}</button>`).join('')}</div>
      <button class="edit-btn" id="editSaved">${editing ? 'Done' : 'Edit'}</button></div></div>
      <div class="wall ${editing ? 'editing' : ''}">${sorted().map((im) => pieceCard(im)).join('')}</div>`;
    wireImages(box);
  };
  paint();
  box.addEventListener('click', (e) => {
    const sb = e.target.closest('[data-sort]');
    if (sb) { sort = sb.dataset.sort; store.set('map.savedSort', sort); paint(); return; }
    if (e.target.closest('#editSaved')) { editing = !editing; haptic(); paint(); return; }
    const card = editing && e.target.closest('.wall a');
    if (card) {
      e.preventDefault();
      e.stopPropagation();
      const id = Number(card.getAttribute('href').split('/').pop());
      const im = saved.find((x) => x.id === id);
      if (im) { haptic(); toggleSaved(im); }
      if (!saved.length) editing = false;
      paint();
    }
  });
  const showUsage = async () => {
    const u = $('#usage', page);
    if (!u || !navigator.storage?.estimate) return;
    try {
      const { usage } = await navigator.storage.estimate();
      if (usage) u.textContent = `The app is using about ${fmt(Math.max(1, Math.round(usage / 1e6)))} MB on this device.`;
    } catch {}
  };
  $$('[data-rm]', page).forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    b.textContent = 'Removing…';
    await removeAlbumOffline(Number(b.dataset.rm));
    b.closest('.off-row').hidden = true;
    toast('Offline copy removed');
    showUsage();
  }));
  showUsage();
}

/* ---------- About ---------- */
async function pageAbout(page) {
  const W = M.welcome, R = M.record_section, H = M.history;
  page.innerHTML = topbar({ title: 'About', back: { href: '#/', label: 'Today' } }) + `<div class="spacer-top"></div>
  <div class="pad">
    <div class="about-seal">${seal({ id: 'ab' })}</div>
    <h1 class="largetitle">About the museum</h1>
    <p class="lede">The collector, the record, and how to visit</p>
    ${ph(museumImg(W.portrait), 'portrait', M.founder, true)}
    <section class="sec" style="margin-top:22px"><div class="kicker">${esc(W.title)}</div><div class="prose" style="margin-top:8px">${W.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div><div class="sign">${esc(W.signoff)}</div></section>

    <section class="sec"><div class="record">${ph(museumImg(R.photo), '', R.photoAlt)}<div class="b"><div class="kicker">${esc(R.title)}</div><div class="n">${fmt(M.record)}</div><p>${esc(R.body[0])}</p></div></div></section>

    <section class="sec about-l"><div class="sechead"><h2>${esc(H.title)}</h2></div>
      <div class="timeline">${M.timeline.map((t) => `<div class="tl"><b>${esc(t.when)}</b><span>${esc(t.what)}</span></div>`).join('')}</div>
    </section>

    <section class="sec about-r"><div class="sechead"><h2>Visiting</h2></div>
      <div class="visit">
        <div>${I.pin}<p style="margin:0"><b>${esc(M.location)}</b><span>Inside the Michael A. Pollack Real Estate Investments offices</span></p></div>
        <div>${I.cal}<p style="margin:0"><b>By appointment</b><span>The museum is private. It opens for charity fundraisers and by appointment for collectors and groups.</span></p></div>
      </div>
    </section>

    <section class="sec about-l"><div class="sechead"><h2>Press</h2></div>
      <div class="list">${M.press.map((p, i) => p.pages.length
        ? `<button class="row img" data-press="${i}">${ph(museumImg(p.pages[0]), 'th', `${p.title}, first page`)}<div class="grow"><div class="t wrap">${esc(p.title)}</div><div class="s">${esc(p.pub)} · ${esc(p.date)}</div></div>${I.chev}</button>`
        : `<div class="row img"><span class="ph th noclip" aria-hidden="true">${I.info}</span><div class="grow"><div class="t wrap">${esc(p.title)}</div><div class="s">${esc(p.pub)} · ${esc(p.date)}</div></div></div>`).join('')}</div>
    </section>

    <section class="sec about-r"><div class="sechead d-only"><h2>Links</h2></div><div class="list">
      <button class="row" id="shareAppRow"><div class="grow"><div class="t">Share the app</div><div class="s">Text a friend a link to the museum</div></div>${I.chev}</button>
      ${!isStandalone ? `<button class="row" id="install"><div class="grow"><div class="t">${mouse ? 'Install the app' : 'Add to Home Screen'}</div><div class="s">${mouse ? 'Its own window, works offline' : 'Full screen, works offline'}</div></div>${I.chev}</button>` : ''}
      ${M.links.map((l) => `<a class="row" href="${l.url}" target="_blank" rel="noopener"><div class="grow"><div class="t">${esc(l.label)}</div><div class="s">${esc(l.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</div></div>${I.chev}</a>`).join('')}
    </div></section>
    ${footer()}
  </div>`;
  bindPress(page);
  $('#install', page)?.addEventListener('click', () => showInstallSheet(true));
  $('#shareAppRow', page).addEventListener('click', showShareAppSheet);
}
function bindPress(page) {
  $$('[data-press]', page).forEach((b) => b.addEventListener('click', () => {
    const p = M.press[Number(b.dataset.press)];
    if (!p.pages.length) { toast('Clipping not available'); return; }
    openLightbox(p.pages.map((f, i) => ({ id: `p${f}`, t: p.title, sub: `${p.pub} · ${p.date}${p.pages.length > 1 ? ` · page ${i + 1} of ${p.pages.length}` : ''}`, xl: museumImg(f), local: true })), 0);
  }));
}

async function share(title, url) {
  if (navigator.share) { try { await navigator.share({ title, text: title, url }); } catch {} }
  else { try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch { toast(url, 4000); } }
}

/* ---------- full-screen viewer ---------- */
const lb = { open: false, items: [], idx: 0, el: $('#lightbox') };
function openLightbox(items, idx = 0) {
  Object.assign(lb, { open: true, items, idx, returnFocus: document.activeElement });
  const el = lb.el;
  el.className = 'lightbox';
  el.hidden = false;
  el.innerHTML = `
    <div class="lb-top"><button class="lb-btn" data-act="close" aria-label="Close">${I.close}</button><span class="lb-count"></span><span style="width:38px"></span></div>
    <div class="lb-track">${items.map((_, i) => `<div class="lb-slide" data-i="${i}"><img alt="" draggable="false"><div class="spinner"></div></div>`).join('')}</div>
    <div class="lb-bottom"><div class="lb-title"></div><div class="lb-sub"></div><div class="lb-actions"></div></div>
    ${items.length > 1 ? arrow('side-btn prev d-only', 'Previous photo') + arrow('side-btn next d-only', 'Next photo') : ''}`;
  $$('.side-btn', el).forEach((b) => b.addEventListener('click', () => stepLightbox(b.classList.contains('next') ? 1 : -1)));
  document.body.classList.add('locked');
  history.pushState({ lb: true }, '', location.href);
  const track = $('.lb-track', el);
  track.scrollLeft = idx * innerWidth;
  requestAnimationFrame(() => (track.scrollLeft = idx * innerWidth));
  updateLightbox();
  let st;
  track.addEventListener('scroll', () => {
    clearTimeout(st);
    st = setTimeout(() => { const i = Math.round(track.scrollLeft / innerWidth); if (i !== lb.idx) { resetZoom(); lb.idx = i; updateLightbox(); } }, 60);
  }, { passive: true });
  el.onclick = (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const im = lb.items[lb.idx];
    const act = b.dataset.act;
    if (act === 'close') history.back();
    else if (act === 'save') b.classList.toggle('on', toggleSaved(im));
    else if (act === 'share') share(parseTitle(im.t).name + ' · Pollack Advertising Museum', im.local ? M.site : pieceLink(im));
    else if (act === 'info') { const h = pieceHref(im); history.back(); setTimeout(() => { if (location.hash !== h) location.hash = h; }, 60); }
  };
  bindGestures(track);
  $('[data-act="close"]', el)?.focus({ preventScroll: true });
}
function stepLightbox(d) { resetZoom(); $('.lb-track', lb.el).scrollBy({ left: d * innerWidth, behavior: reduceMotion ? 'auto' : 'smooth' }); }
function loadSlide(i) {
  const slide = $(`.lb-slide[data-i="${i}"]`, lb.el);
  const im = lb.items[i];
  if (!slide || !im) return;
  const el = $('img', slide);
  if (el.dataset.state) return;
  el.dataset.state = 'low';
  const low = src(im.sm || im.sq || im.xl), high = src(im.xl || im.sm);
  el.onload = () => el.classList.add('loaded');
  el.onerror = () => el.classList.add('loaded');
  el.src = low;
  if (high !== low) { const pre = new Image(); pre.onload = () => { el.src = high; el.dataset.state = 'high'; }; pre.src = high; }
  el.alt = parseTitle(im.t).name;
}
function updateLightbox() {
  const im = lb.items[lb.idx];
  if (!im) return;
  [lb.idx, lb.idx + 1, lb.idx - 1, lb.idx + 2].forEach(loadSlide);
  markSeen(im);
  const { name, dims, model, year, part } = parseTitle(im.t);
  $$('.side-btn', lb.el).forEach((b) => { b.disabled = b.classList.contains('next') ? lb.idx >= lb.items.length - 1 : lb.idx === 0; });
  $('.lb-count', lb.el).textContent = lb.items.length > 1 ? `${lb.idx + 1} of ${fmt(lb.items.length)}` : '';
  $('.lb-title', lb.el).textContent = name;
  const brand = im.a && tree.albums[im.a] ? prettyName(brandOf(im.a)?.n || '') : '';
  $('.lb-sub', lb.el).textContent = im.sub || [model && `Baranger ${model}`, year, part, dims, model ? '' : brand].filter(Boolean).join(' · ');
  $('.lb-actions', lb.el).innerHTML = im.local ? `<button class="lb-btn" data-act="share">${I.share} Share</button>` : `
    <button class="lb-btn ${isSaved(im.id) ? 'on' : ''}" data-act="save">${I.heart} Save</button>
    <button class="lb-btn" data-act="share">${I.share} Share</button>
    ${location.hash.startsWith(pieceHref(im)) ? '' : `<button class="lb-btn" data-act="info">${I.info} Details</button>`}`;
}
function closeLightbox(silent) {
  if (!lb.open) return;
  lb.open = false;
  document.body.classList.remove('locked');
  const el = lb.el;
  const done = () => { el.hidden = true; el.innerHTML = ''; el.className = 'lightbox'; el.style.background = ''; };
  if (silent) done(); else { el.classList.add('closing'); setTimeout(done, 200); }
  if (!silent && lb.returnFocus?.isConnected) lb.returnFocus.focus({ preventScroll: true });
  $$('.wall a', view).forEach((a) => {
    const m = a.getAttribute('href')?.match(/piece\/\d+\/(\d+)/);
    if (!m) return;
    const has = $('.heart', a), on = isSaved(Number(m[1]));
    if (on && !has) a.insertAdjacentHTML('afterbegin', I.heart.replace('<svg', '<svg class="heart"'));
    if (!on && has) has.remove();
  });
}
addEventListener('popstate', () => { if (lb.open && !history.state?.lb) closeLightbox(); });

const Z = { s: 1, x: 0, y: 0 };
const curImg = () => $(`.lb-slide[data-i="${lb.idx}"] img`, lb.el);
function applyZoom(el = curImg(), animate = false) {
  if (!el) return;
  el.style.transition = animate ? 'transform 0.3s cubic-bezier(.2,.8,.2,1), opacity .3s' : 'opacity .3s';
  el.style.transform = Z.s === 1 && !Z.x && !Z.y ? '' : `translate(${Z.x}px, ${Z.y}px) scale(${Z.s})`;
  $('.lb-track', lb.el)?.classList.toggle('zoomed', Z.s > 1.01);
}
function resetZoom() { Object.assign(Z, { s: 1, x: 0, y: 0 }); applyZoom(curImg(), true); }
function zoomAt(cx, cy, ns) {
  const el = curImg();
  if (!el) return;
  const r = el.getBoundingClientRect();
  const ox = r.left - Z.x, oy = r.top - Z.y;
  const px = (cx - ox - Z.x) / Z.s, py = (cy - oy - Z.y) / Z.s;
  Z.s = ns; Z.x = cx - ox - px * ns; Z.y = cy - oy - py * ns;
}
function clampPan() {
  const el = curImg();
  if (!el) return;
  const sw = el.offsetWidth * Z.s, sh = el.offsetHeight * Z.s, l = el.offsetLeft, t = el.offsetTop;
  const c = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  Z.x = sw <= innerWidth ? (innerWidth - sw) / 2 - l : c(Z.x, innerWidth - sw - l, -l);
  Z.y = sh <= innerHeight ? (innerHeight - sh) / 2 - t : c(Z.y, innerHeight - sh - t, -t);
}
function bindGestures(track) {
  let t0 = null, mode = null, startDist = 0, startScale = 1, lastTap = 0, tapTimer = null, startZ = null, vy = 0, lastY = 0, lastT = 0;
  const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  const mid = (a, b) => ({ x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 });
  track.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) { mode = 'pinch'; startDist = dist(e.touches[0], e.touches[1]); startScale = Z.s; startZ = { ...Z }; e.preventDefault(); return; }
    const t = e.touches[0];
    t0 = { x: t.clientX, y: t.clientY, time: Date.now() };
    startZ = { ...Z };
    mode = Z.s > 1.01 ? 'pan' : null;
    lastY = t.clientY; lastT = Date.now(); vy = 0;
  }, { passive: false });
  track.addEventListener('touchmove', (e) => {
    if (mode === 'pinch' && e.touches.length === 2) {
      e.preventDefault();
      const m = mid(e.touches[0], e.touches[1]);
      Object.assign(Z, startZ);
      zoomAt(m.x, m.y, Math.min(5, Math.max(0.8, startScale * dist(e.touches[0], e.touches[1]) / startDist)));
      applyZoom();
      return;
    }
    if (!t0 || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - t0.x, dy = t.clientY - t0.y;
    if (mode === 'pan') { e.preventDefault(); Z.x = startZ.x + dx; Z.y = startZ.y + dy; applyZoom(); return; }
    if (!mode && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.2) mode = 'dismiss';
    if (mode === 'dismiss') {
      e.preventDefault();
      const now = Date.now();
      vy = (t.clientY - lastY) / Math.max(1, now - lastT); lastY = t.clientY; lastT = now;
      const el = curImg();
      if (el) { el.style.transition = 'none'; el.style.transform = `translate(${dx * 0.4}px, ${dy}px) scale(${1 - Math.min(0.25, Math.abs(dy) / 1200)})`; }
      lb.el.style.background = `rgba(0,0,0,${Math.max(0, 1 - Math.abs(dy) / 400)})`;
      lb.el.classList.add('chrome-off');
    }
  }, { passive: false });
  track.addEventListener('touchend', (e) => {
    if (mode === 'pinch') {
      if (e.touches.length) return;
      if (Z.s < 1.05) Object.assign(Z, { s: 1, x: 0, y: 0 }); else clampPan();
      applyZoom(curImg(), true); mode = null; t0 = null; return;
    }
    if (mode === 'pan') { clampPan(); applyZoom(curImg(), true); mode = null; t0 = null; return; }
    if (mode === 'dismiss') {
      const dy = (e.changedTouches[0]?.clientY ?? 0) - t0.y;
      mode = null; t0 = null;
      if (Math.abs(dy) > 110 || Math.abs(vy) > 0.6) { history.back(); return; }
      const el = curImg();
      if (el) { el.style.transition = 'transform .3s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; }
      lb.el.style.background = ''; lb.el.classList.remove('chrome-off');
      return;
    }
    if (t0 && Date.now() - t0.time < 300) {
      const t = e.changedTouches[0];
      if (Math.hypot(t.clientX - t0.x, t.clientY - t0.y) < 10) {
        const now = Date.now();
        if (now - lastTap < 300) {
          clearTimeout(tapTimer); lastTap = 0;
          if (Z.s > 1.01) resetZoom(); else { zoomAt(t.clientX, t.clientY, 2.6); clampPan(); applyZoom(curImg(), true); }
          e.preventDefault();
        } else { lastTap = now; tapTimer = setTimeout(() => lb.el.classList.toggle('chrome-off'), 280); }
      }
    }
    t0 = null; mode = null;
  });
  if (!mouse) { track.addEventListener('dblclick', (e) => { if (Z.s > 1.01) resetZoom(); else { zoomAt(e.clientX, e.clientY, 2.6); clampPan(); applyZoom(curImg(), true); } }); return; }
  // mouse and trackpad: click to zoom, drag to move around, wheel or pinch to zoom in and out
  let drag = null;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    drag = { x: e.clientX, y: e.clientY, z: { ...Z }, moved: false };
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4) drag.moved = true;
    if (drag.moved && drag.z.s > 1.01) { track.classList.add('dragging'); Z.x = drag.z.x + dx; Z.y = drag.z.y + dy; applyZoom(); }
  });
  const drop = (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    track.classList.remove('dragging');
    if (e.type === 'pointercancel') return;
    if (d.moved) { if (Z.s > 1.01) { clampPan(); applyZoom(curImg(), true); } return; }
    if (Z.s > 1.01) resetZoom(); else { zoomAt(e.clientX, e.clientY, 2.4); clampPan(); applyZoom(curImg(), true); }
  };
  track.addEventListener('pointerup', drop);
  track.addEventListener('pointercancel', drop);
  track.addEventListener('wheel', (e) => {
    // a sideways swipe on a trackpad still turns the page
    if (!e.ctrlKey && Z.s <= 1.01 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    const s = Math.min(5, Math.max(1, Z.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022))));
    if (s <= 1.01) { if (Z.s !== 1) resetZoom(); return; }
    zoomAt(e.clientX, e.clientY, s); clampPan(); applyZoom();
  }, { passive: false });
}
addEventListener('keydown', (e) => {
  if (!lb.open) return;
  const track = $('.lb-track', lb.el);
  if (e.key === 'Escape') history.back();
  if (e.key === 'Tab') trapTab(e, lb.el);
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(e.key === 'ArrowRight' ? 1 : -1); }
});
addEventListener('resize', () => { if (lb.open) $('.lb-track', lb.el).scrollLeft = lb.idx * innerWidth; });

function trapTab(e, root) {
  const f = $$('button, a[href], input', root).filter((n) => !n.disabled && n.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
window.mapTrapTab = trapTab;

/* ---------- install sheet ---------- */
function closeSheet() { $$('.sheet, .sheet-backdrop').forEach((n) => n.remove()); }
// "Share the app": text a friend the link (opens Messages with it typed in), or use the system share sheet / copy
const SHARE_APP_TEXT = 'Check out the Pollack Advertising Museum app, home of the world’s largest collection of advertising statues:';
const homeLink = () => appLink('');
const smsHref = (body) => `sms:${isIOS ? '&' : '?'}body=${encodeURIComponent(body)}`;
function showShareAppSheet() {
  closeSheet();
  const url = homeLink();
  document.body.insertAdjacentHTML('beforeend', `
    <div class="sheet-backdrop"></div>
    <div class="sheet share-sheet" role="dialog" aria-label="Share the app"><div class="grab"></div>
      <h3>Share the museum</h3>
      <p>Send friends a link. It opens right in their browser, and they can add it to their Home Screen too.</p>
      <div class="share-url">${I.link}<span>${esc(url.replace(/^https?:\/\//, ''))}</span></div>
      <a class="pill" id="shareText" href="${esc(smsHref(`${SHARE_APP_TEXT} ${url}`))}">${I.sms} Text a friend</a>
      <div class="share-more">
        ${navigator.share ? `<button class="pill ghost" id="shareMore">${I.share} More options</button>` : ''}
        ${mouse ? `<a class="pill ghost" id="shareMail" href="mailto:?subject=${encodeURIComponent('Pollack Advertising Museum')}&body=${encodeURIComponent(`${SHARE_APP_TEXT} ${url}`)}">Email</a>` : ''}
        <button class="pill ghost" id="shareCopy">${I.link} Copy link</button>
      </div>
    </div>`);
  $('.sheet-backdrop').onclick = closeSheet;
  $('#shareText').addEventListener('click', () => { haptic(); setTimeout(closeSheet, 300); });
  $('#shareMore')?.addEventListener('click', async () => {
    try { await navigator.share({ title: 'Pollack Advertising Museum', text: SHARE_APP_TEXT, url }); closeSheet(); } catch {}
  });
  $('#shareCopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(url); toast('Link copied'); closeSheet(); } catch { toast(url, 4000); }
  });
}
// Chrome and Edge can install the app straight from a button
let installPrompt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; });
function showInstallSheet(force) {
  if (isStandalone) return;
  if (force && installPrompt) { installPrompt.prompt(); installPrompt = null; return; }
  if (!force && (store.get('map.installDismissed', false) || !isIOS)) return;
  closeSheet();
  document.body.insertAdjacentHTML('beforeend', `
    <div class="sheet-backdrop"></div>
    <div class="sheet" role="dialog" aria-label="Add to Home Screen"><div class="grab"></div>
      <h3>${mouse ? 'Keep the museum on your computer' : 'Put the museum on your Home Screen'}</h3>
      <p>It opens ${mouse ? 'in its own window' : 'full screen'} like an app and works offline.</p>
      ${isIOS ? `<ol><li><span class="n">1</span><span>Tap ${I.share} <b>Share</b> in Safari</span></li><li><span class="n">2</span><span>Choose <b>Add to Home Screen</b> ${I.plusbox}</span></li><li><span class="n">3</span><span>Tap <b>Add</b></span></li></ol>`
      : `<ol><li><span class="n">1</span><span>${mouse ? 'In Safari, open the <b>File</b> menu. In Chrome or Edge, open the browser menu' : 'Open your browser menu'}</span></li><li><span class="n">2</span><span>Choose <b>${mouse ? 'Add to Dock</b> or <b>Install' : 'Install app'}</b></span></li></ol>`}
      <button class="pill" id="sheetOk">Got it</button>
    </div>`);
  const dismiss = () => { store.set('map.installDismissed', true); closeSheet(); };
  $('.sheet-backdrop').onclick = dismiss;
  $('#sheetOk').onclick = dismiss;
}

/* ---------- connectivity & updates ---------- */
addEventListener('offline', () => toast('You’re offline. Saved pieces still work.', 3000));
addEventListener('online', () => toast('Back online'));
if ('serviceWorker' in navigator) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    const had = !!navigator.serviceWorker.controller;
    let shown = false;
    // a new version took over: reload quietly next time the app is in the background, or now if tapped
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had || shown) return;
      shown = true;
      const reloadWhenHidden = () => { if (document.hidden) location.reload(); };
      document.addEventListener('visibilitychange', reloadWhenHidden);
      toast(`A new version is ready. ${tap} to refresh.`, 6000, () => location.reload());
    });
  });
}

function goSearch() {
  const focus = () => { const q = $('#q'); if (q) { q.focus(); q.select(); } };
  if (current.name === 'explore' && $('#q')) { scrollTo({ top: 0 }); focus(); return; }
  location.hash = '#/explore';
  let n = 0;
  const wait = setInterval(() => { if ($('.p-explore #q', view) || ++n > 60) { clearInterval(wait); focus(); } }, 50);
}
$('#navSearch').addEventListener('click', goSearch);
$('#navShare').addEventListener('click', showShareAppSheet);
wide.addEventListener('change', () => { $$('[style*="translate"]', view).forEach((el) => { el.style.translate = ''; }); moveLens(false); });
bindKeys({ search: goSearch, busy: () => lb.open || feedOpen(), closeDialog: () => $('.sheet-backdrop')?.click() });

route();
const visits = store.get('map.visits', 0) + 1;
store.set('map.visits', visits);
if (!store.get('map.welcomed', false) && !/[?&](nointro|splash)/.test(location.search) && (!navigator.webdriver || /[?&]welcome/.test(location.search))) setTimeout(showWelcome, introDone ? 600 : 2900);
else if (visits >= 3) setTimeout(() => showInstallSheet(false), 6000);

/* ---------- first-run welcome ---------- */
function showWelcome() {
  if (store.get('map.welcomed', false) || lb.open || feedOpen()) return;
  const cards = [
    { k: 'Welcome', t: 'The world’s largest collection of advertising statues', b: `${fmt(M.record)} mascots, signs and displays, plus more than 140 of the ${M.baranger.designsMade} animated Baranger window displays ever made. Today has something new every day.`, icon: I.trophy },
    { k: 'Listen', t: 'Put on headphones', b: `Guided tours talk you through the collection and move on by themselves. ${tap} Listen on any piece to hear its story.`, icon: I.headphones },
    { k: 'Collect', t: 'Every piece you open gets a stamp', b: 'Save favorites, earn badges in your passport and test yourself in Play.', icon: I.star },
  ];
  if (!isStandalone && isIOS) cards.push({ k: 'Tip', t: 'Keep it on your Home Screen', b: 'In Safari, tap Share, then Add to Home Screen. It opens full screen and works offline.', icon: I.plusbox });
  let i = 0;
  closeSheet();
  document.body.insertAdjacentHTML('beforeend', `<div class="sheet-backdrop"></div>
    <div class="sheet welcome" role="dialog" aria-modal="true" aria-label="Welcome"><div class="grab"></div>
      <div class="wl-body"></div>
      <div class="wl-dots">${cards.map(() => '<i></i>').join('')}</div>
      <button class="pill" id="wlNext"></button>
      <button class="wl-skip" id="wlSkip">Skip</button>
    </div>`);
  const sheet = $('.sheet.welcome');
  const done = () => { store.set('map.welcomed', true); store.set('map.installDismissed', true); closeSheet(); };
  const paint = () => {
    const c = cards[i];
    $('.wl-body', sheet).innerHTML = `<span class="wl-ic">${c.icon}</span><div class="kicker">${esc(c.k)}</div><h3>${esc(c.t)}</h3><p>${esc(c.b)}</p>`;
    $$('.wl-dots i', sheet).forEach((d, k) => d.classList.toggle('on', k === i));
    $('#wlNext', sheet).textContent = i < cards.length - 1 ? 'Next' : 'Start exploring';
    $('#wlSkip', sheet).hidden = i === cards.length - 1;
  };
  paint();
  $('#wlNext', sheet).addEventListener('click', () => { haptic(); if (++i >= cards.length) done(); else paint(); });
  $('#wlSkip', sheet).addEventListener('click', done);
  $('.sheet-backdrop').addEventListener('click', done);
  $('#wlNext', sheet).focus({ preventScroll: true });
}
