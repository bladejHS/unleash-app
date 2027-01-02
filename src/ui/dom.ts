/* The hands of the interface: escaping, changing only what changed, letting rows glide to their new place, parts that
   come in like a combination, the haptic tick, sheets that follow the finger. Nothing zooms; everything stands still
   under "reduce motion". */
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const EASE = 'cubic-bezier(.2, .9, .25, 1)';
export const el = (id: string): HTMLElement => { const found = document.getElementById(id); if (!found) throw new Error(`#${id}`); return found; };
export const each = (root: ParentNode, selector: string, use: (x: HTMLElement) => void) => { for (const x of root.querySelectorAll<HTMLElement>(selector)) use(x); };

// iOS has no vibration API, but flipping a native switch gives its own tick, so a hidden one is flipped
let flip: HTMLLabelElement | null = null;
export function haptic(strong = false): void {
  try {
    if ('vibrate' in navigator) { navigator.vibrate(strong ? [10, 60, 16] : 8); return; }
    if (!flip) {
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9px;top:-9px';
      box.setAttribute('aria-hidden', 'true');
      box.innerHTML = '<input type="checkbox" switch id="hx" tabindex="-1"><label for="hx"></label>';
      document.body.append(box);
      flip = box.querySelector('label');
    }
    flip?.click();
    if (strong) window.setTimeout(() => flip?.click(), 90);
  } catch { /* no haptics on this device */ }
}

// ---- numbers that run to their new value
export function run(node: HTMLElement, from: number, to: number, ms = 700): void {
  const last = to.toLocaleString('ro-RO'), t0 = performance.now();
  if (still() || from === to) { node.textContent = last; return; }
  const step = (t: number) => {
    if (!node.isConnected || node.dataset['num'] !== String(to)) return;
    const k = Math.min(1, (t - t0) / ms);
    node.textContent = k < 1 ? Math.round(from + (to - from) * (1 - Math.pow(1 - k, 4))).toLocaleString('ro-RO') : last;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---- a redraw that keeps what is already on the screen
/** What the reader or this file set on a live node, and no markup knows. */
const OWN = ['style', 'open'];
function attributes(from: Element, to: Element): void {
  for (const { name } of [...from.attributes]) if (!to.hasAttribute(name) && !OWN.includes(name)) from.removeAttribute(name);
  for (const { name, value } of [...to.attributes]) {
    if (name === 'open') continue;
    if (name === 'style' && from instanceof HTMLElement && to instanceof HTMLElement) { for (const x of to.style) from.style.setProperty(x, to.style.getPropertyValue(x)); continue; }
    if (from.getAttribute(name) !== value) from.setAttribute(name, value);
  }
}
const same = (a: Node, b: Node) => a.nodeType === b.nodeType && a.nodeName === b.nodeName
  && (!(a instanceof Element) || !(b instanceof Element) || (a.id === b.id && a.getAttribute('data-key') === b.getAttribute('data-key')));

/** Brings the live nodes to the new markup one by one: what stayed keeps its place, what changed moves there. */
export function morph(from: Element, to: Element): void {
  if (from instanceof HTMLElement && to instanceof HTMLElement && from.dataset['num'] !== undefined && to.dataset['num'] !== undefined) {
    const was = Number(from.dataset['num']), next = Number(to.dataset['num']);
    attributes(from, to);
    if (was !== next) run(from, was, next);
    return;
  }
  attributes(from, to);
  if ((from instanceof HTMLInputElement && to instanceof HTMLInputElement) || (from instanceof HTMLTextAreaElement && to instanceof HTMLTextAreaElement)) {
    if (from instanceof HTMLInputElement && to instanceof HTMLInputElement) from.checked = to.checked;
    if (document.activeElement !== from) from.value = to.value;
    return;
  }
  let at: ChildNode | null = from.firstChild;
  for (const next of [...to.childNodes]) {
    let match: ChildNode | null = at;
    while (match && !same(match, next)) match = match.nextSibling;
    if (!match) { from.insertBefore(next, at); continue; }
    if (match === at) at = match.nextSibling;
    // a row with a name that changed its place comes along instead of being made again
    else if (next instanceof Element && next.hasAttribute('data-key')) from.insertBefore(match, at);
    else { while (at && at !== match) { const gone: ChildNode = at; at = at.nextSibling; gone.remove(); } at = match.nextSibling; }
    if (match instanceof Element && next instanceof Element) morph(match, next);
    else if (match.nodeValue !== next.nodeValue) match.nodeValue = next.nodeValue;
  }
  while (at) { const gone: ChildNode = at; at = at.nextSibling; gone.remove(); }
}
export function patch(node: Element, html: string): void {
  const next = node.cloneNode(false);
  if (!(next instanceof Element)) return;
  next.innerHTML = html;
  morph(node, next);
}

/** Lets a change happen, then moves every named row from where it stood to where it stands now. */
export function glide(root: HTMLElement, change: () => void): void {
  if (still()) { change(); return; }
  const before = new Map<string, DOMRect>();
  each(root, '[data-key]', (x) => { const key = x.dataset['key']; if (key) before.set(key, x.getBoundingClientRect()); });
  change();
  each(root, '[data-key]', (x) => {
    const a = before.get(x.dataset['key'] ?? ''), b = x.getBoundingClientRect();
    if (b.bottom < -80 || b.top > innerHeight + 80) return;
    if (!a) { x.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE }); return; }
    const dy = a.top - b.top;
    if (Math.abs(dy) > 1 && Math.abs(dy) < 900) x.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: EASE });
  });
}

