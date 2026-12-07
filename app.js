/* Pollack Advertising Museum — app shell */
import { renderBaranger, parseBaranger } from './baranger.js';
const M = window.MUSEUM;
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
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

/* ---------- Icons ---------- */
const I = {
  chev: '<svg class="chev" viewBox="0 0 8 14"><path d="m1 1 6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 13 22"><path d="M11 2 2 11l9 9"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.3-9.4C1.4 8 3.6 4.5 7.2 4.5c2 0 3.4 1.1 4.8 2.8 1.4-1.7 2.8-2.8 4.8-2.8 3.6 0 5.8 3.5 4.5 7.1C19.5 16.4 12 21 12 21z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 2.5 7.5 7l1.4 1.4L11 6.3V15h2V6.3l2.1 2.1L16.5 7zM5 10v10.5A1.5 1.5 0 0 0 6.5 22h11a1.5 1.5 0 0 0 1.5-1.5V10h-4v2h2v8H7v-8h2v-2z"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M17 3l4 4-4 4V8h-2.6l-3 3.4-1.3-1.5L13.5 6H17zM3 6h4.5l9 10H17v-3l4 4-4 4v-3h-1.4l-9-10H3zm0 10h3.6l2-2.3 1.4 1.5L7.4 18H3z"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M14 3h7v7h-2V6.4l-8.3 8.3-1.4-1.4L17.6 5H14zM5 5h6v2H6v11h11v-5h2v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M11 3h2v10.2l3.6-3.6L18 11l-6 6-6-6 1.4-1.4 3.6 3.6zM4 19h16v2H4z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m9 16.2-4.2-4.2-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>',
  trophy: '<svg viewBox="0 0 24 24"><path d="M7 3h10v2h4v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V17h3v2H8v-2h3v-2.1A5 5 0 0 1 7.4 12H7a4 4 0 0 1-4-4V5h4zm10 4v3a2 2 0 0 0 2-2V7zM5 7v1a2 2 0 0 0 2 2V7z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.5A2.5 2.5 0 1 0 12 11.5 2.5 2.5 0 0 0 12 6.5z"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><path d="M7 2h2v2h6V2h2v2h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3zm-2 8v9h14v-9z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 2 2.9 6.9 7.1.6-5.4 4.7 1.6 7.3L12 17.7 5.8 21.5l1.6-7.3L2 9.5l7.1-.6z"/></svg>',
  plusbox: '<svg viewBox="0 0 24 24"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm6 4v4H7v2h4v4h2v-4h4v-2h-4V7z"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M2 8.5a15 15 0 0 1 20 0l-1.5 1.6a12.8 12.8 0 0 0-17 0zm3.6 3.6a10 10 0 0 1 12.8 0l-1.5 1.6a7.8 7.8 0 0 0-9.8 0zM12 15a3 3 0 0 1 2.2 1L12 18.4 9.8 16A3 3 0 0 1 12 15zM3 3l18 18-1.4 1.4L1.6 4.4z"/></svg>',
};

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg, ms = 2200) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

