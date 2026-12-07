/* The Baranger Motions section */

// "Alice in Wonderland  M-111, 1945" -> { name, model: 'M-111', num: 111, year: 1945 }
export function parseBaranger(raw) {
  const s = String(raw || '').replace(/\s+/g, ' ').trim();
  const m = s.match(/^(.*?)\s*\bM[\s-]*0*(\d+)(-?[A-Z])?\b\s*[.,]?\s*(?:[A-Za-z]+\s+)?(\d{4})?\s*(\(.*\))?\s*$/);
  if (!m || !m[1]) return null;
  const num = Number(m[2]);
  return {
    name: m[1].replace(/\s+-\s+/g, '-').trim(),
    num,
    model: `M-${num}${m[3] ? '-' + m[3].replace('-', '') : ''}`,
    year: m[4] ? Number(m[4]) : null,
    part: m[5] ? m[5].replace(/[()]/g, '').replace(/of/, ' of ') : '',
  };
}

const themeOf = (name, themes) => {
  const k = name.toLowerCase();
  return themes.filter((t) => t.words.some((w) => k.includes(w))).map((t) => t.id);
};

let heroTimer = null;

export async function renderBaranger(page, r, ctx) {
  const { tree, loadAlbum, src, esc, fmt, imgTag, navbar, openLightbox, onImgLoad, I, toast } = ctx;
  const B = window.MUSEUM.baranger;
  const albumId = tree.roots.find((id) => /baranger/i.test(tree.albums[id].n)) ?? 252;

  let pieces = [];
  try {
    const imgs = await loadAlbum(albumId);
    pieces = imgs.map((im) => {
      const p = parseBaranger(im.t);
      return p ? { ...im, ...p, themes: themeOf(p.name, B.themes) } : null;
    }).filter(Boolean);
  } catch {}

  // one entry per model for counts / checklist
  const models = new Map();
  for (const p of pieces) if (!models.has(p.model)) models.set(p.model, p);
  const distinct = models.size;
  const pct = Math.min(100, Math.round((distinct / B.designsMade) * 100));

  const years = [];
  for (let y = B.years[0]; y <= B.years[1]; y++) years.push(y);
  const perYear = Object.fromEntries(years.map((y) => [y, [...models.values()].filter((p) => p.year === y).length]));
  const maxYear = Math.max(1, ...Object.values(perYear));

  const state = { mode: r.params.get('view') || 'timeline', year: Number(r.params.get('year')) || null, theme: r.params.get('theme') || null, sort: 'model' };

  const featured = [...models.values()].filter((p) => p.xl || p.sm);
  const ring = (p) => {
    const R = 46, C = 2 * Math.PI * R;
    return `<svg class="ring" viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="${R}" class="track"/><circle cx="55" cy="55" r="${R}" class="fill" style="stroke-dasharray:${C};stroke-dashoffset:${C}" data-to="${C * (1 - p / 100)}"/></svg>`;
  };

  page.innerHTML = navbar({ title: B.title, right: `<a class="icon-btn" href="#/search?q=baranger" aria-label="Search">${searchIcon}</a>` }) + `
  <section class="bx-hero">
    <div class="bx-stage" id="stage">
      ${featured.length ? featured.slice(0, 1).map((p) => `<img class="bx-frame on" src="${esc(src(p.xl || p.sm))}" alt="${esc(p.name)}">`).join('') : ''}
      <div class="bx-caption" id="stageCap">${featured[0] ? `<b>${esc(featured[0].name)}</b><span>${esc(featured[0].model)}${featured[0].year ? ` · ${featured[0].year}` : ''}</span>` : ''}</div>
    </div>
    <div class="bx-head">
      <div class="bx-eyebrow">A very special collection</div>
      <h1 class="bx-title">Baranger<br>Motions</h1>
      <p class="bx-tag">${esc(B.tagline)}</p>
    </div>
  </section>

  <div class="wrap">
    <div class="bx-stats card">
      <div class="bx-ringbox">${ring(pct)}<div class="bx-ringnum"><b>${distinct || '—'}</b><span>of ${B.designsMade}</span></div></div>
      <div class="bx-statlist">
        <div><b>${pct}%</b> of every Baranger design ever made is in this collection</div>
        <div><b>${B.years[0]}–${B.years[1]}</b> years of production</div>
        <div><b>0</b> ever sold. Every motion was rented</div>
      </div>
    </div>

    <p class="bx-intro">${esc(B.intro)}</p>

    <div class="seg" role="tablist">
      ${[['timeline', 'Timeline'], ['themes', 'Themes'], ['checklist', 'Checklist']].map(([k, l]) => `<button role="tab" data-mode="${k}" class="${state.mode === k ? 'on' : ''}">${l}</button>`).join('')}
    </div>
    <div id="bxBrowse"></div>

    <div class="section">
      <div class="section-head"><div><div class="eyebrow">The story</div><h2>Inside Baranger Studios</h2></div></div>
      <div class="bx-chapters">
        ${B.chapters.map((c, i) => `<article class="bx-chapter card"><div class="bx-num">${String(i + 1).padStart(2, '0')}</div><div class="eyebrow">${esc(c.eyebrow)}</div><h3>${esc(c.title)}</h3><p>${esc(c.body)}</p></article>`).join('')}
      </div>
    </div>

    <div class="section">
      <div class="result-head">Sources &amp; further reading</div>
      <div class="list">${B.sources.map((s) => `<a class="row noimg" href="${esc(s.url)}" target="_blank" rel="noopener"><div class="grow"><div class="t" style="white-space:normal">${esc(s.label)}</div></div>${I.chev}</a>`).join('')}</div>
    </div>
  </div>`;

  // animate the ring once it is on screen
  requestAnimationFrame(() => setTimeout(() => {
    const f = page.querySelector('.ring .fill');
    if (f) f.style.strokeDashoffset = f.dataset.to;
  }, 250));

  /* hero: slow crossfade through the motions */
  clearInterval(heroTimer);
  const stage = page.querySelector('#stage');
  let hi = 0;
  const order = featured.slice().sort(() => Math.random() - 0.5);
  if (order.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroTimer = setInterval(() => {
      if (!stage.isConnected) { clearInterval(heroTimer); return; }
      if (document.hidden) return;
      hi = (hi + 1) % order.length;
      const p = order[hi];
      const img = new Image();
      img.className = 'bx-frame';
      img.alt = p.name;
      img.onload = () => {
        stage.insertBefore(img, stage.querySelector('.bx-caption'));
        requestAnimationFrame(() => img.classList.add('on'));
        const old = [...stage.querySelectorAll('.bx-frame')].slice(0, -1);
        setTimeout(() => old.forEach((o) => o.remove()), 1600);
        stage.querySelector('#stageCap').innerHTML = `<b>${esc(p.name)}</b><span>${esc(p.model)}${p.year ? ` · ${p.year}` : ''}</span>`;
        stage.dataset.idx = String(featured.indexOf(p));
      };
      img.src = src(p.xl || p.sm);
    }, 5200);
  }
  stage.dataset.idx = '0';
  stage.addEventListener('click', () => {
    const list = [...models.values()];
    const cur = featured[Number(stage.dataset.idx) || 0];
    if (cur) openLightbox(list, Math.max(0, list.indexOf(cur)));
  });

  /* browse area */
  const browse = page.querySelector('#bxBrowse');
  const card = (p, i) => `<button class="bx-card pressable" data-i="${i}">
      <div class="ph">${imgTag(src(p.sm || p.sq), p.name)}</div>
      <div class="t">${esc(p.name)}</div>
      <div class="s"><span class="bx-model">${esc(p.model)}</span>${p.year ? ` ${p.year}` : ''}</div>
    </button>`;

  const setURL = () => {
    const q = new URLSearchParams();
    if (state.mode !== 'timeline') q.set('view', state.mode);
    if (state.year) q.set('year', state.year);
    if (state.theme) q.set('theme', state.theme);
    const h = '#/baranger' + (q.toString() ? '?' + q : '');
    history.replaceState(history.state, '', h);
    ctx.setKey(h.slice(2));
  };

  const draw = () => {
    if (!pieces.length) {
      browse.innerHTML = `<div class="empty"><h3>Motions unavailable</h3><p>${navigator.onLine ? 'The Baranger catalog could not be loaded.' : 'Connect to the internet once to load the Baranger catalog.'}</p></div>`;
      return;
    }
    let list = [];
    let head = '';
    if (state.mode === 'timeline') {
      list = [...models.values()].filter((p) => !state.year || p.year === state.year).sort((a, b) => (a.year || 9999) - (b.year || 9999) || a.num - b.num);
      head = `<div class="bx-years" id="years">
        <button data-year="" class="${!state.year ? 'on' : ''}"><i style="height:100%"></i><span>All</span></button>
        ${years.map((y) => `<button data-year="${y}" class="${state.year === y ? 'on' : ''} ${perYear[y] ? '' : 'none'}" ${perYear[y] ? '' : 'disabled'}><i style="height:${Math.max(6, (perYear[y] / maxYear) * 100)}%"></i><span>’${String(y).slice(2)}</span></button>`).join('')}
      </div>
      <div class="bx-yearlabel">${state.year ? `<b>${state.year}</b> · ${perYear[state.year]} ${perYear[state.year] === 1 ? 'motion' : 'motions'}` : `<b>All years</b> · ${distinct} motions, oldest first`}</div>`;
    } else if (state.mode === 'themes') {
      const counts = Object.fromEntries(B.themes.map((t) => [t.id, [...models.values()].filter((p) => p.themes.includes(t.id)).length]));
      list = state.theme ? [...models.values()].filter((p) => p.themes.includes(state.theme)).sort((a, b) => a.num - b.num) : [];
      head = `<div class="bx-themes">${B.themes.map((t) => {
        const cover = [...models.values()].find((p) => p.themes.includes(t.id));
        return `<button class="bx-theme pressable ${state.theme === t.id ? 'on' : ''}" data-theme="${t.id}">
          ${cover ? imgTag(src(cover.sm || cover.sq), '') : ''}<span><b>${esc(t.name)}</b><em>${counts[t.id]} motions</em></span></button>`;
      }).join('')}</div>
      ${state.theme ? `<div class="bx-yearlabel"><b>${esc(B.themes.find((t) => t.id === state.theme)?.name || '')}</b> · ${list.length} motions</div>` : '<div class="bx-yearlabel">Pick a theme</div>'}`;
    } else {
      const all = [...models.values()].sort((a, b) => a.num - b.num || a.model.localeCompare(b.model));
      browse.innerHTML = `
        <div class="bx-yearlabel"><b>${distinct}</b> models in the collection, by Baranger model number</div>
        <div class="list bx-check">${all.map((p, i) => `<button class="row" data-i="${i}" style="width:100%;text-align:left">
          <span class="bx-badge">${esc(p.model.replace('M-', ''))}</span>
          ${imgTag(src(p.sq || p.sm), '', 'thumb fade')}
          <div class="grow"><div class="t">${esc(p.name)}</div><div class="s">${p.year || 'Year unknown'}${p.themes[0] ? ' · ' + esc(B.themes.find((t) => t.id === p.themes[0]).name) : ''}</div></div>
          <svg class="bx-tick" viewBox="0 0 24 24"><path d="m9 16.2-4.2-4.2-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>
        </button>`).join('')}</div>`;
      bindOpen(all);
      onImgLoad(browse);
      return;
    }
    browse.innerHTML = head + (list.length ? `<div class="bx-grid">${list.map(card).join('')}</div>` : '');
    bindOpen(list);
    onImgLoad(browse);
    const sel = browse.querySelector('#years .on');
    if (sel && state.year) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
  };

  function bindOpen(list) {
    browse.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => {
      // include every photo of the same model (some have two views)
      openLightbox(list, Number(b.dataset.i));
    }));
  }

  browse.addEventListener('click', (e) => {
    const y = e.target.closest('[data-year]');
    if (y) { state.year = Number(y.dataset.year) || null; setURL(); draw(); return; }
    const t = e.target.closest('[data-theme]');
    if (t) {
      state.theme = state.theme === t.dataset.theme ? null : t.dataset.theme;
      setURL(); draw();
      if (state.theme) setTimeout(() => browse.querySelector('.bx-yearlabel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
  });
  page.querySelectorAll('.seg [data-mode]').forEach((b) => b.addEventListener('click', () => {
    state.mode = b.dataset.mode;
    page.querySelectorAll('.seg [data-mode]').forEach((x) => x.classList.toggle('on', x === b));
    setURL(); draw();
  }));
  draw();
  if (!pieces.length && !navigator.onLine) toast('Offline: connect once to load the motions');
}

const searchIcon = '<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
