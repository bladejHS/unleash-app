/* The parts of a page: a bar of tabs under its title and the one part that is open. Which part is open is remembered
   while the app stays open; the part that comes in arrives from the side of its tab. */
import { render, ui } from './core.ts';
import { esc, haptic, strike } from './dom.ts';

export interface Sub { id: string; title: string }

const known = new Map<string, string[]>();

/** The part of the page that is open: the one chosen last, or the first. */
function openOf(page: string, ids: readonly string[]): string {
  const now = ui.sub[page];
  return now !== undefined && ids.includes(now) ? now : ids[0] ?? '';
}

/** The bar of the parts and the open part. */
export function subsHtml(page: string, subs: readonly Sub[], body: (id: string) => string): string {
  const ids = subs.map((x) => x.id), open = openOf(page, ids), at = Math.max(0, ids.indexOf(open));
  known.set(page, ids);
  return `<nav class="subs" role="tablist" aria-label="Părțile paginii" data-key="subs-${page}" style="--n:${subs.length};--i:${at}">${subs.map((x) => {
    const on = x.id === open;
    return `<button class="${on ? 'on' : ''}" role="tab" id="tab-${page}-${x.id}" aria-selected="${on}"${on ? ` aria-controls="pane-${page}-${x.id}"` : ''} data-act="sub" data-page="${page}" data-v="${x.id}">${esc(x.title)}</button>`;
  }).join('')}<i class="subs-bar" aria-hidden="true"></i></nav>
  <div class="pane" id="pane-${page}-${open}" role="tabpanel" aria-labelledby="tab-${page}-${open}">${body(open)}</div>`;
}

/** Opens a part of a page that is on the screen. */
export function openSub(page: string, id: string): void {
  const ids = known.get(page) ?? [], from = ids.indexOf(openOf(page, ids)), to = ids.indexOf(id);
  if (to < 0 || to === from) return;
  ui.sub[page] = id;
  ui.cut = true;
  render();
  const main = document.querySelector('main:not(.leave)'), bar = main?.querySelector('.subs'), pane = main?.querySelector('.pane');
  // a page scrolled further down comes back to the bar, so the new part starts where it is read
  if (bar && bar.getBoundingClientRect().top < 56) bar.scrollIntoView({ block: 'start' });
  if (pane) strike(pane.children, to > from ? 1 : -1);
}

/** The part a page opens on when it is reached from another page. */
export const openNext = (page: string, id: string): void => { ui.sub[page] = id; };

export const subActs: Record<string, (d: DOMStringMap) => void> = {
  sub(d) { const page = d['page'], id = d['v']; if (page && id) { haptic(); openSub(page, id); } },
  'to-sub'(d) { const page = d['page'], id = d['v']; if (page && id) openNext(page, id); },
};