/** Makes each `.fit` line as wide as its column, like the wood type of a fight poster; a short word stops at about a
    third of the column, so it does not take the whole screen. offsetWidth, not the box on screen: the lines lean and
    slide in while they are measured, and the lean takes a little room at both ends. */
export function fitLines(root: ParentNode): void {
  const lines = [...root.querySelectorAll<HTMLElement>('.fit')];
  for (const x of lines) x.style.fontSize = '100px';
  const sizes = lines.map((x) => {
    const room = x.parentElement?.clientWidth ?? 0, wide = x.offsetWidth, cap = Math.min(150, Math.max(96, room * 0.345));
    return room > 0 && wide > 0 ? Math.min(cap, Math.floor((1000 * room * 0.955) / wide) / 10) : 0;
  });
  lines.forEach((x, i) => { const size = sizes[i] ?? 0; if (size > 0) x.style.fontSize = `${size}px`; else x.style.removeProperty('font-size'); });
}

/** Brings what is on the screen in from one side, one part after another, the way a combination lands: each part leans
 *  into the move and straightens. `side` 1 comes from the right. The end is the part's own look, whatever it is. */
export function strike(nodes: Iterable<Element>, side: 1 | -1, gap = 42): void {
  if (still()) return;
  let i = 0;
  for (const x of nodes) {
    if (!(x instanceof HTMLElement) || x.classList.contains('top')) continue;
    const box = x.getBoundingClientRect();
    if (box.top > innerHeight) break;
    if (box.bottom < 0 || box.height === 0) continue;
    x.animate([{ opacity: 0, transform: `translateX(${side * 38}px) skewX(${-side * 5}deg)`, offset: 0 }], { duration: 480, delay: Math.min(i, 8) * gap, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
    i++;
  }
}

/** Opens or closes a <details> at the pace of the eye instead of at once. */
export function fold(box: HTMLDetailsElement): void {
  const head = box.querySelector('summary');
  if (!head || still()) { box.open = !box.open; return; }
  const from = box.offsetHeight, opening = !box.open || box.classList.contains('closing');
  box.getAnimations().forEach((a) => a.cancel());
  box.classList.toggle('closing', !opening);
  if (opening) box.open = true;
  const to = opening ? box.scrollHeight : head.offsetHeight;
  box.style.overflow = 'hidden';
  const move = box.animate({ height: [`${from}px`, `${to}px`] }, { duration: opening ? 380 : 260, easing: EASE });
  move.onfinish = () => { box.style.overflow = ''; if (!opening) { box.open = false; box.classList.remove('closing'); } };
  move.oncancel = () => { box.style.overflow = ''; };
}

/** The sheet follows the finger down, and stays open when the pull was only a hesitation. */
export function dragSheet(sheet: HTMLElement, close: () => void): void {
  let start = 0, last = 0, speed = 0, at = 0, card: HTMLElement | null = null;
  sheet.addEventListener('pointerdown', (ev) => {
    const t = ev.target, found = t instanceof Element ? t.closest<HTMLElement>('.card') : null, scroller = found?.querySelector('.inside');
    // inside a scrolled list the finger scrolls; from its top, or by the handle, it pulls the sheet
    if (!found || (scroller && scroller.scrollTop > 0 && !(t instanceof Element && t.closest('.grip'))) || (t instanceof Element && t.closest('input, select, textarea, [data-own]'))) return;
    card = found; start = last = ev.clientY; at = ev.timeStamp; speed = 0;
  });
  sheet.addEventListener('pointermove', (ev) => {
    if (!card) return;
    const y = Math.max(0, ev.clientY - start);
    speed = (ev.clientY - last) / Math.max(1, ev.timeStamp - at);
    last = ev.clientY; at = ev.timeStamp;
    if (y < 6) return;
    card.style.transition = 'none';
    card.style.transform = `translateY(${y}px)`;
    sheet.style.setProperty('--dim', String(Math.max(0, 1 - y / 460)));
  });
  const end = () => {
    if (!card) return;
    const y = last - start, held = card;
    card = null;
    held.style.transition = ''; held.style.transform = '';
    sheet.style.removeProperty('--dim');
    if (y > 120 || (y > 24 && speed > 0.6)) close();
  };
  sheet.addEventListener('pointerup', end);
  sheet.addEventListener('pointercancel', end);
}