/* ---------- Data ---------- */
const FALLBACK_TREE = {
  base: 'https://pollackmuseum.com/photos/',
  total: 7376,
  offline: true,
  roots: [252, 1, 165, 159],
  albums: {
    252: { n: 'Baranger', t: 148, i: 148, c: [], th: '_data/i/upload/2025/06/10/20250610112348-07c3e575-th.jpg' },
    1: { n: 'Miscellaneous-A-M', t: 4425, i: 0, c: [], th: '_data/i/galleries/Miscellaneous-A-M/E/Early-Times/Early-Times-Bourbon-12-x-13.5-x-6-th.jpg' },
    165: { n: 'Miscellaneous-N-Z', t: 2383, i: 0, c: [], th: '_data/i/galleries/Miscellaneous-N-Z/T/Triumph/Triumph-50-x-16-x-7-th.jpg' },
    159: { n: 'Slot-Machine', t: 421, i: 319, c: [], th: '_data/i/upload/2025/06/10/20250610132226-43243a5c-th.jpg' },
  },
};
const ROOT_BLURBS = {
  Baranger: 'Animated window displays from the Baranger Studios',
  'Miscellaneous-A-M': 'Brand statues, signs and figures, A to M',
  'Miscellaneous-N-Z': 'Brand statues, signs and figures, N to Z',
  'Slot-Machine': 'Vintage slot machines and trade stimulators',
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
  try { tree = await getJSON('data/tree.json'); }
  catch { tree = FALLBACK_TREE; }
  return tree;
}
async function loadAlbum(id) {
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
const src = (p) => (!p ? '' : /^https?:/.test(p) ? p : (tree?.base || FALLBACK_TREE.base) + p);
const museumImg = (f) => M.img + f;
const pieceUrl = (im) => `${tree?.base || FALLBACK_TREE.base}picture.php?/${im.id}/category/${im.a}`;

/* Clean up names like "Early-Times-Bourbon-12-x-13.5-x-6" */
function prettyName(n) {
  let s = String(n || '');
  s = s.replace(/-([A-Z])-([A-Z])$/, ' $1–$2'); // Miscellaneous-A-M -> Miscellaneous A–M
  if (!/\s/.test(s)) s = s.replace(/[-_]+/g, ' ');
  return s.replace(/\s+/g, ' ').trim();
}
function parseTitle(raw) {
  const b = /\bM[\s-]*\d/.test(raw || '') ? parseBaranger(decode(raw)) : null;
  if (b && (b.year || b.model)) return { name: b.name, dims: '', model: b.model, year: b.year, part: b.part };
  let s = prettyName(decode(raw)).replace(/\.(jpe?g|png|gif)$/i, '');
  const m = s.match(/\s*(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)(?:\s*[x×]\s*(\d+(?:\.\d+)?))?\s*(?:in\.?|"|inches)?\s*$/i);
  let dims = '';
  if (m && m.index > 0) {
    dims = [m[1], m[2], m[3]].filter(Boolean).join(' × ') + ' in';
    s = s.slice(0, m.index).trim();
  }
  return { name: s || prettyName(raw), dims };
}
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

function albumPath(id) {
  const out = [];
  let a = tree.albums[id];
  let cur = id;
  while (a) { out.unshift({ id: cur, n: a.n }); cur = a.p; a = cur ? tree.albums[cur] : null; }
  return out;
}

/* ---------- Saved & offline ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};
let saved = store.get('map.saved', []);
const isSaved = (id) => saved.some((s) => s.id === id);
function toggleSaved(im) {
  if (isSaved(im.id)) { saved = saved.filter((s) => s.id !== im.id); toast('Removed from Saved'); }
  else { saved.unshift({ id: im.id, t: im.t, sq: im.sq, sm: im.sm, xl: im.xl, a: im.a, w: im.w, h: im.h }); toast('Saved'); }
  store.set('map.saved', saved);
  return isSaved(im.id);
}
let offlineAlbums = store.get('map.offline', {});

async function saveAlbumOffline(id, imgs, onProgress) {
  const cache = await caches.open('map-offline');
  await cache.add(`data/albums/${id}.json`).catch(() => {});
  let done = 0;
  const urls = imgs.flatMap((im) => [src(im.sq), src(im.sm)]).filter(Boolean);
  const queue = [...new Set(urls)];
  const worker = async () => {
    while (queue.length) {
      const u = queue.shift();
      try {
        if (!(await caches.match(u))) {
          const res = await fetch(u, { mode: 'no-cors' });
          await cache.put(u, res);
        }
      } catch {}
      onProgress(++done / urls.length);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  offlineAlbums[id] = imgs.length;
  store.set('map.offline', offlineAlbums);
}

/* ---------- Image helpers ---------- */
function onImgLoad(root = view) {
  $$('img.fade:not(.loaded), .grid img:not(.loaded)', root).forEach((img) => {
    if (img.complete && img.naturalWidth) img.classList.add('loaded');
    else {
      img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
      img.addEventListener('error', () => img.classList.add('loaded'), { once: true });
    }
  });
}
const imgTag = (url, alt = '', cls = 'fade', eager = false) =>
  `<img class="${cls}" src="${esc(url)}" alt="${esc(alt)}" ${eager ? '' : 'loading="lazy"'} decoding="async">`;

/* ---------- Page chrome ---------- */
function navbar({ title, back, right = '' }) {
  return `<header class="navbar"><div class="inner">
    ${back ? `<a class="back" href="${back.href}" data-back>${I.back}<span>${esc(back.label)}</span></a>` : '<span></span>'}
    <div class="small-title">${esc(title)}</div>
    <div class="right">${right}</div>
  </div></header>`;
}
function bindNavbar() {
  const bar = $('.navbar', view);
  if (!bar) return;
  const update = () => bar.classList.toggle('scrolled', scrollY > 38);
  update();
  scrollHandler = update;
}
let scrollHandler = null;
addEventListener('scroll', () => scrollHandler && scrollHandler(), { passive: true });

/* ---------- Router ---------- */
const TAB_OF = { home: 'home', collection: 'collection', album: 'collection', search: 'collection', baranger: 'baranger', saved: 'saved', story: 'story' };
let current = { key: null, depth: 0 };
const scrollMemo = {};

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  return { name: parts[0] || 'home', arg: parts[1], params: new URLSearchParams(qs || ''), key: h || 'home' };
}
function depthOf(r) {
  if (r.name === 'album' && tree?.albums[r.arg]) return albumPath(Number(r.arg)).length;
  if (r.name === 'search') return 1;
  return 0;
}

async function route() {
  if (lb.open) closeLightbox(true);
  closeSheet();
  const r = parseHash();
  scrollMemo[current.key] = scrollY;
  await loadTree();
  const depth = depthOf(r);
  const sameTab = TAB_OF[r.name] === TAB_OF[current.name];
  const anim = !current.key ? 'tab' : sameTab ? (depth >= current.depth ? '' : 'back') : 'tab';
  const goingBack = anim === 'back' || (anim === 'tab' && scrollMemo[r.key] != null && popped);
  popped = false;
  current = { key: r.key, depth, name: r.name };

  document.body.dataset.page = r.name;
  document.body.dataset.page = r.name;
  $$('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === TAB_OF[r.name]));
  scrollHandler = null;
  const page = document.createElement('div');
  page.className = `page ${anim} ${r.name}`;
  try {
    const fn = { home: pageHome, collection: pageCollection, album: pageAlbum, search: pageSearch, baranger: pageBaranger, saved: pageSaved, story: pageStory }[r.name] || pageHome;
    await fn(page, r);
  } catch (err) {
    console.error(err);
    page.innerHTML = navbar({ title: 'Oops' }) + `<div class="wrap">${emptyState('Couldn’t load this page', navigator.onLine ? 'Please try again in a moment.' : 'You’re offline, and this page hasn’t been saved yet.')}</div>`;
  }
  view.replaceChildren(page);
  bindNavbar();
  onImgLoad(page);
  const y = goingBack ? scrollMemo[r.key] || 0 : 0;
  scrollTo(0, y);
  requestAnimationFrame(() => scrollTo(0, y));
}
let popped = false;
addEventListener('popstate', () => { popped = true; });
addEventListener('hashchange', route);

// Tapping the active tab scrolls to top (like iOS)
$$('.tabbar a').forEach((a) =>
  a.addEventListener('click', (e) => {
    if (a.classList.contains('active') && location.hash === a.getAttribute('href')) {
      e.preventDefault();
      scrollTo({ top: 0, behavior: 'smooth' });
    }
  })
);
// Back links use history when possible so scroll restores
view.addEventListener('click', (e) => {
  const b = e.target.closest('[data-back]');
  if (b && history.length > 1 && sessionStorage.getItem('map.navved')) {
    e.preventDefault();
    history.back();
  }
});
addEventListener('hashchange', () => sessionStorage.setItem('map.navved', '1'), { once: true });

function emptyState(title, body, icon = I.star) {
  return `<div class="empty">${icon}<h3>${esc(title)}</h3><p>${esc(body)}</p></div>`;
}

/* ---------- Home ---------- */
async function pageHome(page) {
  const roots = tree.roots.map((id) => ({ id, ...tree.albums[id] }));
  page.innerHTML = `
  <section class="hero">
    <span class="badge">${I.trophy.replace('<svg', '<svg width="14" height="14" fill="currentColor"')} Guinness World Record</span>
    <h1>Pollack<br>Advertising<br>Museum</h1>
    <p>Fifty years of collecting three-dimensional advertising, from ${esc(M.location)}.</p>
    <div class="counter"><span class="num" data-count="${M.record}">0</span><span class="lbl">advertising statues, the largest collection on Earth</span></div>
    <div class="cta-row">
      <a class="btn light" href="#/collection">Explore the collection</a>
      <a class="btn ghost" href="#/story">Our story</a>
    </div>
  </section>
  <div class="wrap">
    <section class="section">
      <a class="bx-feature pressable" href="#/baranger">
        <div class="bx-feature-art" id="bxArt"></div>
        <div class="bx-feature-txt">
          <div class="bx-eyebrow">A very special collection</div>
          <div class="bx-feature-title">Baranger Motions</div>
          <div class="bx-feature-sub">Animated window displays, 1937–1959. Explore the timeline, themes and checklist.</div>
          <span class="bx-feature-cta">Step inside ${I.chev}</span>
        </div>
      </a>
    </section>

    <section class="section">
      <div class="section-head"><div><div class="eyebrow">From the shelves</div><h2>Today’s pick</h2></div></div>
      <div class="card pick" id="pick">
        <div class="ph skel"></div>
        <div class="meta"><div class="grow"><div class="t">&nbsp;</div><div class="s">&nbsp;</div></div>
        <button class="shuffle" aria-label="Show another piece">${I.shuffle}</button></div>
      </div>
    </section>

    <section class="section">
      <div class="section-head"><div><div class="eyebrow">${fmt(tree.total || 7376)} photos</div><h2>The collection</h2></div><a href="#/collection">See all</a></div>
      <div class="cats">
        ${roots.map((a) => `<a class="card cat pressable" href="#/album/${a.id}">${imgTag(src(a.th), a.n)}<div class="txt"><div class="n">${esc(prettyName(a.n))}</div><div class="c">${fmt(a.t)} pieces</div></div></a>`).join('')}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><div><div class="eyebrow">Mesa, Arizona</div><h2>Inside the museum</h2></div></div>
      <div class="rail" id="inside">
        ${M.gallery.map((f, i) => `<button class="card photo-card pressable" data-i="${i}" aria-label="Museum photo ${i + 1}">${imgTag(museumImg(f))}</button>`).join('')}
      </div>
    </section>

    <section class="section">
      <button class="card fact pressable" id="fact"><div class="eyebrow">Did you know?</div><p></p><span class="fact-more">Tap for another</span></button>
    </section>

    <section class="section">
      <a class="card story-teaser pressable" href="#/story">
        ${imgTag(museumImg(M.welcome.portrait), M.founder, 'fade')}
        <div><div class="eyebrow">Meet the collector</div><div class="t">${esc(M.founder)}</div><div class="s">How a lifelong habit became a world record.</div></div>
      </a>
    </section>

    <section class="section">
      <div class="section-head"><div><div class="eyebrow">In the news</div><h2>Press</h2></div><a href="#/story?s=press">All press</a></div>
      <div class="rail">
        ${M.press.map((p, i) => `<button class="card press-card pressable" data-press="${i}" style="text-align:left"><div class="pub">${esc(p.pub)}</div><div class="t">${esc(p.title)}</div><div class="d">${esc(p.date)}</div></button>`).join('')}
      </div>
    </section>
    ${footer()}
  </div>`;

  countUp($('[data-count]', page));
  $$('#inside [data-i]', page).forEach((b) =>
    b.addEventListener('click', () => openLightbox(M.gallery.map((f, i) => ({ id: `g${i}`, t: 'Inside the Pollack Advertising Museum', xl: museumImg(f), sm: museumImg(f), local: true })), Number(b.dataset.i)))
  );
  bindPress(page);
  const factEl = $('#fact', page);
  let fi = new Date().getDate() % M.facts.length;
  const showFact = () => { $('p', factEl).textContent = M.facts[fi % M.facts.length]; fi++; };
  showFact();
  factEl.addEventListener('click', () => { factEl.classList.remove('flip'); void factEl.offsetWidth; factEl.classList.add('flip'); showFact(); });
  // Baranger feature art: a fan of three motions
  const bId = tree.roots.find((id) => /baranger/i.test(tree.albums[id].n));
  if (bId) loadAlbum(bId).then((imgs) => {
    const picks = imgs.filter((_, i) => i % Math.max(1, Math.floor(imgs.length / 3)) === 0).slice(0, 3);
    const art = $('#bxArt', page);
    if (art) { art.innerHTML = picks.map((im) => imgTag(src(im.sm || im.sq), '', 'fade', true)).join(''); onImgLoad(art); }
  }).catch(() => {});
  const pick = $('#pick', page);
  const showPick = async (random) => {
    const btn = $('.shuffle', pick);
    btn.classList.remove('spin'); void btn.offsetWidth; btn.classList.add('spin');
    try {
      const im = await randomPiece(random);
      const { name, dims } = parseTitle(im.t);
      const path = albumPath(im.a).map((a) => prettyName(a.n)).slice(-1)[0];
      $('.ph', pick).outerHTML = `<button class="ph" aria-label="Open ${esc(name)}">${imgTag(src(im.xl || im.sm), name, 'fade', true)}</button>`;
      $('.t', pick).textContent = name;
      $('.s', pick).textContent = [dims, path !== name ? path : ''].filter(Boolean).join(' · ') || 'From the collection';
      $('.ph', pick).onclick = () => openLightbox([im], 0);
      onImgLoad(pick);
    } catch {
      pick.style.display = 'none';
    }
  };
  $('.shuffle', pick).addEventListener('click', () => showPick(true));
  showPick(false);
}

function seeded(seed) {
  let x = seed % 2147483647;
  return () => ((x = (x * 48271) % 2147483647) / 2147483647);
}
async function randomPiece(random) {
  const ids = Object.keys(tree.albums).map(Number).filter((id) => tree.albums[id].i > 0);
  if (!ids.length) throw new Error('no data');
  const d = new Date();
  const rnd = random ? Math.random : seeded(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate());
  // weight albums by size so every piece has an equal chance
  const total = ids.reduce((s, id) => s + tree.albums[id].i, 0);
  let r = rnd() * total;
  let id = ids[0];
  for (const a of ids) { r -= tree.albums[a].i; if (r <= 0) { id = a; break; } }
  const imgs = await loadAlbum(id);
  return imgs[Math.floor(rnd() * imgs.length)];
}

function countUp(el) {
  if (!el) return;
  const target = Number(el.dataset.count);
  if (sessionStorage.getItem('map.counted') || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = fmt(target); return; }
  sessionStorage.setItem('map.counted', '1');
  const t0 = performance.now(), dur = 1600;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 4))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function footer() {
  const when = tree.generated ? new Date(tree.generated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : null;
  return `<p class="foot">Pollack Advertising Museum · ${esc(M.location)}<br>
    ${when ? `Collection updated ${esc(when)}<br>` : ''}
    <a href="${M.site}" target="_blank" rel="noopener">pollackmuseum.com</a></p>`;
}

/* ---------- Collection ---------- */
async function pageCollection(page) {
  const roots = tree.roots.map((id) => ({ id, ...tree.albums[id] }));
  page.innerHTML = navbar({ title: 'Collection', right: `<a class="icon-btn" href="#/search" aria-label="Search"><svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></a>` }) + `
  <div class="wrap">
    <h1 class="large-title">Collection</h1>
    <p class="subtitle">${fmt(tree.total || 7376)} photographs of ${fmt(M.record)} pieces${tree.offline ? ` · <span class="offline-pill">${I.wifi} Limited offline view</span>` : ''}</p>
    <a class="searchbox" href="#/search"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span style="color:var(--ink-3)">Search brands, characters, years</span></a>
    <div class="cats">
      ${roots.map((a) => `<a class="card cat pressable" href="#/album/${a.id}">${imgTag(src(a.th), a.n)}<div class="txt"><div class="n">${esc(prettyName(a.n))}</div><div class="c">${fmt(a.t)} pieces</div></div></a>`).join('')}
    </div>
    <div class="section">
      <div class="list">
        ${roots.map((a) => `<a class="row" href="#/album/${a.id}">${imgTag(src(a.th), '', 'thumb fade')}<div class="grow"><div class="t">${esc(prettyName(a.n))}</div><div class="s">${esc(ROOT_BLURBS[a.n] || `${fmt(a.t)} pieces`)}</div></div>${I.chev}</a>`).join('')}
      </div>
    </div>
  </div>`;
}

async function pageAlbum(page, r) {
  const id = Number(r.arg);
  const a = tree.albums[id];
  if (!a) {
    page.innerHTML = navbar({ title: 'Collection', back: { href: '#/collection', label: 'Collection' } }) +
      `<div class="wrap">${emptyState('Album not available', tree.offline ? 'Connect to the internet to load the full catalog.' : 'This album may have moved.')}
      <p style="text-align:center"><a class="btn tonal" href="${FALLBACK_TREE.base}index.php?/category/${id}" target="_blank" rel="noopener">Open on pollackmuseum.com</a></p></div>`;
    return;
  }
  const path = albumPath(id);
  const parent = path.length > 1 ? path[path.length - 2] : null;
  const back = parent ? { href: `#/album/${parent.id}`, label: prettyName(parent.n) } : { href: '#/collection', label: 'Collection' };
  const title = prettyName(a.n);
  const kids = a.c.map((cid) => ({ id: cid, ...tree.albums[cid] }));

  let imgs = [];
  if (a.i > 0) {
    try { imgs = await loadAlbum(id); }
    catch { imgs = null; }
  }
  const isOffline = offlineAlbums[id];
  const right = imgs && imgs.length ? `<button class="icon-btn" id="shareAlbum" aria-label="Share album">${I.share}</button>` : '';

  // Letter sections for long brand lists
  let kidsHTML = '';
  if (kids.length) {
    const useLetters = kids.length > 20;
    const groups = new Map();
    for (const k of kids) {
      const L = useLetters ? (prettyName(k.n)[0] || '#').toUpperCase().replace(/[^A-Z]/, '#') : '';
      if (!groups.has(L)) groups.set(L, []);
      groups.get(L).push(k);
    }
    kidsHTML = [...groups].map(([L, list]) => `
      ${useLetters ? `<h3 class="letter-head" id="L-${L}">${L}</h3>` : ''}
      <div class="albums">${list.map((k) => `<a class="album pressable ${k.c.length ? 'stack' : ''}" href="#/album/${k.id}">
        <div class="cover">${k.th ? imgTag(src(k.th), '') : ''}</div>
        <div class="t">${esc(prettyName(k.n))}</div><div class="s">${fmt(k.t)} ${k.t === 1 ? 'piece' : 'pieces'}</div></a>`).join('')}</div>`).join('');
    if (useLetters && groups.size > 4) {
      kidsHTML += `<div class="jump" id="jump">${[...groups.keys()].map((L) => `<span data-l="${L}">${L}</span>`).join('')}</div>`;
    }
  }

  page.innerHTML = navbar({ title, back, right }) + `
  <div class="wrap">
    <div class="eyebrow" style="margin-top:6px">${path.slice(0, -1).map((p) => esc(prettyName(p.n))).join(' › ') || 'Collection'}</div>
    <h1 class="large-title">${esc(title)}</h1>
    <p class="subtitle">${a.c.length ? `${fmt(a.c.length)} ${a.c.length === 1 ? 'album' : 'albums'} · ` : ''}${fmt(a.t)} ${a.t === 1 ? 'piece' : 'pieces'}${ROOT_BLURBS[a.n] ? ` · ${esc(ROOT_BLURBS[a.n])}` : ''}</p>
    ${imgs && imgs.length ? `<div class="toolbar">
      <button class="chip" id="slideshow">${I.star} View all</button>
      <button class="chip ${isOffline ? 'on' : ''}" id="offline">${isOffline ? I.check + ' Saved offline' : I.down + ' Save offline'}</button>
    </div>` : ''}
    ${kidsHTML}
    ${imgs === null ? emptyState('Photos unavailable', 'Connect to the internet to see this album.') : ''}
    ${imgs && imgs.length ? `${kids.length ? '<div class="result-head">Pieces</div>' : ''}<div class="grid" id="grid">
      ${imgs.map((im, i) => `<button data-i="${i}" aria-label="${esc(parseTitle(im.t).name)}">${imgTag(src(im.sq || im.sm), '', '')}${isSaved(im.id) ? I.heart.replace('<svg', '<svg class="heart"') : ''}</button>`).join('')}
    </div>` : ''}
  </div>`;

  if (imgs && imgs.length) {
    $('#grid', page).addEventListener('click', (e) => {
      const b = e.target.closest('[data-i]');
      if (b) openLightbox(imgs, Number(b.dataset.i), () => refreshHearts(page, imgs));
    });
    $('#slideshow', page).addEventListener('click', () => openLightbox(imgs, 0, () => refreshHearts(page, imgs)));
    $('#shareAlbum', page)?.addEventListener('click', () => share(`${title} · Pollack Advertising Museum`, location.href));
    const off = $('#offline', page);
    off.addEventListener('click', async () => {
      if (offlineAlbums[id] || off.disabled) { toast('This album is already saved for offline'); return; }
      off.disabled = true;
      off.innerHTML = `${I.down} Saving <span class="prog">0%</span>`;
      await saveAlbumOffline(id, imgs, (p) => { const s = $('.prog', off); if (s) s.textContent = Math.round(p * 100) + '%'; });
      off.classList.add('on');
      off.innerHTML = `${I.check} Saved offline`;
      off.disabled = false;
      toast(`${fmt(imgs.length)} photos available offline`);
    });
  }
  bindJump(page);
}

function refreshHearts(page, imgs) {
  $$('#grid [data-i]', page).forEach((b) => {
    const im = imgs[Number(b.dataset.i)];
    const has = $('.heart', b);
    if (isSaved(im.id) && !has) b.insertAdjacentHTML('beforeend', I.heart.replace('<svg', '<svg class="heart"'));
    if (!isSaved(im.id) && has) has.remove();
  });
}

function bindJump(page) {
  const jump = $('#jump', page);
  if (!jump) return;
  let last = null;
  const go = (y) => {
    const el = document.elementFromPoint(jump.getBoundingClientRect().left + 8, y);
    const L = el?.dataset?.l;
    if (L && L !== last) {
      last = L;
      $(`#L-${CSS.escape(L)}`, page)?.scrollIntoView({ block: 'start' });
    }
  };
  jump.addEventListener('touchstart', (e) => { e.preventDefault(); go(e.touches[0].clientY); }, { passive: false });
  jump.addEventListener('touchmove', (e) => { e.preventDefault(); go(e.touches[0].clientY); }, { passive: false });
  jump.addEventListener('click', (e) => go(e.clientY));
}

/* ---------- Baranger ---------- */
function pageBaranger(page, r) {
  return renderBaranger(page, r, {
    tree, loadAlbum, src, esc, fmt, imgTag, navbar, openLightbox, onImgLoad, I, toast,
    setKey: (k) => { current.key = k; },
  });
}

/* ---------- Search ---------- */
const SUGGESTIONS = ['Coca-Cola', 'Elsie', 'Reddy Kilowatt', 'Big Boy', 'Planters', 'Budweiser', 'RCA Nipper', 'Speedy', 'Michelin', 'Baranger', 'Disney', 'Pepsi'];
async function pageSearch(page, r) {
  const q0 = r.params.get('q') || '';
  page.innerHTML = navbar({ title: 'Search', back: { href: '#/collection', label: 'Collection' } }) + `
  <div class="wrap">
    <h1 class="large-title">Search</h1>
    <label class="searchbox"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
      <input id="q" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Brands, characters, years" value="${esc(q0)}">
      <button class="clear" id="clear" aria-label="Clear" ${q0 ? '' : 'hidden'}>×</button>
    </label>
    <div id="results"></div>
  </div>`;
  const input = $('#q', page), out = $('#results', page), clear = $('#clear', page);
  let timer, lastQ = null;
  const run = async () => {
    const q = input.value.trim();
    clear.hidden = !q;
    if (q === lastQ) return;
    lastQ = q;
    history.replaceState(history.state, '', q ? `#/search?q=${encodeURIComponent(q)}` : '#/search');
    current.key = parseHash().key;
    if (!q) {
      out.innerHTML = `<div class="result-head">Try</div><div class="suggest">${SUGGESTIONS.map((s) => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
      return;
    }
    const words = norm(q).split(' ').filter(Boolean);
    const matches = (k) => words.every((w) => k.includes(w));
    const albums = Object.entries(tree.albums).filter(([, a]) => matches(norm(prettyName(a.n)))).slice(0, 40);
    let pieces = [];
    let failed = false;
    try { pieces = (await loadSearch()).filter((p) => matches(p.k)); } catch { failed = true; }
    if (input.value.trim() !== q) return;
    const shown = pieces.slice(0, 180);
    out.innerHTML = `
      ${albums.length ? `<div class="result-head">Albums</div><div class="list">${albums.map(([id, a]) => {
        const p = albumPath(Number(id)).slice(0, -1).map((x) => prettyName(x.n)).join(' › ');
        return `<a class="row" href="#/album/${id}">${a.th ? imgTag(src(a.th), '', 'thumb fade') : '<span class="thumb"></span>'}<div class="grow"><div class="t">${esc(prettyName(a.n))}</div><div class="s">${esc(p || 'Collection')} · ${fmt(a.t)}</div></div>${I.chev}</a>`;
      }).join('')}</div>` : ''}
      ${shown.length ? `<div class="result-head">${fmt(pieces.length)} ${pieces.length === 1 ? 'piece' : 'pieces'}${pieces.length > shown.length ? ` · showing ${shown.length}` : ''}</div>
        <div class="grid" id="sgrid">${shown.map((p, i) => `<button data-i="${i}" aria-label="${esc(parseTitle(p.t).name)}">${imgTag(src(p.sq), '', '')}</button>`).join('')}</div>` : ''}
      ${!albums.length && !shown.length ? emptyState(failed ? 'Search needs a connection' : 'No matches', failed ? 'Connect once to download the search index.' : `Nothing found for “${q}”. Try a brand or character name.`) : ''}`;
    onImgLoad(out);
    $('#sgrid', out)?.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-i]');
      if (!b) return;
      const p = shown[Number(b.dataset.i)];
      // open the piece within its album so you can swipe its neighbours
      try {
        const imgs = await loadAlbum(p.a);
        const idx = imgs.findIndex((im) => im.id === p.id);
        openLightbox(imgs, Math.max(0, idx));
      } catch { toast('Connect to the internet to view this piece'); }
    });
  };
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 160); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
  clear.addEventListener('click', (e) => { e.preventDefault(); input.value = ''; run(); input.focus(); });
  out.addEventListener('click', (e) => { const s = e.target.closest('[data-s]'); if (s) { input.value = s.dataset.s; run(); } });
  await run();
  loadSearch().catch(() => {});
  if (!q0 && !matchMedia('(pointer: coarse)').matches) setTimeout(() => input.focus(), 300);
}

/* ---------- Saved ---------- */
async function pageSaved(page) {
  page.innerHTML = navbar({ title: 'Saved' }) + `
  <div class="wrap">
    <h1 class="large-title">Saved</h1>
    ${saved.length ? `<p class="subtitle">${fmt(saved.length)} ${saved.length === 1 ? 'piece' : 'pieces'} you’ve hearted</p>
      <div class="grid" id="grid">${saved.map((im, i) => `<button data-i="${i}" aria-label="${esc(parseTitle(im.t).name)}">${imgTag(src(im.sq || im.sm), '', '')}</button>`).join('')}</div>`
    : emptyState('Nothing saved yet', 'Tap the heart on any piece to keep it here. Saved pieces work offline too.', I.heart)}
    ${Object.keys(offlineAlbums).length ? `<div class="section"><div class="result-head">Albums saved for offline</div><div class="list">
      ${Object.entries(offlineAlbums).filter(([id]) => tree.albums[id]).map(([id, n]) => `<a class="row" href="#/album/${id}">${imgTag(src(tree.albums[id].th), '', 'thumb fade')}<div class="grow"><div class="t">${esc(prettyName(tree.albums[id].n))}</div><div class="s">${fmt(n)} photos</div></div>${I.chev}</a>`).join('')}
    </div></div>` : ''}
  </div>`;
  $('#grid', page)?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (b) openLightbox(saved.slice(), Number(b.dataset.i), () => { if (location.hash === '#/saved') route(); });
  });
}

/* ---------- Story ---------- */
async function pageStory(page, r) {
  const W = M.welcome, R = M.record_section, H = M.history;
  page.innerHTML = navbar({ title: 'Our Story' }) + `
  <div class="wrap">
    <h1 class="large-title">Our Story</h1>
    <p class="subtitle">The collector, the record and the museum</p>

    <section class="section" style="margin-top:12px">
      ${imgTag(museumImg(W.portrait), M.founder, 'portrait fade', true)}
      <div class="eyebrow">${esc(W.title)}</div>
      <div class="prose" style="margin-top:8px">${W.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      <div class="signoff">${esc(W.signoff)}</div>
    </section>

    <section class="section">
      <div class="record-card">
        ${imgTag(museumImg(R.photo), R.photoAlt, 'fade')}
        <div class="body">
          <div class="eyebrow" style="color:var(--gold)">${esc(R.title)}</div>
          <div class="big">${fmt(M.record)}</div>
          ${R.body.map((p) => `<p style="margin:8px 0 12px">${esc(p)}</p>`).join('')}
          <a href="${R.link.url}" target="_blank" rel="noopener">${esc(R.link.label)} →</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>${esc(H.title)}</h2></div>
      <div class="prose">${H.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      <div class="rail" id="cutouts">${M.cutouts.map((f, i) => `<button class="card photo-card pressable" style="width:44vw;max-width:200px;aspect-ratio:3/4;background:var(--card)" data-i="${i}">${imgTag(museumImg(f), '', 'fade')}</button>`).join('')}</div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Visiting</h2></div>
      <div class="card visit">
        <div class="line">${I.pin}<div><div class="k">${esc(M.location)}</div><div class="v">Inside the Michael A. Pollack Real Estate Investments offices</div></div></div>
        <div class="line">${I.cal}<div><div class="k">By appointment</div><div class="v">The museum is private. It opens for charity fundraisers and by appointment for collectors and groups.</div></div></div>
      </div>
    </section>

    <section class="section" id="press">
      <div class="section-head"><h2>Press &amp; Media</h2></div>
      <div class="list">
        ${M.press.map((p, i) => `<button class="row ${p.pages.length ? '' : 'noimg'}" data-press="${i}" style="width:100%;text-align:left">
          ${p.pages.length ? imgTag(museumImg(p.pages[0]), '', 'thumb fade') : ''}
          <div class="grow"><div class="t" style="white-space:normal">${esc(p.title)}</div><div class="s">${esc(p.pub)} · ${esc(p.date)}</div></div>${p.pages.length ? I.chev : ''}</button>`).join('')}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Links</h2></div>
      <div class="list">
        ${!isStandalone ? `<button class="row noimg" id="install" style="width:100%;text-align:left"><div class="grow"><div class="t">Add this app to your Home Screen</div><div class="s">Full screen, offline, one tap away</div></div>${I.chev}</button>` : ''}
        ${M.links.map((l) => `<a class="row noimg" href="${l.url}" target="_blank" rel="noopener"><div class="grow"><div class="t">${esc(l.label)}</div><div class="s">${esc(l.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</div></div>${I.chev}</a>`).join('')}
      </div>
    </section>
    ${footer()}
  </div>`;
  bindPress(page);
  $$('#cutouts [data-i]', page).forEach((b) =>
    b.addEventListener('click', () => openLightbox(M.cutouts.map((f, i) => ({ id: `c${i}`, t: 'From the collection', xl: museumImg(f), sm: museumImg(f), local: true })), Number(b.dataset.i)))
  );
  $('#install', page)?.addEventListener('click', () => showInstallSheet(true));
  if (r.params.get('s') === 'press') setTimeout(() => $('#press', page)?.scrollIntoView({ behavior: 'smooth' }), 350);
}

function bindPress(page) {
  $$('[data-press]', page).forEach((b) =>
    b.addEventListener('click', () => {
      const p = M.press[Number(b.dataset.press)];
      if (!p.pages.length) { toast('Clipping not available'); return; }
      openLightbox(p.pages.map((f, i) => ({ id: `p${f}`, t: p.title, sub: `${p.pub} · ${p.date}${p.pages.length > 1 ? ` · page ${i + 1}` : ''}`, xl: museumImg(f), sm: museumImg(f), local: true })), 0);
    })
  );
}

/* ---------- Share ---------- */
async function share(title, url) {
  if (navigator.share) {
    try { await navigator.share({ title, url }); } catch {}
  } else {
    try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch { toast(url, 4000); }
  }
}

/* ---------- Lightbox ---------- */
const lb = { open: false, items: [], idx: 0, el: $('#lightbox'), onClose: null };

function openLightbox(items, idx = 0, onClose = null) {
  Object.assign(lb, { open: true, items, idx, onClose });
  const el = lb.el;
  el.className = 'lightbox';
  el.hidden = false;
  el.innerHTML = `
    <div class="lb-top"><button class="lb-btn" data-act="close" aria-label="Close">${I.close}</button><span class="lb-count"></span><span style="width:40px"></span></div>
    <div class="lb-track">${items.map((im, i) => `<div class="lb-slide" data-i="${i}"><img alt="" draggable="false"><div class="spinner"></div></div>`).join('')}</div>
    <div class="lb-bottom"><div class="lb-title"></div><div class="lb-sub"></div><div class="lb-actions"></div></div>`;
  document.body.classList.add('locked');
  history.pushState({ lb: true }, '', location.href);
  const track = $('.lb-track', el);
  track.scrollLeft = idx * innerWidth;
  requestAnimationFrame(() => (track.scrollLeft = idx * innerWidth));
  updateLightbox();
  let st;
  track.addEventListener('scroll', () => {
    clearTimeout(st);
    st = setTimeout(() => {
      const i = Math.round(track.scrollLeft / innerWidth);
      if (i !== lb.idx) { resetZoom(); lb.idx = i; updateLightbox(); }
    }, 60);
  }, { passive: true });
  el.onclick = (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    const im = lb.items[lb.idx];
    if (act === 'close') history.back();
    else if (act === 'save') {
      const on = toggleSaved(im);
      e.target.closest('[data-act]').classList.toggle('on', on);
    } else if (act === 'share') share(parseTitle(im.t).name + ' · Pollack Advertising Museum', im.local ? M.site : pieceUrl(im));
    else if (act === 'album') { const a = im.a; history.back(); setTimeout(() => (location.hash = `#/album/${a}`), 50); }
  };
  bindGestures(track);
}

function loadSlide(i) {
  const slide = $(`.lb-slide[data-i="${i}"]`, lb.el);
  const im = lb.items[i];
  if (!slide || !im) return;
  const img = $('img', slide);
  if (img.dataset.state) return;
  img.dataset.state = 'low';
  const low = src(im.sm || im.sq);
  const high = src(im.xl || im.sm);
  img.onload = () => img.classList.add('loaded');
  img.onerror = () => { img.classList.add('loaded'); };
  img.src = low;
  if (high !== low) {
    const pre = new Image();
    pre.onload = () => { img.src = high; img.dataset.state = 'high'; };
    pre.src = high;
  }
  img.alt = parseTitle(im.t).name;
}

function updateLightbox() {
  const im = lb.items[lb.idx];
  if (!im) return;
  [lb.idx, lb.idx + 1, lb.idx - 1, lb.idx + 2].forEach(loadSlide);
  const { name, dims, model, year, part } = parseTitle(im.t);
  $('.lb-count', lb.el).textContent = lb.items.length > 1 ? `${lb.idx + 1} of ${fmt(lb.items.length)}` : '';
  $('.lb-title', lb.el).textContent = name;
  let sub = im.sub || '';
  if (!sub && im.a && tree.albums[im.a]) sub = albumPath(im.a).map((a) => prettyName(a.n)).join(' › ');
  $('.lb-sub', lb.el).textContent = [model && `Baranger ${model}`, year, part, dims, model ? '' : sub].filter(Boolean).join(' · ');
  $('.lb-actions', lb.el).innerHTML = im.local ? `<button class="lb-btn" data-act="share">${I.share} Share</button>` : `
    <button class="lb-btn ${isSaved(im.id) ? 'on' : ''}" data-act="save" aria-label="Save">${I.heart} Save</button>
    <button class="lb-btn" data-act="share">${I.share} Share</button>
    ${im.a && !location.hash.startsWith(`#/album/${im.a}`) && !location.hash.startsWith('#/baranger') ? `<button class="lb-btn" data-act="album">Album</button>` : ''}`;
}

function closeLightbox(silent) {
  if (!lb.open) return;
  lb.open = false;
  document.body.classList.remove('locked');
  const el = lb.el;
  const done = () => { el.hidden = true; el.innerHTML = ''; el.className = 'lightbox'; el.style.background = ''; };
  if (silent) done();
  else { el.classList.add('closing'); setTimeout(done, 200); }
  lb.onClose?.();
}
addEventListener('popstate', () => { if (lb.open && !history.state?.lb) closeLightbox(); });

/* zoom + swipe-to-dismiss */
const Z = { s: 1, x: 0, y: 0 };
function curImg() { return $(`.lb-slide[data-i="${lb.idx}"] img`, lb.el); }
function applyZoom(img = curImg(), animate = false) {
  if (!img) return;
  img.style.transition = animate ? 'transform 0.3s cubic-bezier(.2,.8,.2,1), opacity .3s' : 'opacity .3s';
  img.style.transform = Z.s === 1 && !Z.x && !Z.y ? '' : `translate(${Z.x}px, ${Z.y}px) scale(${Z.s})`;
  $('.lb-track', lb.el)?.classList.toggle('zoomed', Z.s > 1.01);
}
function resetZoom() {
  const img = curImg();
  Object.assign(Z, { s: 1, x: 0, y: 0 });
  applyZoom(img, true);
}
function zoomAt(cx, cy, ns) {
  const img = curImg();
  if (!img) return;
  const r = img.getBoundingClientRect();
  // point under finger in the image's untransformed coordinates
  const ox = r.left - Z.x, oy = r.top - Z.y;
  const px = (cx - ox - Z.x) / Z.s, py = (cy - oy - Z.y) / Z.s;
  Z.s = ns;
  Z.x = cx - ox - px * ns;
  Z.y = cy - oy - py * ns;
}
function clampPan() {
  const img = curImg();
  if (!img) return;
  const w = img.offsetWidth, h = img.offsetHeight;
  const vw = innerWidth, vh = innerHeight;
  const sw = w * Z.s, sh = h * Z.s;
  const left = img.offsetLeft, top = img.offsetTop; // position inside slide
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  Z.x = sw <= vw ? (vw - sw) / 2 - left : clamp(Z.x, vw - sw - left, -left);
  Z.y = sh <= vh ? (vh - sh) / 2 - top : clamp(Z.y, vh - sh - top, -top);
}

function bindGestures(track) {
  let t0 = null, mode = null, startDist = 0, startScale = 1, lastTap = 0, tapTimer = null, startZ = null, vy = 0, lastY = 0, lastT = 0;
  const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  const mid = (a, b) => ({ x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 });

  track.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      mode = 'pinch';
      startDist = dist(e.touches[0], e.touches[1]);
      startScale = Z.s;
      startZ = { ...Z };
      e.preventDefault();
      return;
    }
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
      const ns = Math.min(5, Math.max(0.8, startScale * dist(e.touches[0], e.touches[1]) / startDist));
      Object.assign(Z, startZ);
      zoomAt(m.x, m.y, ns);
      applyZoom();
      return;
    }
    if (!t0 || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - t0.x, dy = t.clientY - t0.y;
    if (mode === 'pan') {
      e.preventDefault();
      Z.x = startZ.x + dx; Z.y = startZ.y + dy;
      applyZoom();
      return;
    }
    if (!mode && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.2) mode = 'dismiss';
    if (mode === 'dismiss') {
      e.preventDefault();
      const now = Date.now();
      vy = (t.clientY - lastY) / Math.max(1, now - lastT);
      lastY = t.clientY; lastT = now;
      const img = curImg();
      if (img) { img.style.transition = 'none'; img.style.transform = `translate(${dx * 0.4}px, ${dy}px) scale(${1 - Math.min(0.25, Math.abs(dy) / 1200)})`; }
      const a = Math.max(0, 1 - Math.abs(dy) / 400);
      lb.el.style.background = `rgba(0,0,0,${a})`;
      lb.el.classList.add('chrome-off');
    }
  }, { passive: false });

  track.addEventListener('touchend', (e) => {
    if (mode === 'pinch') {
      if (e.touches.length) return; // wait for both fingers
      if (Z.s < 1.05) Object.assign(Z, { s: 1, x: 0, y: 0 });
      else clampPan();
      applyZoom(curImg(), true);
      mode = null; t0 = null;
      return;
    }
    if (mode === 'pan') { clampPan(); applyZoom(curImg(), true); mode = null; t0 = null; return; }
    if (mode === 'dismiss') {
      const dy = (e.changedTouches[0]?.clientY ?? 0) - t0.y;
      mode = null; t0 = null;
      if (Math.abs(dy) > 110 || Math.abs(vy) > 0.6) { history.back(); return; }
      const img = curImg();
      if (img) { img.style.transition = 'transform .3s cubic-bezier(.2,.8,.2,1)'; img.style.transform = ''; }
      lb.el.style.background = '';
      lb.el.classList.remove('chrome-off');
      return;
    }
    // tap / double tap
    if (t0 && Date.now() - t0.time < 300) {
      const t = e.changedTouches[0];
      if (Math.hypot(t.clientX - t0.x, t.clientY - t0.y) < 10) {
        const now = Date.now();
        if (now - lastTap < 300) {
          clearTimeout(tapTimer);
          lastTap = 0;
          if (Z.s > 1.01) resetZoom();
          else { zoomAt(t.clientX, t.clientY, 2.6); clampPan(); applyZoom(curImg(), true); }
          e.preventDefault();
        } else {
          lastTap = now;
          tapTimer = setTimeout(() => lb.el.classList.toggle('chrome-off'), 280);
        }
      }
    }
    t0 = null; mode = null;
  });

  // Desktop: click toggles chrome, dblclick zooms, arrows navigate
  track.addEventListener('dblclick', (e) => {
    if (Z.s > 1.01) resetZoom();
    else { zoomAt(e.clientX, e.clientY, 2.6); clampPan(); applyZoom(curImg(), true); }
  });
}
addEventListener('keydown', (e) => {
  if (!lb.open) return;
  const track = $('.lb-track', lb.el);
  if (e.key === 'Escape') history.back();
  if (e.key === 'ArrowRight') track.scrollBy({ left: innerWidth, behavior: 'smooth' });
  if (e.key === 'ArrowLeft') track.scrollBy({ left: -innerWidth, behavior: 'smooth' });
});
addEventListener('resize', () => {
  if (!lb.open) return;
  const track = $('.lb-track', lb.el);
  track.scrollLeft = lb.idx * innerWidth;
});

/* ---------- Install sheet ---------- */
function closeSheet() { $$('.sheet, .sheet-backdrop').forEach((n) => n.remove()); }
function showInstallSheet(force) {
  if (isStandalone) return;
  if (!force && (store.get('map.installDismissed', false) || !isIOS)) return;
  closeSheet();
  const shareIcon = '<svg viewBox="0 0 24 24"><path d="M12 2.5 7.5 7l1.4 1.4L11 6.3V15h2V6.3l2.1 2.1L16.5 7zM5 10v10.5A1.5 1.5 0 0 0 6.5 22h11a1.5 1.5 0 0 0 1.5-1.5V10h-4v2h2v8H7v-8h2v-2z"/></svg>';
  document.body.insertAdjacentHTML('beforeend', `
    <div class="sheet-backdrop"></div>
    <div class="sheet" role="dialog" aria-label="Add to Home Screen">
      <div class="grab"></div>
      <h3>Get the app</h3>
      <p>Add the museum to your Home Screen for a full-screen app that works offline.</p>
      ${isIOS ? `<ol>
        <li><span class="n">1</span><span>Tap ${shareIcon} <b>Share</b> in Safari’s toolbar</span></li>
        <li><span class="n">2</span><span>Choose <b>Add to Home Screen</b> ${I.plusbox}</span></li>
        <li><span class="n">3</span><span>Tap <b>Add</b>. That’s it.</span></li>
      </ol>` : `<ol><li><span class="n">1</span><span>Open your browser menu</span></li><li><span class="n">2</span><span>Choose <b>Install app</b> or <b>Add to Home Screen</b></span></li></ol>`}
      <button class="btn" id="sheetOk">Got it</button>
    </div>`);
  const dismiss = () => { store.set('map.installDismissed', true); closeSheet(); };
  $('.sheet-backdrop').onclick = dismiss;
  $('#sheetOk').onclick = dismiss;
}

/* ---------- Connectivity & updates ---------- */
addEventListener('offline', () => toast('You’re offline. Saved albums still work.', 3000));
addEventListener('online', () => toast('Back online'));

if ('serviceWorker' in navigator) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    let reloaded = false;
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      toast('Updated to the latest version');
    });
  });
}

/* ---------- Boot ---------- */
if (isStandalone) document.documentElement.classList.add('standalone');
route();
const visits = store.get('map.visits', 0) + 1;
store.set('map.visits', visits);
if (visits >= 2) setTimeout(() => showInstallSheet(false), 3500);
