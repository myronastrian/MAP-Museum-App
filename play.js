/* Play: Baranger Theater, Wander, quizzes and your museum passport */
import { mouse } from './desktop.js';

const ROUNDS = 10;

export async function renderPlay(page, r, ctx) {
  const game = r.args[0];
  if (game === 'year') return quiz(page, ctx, yearGame(ctx));
  if (game === 'brand') return quiz(page, ctx, brandGame(ctx));
  return hub(page, ctx);
}

/* ---------- hub ---------- */
async function hub(page, ctx) {
  const { esc, fmt, ph, src, topbar, I, store, tree } = ctx;
  const motions = await ctx.motions();
  const pp = ctx.passport();
  const best = store.get('map.best', {});
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const tCover = pick(motions.filter((m) => m.xl || m.sm)) || null;
  const qCover = pick(motions.filter((m) => m.year)) || null;
  let wCover = null, bCover = null;
  try { wCover = await ctx.randomPiece(); } catch {}
  const brands = ctx.topBrands();
  const bb = pick(brands);
  bCover = bb ? ctx.coverOf(bb) : null;
  const R = 34, C = 2 * Math.PI * R;
  const pct = motions.length ? pp.models / motions.length : 0;

  page.innerHTML = topbar({ title: 'Play' }) + `<div class="spacer-top"></div>
  <div class="pad">
    <h1 class="largetitle">Play</h1>
    <p class="lede">Shows, games and a passport for the whole collection</p>

    <button class="theater-card press tilt" id="openTheater">
      <div class="tc-bulbs"></div>
      <div class="tc-stage">${tCover ? ph(src(tCover.xl || tCover.sm), 'studio', tCover.name) : ''}<div class="tc-curtain l"></div><div class="tc-curtain r"></div></div>
      <div class="tc-copy">
        <div class="kicker">Now playing</div>
        <div class="tc-title">The Baranger Theater</div>
        <p>All ${motions.length || 146} motions, one after another, in a little velvet theater. Sit back${mouse ? ' and enjoy the show' : ' or swipe'}.</p>
        <span class="pill">${PLAYI} Raise the curtain</span>
      </div>
    </button>

    <button class="wander-card press tilt" id="openWander">
      ${wCover ? ph(src(wCover.xl || wCover.sm), 'studio', '') : ''}
      <div class="wc-copy"><div class="kicker">Wander the museum</div><div class="wc-title">An endless stroll through ${fmt(tree.total || 7377)} pieces</div><span class="pill ghost">${ctx.I.shuffle} Start wandering</span></div>
    </button>

    <section class="sec">
      <div class="sechead"><div><h2>Games</h2><div class="sub">Ten rounds each. How well do you know the collection?</div></div></div>
      <div class="games">
        <a class="game press tilt" href="#/play/year">
          ${qCover ? ph(src(qCover.sm || qCover.sq), 'studio', '') : ''}
          <div class="g-copy"><div class="g-k">Baranger</div><div class="g-t">Guess the Year</div><div class="g-s">${best.year != null ? `Best ${best.year}/${ROUNDS}` : '1937 to 1959'}</div></div>
        </a>
        <a class="game press tilt" href="#/play/brand">
          ${bCover ? ph(bCover, 'studio', '') : ''}
          <div class="g-copy"><div class="g-k">Advertising</div><div class="g-t">Name That Brand</div><div class="g-s">${best.brand != null ? `Best ${best.brand}/${ROUNDS}` : `${fmt(brands.length)} famous faces`}</div></div>
        </a>
      </div>
    </section>

    <section class="sec">
      <div class="sechead"><div><h2>Your passport</h2><div class="sub">Everything you look at gets a stamp</div></div></div>
      <div class="passport">
        <div class="pp-ring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${R}" class="track"/><circle cx="40" cy="40" r="${R}" class="fill" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct)}"/></svg><div><b>${pp.models}</b><span>of ${motions.length || 146}</span></div></div>
        <div class="pp-copy"><b>Baranger motions seen</b><span>${pp.models >= (motions.length || 146) ? 'You have seen every motion in the collection.' : 'Open the theater to collect them all.'}</span></div>
      </div>
      <div class="pp-stats">
        <div><b>${fmt(pp.pieces)}</b><span>pieces discovered</span></div>
        <div><b>${fmt(pp.brands)}</b><span>brands visited</span></div>
        <div><b>${fmt(pp.saved)}</b><span>saved</span></div>
      </div>
      ${pp.badges.length ? `<div class="badges">${pp.badges.map((b) => `<div class="badge-x ${b.on ? 'on' : ''}"><i>${b.icon}</i><b>${esc(b.name)}</b><span>${esc(b.how)}</span></div>`).join('')}</div>` : ''}
    </section>
  </div>`;

  page.querySelector('#openTheater').addEventListener('click', () => ctx.openTheater());
  page.querySelector('#openWander').addEventListener('click', () => ctx.openWander());
}

