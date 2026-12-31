/* Full-screen vertical feeds: the Baranger Theater, Wander the Museum and guided tours */
import { canSpeak, speak, stop as stopSpeech } from './guide.js';
import { mouse, arrow } from './desktop.js';

let F = null; // the open feed

export const feedOpen = () => !!F;

export function closeFeed(silent) {
  if (!F) return;
  const f = F;
  F = null;
  clearTimeout(f.timer);
  clearTimeout(f.advance);
  if (f.listen) stopSpeech(true);
  f.io?.disconnect();
  document.body.classList.remove('locked');
  if (f.returnFocus?.isConnected && !silent) f.returnFocus.focus({ preventScroll: true });
  if (silent) f.el.remove();
  else { f.el.classList.add('closing'); setTimeout(() => f.el.remove(), 260); }
  f.onClose?.();
}
addEventListener('popstate', () => { if (F && !history.state?.feed) closeFeed(); });

/**
 * opts: { skin: 'theater' | 'wander', items, start, title, more: async () => items[], onClose,
 *         tour: bool (numbered stops), narrate: (im, i) => text, listen: start with the audio guide on, onLast }
 * ctx:  { src, esc, parseTitle, pieceHref, isSaved, toggleSaved, share, pieceUrl, markSeen, describe, I }
 */
