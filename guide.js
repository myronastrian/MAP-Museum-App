/* Audio guide: reads pieces, brand stories and tours aloud with the device's own voices */

const synth = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null;
export const canSpeak = !!synth && typeof SpeechSynthesisUtterance !== 'undefined';

let voice = null;
function pickVoice() {
  if (!canSpeak) return null;
  const vs = synth.getVoices().filter((v) => /^en(-|_|$)/i.test(v.lang));
  if (!vs.length) return null;
  const score = (v) =>
    (/premium|enhanced|neural|natural/i.test(v.name) ? 40 : 0) +
    (/^(Ava|Evan|Zoe|Nathan|Samantha|Daniel|Serena|Karen|Moira|Allison|Tom|Susan)\b/.test(v.name) ? 20 : 0) +
    (/en[-_]US/i.test(v.lang) ? 6 : /en[-_]GB/i.test(v.lang) ? 4 : 0) +
    (v.localService ? 3 : 0) -
    (/compact|eloquence|novelty|whisper|bells|bubbles|organ|zarvox|trinoids|albert|bad news|good news|jester|cellos|superstar|wobble|fred|junior|ralph|kathy/i.test(v.name) ? 60 : 0);
  return vs.sort((a, b) => score(b) - score(a))[0];
}
if (canSpeak) {
  voice = pickVoice();
  synth.addEventListener?.('voiceschanged', () => { voice = pickVoice(); });
}

// "18 × 6.5 × 7.25 in" -> "18 by 6 and a half by 7 and a quarter inches"
const FRAC = { 5: 'and a half', 25: 'and a quarter', 75: 'and three quarters' };
const num = (n) => n.replace(/^0(?=\.)/, '').replace(/^(\d*)\.(\d+)$/, (_, w, f) => (FRAC[f] ? (w ? `${w} ${FRAC[f]}` : FRAC[f].replace(/^and /, '')) : `${w || 0} point ${f.split('').join(' ')}`));
export const spokenDims = (d) => String(d || '').replace(/\s*in$/, '').split(/\s*×\s*/).map(num).join(' by ') + ' inches';

let session = 0;
let bar = null;
let current = null;
// speaking rate, remembered between visits
const RATES = [1, 1.2, 0.85];
let rate = (() => { try { const r = Number(localStorage.getItem('map.rate')); return RATES.includes(r) ? r : 1; } catch { return 1; } })();
const rateLabel = () => `${String(rate).replace(/^0/, '')}×`;
const PAUSE_I = '<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg>';
const PLAY_I = '<svg viewBox="0 0 24 24"><path d="M8 5.1v13.8a.6.6 0 0 0 .9.5l10.8-6.9a.6.6 0 0 0 0-1L8.9 4.6a.6.6 0 0 0-.9.5z"/></svg>';

function ensureBar() {
  if (bar) return bar;
  bar = document.createElement('div');
  bar.className = 'guidebar';
  bar.setAttribute('role', 'status');
  bar.innerHTML = `<span class="gb-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="gb-txt"><small>Audio guide</small><b></b></span><button class="gb-rate" aria-label="Speaking speed">${rateLabel()}</button><button class="gb-stop gb-pause" aria-label="Pause">${PAUSE_I}</button><button class="gb-stop" aria-label="Stop audio guide"><svg viewBox="0 0 24 24"><path d="M7 7h10v10H7z"/></svg></button>`;
  bar.querySelector('.gb-stop:not(.gb-pause)').addEventListener('click', () => stop());
  bar.querySelector('.gb-pause').addEventListener('click', () => (current?.paused ? resume() : pause()));
  bar.querySelector('.gb-rate').addEventListener('click', (e) => {
    rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    try { localStorage.setItem('map.rate', String(rate)); } catch {}
    e.currentTarget.textContent = rateLabel();
    // say the current sentence again at the new speed
    if (current && !current.paused) { pause(); resume(); }
  });
  document.body.appendChild(bar);
  return bar;
}

// split into sentences without breaking "St. Paul", "W. K. Kellogg" or "4.5"
const ABBR = /\b(St|Dr|Mr|Mrs|Ms|Jr|Sr|Co|No|Inc|vs|[A-Z])\.$/;
const sentences = (text) => {
  const raw = String(text).replace(/\s+/g, ' ').trim().split(/(?<=[.!?]["”’)]?)\s+(?=["“‘(]?[A-Z0-9])/);
  const out = [];
  for (const s of raw) { if (out.length && ABBR.test(out[out.length - 1])) out[out.length - 1] += ' ' + s; else out.push(s); }
  return out.filter(Boolean);
};

/**
 * Speak text aloud. Long text is spoken a sentence at a time (iOS can cut off long utterances).
 * opts: { label, onend(completed), bar = true }
 */
export function speak(text, opts = {}) {
  if (!canSpeak) return false;
  stop(true);
  const id = ++session;
  const parts = sentences(text);
  if (!parts.length) return false;
  current = { id, onend: opts.onend, label: opts.label || '', paused: false, next: null, k: 0 };
  if (opts.bar !== false) {
    const b = ensureBar();
    b.querySelector('b').textContent = opts.label || 'Now playing';
    paintPause();
    requestAnimationFrame(() => b.classList.add('on'));
  }
  document.documentElement.classList.add('speaking');
  const c = current;
  const next = () => {
    if (id !== session || c.paused) return;
    if (c.k >= parts.length) return finish(id, true);
    const u = new SpeechSynthesisUtterance(parts[c.k]);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'en-US';
    u.rate = rate;
    u.pitch = 1;
    u.onend = () => { if (id !== session || c.paused) return; c.k++; setTimeout(next, 120); };
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') finish(id, false); };
    synth.speak(u);
  };
  c.next = next;
  synth.resume?.();
  next();
  return true;
}

function finish(id, completed) {
  if (id !== session || !current) return;
  const cb = current.onend;
  current = null;
  document.documentElement.classList.remove('speaking');
  bar?.classList.remove('on');
  cb?.(completed);
}

/** Pause: stop the voice but remember the sentence, so resume picks up there */
export function pause() {
  if (!current || current.paused) return;
  current.paused = true;
  synth.cancel();
  document.documentElement.classList.remove('speaking');
  paintPause();
}
export function resume() {
  if (!current || !current.paused) return;
  current.paused = false;
  document.documentElement.classList.add('speaking');
  paintPause();
  synth.resume?.();
  current.next();
}
function paintPause() {
  const b = bar?.querySelector('.gb-pause');
  if (!b) return;
  const p = !!current?.paused;
  b.innerHTML = p ? PLAY_I : PAUSE_I;
  b.setAttribute('aria-label', p ? 'Resume' : 'Pause');
  bar.classList.toggle('paused', p);
}

/** Stop speaking. quiet: don't call the onend callback */
export function stop(quiet) {
  if (!canSpeak) return;
  const c = current;
  session++;
  current = null;
  synth.cancel();
  document.documentElement.classList.remove('speaking');
  bar?.classList.remove('on');
  if (!quiet) c?.onend?.(false);
}

export const speaking = () => !!current;
export const speakingLabel = () => current?.label || '';