/* ---------- games ---------- */
function yearGame(ctx) {
  let pool = null;
  return {
    key: 'year',
    title: 'Guess the Year',
    kicker: 'Baranger',
    question: 'What year was this motion designed?',
    ranks: ['Window shopper', 'Jeweler’s apprentice', 'Collector', 'Curator', 'Baranger scholar'],
    async round(i, used) {
      if (!pool) pool = (await ctx.motions()).filter((m) => m.year && (m.sm || m.xl));
      if (pool.length < 4) throw new Error('no data');
      let m;
      do m = pool[Math.floor(Math.random() * pool.length)]; while (used.has(m.model) && used.size < pool.length);
      used.add(m.model);
      const years = new Set([m.year]);
      while (years.size < 4) {
        const y = m.year + Math.round((Math.random() * 2 - 1) * 6);
        if (y >= 1937 && y <= 1959 && y !== m.year) years.add(y);
      }
      const options = [...years].sort((a, b) => a - b).map(String);
      return {
        photo: ctx.src(m.xl || m.sm), thumb: ctx.src(m.sm || m.sq),
        options, answer: options.indexOf(String(m.year)),
        reveal: { title: m.name, sub: `${m.model} · ${m.year}`, href: ctx.pieceHref(m) },
        miss: (pick) => { const d = Math.abs(Number(options[pick]) - m.year); return d === 1 ? 'So close. Off by one year.' : `Off by ${d} years.`; },
        item: m,
      };
    },
  };
}

function brandGame(ctx) {
  let brands = null;
  return {
    key: 'brand',
    title: 'Name That Brand',
    kicker: 'Advertising',
    question: 'Which brand does this piece advertise?',
    ranks: ['Window shopper', 'Ad fan', 'Collector', 'Curator', 'Ad legend'],
    async round(i, used) {
      if (!brands) brands = ctx.topBrands();
      if (brands.length < 4) throw new Error('no data');
      for (let tries = 0; tries < 8; tries++) {
        const b = brands[Math.floor(Math.random() * brands.length)];
        if (used.has(b.id)) continue;
        let imgs;
        try { imgs = await ctx.loadAlbum(b.id); } catch { continue; }
        const usable = imgs.filter((im) => im.sm || im.xl);
        if (!usable.length) continue;
        used.add(b.id);
        const im = usable[Math.floor(Math.random() * usable.length)];
        const name = ctx.prettyName(b.n);
        const opts = new Set([name]);
        while (opts.size < 4) opts.add(ctx.prettyName(brands[Math.floor(Math.random() * brands.length)].n));
        const options = window.mapShuffle([...opts]);
        const t = ctx.parseTitle(im.t);
        return {
          photo: ctx.src(im.xl || im.sm), thumb: ctx.src(im.sm || im.sq),
          options, answer: options.indexOf(name),
          reveal: { title: name, sub: t.name !== name ? t.name : `${ctx.fmt(b.t)} pieces in the collection`, href: ctx.pieceHref(im) },
          miss: () => `It’s ${name}.`,
          item: im,
          hideName: true,
        };
      }
      throw new Error('no data');
    },
  };
}

