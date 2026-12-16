/* Pollack Advertising Museum service worker */
const VERSION = 'v2';
const SHELL = `map-shell-${VERSION}`;
const DATA = 'map-data';
const IMG = 'map-img';
const MAX_IMG = 900;

const SHELL_FILES = [
  './', 'index.html', 'styles.css', 'app.js', 'brand.js', 'baranger.js', 'feed.js', 'play.js', 'stories.js', 'guide.js', 'content.js', 'manifest.webmanifest',
  'fonts/instrument-serif.woff2', 'fonts/instrument-serif-italic.woff2', 'favicon.png', 'apple-touch-icon.png',
  'icons/icon-192.png', 'icons/icon-512.png',
  'data/tree.json',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL).then((c) =>
      Promise.all(SHELL_FILES.map((f) => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = [SHELL, DATA, IMG, 'map-offline'];
    for (const k of await caches.keys()) if (!keep.includes(k)) await caches.delete(k);
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable().catch(() => {});
    await self.clients.claim();
  })());
});

async function trim(cacheName, max) {
  const c = await caches.open(cacheName);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

// network first, fall back to cache (with a timeout so slow networks feel instant)
async function networkFirst(req, cacheName, timeout = 3500) {
  const cache = await caches.open(cacheName);
  const net = fetch(req).then((res) => {
    if (res.ok) cache.put(req, res.clone());
    return res;
  });
  const cached = await caches.match(req, { ignoreSearch: true });
  if (!cached) return net;
  return Promise.race([net.catch(() => cached), new Promise((r) => setTimeout(() => r(cached), timeout))]);
}

// serve from cache immediately, refresh in background
async function staleWhileRevalidate(req, cacheName, event) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req, { ignoreSearch: true });
  const net = fetch(req).then((res) => {
    if (res.ok) cache.put(req, res.clone());
    return res;
  }).catch(() => cached);
  if (cached) { event.waitUntil(net); return cached; }
  return net;
}

async function cacheFirstImage(req, event) {
  const hit = await caches.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok || res.type === 'opaque') {
      const c = await caches.open(IMG);
      event.waitUntil(c.put(req, res.clone()).then(() => trim(IMG, MAX_IMG)));
    }
    return res;
  } catch {
    return new Response('', { status: 504 });
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const scope = new URL(self.registration.scope);

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const pre = await e.preloadResponse;
        if (pre) return pre;
        const res = await fetch(req);
        caches.open(SHELL).then((c) => c.put('index.html', res.clone()));
        return res;
      } catch {
        return (await caches.match('index.html', { ignoreSearch: true })) || (await caches.match('./'));
      }
    })());
    return;
  }

  if (url.origin === scope.origin && url.pathname.startsWith(scope.pathname)) {
    const rel = url.pathname.slice(scope.pathname.length);
    if (rel.startsWith('data/')) {
      e.respondWith(networkFirst(req, DATA));
      return;
    }
    // app files: fresh from the network when it answers quickly, so updates show on the next open
    e.respondWith(networkFirst(req, SHELL, 2500));
    return;
  }

  if (url.hostname.endsWith('pollackmuseum.com') && (req.destination === 'image' || /\.(jpe?g|png|gif|webp)$/i.test(url.pathname))) {
    e.respondWith(cacheFirstImage(req, e));
  }
});