export function openFeed(opts, ctx) {
  if (F) closeFeed(true);
  const { esc, I } = ctx;
  const skin = opts.skin || 'wander';
  const theater = skin === 'theater';
  const narrates = !!opts.narrate && canSpeak;
  const el = document.createElement('div');
  el.className = `feed skin-${skin}${opts.tour ? ' is-tour' : ''}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', opts.title || 'Feed');
  el.innerHTML = `
    ${theater ? '<div class="fd-curtain l"></div><div class="fd-curtain r"></div><div class="fd-valance"></div>' : ''}
    <div class="fd-top">
      <button class="fd-btn" data-act="close" aria-label="Close">${I.close}</button>
      <div class="fd-title">${theater ? `<span class="marquee"><i></i>${esc(opts.title || 'Baranger Theater')}<i></i></span>` : esc(opts.title || '')}</div>
      ${theater ? `<button class="fd-btn" data-act="auto" aria-label="Pause autoplay">${PAUSE}</button>` : narrates ? `<button class="fd-btn listen" data-act="listen" aria-label="Audio guide">${HEAD}</button>` : '<span class="fd-btn ghost"></span>'}
    </div>
    ${theater ? '<div class="fd-progress"><i></i></div>' : ''}
    <div class="fd-track"></div>
    ${opts.tour ? '<div class="fd-progress tour"><i></i></div>' : ''}
    <div class="fd-hint">${opts.tour && narrates ? 'Listening? Sit back, the tour moves on its own' : `${mouse ? 'Scroll or press ↓' : 'Swipe up'} ${theater ? 'for the next motion' : opts.tour ? 'for the next stop' : 'to wander'}`}</div>
    <div class="feed-nav d-only">${arrow('side-btn up', 'Previous')}${arrow('side-btn down', 'Next')}</div>`;
  document.body.appendChild(el);
  document.body.classList.add('locked');
  history.pushState({ feed: true }, '', location.href);

  F = { el, items: [], idx: -1, auto: theater && !matchMedia('(prefers-reduced-motion: reduce)').matches, timer: null, advance: null, listen: narrates && !!opts.listen, loading: false, onClose: opts.onClose, returnFocus: document.activeElement };
  const f = F;
  const track = el.querySelector('.fd-track');
  const autoBtn = el.querySelector('[data-act="auto"]');
  if (autoBtn && !f.auto) autoBtn.innerHTML = PLAY;
  const listenBtn = el.querySelector('[data-act="listen"]');
  const paintListen = () => { if (listenBtn) { listenBtn.classList.toggle('on', f.listen); listenBtn.setAttribute('aria-pressed', String(f.listen)); } el.classList.toggle('listening', f.listen); };
  paintListen();

  const slideHTML = (im, i) => {
    const d = ctx.describe(im);
    return `<section class="fd-slide" data-i="${i}">
      <div class="fd-bg"></div>
      <div class="fd-stage">${theater ? '<div class="fd-bulbs"></div><div class="fd-spot"></div>' : ''}<img alt="${esc(d.name)}" draggable="false"></div>
      <div class="fd-info">
        ${theater ? `<div class="fd-plaque">${d.model ? `<b>${esc(d.model)}</b>` : ''}${d.year ? `<span>${d.year}</span>` : ''}</div>` : `<div class="fd-kicker">${opts.tour ? `<b class="fd-stop">Stop ${i + 1}</b>` : ''}${esc(d.kicker || '')}</div>`}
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
    el.querySelector('.feed-nav .up').disabled = i === 0;
    schedule();
    const tp = el.querySelector('.fd-progress.tour i');
    if (tp) tp.style.transform = `scaleX(${(i + 1) / f.items.length})`;
    narrate();
    if (i === f.items.length - 1 && !opts.more) opts.onLast?.();
    if (opts.more && !f.loading && i >= f.items.length - 4) {
      f.loading = true;
      try { append(await opts.more()); } catch {}
      f.loading = false;
    }
  };

  // audio guide: read each stop, then move on by itself
  function narrate() {
    clearTimeout(f.advance);
    if (!f.listen) return;
    const i = f.idx, im = f.items[i];
    const text = im && opts.narrate(im, i);
    if (!text) return;
    speak(text, {
      label: ctx.describe(im).name,
      onend: (done) => {
        if (!done || F !== f || !f.listen || f.idx !== i) return;
        if (i < f.items.length - 1) f.advance = setTimeout(() => { if (F === f && f.listen && f.idx === i) go(i + 1); }, 1100);
        else if (opts.tour) { f.listen = false; paintListen(); flash(DONE); }
      },
    });
  }
  const setListen = (on) => {
    f.listen = on;
    paintListen();
    if (on) narrate(); else { clearTimeout(f.advance); stopSpeech(true); }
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

  el.querySelector('.feed-nav .up').addEventListener('click', () => go(f.idx - 1));
  el.querySelector('.feed-nav .down').addEventListener('click', () => go(f.idx + 1));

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
    tapTimer = setTimeout(() => { if (theater) setAuto(!f.auto); else if (!mouse) el.classList.toggle('chrome-off'); }, 300);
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
    else if (act === 'listen') setListen(!f.listen);
    else if (act === 'save' && im) { toggleSave(im); if (ctx.isSaved(im.id)) burst(b.getBoundingClientRect().left + 22, b.getBoundingClientRect().top); }
    else if (act === 'share' && im) ctx.share(`${ctx.describe(im).name} · Pollack Advertising Museum`, ctx.pieceUrl(im));
    else if (act === 'info' && im) { const h = ctx.pieceHref(im); history.back(); setTimeout(() => { if (location.hash !== h) location.hash = h; }, 80); }
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || (e.key === ' ' && !e.target.closest('button'))) { e.preventDefault(); go(f.idx + 1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(f.idx - 1); }
    if (e.key === 'Escape') history.back();
    if (e.key === 'Tab') window.mapTrapTab?.(e, el);
  });
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

const DWELL = 6500;
const HEAD = '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-9 9v6.5A2.5 2.5 0 0 0 5.5 21H8v-8H5v-1a7 7 0 0 1 14 0v1h-3v8h2.5a2.5 2.5 0 0 0 2.5-2.5V12a9 9 0 0 0-9-9z"/></svg>';
const DONE = '<svg viewBox="0 0 24 24"><path d="m9 16.2-4.2-4.2-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5.1v13.8a.6.6 0 0 0 .9.5l10.8-6.9a.6.6 0 0 0 0-1L8.9 4.6a.6.6 0 0 0-.9.5z"/></svg>';
