/* What opens over a page. An open sheet is drawn again with every change, like the page under it. */
import { dragSheet, el, glide, patch, still } from './dom.ts';

const box = el('sheet');
interface View { draw: () => string; closed?: () => void }
let view: View | null = null, opener: HTMLElement | null = null;
const under = () => ['app', 'nav', 'player'].map((id) => document.getElementById(id));

export const isOpen = () => view !== null;
export function openSheet(draw: () => string, options: { closed?: () => void; focus?: string } = {}): void {
  const before = view;
  if (!before) opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  else before.closed?.();
  view = { draw, ...(options.closed ? { closed: options.closed } : {}) };
  box.innerHTML = `<div class="veil" data-act="close"></div><div class="card" role="dialog" aria-modal="true" tabindex="-1"><i class="grip" aria-hidden="true"></i><div class="inside">${draw()}</div></div>`;
  const title = box.querySelector('h2');
  if (title) { title.id = 'sheet-title'; box.querySelector('.card')?.setAttribute('aria-labelledby', 'sheet-title'); }
  // the first frame closed, the next one open: otherwise nothing moves
  if (!before) box.getBoundingClientRect(); else box.querySelector('.card')?.classList.add('swap');
  box.classList.add('on');
  document.documentElement.classList.add('held');
  for (const x of under()) if (x) x.inert = true;
  // iOS brings the keyboard only for a focus made inside the tap itself
  const wanted = options.focus ? box.querySelector<HTMLElement>(options.focus) : null;
  (wanted ?? box.querySelector<HTMLElement>('.card'))?.focus({ preventScroll: true });
}
export function closeSheet(): void {
  if (!view) return;
  const { closed } = view;
  view = null;
  box.classList.remove('on');
  document.documentElement.classList.remove('held');
  for (const x of under()) if (x) x.inert = false;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  if (opener?.isConnected) opener.focus({ preventScroll: true });
  opener = null;
  window.setTimeout(() => { if (!view) box.innerHTML = ''; }, still() ? 0 : 420);
  closed?.();
}
export function paintSheet(): void {
  const inside = box.querySelector<HTMLElement>('.inside'), now = view;
  if (now && inside) glide(inside, () => patch(inside, now.draw()));
}
dragSheet(box, closeSheet);

// the keyboard covers the bottom of the page without telling it: the sheet stands on top of it
const keys = window.visualViewport;
const lift = () => { if (keys) document.documentElement.style.setProperty('--keys', `${Math.max(0, Math.round(innerHeight - keys.height - keys.offsetTop))}px`); };
keys?.addEventListener('resize', lift);
keys?.addEventListener('scroll', lift);
