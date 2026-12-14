/* Full-screen vertical feeds: the Baranger Theater and Wander the Museum */

let F = null; // the open feed

export const feedOpen = () => !!F;

export function closeFeed(silent) {
  if (!F) return;
  const f = F;
  F = null;
  clearTimeout(f.timer);
  f.io?.disconnect();
  document.body.classList.remove('locked');
  if (silent) f.el.remove();
  else { f.el.classList.add('closing'); setTimeout(() => f.el.remove(), 260); }
  f.onClose?.();
}
addEventListener('popstate', () => { if (F && !history.state?.feed) closeFeed(); });

/**
 * opts: { skin: 'theater' | 'wander', items, start, title, more: async () => items[], onClose }
 * ctx:  { src, esc, parseTitle, pieceHref, isSaved, toggleSaved, share, pieceUrl, markSeen, describe, I }
 */
export function openFeed(opts, ctx) {
  if (F) closeFeed(true);
  const { esc, I } = ctx;
  const skin = opts.skin || 'wander';
  const theater = skin === 'theater';
  const el = document.createElement('div');
  el.className = `feed skin-${skin}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', opts.title || 'Feed');
  el.innerHTML = `
    ${theater ? '<div class="fd-curtain l"></div><div class="fd-curtain r"></div><div class="fd-valance"></div>' : ''}
    <div class="fd-top">
      <button class="fd-btn" data-act="close" aria-label="Close">${I.close}</button>
      <div class="fd-title">${theater ? `<span class="marquee"><i></i>${esc(opts.title || 'Baranger Theater')}<i></i></span>` : esc(opts.title || '')}</div>
      ${theater ? `<button class="fd-btn" data-act="auto" aria-label="Pause autoplay">${PAUSE}</button>` : '<span class="fd-btn ghost"></span>'}
    </div>
    ${theater ? '<div class="fd-progress"><i></i></div>' : ''}
    <div class="fd-track"></div>
    <div class="fd-hint">${theater ? 'Swipe up for the next motion' : 'Swipe up to wander'}</div>`;
  document.body.appendChild(el);
  document.body.classList.add('locked');
  history.pushState({ feed: true }, '', location.href);

  F = { el, items: [], idx: -1, auto: theater && !matchMedia('(prefers-reduced-motion: reduce)').matches, timer: null, loading: false, onClose: opts.onClose };
  const f = F;
  const track = el.querySelector('.fd-track');
  const autoBtn = el.querySelector('[data-act="auto"]');
  if (autoBtn && !f.auto) autoBtn.innerHTML = PLAY;

  const slideHTML = (im, i) => {
    const d = ctx.describe(im);
    return `<section class="fd-slide" data-i="${i}">
      <div class="fd-bg"></div>
      <div class="fd-stage">${theater ? '<div class="fd-bulbs"></div><div class="fd-spot"></div>' : ''}<img alt="${esc(d.name)}" draggable="false"></div>
      <div class="fd-info">
        ${theater ? `<div class="fd-plaque">${d.model ? `<b>${esc(d.model)}</b>` : ''}${d.year ? `<span>${d.year}</span>` : ''}</div>` : `<div class="fd-kicker">${esc(d.kicker || '')}</div>`}
        <h2>${esc(d.name)}</h2>
        ${d.meta ? `<div class="fd-meta">${esc(d.meta)}</div>` : ''}
        ${d.chips?.length ? `<div class="fd-chips">${d.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
        <div class="fd-actions">
          <button class="fd-act ${ctx.isSaved(im.id) ? 'on' : ''}" data-act="save" aria-label="Save">${I.heart}</button>
          <button class="fd-act" data-act="share" aria-label="Share">${I.share}</button>
          <button class="fd-more" data-act="info">Details ${I.chev}</button>
        </div>
      </div>
    </section>`;
  };

  const append = (list) => {
    const start = f.items.length;
    f.items.push(...list);
    track.insertAdjacentHTML('beforeend', list.map((im, k) => slideHTML(im, start + k)).join(''));
    track.querySelectorAll('.fd-slide:not(.obs)').forEach((s) => { s.classList.add('obs'); f.io.observe(s); });
  };

  const load = (i) => {
    const s = track.querySelector(`.fd-slide[data-i="${i}"]`);
    const im = f.items[i];
    if (!s || !im || s.dataset.loaded) return;
    s.dataset.loaded = '1';
    const img = s.querySelector('img');
    const low = ctx.src(im.sm || im.sq), high = ctx.src(im.xl || im.sm);
    s.querySelector('.fd-bg').style.backgroundImage = `url("${low}")`;
    img.onload = () => img.classList.add('ok');
    img.onerror = () => img.classList.add('ok');
    img.src = low;
    if (high !== low) { const pre = new Image(); pre.onload = () => { img.src = high; }; pre.src = high; }
  };

  const schedule = () => {
    clearTimeout(f.timer);
    const bar = el.querySelector('.fd-progress i');
    if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = f.auto ? `fdprog ${DWELL}ms linear forwards` : 'none'; }
    if (f.auto) f.timer = setTimeout(() => go(f.idx + 1), DWELL);
  };
  const go = (i) => {
    const s = track.querySelector(`.fd-slide[data-i="${i}"]`);
    if (s) track.scrollTo({ top: s.offsetTop, behavior: 'smooth' });
    else if (theater && f.items.length) track.scrollTo({ top: 0, behavior: 'smooth' }); // loop back to the first motion
  };

  const setCurrent = async (i) => {
    if (i === f.idx) return;
    f.idx = i;
    [i, i + 1, i - 1, i + 2].forEach(load);
    track.querySelectorAll('.fd-slide.live').forEach((s) => s.classList.remove('live'));
    track.querySelector(`.fd-slide[data-i="${i}"]`)?.classList.add('live');
    ctx.markSeen(f.items[i]);
    if (i > 0) el.classList.add('moved');
    schedule();
    if (opts.more && !f.loading && i >= f.items.length - 4) {
      f.loading = true;
      try { append(await opts.more()); } catch {}
      f.loading = false;
    }
  };

  f.io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) setCurrent(Number(e.target.dataset.i));
  }, { root: track, threshold: 0.6 });

  append(opts.items || []);
  const start = Math.max(0, Math.min(opts.start || 0, f.items.length - 1));
  load(start);
  requestAnimationFrame(() => {
    const s = track.querySelector(`.fd-slide[data-i="${start}"]`);
    if (s) track.scrollTop = s.offsetTop;
    setCurrent(start);
    if (theater) setTimeout(() => el.classList.add('open'), 350); else el.classList.add('open');
  });

  // taps: single toggles autoplay/chrome, double saves with a heart burst
  let lastTap = 0, tapTimer = null;
  track.addEventListener('click', (e) => {
    if (e.target.closest('[data-act]')) return;
    const now = Date.now();
    if (now - lastTap < 300) {
      clearTimeout(tapTimer); lastTap = 0;
      const im = f.items[f.idx];
      if (im && !ctx.isSaved(im.id)) toggleSave(im);
      burst(e.clientX, e.clientY);
      return;
    }
    lastTap = now;
    tapTimer = setTimeout(() => { if (theater) setAuto(!f.auto); else el.classList.toggle('chrome-off'); }, 300);
  });
  track.addEventListener('touchstart', () => { if (f.auto) setAuto(false, true); }, { passive: true });

  const setAuto = (on, quiet) => {
    f.auto = on;
    if (autoBtn) { autoBtn.innerHTML = on ? PAUSE : PLAY; autoBtn.setAttribute('aria-label', on ? 'Pause autoplay' : 'Play automatically'); }
    if (!quiet) flash(on ? PLAY : PAUSE);
    schedule();
  };
  const flash = (icon) => {
    const n = document.createElement('div');
    n.className = 'fd-flash';
    n.innerHTML = icon;
    el.appendChild(n);
    setTimeout(() => n.remove(), 700);
  };
  const burst = (x, y) => {
    const n = document.createElement('div');
    n.className = 'fd-burst';
    n.style.left = x + 'px';
    n.style.top = y + 'px';
    n.innerHTML = I.heart;
    el.appendChild(n);
    setTimeout(() => n.remove(), 900);
  };
  const toggleSave = (im) => {
    const on = ctx.toggleSaved(im);
    track.querySelector(`.fd-slide[data-i="${f.idx}"] [data-act="save"]`)?.classList.toggle('on', on);
  };

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const im = f.items[f.idx];
    const act = b.dataset.act;
    if (act === 'close') history.back();
    else if (act === 'auto') setAuto(!f.auto);
    else if (act === 'save' && im) { toggleSave(im); if (ctx.isSaved(im.id)) burst(b.getBoundingClientRect().left + 22, b.getBoundingClientRect().top); }
    else if (act === 'share' && im) ctx.share(`${ctx.describe(im).name} · Pollack Advertising Museum`, ctx.pieceUrl(im));
    else if (act === 'info' && im) { const h = ctx.pieceHref(im); history.back(); setTimeout(() => { if (location.hash !== h) location.hash = h; }, 80); }
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); go(f.idx + 1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); go(f.idx - 1); }
    if (e.key === 'Escape') history.back();
  });
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

const DWELL = 6500;
const PAUSE = '<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5.1v13.8a.6.6 0 0 0 .9.5l10.8-6.9a.6.6 0 0 0 0-1L8.9 4.6a.6.6 0 0 0-.9.5z"/></svg>';