async function quiz(page, ctx, game) {
  const { esc, topbar, I, store, toast } = ctx;
  const used = new Set();
  let score = 0, i = 0, cur = null, next = null;

  page.innerHTML = topbar({ title: game.title, back: { href: '#/play', label: 'Play' } }) + `<div class="spacer-top"></div>
  <div class="pad quiz">
    <div class="q-head"><div><div class="kicker">${esc(game.kicker)}</div><h1 class="largetitle" style="margin-top:2px">${esc(game.title)}</h1></div><div class="q-score" id="score">0</div></div>
    <div class="q-dots" id="dots">${Array.from({ length: ROUNDS }, () => '<i></i>').join('')}</div>
    <div id="board"></div>
  </div>`;
  const board = page.querySelector('#board');
  const dots = [...page.querySelectorAll('#dots i')];
  const scoreEl = page.querySelector('#score');

  const fetchRound = async () => {
    const rd = await game.round(i, used);
    await new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = rd.photo; setTimeout(res, 2500); });
    return rd;
  };

  const show = (rd) => {
    cur = rd;
    dots.forEach((d, k) => d.classList.toggle('now', k === i));
    board.innerHTML = `
      <div class="q-card">
        <div class="ph studio q-photo"><img src="${esc(rd.photo)}" alt="Mystery piece" class="ok"></div>
        <div class="q-round">Round ${i + 1} of ${ROUNDS}</div>
      </div>
      <p class="q-q">${esc(game.question)}</p>
      <div class="q-opts ${rd.options.every((o) => o.length <= 5) ? 'short' : ''}">${rd.options.map((o, k) => `<button class="q-opt" data-k="${k}" data-key="${k + 1}">${esc(o)}</button>`).join('')}</div>
      <div class="q-reveal" id="reveal" hidden></div>`;
    board.querySelectorAll('.q-opt').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.k)), { once: true }));
    next = i + 1 < ROUNDS ? fetchRound().catch(() => null) : null;
  };

  const answer = (k) => {
    const right = k === cur.answer;
    window.mapHaptic?.();
    board.querySelectorAll('.q-opt').forEach((b, n) => {
      b.disabled = true;
      if (n === cur.answer) b.classList.add('right');
      else if (n === k) b.classList.add('wrong');
    });
    if (right) { score++; scoreEl.textContent = score; scoreEl.classList.remove('pop'); void scoreEl.offsetWidth; scoreEl.classList.add('pop'); sparkle(board.querySelector('.q-card')); }
    dots[i].classList.add(right ? 'right' : 'wrong');
    ctx.markSeen(cur.item);
    const rv = board.querySelector('#reveal');
    rv.hidden = false;
    rv.innerHTML = `<div class="rv-k ${right ? 'yes' : 'no'}">${right ? `${I.check} Correct` : esc(cur.miss(k))}</div>
      <a class="rv-t" href="${esc(cur.reveal.href)}">${esc(cur.reveal.title)} ${I.chev}</a><div class="rv-s">${esc(cur.reveal.sub)}</div>
      <button class="pill" id="nextBtn">${i + 1 < ROUNDS ? 'Next' : 'See your score'}</button>`;
    rv.querySelector('#nextBtn').addEventListener('click', advance);
    requestAnimationFrame(() => rv.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  };

  const advance = async () => {
    i++;
    if (i >= ROUNDS) return finish();
    const btn = board.querySelector('#nextBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Loading…'; }
    let rd = next ? await next : null;
    if (!rd) {
      try { rd = await fetchRound(); } catch {
        // let them try again instead of leaving a dead "Loading…" button
        i--;
        next = null;
        if (btn) { btn.disabled = false; btn.textContent = 'Try again'; }
        toast(navigator.onLine ? 'Couldn’t load the next round' : 'You’re offline. Connect to keep playing.');
        return;
      }
    }
    show(rd);
    scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finish = () => {
    const best = store.get('map.best', {});
    const prev = best[game.key];
    const isBest = prev == null || score > prev;
    if (isBest) { best[game.key] = score; store.set('map.best', best); }
    const rank = game.ranks[Math.min(game.ranks.length - 1, Math.floor((score / ROUNDS) * (game.ranks.length - 0.01)))];
    dots.forEach((d) => d.classList.remove('now'));
    board.innerHTML = `<div class="q-end">
      <div class="q-big"><b>${score}</b><span>/${ROUNDS}</span></div>
      <div class="q-rank">${esc(rank)}</div>
      <p>${isBest && prev != null ? 'A new personal best.' : prev != null ? `Your best is ${Math.max(prev, score)}/${ROUNDS}.` : 'Your first score is on the board.'}</p>
      <div class="q-endbtns">
        <button class="pill" id="again">${I.shuffle} Play again</button>
        <button class="pill ghost" id="shareScore">${I.share} Share</button>
      </div>
      <a class="q-back" href="#/play">More games</a>
    </div>`;
    if (score >= 7) sparkle(board.querySelector('.q-end'), 26);
    board.querySelector('#again').addEventListener('click', () => quiz(page, ctx, game));
    board.querySelector('#shareScore').addEventListener('click', () => ctx.share(`${game.title} · ${score}/${ROUNDS} · ${rank}\n${dots.map((d) => (d.classList.contains('right') ? '🟨' : '⬛')).join('')}\nPlay at the Pollack Advertising Museum app. Can you beat me?`, ctx.appLink(`#/play/${game.key}`)));
  };

  board.innerHTML = '<div class="q-loading"><div class="spinner"></div></div>';
  try { show(await fetchRound()); }
  catch { board.innerHTML = `<div class="empty"><h3>Game unavailable</h3><p>${navigator.onLine ? 'The collection could not be loaded.' : 'Connect to the internet to play.'}</p></div>`; }
}

function sparkle(host, n = 14) {
  if (!host || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = host.getBoundingClientRect();
  for (let k = 0; k < n; k++) {
    const s = document.createElement('i');
    s.className = 'spark';
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
    s.style.left = r.left + r.width / 2 + 'px';
    s.style.top = r.top + Math.min(r.height / 2, innerHeight / 2) + 'px';
    s.style.setProperty('--dx', Math.cos(a) * d + 'px');
    s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    s.style.animationDelay = Math.random() * 120 + 'ms';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1100);
  }
}

const PLAYI = '<svg viewBox="0 0 24 24"><path d="M8 5.1v13.8a.6.6 0 0 0 .9.5l10.8-6.9a.6.6 0 0 0 0-1L8.9 4.6a.6.6 0 0 0-.9.5z"/></svg>';
