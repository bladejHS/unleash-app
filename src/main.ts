import './styles.css';
import { refresh } from './logic/bookstore.ts';
import { blockOf } from './logic/plan.ts';
import { sessionFor } from './logic/session.ts';
import { isKey } from './logic/time.ts';
import { render, setPainter, state, today, toast as say, ui } from './ui/core.ts';
import { el, esc, fitLines, fold, glide, haptic, patch, still, strike } from './ui/dom.ts';
import { athActs } from './ui/athletic.ts';
import { fightActs, fightHtml } from './ui/fight.ts';
import { ICON } from './ui/icons.ts';
import { BOOK_URL, liftActs, liftInputs, startLift } from './ui/lift.ts';
import { linkActs, linkForms, linkInit } from './ui/link.ts';
import { mindActs, mindForms, mindHtml, mindInputs } from './ui/mindpage.ts';
import { isOpening, onOpening, opening } from './ui/opening.ts';
import { isPlaying, paintPlayer, play, playerActs, playerChanges, playerInputs } from './ui/player.ts';
import { progressActs, progressForms, progressHtml } from './ui/progresspage.ts';
import { importBackup, settingActs, settingChanges, settingForms, settingsHtml } from './ui/settings.ts';
import { closeSheet, isOpen, paintSheet } from './ui/sheet.ts';
import { isStart, startActs, startForms, startHtml } from './ui/start.ts';
import { subActs } from './ui/subs.ts';
import { sysActs } from './ui/system.ts';
import { todayActs, todayChanges, todayHtml, walkActs, walkSheet } from './ui/today.ts';
import { hydrationActs } from './ui/hydration.ts';
import { weekActs, weekHtml } from './ui/week.ts';

const app = el('app'), nav = el('nav'), toastBox = el('toast');

// ---- the pages, in the order of the bar; a page further right comes in from the right
interface Page { title: string; icon: string; html: () => string }
const PAGES: Record<string, Page> = {
  azi: { title: 'Azi', icon: ICON.today, html: todayHtml },
  plan: { title: 'Plan', icon: ICON.plan, html: weekHtml },
  lupte: { title: 'Lupte', icon: ICON.fight, html: fightHtml },
  minte: { title: 'Minte', icon: ICON.mind, html: mindHtml },
  progres: { title: 'Progres', icon: ICON.progress, html: progressHtml },
  setari: { title: 'Setări', icon: ICON.gear, html: () => settingsHtml(__BUILD__) },
};
const ORDER = ['start', 'azi', 'plan', 'lupte', 'minte', 'progres', 'setari'];
const TABS = ['azi', 'plan', 'lupte', 'minte', 'progres'];
const route = (): string => { const name = location.hash.slice(2).split('/')[0] ?? ''; return isStart() ? 'start' : name in PAGES ? name : 'azi'; };

let shown = '';
function paint(): void {
  const name = route(), main = app.querySelector<HTMLElement>('main:not(.leave)'), first = !shown, was = shown;
  shown = name;
  const html = name === 'start' ? startHtml() : PAGES[name]?.html() ?? '';
  // a part swapped whole (a tab of the page) comes in on its own: its rows do not glide from the part before
  if (main && was === name) { if (ui.cut) patch(main, html); else glide(main, () => patch(main, html)); }
  else {
    const next = document.createElement('main'), side = ORDER.indexOf(name) >= ORDER.indexOf(was) ? 1 : -1;
    next.tabIndex = -1; next.innerHTML = html;
    if (main) {
      main.className = 'leave'; main.style.top = `${-app.scrollTop}px`; main.style.setProperty('--to', `${-side * 22}px`);
      window.setTimeout(() => main.remove(), still() ? 0 : 200);
    }
    app.append(next); app.scrollTop = 0;
    document.body.dataset['page'] = name;
    const title = PAGES[name]?.title;
    document.title = title && name !== 'azi' ? `${title} · UNLEASH` : 'UNLEASH';
    if (!first) { fit(); strike(next.children, side); next.focus({ preventScroll: true }); }
  }
  ui.cut = false;
  fit();
  bar();
  if (isOpen()) paintSheet();
  if (isPlaying()) paintPlayer();
}

