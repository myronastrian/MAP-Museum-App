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

export const themeOf = (name, themes) => {
  const k = name.toLowerCase();
  return themes.filter((t) => t.words.some((w) => k.includes(w))).map((t) => t.id);
};

let heroTimer = null;

export async function renderBaranger(page, r, ctx) {
  const { tree, loadAlbum, src, esc, fmt, img, ph, topbar, openLightbox, wireImages, I, toast, pieceHref } = ctx;
  const B = window.MUSEUM.baranger;
  const albumId = tree.roots.find((id) => /baranger/i.test(tree.albums[id].n)) ?? 252;

  let pieces = [];
  try {
    const imgs = await loadAlbum(albumId);
    pieces = imgs.map((im) => { const p = parseBaranger(im.t); return p ? { ...im, ...p, themes: themeOf(p.name, B.themes) } : null; }).filter(Boolean);
  } catch {}
  const models = new Map();
  for (const p of pieces) if (!models.has(p.model)) models.set(p.model, p);
  const all = [...models.values()];
  const distinct = models.size;
  const pct = Math.min(100, Math.round((distinct / B.designsMade) * 100));
  const years = [];
  for (let y = B.years[0]; y <= B.years[1]; y++) years.push(y);
  const perYear = Object.fromEntries(years.map((y) => [y, all.filter((p) => p.year === y).length]));
  const maxYear = Math.max(1, ...Object.values(perYear));
  const state = { mode: r.params.get('view') || 'timeline', year: Number(r.params.get('year')) || null, theme: r.params.get('theme') || null };
  const order = all.filter((p) => p.xl || p.sm).sort(() => Math.random() - 0.5);
  const R = 44, C = 2 * Math.PI * R;
  const nowLine = (p) => (p ? `Now showing <em>${esc(p.name)}</em> · ${esc(p.model)}${p.year ? `, ${p.year}` : ''}` : '');

  page.innerHTML = topbar({ title: B.title, over: true, right: `<a class="roundbtn" href="#/explore?q=baranger" aria-label="Search">${I.search}</a>` }) + `
  <section class="bx-hero">
    <button class="bx-stage" id="stage" aria-label="Open in full screen">${order[0] ? `<img class="bx-frame on" src="${esc(src(order[0].xl || order[0].sm))}" alt="${esc(order[0].name)}">` : ''}</button>
    <div class="bx-head"><div class="bx-rays" aria-hidden="true"></div>
      <div class="bx-now" id="now">${nowLine(order[0])}</div>
      <h1 class="bx-title">Baranger<br>Motions</h1>
      <p class="bx-tag">${esc(B.tagline)}</p>
      <div class="bx-cta"><button class="pill" id="theater">${I.play} Enter the theater</button></div>
    </div>
  </section>
  <div class="pad">
    <div class="bx-stats">
      <div class="bx-ringbox"><svg class="ring" viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="52" r="${R}" class="track"/><circle cx="52" cy="52" r="${R}" class="fill" style="stroke-dasharray:${C};stroke-dashoffset:${C}" data-to="${C * (1 - pct / 100)}"/></svg><div class="bx-ringnum"><b>${distinct || '—'}</b><span>of ${B.designsMade}</span></div></div>
      <div class="bx-statlist">
        <div><b>${pct}%</b> of every Baranger design ever made is here</div>
        <div><b>${B.years[0]}–${B.years[1]}</b>, South Pasadena, California</div>
        <div><b>None</b> were ever sold. Every one was rented</div>
      </div>
    </div>
    <a class="bx-mine press" href="#/play"><span class="stamp">${I.check}</span><div class="grow"><b>You’ve seen ${all.filter((p) => ctx.isSeenModel(p.model)).length} of ${distinct || '—'}</b><span>Every motion you open gets stamped in your passport</span></div>${I.chev}</a>
    <p class="bx-intro">${esc(B.intro)}</p>
    <div class="seg" role="tablist">${[['timeline', 'Timeline'], ['themes', 'Themes'], ['checklist', 'Checklist']].map(([k, l]) => `<button role="tab" data-mode="${k}" class="${state.mode === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div id="bxBrowse"></div>
    <section class="sec"><div class="sechead"><div><h2>Inside Baranger Studios</h2><div class="sub">The story in six parts</div></div></div>
      ${ctx.canSpeak ? `<button class="pill ghost listen" id="bxListen" data-label="Listen to the story">${I.headphones} Listen to the story</button>` : ''}
      <div class="bx-chapters">${B.chapters.map((c) => `<article class="bx-chapter"><div class="kicker">${esc(c.eyebrow)}</div><h3>${esc(c.title)}</h3><p>${esc(c.body)}</p></article>`).join('')}</div>
    </section>
    <section class="sec"><div class="label" style="margin-top:0">Sources</div>
      <div class="list">${B.sources.map((s) => `<a class="row" href="${esc(s.url)}" target="_blank" rel="noopener"><div class="grow"><div class="t wrap" style="font-size:15px">${esc(s.label)}</div></div>${I.chev}</a>`).join('')}</div>
    </section>
  </div>`;

  requestAnimationFrame(() => setTimeout(() => { const f = page.querySelector('.ring .fill'); if (f) f.style.strokeDashoffset = f.dataset.to; }, 300));

  clearInterval(heroTimer);
  const stage = page.querySelector('#stage');
  let hi = 0;
  if (order.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroTimer = setInterval(() => {
      if (!stage.isConnected) { clearInterval(heroTimer); return; }
      if (document.hidden) return;
      const next = (hi + 1) % order.length;
      const p = order[next];
      const im = new Image();
      im.className = 'bx-frame';
      im.alt = p.name;
      im.onload = () => {
        stage.appendChild(im);
        requestAnimationFrame(() => im.classList.add('on'));
        const old = [...stage.querySelectorAll('.bx-frame')].slice(0, -1);
        setTimeout(() => old.forEach((o) => o.remove()), 1600);
        hi = next;
        page.querySelector('#now').innerHTML = nowLine(p);
      };
      im.src = src(p.xl || p.sm);
    }, 5200);
  }
  stage.addEventListener('click', () => { if (order.length) openLightbox(order, hi); });
  page.querySelector('#theater').addEventListener('click', () => ctx.openTheater());
  ctx.bindListen?.(page.querySelector('#bxListen'), () => [B.intro, ...B.chapters.map((c) => `${c.title}. ${c.body}`)].join(' '), 'The Baranger story');

  const browse = page.querySelector('#bxBrowse');
  const card = (p) => `<a class="bx-card press" href="${pieceHref(p)}">${ph(src(p.sm || p.sq), 'studio', p.name)}<div class="cap"><div class="t">${esc(p.name)}</div><div class="s"><em>${esc(p.model)}</em> ${p.year || ''}</div></div></a>`;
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
    if (state.mode === 'timeline') {
      const list = all.filter((p) => !state.year || p.year === state.year).sort((a, b) => (a.year || 9999) - (b.year || 9999) || a.num - b.num);
      browse.innerHTML = `<div class="bx-years" id="years">
        <button data-year="" class="${!state.year ? 'on' : ''}"><i></i><span>All</span></button>
        ${years.map((y) => `<button data-year="${y}" class="${state.year === y ? 'on' : ''} ${perYear[y] ? '' : 'none'}" ${perYear[y] ? '' : 'disabled'}><i style="height:${Math.max(6, (perYear[y] / maxYear) * 62)}px"></i><span>’${String(y).slice(2)}</span></button>`).join('')}
      </div>
      <div class="bx-yearlabel"><span>${state.year ? `<b>${state.year}</b> · ${perYear[state.year]} ${perYear[state.year] === 1 ? 'motion' : 'motions'}` : `<b>All years</b> · ${distinct} motions, oldest first`}</span><button class="bx-playall" data-play="year">${I.play} Play</button></div>
      <div class="bx-grid">${list.map(card).join('')}</div>`;
      const sel = browse.querySelector('#years .on');
      if (sel && state.year) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
    } else if (state.mode === 'themes') {
      const counts = Object.fromEntries(B.themes.map((t) => [t.id, all.filter((p) => p.themes.includes(t.id)).length]));
      const list = state.theme ? all.filter((p) => p.themes.includes(state.theme)).sort((a, b) => a.num - b.num) : [];
      browse.innerHTML = `<div class="bx-themes">${B.themes.map((t) => {
        const cover = all.find((p) => p.themes.includes(t.id) && p !== all[0]);
        return `<button class="bx-theme press ${state.theme === t.id ? 'on' : ''}" data-theme="${t.id}">${cover ? ph(src(cover.sm || cover.sq)) : ''}<span><b>${esc(t.name)}</b><em>${counts[t.id]} motions</em></span></button>`;
      }).join('')}</div>
      <div class="bx-yearlabel" id="tl"><span>${state.theme ? `<b>${esc(B.themes.find((t) => t.id === state.theme)?.name || '')}</b> · ${list.length} motions` : 'Pick a theme'}</span>${state.theme ? `<button class="bx-playall" data-play="theme">${I.play} Play</button>` : ''}</div>
      <div class="bx-grid">${list.map(card).join('')}</div>`;
    } else {
      const list = all.slice().sort((a, b) => a.num - b.num || a.model.localeCompare(b.model));
      const mine = list.filter((p) => ctx.isSeenModel(p.model)).length;
      browse.innerHTML = `<div class="bx-yearlabel"><span><b>${distinct}</b> models by number · <b>${mine}</b> stamped</span></div>
        <div class="list bx-check">${list.map((p) => `<a class="row img ${ctx.isSeenModel(p.model) ? 'seen' : ''}" href="${pieceHref(p)}"><span class="bx-badge">${ctx.isSeenModel(p.model) ? I.check : esc(p.model.replace('M-', ''))}</span>${ph(src(p.sq || p.sm), 'th studio')}<div class="grow"><div class="t">${esc(p.name)}</div><div class="s">${p.year || 'Year unknown'}${p.themes[0] ? ' · ' + esc(B.themes.find((t) => t.id === p.themes[0]).name) : ''}</div></div>${I.chev}</a>`).join('')}</div>`;
    }
    wireImages(browse);
  };
  browse.addEventListener('click', (e) => {
    const pl = e.target.closest('[data-play]');
    if (pl) {
      const list = pl.dataset.play === 'year'
        ? all.filter((p) => !state.year || p.year === state.year).sort((a, b) => (a.year || 9999) - (b.year || 9999) || a.num - b.num)
        : all.filter((p) => p.themes.includes(state.theme)).sort((a, b) => a.num - b.num);
      const label = pl.dataset.play === 'year' ? (state.year ? `Baranger ${state.year}` : 'Baranger Theater') : B.themes.find((t) => t.id === state.theme)?.name;
      ctx.openTheater({ list: list.filter((p) => p.xl || p.sm), title: label });
      return;
    }
    const y = e.target.closest('[data-year]');
    if (y) { state.year = Number(y.dataset.year) || null; setURL(); draw(); return; }
    const t = e.target.closest('[data-theme]');
    if (t) {
      state.theme = state.theme === t.dataset.theme ? null : t.dataset.theme;
      setURL(); draw();
      if (state.theme) setTimeout(() => browse.querySelector('#tl')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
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
