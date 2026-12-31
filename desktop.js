/* Desktop: arrows on shelves, hover light, keyboard shortcuts. Everything here is a no-op on phones. */
export const wide = matchMedia('(min-width: 1100px)');
export const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const tap = mouse ? 'Click' : 'Tap';
const ARROW = '<svg viewBox="0 0 12 20" aria-hidden="true"><path d="m2 2 8 8-8 8"/></svg>';
const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

export const arrow = (cls, label) => `<button class="${cls}" aria-label="${label}">${ARROW}</button>`;

// a mouse can't swipe a shelf, so give each one previous and next buttons
export function shelfArrows(page) {
  if (!mouse) return;
  page.querySelectorAll('.shelf').forEach((shelf) => {
    if (shelf.parentElement.classList.contains('shelf-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'shelf-wrap';
    shelf.replaceWith(wrap);
    wrap.innerHTML = arrow('shelf-btn prev d-only', 'Scroll back') + arrow('shelf-btn next d-only', 'Scroll forward');
    wrap.prepend(shelf);
    const [prev, next] = wrap.querySelectorAll('.shelf-btn');
    const update = () => {
      prev.disabled = shelf.scrollLeft < 8;
      next.disabled = shelf.scrollLeft + shelf.clientWidth > shelf.scrollWidth - 8;
      const pic = shelf.querySelector('.ph');
      if (pic?.offsetHeight) wrap.style.setProperty('--mid', `${pic.offsetHeight / 2 + 4}px`);
    };
    const by = (d) => shelf.scrollBy({ left: d * shelf.clientWidth * 0.85, behavior: smooth() });
    prev.addEventListener('click', () => by(-1));
    next.addEventListener('click', () => by(1));
    shelf.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(shelf);
  });
}

// cards lean toward the pointer
if (mouse && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let last = null;
  const rest = (el) => { el.classList.remove('hovering'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
  document.addEventListener('pointermove', (e) => {
    const el = wide.matches && e.target.closest?.('.tilt');
    if (last && last !== el) { rest(last); last = null; }
    if (!el) return;
    last = el;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const k = Math.min(5, 1600 / r.width); // big cards lean less
    el.classList.add('hovering');
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    el.style.setProperty('--ry', `${(x - 0.5) * k}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * k}deg`);
  }, { passive: true });
}

/* keyboard: / or Cmd+K searches, arrows move between pieces, 1-4 answer a quiz, Esc closes a dialog */
export function bindKeys({ search, busy, closeDialog }) {
  addEventListener('keydown', (e) => {
    const sheet = document.querySelector('.sheet');
    if (sheet) {
      if (e.key === 'Escape') { e.preventDefault(); closeDialog(); }
      if (e.key === 'Tab') window.mapTrapTab?.(e, sheet);
      return;
    }
    if (busy()) return;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search(); return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '/') { e.preventDefault(); search(); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (e.target.closest?.('.shelf')) return;
      const a = document.querySelector(`.p-piece .mnav a${e.key === 'ArrowRight' ? '.nx' : ':not(.nx)'}`);
      if (a) { e.preventDefault(); a.click(); }
    }
    if (/^[1-4]$/.test(e.key)) document.querySelector(`.q-opt[data-k="${e.key - 1}"]:not(:disabled)`)?.click();
    if (e.key === 'Enter' && e.target === document.body) document.querySelector('#nextBtn:not(:disabled)')?.click();
  });
}
