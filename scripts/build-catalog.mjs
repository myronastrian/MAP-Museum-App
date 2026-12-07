// Builds the offline collection catalog from the museum's public Piwigo gallery.
// Runs in GitHub Actions (Node 20+). Writes data/tree.json, data/search.json, data/albums/<id>.json
import { writeFile, mkdir } from 'node:fs/promises';

const BASE = process.env.PIWIGO_BASE || 'https://pollackmuseum.com/photos/';
const OUT = new URL('../data/', import.meta.url);
const decode = (s) => String(s ?? '').replace(/&(#\d+|#x[0-9a-f]+|amp|lt|gt|quot|apos);/gi, (m, e) => {
  const k = e.toLowerCase();
  if (k[0] === '#') return String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : Number(k.slice(1)));
  return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[k];
});
const strip = (u) => (u && u.startsWith(BASE) ? u.slice(BASE.length) : u || null);

async function api(method, params = {}) {
  const qs = new URLSearchParams({ format: 'json', method, ...params });
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(`${BASE}ws.php?${qs}`, {
        headers: { 'User-Agent': 'MAP-Museum-App catalog builder' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.stat !== 'ok') throw new Error(json.message || 'Piwigo error');
      return json.result;
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

const pick = (d, ...keys) => {
  for (const k of keys) if (d?.[k]?.url) return strip(d[k].url);
  return null;
};

async function albumImages(id) {
  const out = [];
  for (let page = 0; ; page++) {
    const r = await api('pwg.categories.getImages', { cat_id: id, per_page: 500, page, order: 'file' });
    const imgs = r.images || [];
    for (const im of imgs) {
      const cats = (im.categories || []).map((c) => c.id);
      // getImages without recursive returns only direct images, but guard anyway
      if (cats.length && !cats.includes(id)) continue;
      out.push({
        id: im.id,
        t: decode(im.name || im.file).replace(/\s+/g, ' ').trim(),
        w: im.width,
        h: im.height,
        sq: pick(im.derivatives, 'square', 'thumb'),
        sm: pick(im.derivatives, 'small', 'medium', 'xsmall', 'thumb'),
        xl: pick(im.derivatives, 'xxlarge', 'xlarge', 'large', 'medium'),
      });
    }
    const total = Number(r.paging?.total_count ?? imgs.length);
    if (imgs.length < 500 || (page + 1) * 500 >= total) break;
  }
  return out;
}

async function pool(items, n, fn) {
  const results = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const idx = i++;
        results[idx] = await fn(items[idx]);
      }
    })
  );
  return results;
}

const { categories } = await api('pwg.categories.getList', { recursive: 'true', fullname: 'false' });
const albums = {};
for (const c of categories) {
  albums[c.id] = {
    n: decode(c.name_raw || c.name),
    p: c.id_uppercat ? Number(c.id_uppercat) : null,
    r: c.global_rank,
    i: Number(c.nb_images) || 0,
    t: Number(c.total_nb_images) || 0,
    th: strip(c.tn_url),
    rep: Number(c.representative_picture_id) || null,
    c: [],
  };
}
const byRank = (a, b) => String(albums[a].r).localeCompare(String(albums[b].r), undefined, { numeric: true });
for (const [id, a] of Object.entries(albums)) if (a.p && albums[a.p]) albums[a.p].c.push(Number(id));
for (const a of Object.values(albums)) a.c.sort(byRank);
const roots = Object.keys(albums).map(Number).filter((id) => !albums[id].p).sort(byRank);

await mkdir(new URL('albums/', OUT), { recursive: true });
const withImages = Object.keys(albums).map(Number).filter((id) => albums[id].i > 0);
const search = [];
let total = 0;
const bigById = new Map();
const firstBig = {};
await pool(withImages, 4, async (id) => {
  const imgs = await albumImages(id);
  for (const im of imgs) bigById.set(im.id, im.sm || im.xl);
  if (imgs[0]) firstBig[id] = imgs[0].sm || imgs[0].xl;
  total += imgs.length;
  albums[id].i = imgs.length;
  for (const im of imgs) search.push([im.id, im.t, id, im.sq]);
  await writeFile(new URL(`albums/${id}.json`, OUT), JSON.stringify(imgs));
});
// cover image: the representative photo at a sharp size, else the first photo found below the album
const coverOf = (id) => {
  const a = albums[id];
  if (a.rep && bigById.has(a.rep)) return bigById.get(a.rep);
  if (firstBig[id]) return firstBig[id];
  for (const c of a.c) { const v = coverOf(c); if (v) return v; }
  return null;
};
for (const id of Object.keys(albums)) albums[id].cv = coverOf(Number(id));
for (const a of Object.values(albums)) { delete a.r; delete a.rep; }

await writeFile(
  new URL('tree.json', OUT),
  JSON.stringify({ base: BASE, generated: new Date().toISOString(), total, roots, albums })
);
search.sort((a, b) => a[0] - b[0]);
await writeFile(new URL('search.json', OUT), JSON.stringify(search));
console.log(`Catalog: ${Object.keys(albums).length} albums, ${total} images`);
