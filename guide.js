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

function ensureBar() {
  if (bar) return bar;
  bar = document.createElement('div');
  bar.className = 'guidebar';
  bar.setAttribute('role', 'status');
  bar.innerHTML = '<span class="gb-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="gb-txt"><small>Audio guide</small><b></b></span><button class="gb-stop" aria-label="Stop audio guide"><svg viewBox="0 0 24 24"><path d="M7 7h10v10H7z"/></svg></button>';
  bar.querySelector('.gb-stop').addEventListener('click', () => stop());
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
  current = { id, onend: opts.onend, label: opts.label || '' };
  if (opts.bar !== false) {
    const b = ensureBar();
    b.querySelector('b').textContent = opts.label || 'Now playing';
    requestAnimationFrame(() => b.classList.add('on'));
  }
  document.documentElement.classList.add('speaking');
  let k = 0;
  const next = () => {
    if (id !== session) return;
    if (k >= parts.length) return finish(id, true);
    const u = new SpeechSynthesisUtterance(parts[k++]);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'en-US';
    u.rate = 1;
    u.pitch = 1;
    u.onend = () => setTimeout(next, 120);
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') finish(id, false); };
    synth.speak(u);
  };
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