const fit = () => { const main = app.querySelector<HTMLElement>('main:not(.leave)'); if (main) fitLines(main); };

function bar(): void {
  if (!nav.childElementCount) nav.innerHTML = TABS.map((n) => `<a href="#/${n}" data-page="${n}">${PAGES[n]?.icon ?? ''}<span>${PAGES[n]?.title ?? ''}</span></a>`).join('');
  for (const x of nav.querySelectorAll<HTMLElement>('[data-page]')) {
    const on = x.dataset['page'] === shown;
    x.classList.toggle('on', on);
    if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current');
  }
  const away = shown === 'start';
  nav.classList.toggle('hidden', away);
  nav.inert = away || isOpen() || isPlaying();
}

// ---- the line that tells what was done, and takes it back
let toastTimer = 0, held: [string, (() => void) | null] | null = null;
function toast(text: string, undo: (() => void) | null): void {
  const quiet = () => toastBox.classList.remove('on');
  // under the opening it would be lost: it waits for the app to be seen
  if (isOpening()) { held = text ? [text, undo] : null; return; }
  if (!text) { quiet(); return; }
  toastBox.innerHTML = `<span>${esc(text)}</span>${undo ? '<button>Înapoi</button>' : ''}`;
  toastBox.querySelector('button')?.addEventListener('click', () => { haptic(); undo?.(); quiet(); });
  toastBox.classList.add('on'); window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(quiet, undo ? 5200 : 3400);
}

// ---- what a tap does
type Act = (d: DOMStringMap) => void;
const ACTS: Record<string, Act> = {
  ...todayActs, ...walkActs, ...weekActs, ...fightActs, ...mindActs, ...progressActs, ...settingActs, ...startActs, ...playerActs, ...liftActs, ...linkActs, ...athActs, ...sysActs, ...hydrationActs, ...subActs,
  close() { closeSheet(); bar(); },
  start(d) {
    const day = isKey(d['day']) ? d['day'] : today(), b = blockOf(state, day, d['id'] ?? '');
    if (!b) return;
    if (b.kind === 'walk') { walkSheet(b); return; }
    if (b.kind === 'lift') { startLift(b, day); return; }
    closeSheet();
    play(sessionFor(state, today(), b));
  },
};

document.addEventListener('click', (ev) => {
  const t = ev.target;
  if (!(t instanceof Element)) return;
  const head = t.closest('summary');
  if (head?.parentElement instanceof HTMLDetailsElement) { ev.preventDefault(); fold(head.parentElement); return; }
  const node = t.closest<HTMLElement>('[data-act]');
  if (!node) {
    // the tab of the page already open leads back to its top
    const link = t.closest('a[href^="#/"]');
    if (link && link.getAttribute('href') === `#/${shown}`) { ev.preventDefault(); app.scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' }); }
    return;
  }
  if (node instanceof HTMLButtonElement && node.disabled) return;
  const wasStart = isStart();
  ACTS[node.dataset['act'] ?? '']?.(node.dataset);
  if (wasStart && !isStart()) keepData();
});

// ---- what is typed and brought from a file
const CHANGES: Record<string, (value: string) => void> = { ...todayChanges, ...playerChanges, ...settingChanges };
const INPUTS: Record<string, (value: string) => void> = { ...mindInputs, ...playerInputs, ...liftInputs };
const FORMS: Record<string, (form: HTMLFormElement) => void> = { ...mindForms, ...progressForms, ...settingForms, ...startForms, ...linkForms };
const FILES: Record<string, (file: File) => Promise<void>> = { backup: importBackup };
document.addEventListener('change', (ev) => {
  const x = ev.target;
  if (x instanceof HTMLInputElement && x.dataset['file']) { const file = x.files?.[0]; if (file) void FILES[x.dataset['file']]?.(file).finally(() => { x.value = ''; }); return; }
  if ((x instanceof HTMLInputElement || x instanceof HTMLTextAreaElement || x instanceof HTMLSelectElement) && x.dataset['change']) CHANGES[x.dataset['change']]?.(x.value);
});
document.addEventListener('input', (ev) => { const x = ev.target; if (x instanceof HTMLInputElement || x instanceof HTMLTextAreaElement) INPUTS[x.dataset['input'] ?? '']?.(x.value); });
document.addEventListener('submit', (ev) => { ev.preventDefault(); const form = ev.target; if (form instanceof HTMLFormElement) FORMS[form.dataset['form'] ?? '']?.(form); });
// Safari ignores user-scalable=no; its pinch gesture has to be stopped by hand (the CSS also allows only panning)
for (const name of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(name, (ev) => ev.preventDefault(), { passive: false });
document.addEventListener('touchmove', (ev) => { if (ev.touches.length > 1) ev.preventDefault(); }, { passive: false });

// While the keyboard is up the bar steps aside instead of floating over the fields; iOS can leave the page pushed up
// after the keyboard, with the bar and everything fixed out of place, so the page is put back once it closes.
const typed = (x: EventTarget | null): boolean => (x instanceof HTMLInputElement && !['checkbox', 'radio', 'file', 'button', 'submit'].includes(x.type)) || x instanceof HTMLTextAreaElement || x instanceof HTMLSelectElement;
document.addEventListener('focusin', (ev) => { if (typed(ev.target)) document.body.classList.add('typing'); });
document.addEventListener('focusout', (ev) => {
  if (!typed(ev.target)) return;
  document.body.classList.remove('typing');
  window.setTimeout(() => { if (!typed(document.activeElement) && (scrollX || scrollY)) scrollTo(0, 0); }, 80);
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && isOpen()) { closeSheet(); bar(); }
  if (ev.key === 'Enter' && ev.target instanceof HTMLInputElement && !ev.target.form) ev.target.blur();
});

// ---- a new day while the app stays open
let day = today();
window.setInterval(() => { if (today() !== day) { day = today(); render(); } }, 20000);
addEventListener('hashchange', () => { haptic(); if (isOpen()) closeSheet(); render(); });
// the page scrolls inside its own box: the window never does, so nothing fixed to it (the bar) can move with it
app.addEventListener('scroll', () => document.body.classList.toggle('scrolled', app.scrollTop > 24), { passive: true });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && today() !== day) { day = today(); render(); } });

/** The marks live only here: the browser is asked not to clear them when space runs low. */
function keepData(): void { if ('storage' in navigator) void navigator.storage.persist().catch(() => false); }

setPainter(paint, toast, () => say('Nu mai e loc pe telefon. Fă o copie din Setări.'));
// the poster is pasted once, when the app is first seen (after the opening's film), not each time its page comes back
onOpening(() => {
  document.body.classList.add('intro');
  window.setTimeout(() => document.body.classList.remove('intro'), 1800);
}, () => { if (held) { const [text, undo] = held; held = null; toast(text, undo); } });
render();
opening();
// the lines are measured again with the real letters, which can arrive after the first paint
void document.fonts.ready.then(fit);
document.fonts.addEventListener('loadingdone', fit);
addEventListener('resize', fit);
if (state.born) keepData();
linkInit();
// a corrected pack published since the last visit, opened with the code already typed
void refresh(BOOK_URL).then((pack) => { if (pack) render(); });

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const worker = navigator.serviceWorker, had = worker.controller !== null;
  worker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => { /* private window: only the use without a connection is lost */ });
  // An app on the home screen is resumed from memory, not launched again: it asks for a new version each time it
  // comes back, and takes it when nothing is in progress.
  const busy = () => isPlaying() || isOpen() || isStart() || isOpening() || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName ?? '');
  let waiting = false;
  const renew = () => { waiting = busy(); if (!waiting) location.reload(); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    if (waiting) renew(); else void worker.getRegistration().then((r) => r?.update()).catch(() => { /* no connection: next time */ });
  });
  const isNewest = async (): Promise<boolean> => {
    const age = (name: string) => Number(name.split('-')[1]), [newest] = (await caches.keys()).filter((k) => k.startsWith('unleash-')).sort((a, b) => age(b) - age(a));
    return newest !== undefined && (await (await caches.open(newest)).match(import.meta.url)) !== undefined;
  };
  worker.addEventListener('controllerchange', () => { if (had) void isNewest().catch(() => false).then((same) => { if (!same) renew(); }); });
}
