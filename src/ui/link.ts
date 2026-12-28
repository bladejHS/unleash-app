/* The link with NUTRIX, the same way as RUNG: one code, made here with a tap and pasted once there. NUTRIX then sees the
   plan, what was done, the nights and where strength is going, and feeds for it; its newest weigh-in becomes the body
   weight here. The log also has a copy in the cloud under that code: the way back after a reinstall. */
import { lastWeighIn, linkCode, newCode, normalizeCode, pull, push, setLinkCode, setSyncInfo, syncInfo } from '../logic/cloud.ts';
import { buildFeed } from '../logic/feed.ts';
import { parse, written } from '../logic/store.ts';
import { shortDay } from '../logic/time.ts';
import type { State } from '../logic/types.ts';
import { act, adopt, isArmed, onSaved, render, state, toast, today, twice } from './core.ts';
import { esc } from './dom.ts';
import { isPlaying } from './player.ts';

interface Found { code: string; state: State; at: number }
const ui: { busy: boolean; err: string; other: boolean; typed: string; found: Found | null } = { busy: false, err: '', other: false, typed: '', found: null };
let timer = 0, dirty = false;

const errorText = () => (navigator.onLine ? 'Sincronizarea nu a mers. Reîncerc singur.' : 'Fără internet: datele stau pe telefon și pleacă singure când revine conexiunea.');
const when = (ms: number) => new Date(ms).toLocaleString('ro-RO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const sameDay = (ms: number) => ms > 0 && new Date(ms).toDateString() === new Date().toDateString();
const onSettings = () => location.hash.startsWith('#/setari');

/** The copy goes under `save`, not `state`: HYBRID restores any row that has a `state`, and would take this one for its own. */
async function pushNow(): Promise<void> {
  const code = linkCode();
  if (!code) return;
  const savedAt = Date.now();
  await push({ v: 1, app: 'unleash', savedAt, save: state, feed: buildFeed(state, today()) }, code);
  if (linkCode() !== code) return;
  dirty = false; ui.err = '';
  setSyncInfo({ pushed: savedAt, at: Date.now(), err: '' });
}
const pushLater = () => { void pushNow().catch(() => { ui.err = errorText(); if (onSettings()) render(); }); };

function changed(): void {
  if (!linkCode()) return;
  dirty = true;
  window.clearTimeout(timer);
  timer = window.setTimeout(pushLater, 3000);
}

/** NUTRIX's newest weigh-in, once: a weight typed here by hand stays until a newer one comes, and an undone one stays undone. */
async function takeWeight(code: string): Promise<void> {
  const w = lastWeighIn(await pull('nutrix', code)), p = state.profile;
  if (!w || linkCode() !== code || isPlaying() || w.date <= syncInfo().kgDay || w.date <= (p.weightAt ?? '')) return;
  setSyncInfo({ kgDay: w.date });
  if (p.weightKg === w.kg) return;
  act(() => { p.weightKg = w.kg; p.weightAt = w.date; }, `Greutatea din NUTRIX: ${w.kg.toLocaleString('ro-RO')} kg, ${shortDay(w.date)}`);
}

export async function syncNow(): Promise<void> {
  const code = linkCode();
  if (!code) return;
  try {
    await takeWeight(code);
    if (dirty || !sameDay(syncInfo().pushed)) { window.clearTimeout(timer); await pushNow(); }
    else setSyncInfo({ at: Date.now() });
    ui.err = '';
  } catch { ui.err = errorText(); }
  if (onSettings()) render();
}

export function linkInit(): void {
  onSaved(changed);
  void syncNow();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void syncNow();
    else if (dirty) { window.clearTimeout(timer); pushLater(); }
  });
  addEventListener('online', () => { void syncNow(); });
}

// ---- the panel in Setări
const codeForm = (): string => `<form class="inline" data-form="link-use"><label class="grow"><span class="label">Codul tău UNLEASH</span><input type="text" name="code" value="${esc(ui.typed)}" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"></label><button class="pill full" type="submit"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Caut…' : 'Aduc datele'}</button></form>`;

export function linkHtml(): string {
  const err = ui.err ? `<p class="hint warn">${esc(ui.err)}</p>` : '';
  if (ui.found) {
    const f = ui.found;
    return `<section class="panel" data-key="nutrix"><h2 class="ph-title">Ce date păstrezi?</h2>
      <p class="hint first">Sesiuni: ${f.state.log.length} în cloud (copia din ${esc(when(f.at))}), ${state.log.length} pe telefon. Cele pe care nu le alegi se pierd.</p>
      <div class="acts"><button class="pill full" data-act="link-remote">Datele din cloud</button><button class="pill" data-act="link-local">Datele de pe telefon</button><button class="link" data-act="link-cancel">Renunț</button></div></section>`;
  }
  const code = linkCode(), info = syncInfo();
  if (!code) {
    return `<section class="panel" data-key="nutrix"><h2 class="ph-title">Legătura cu NUTRIX</h2>
      <p class="hint first">Aplicațiile rămân separate. Legate, NUTRIX vede planul și ce ai făcut și îți potrivește mâncarea, iar ultima cântărire din NUTRIX ajunge singură aici. Jurnalul se păstrează și în cloud, sub un cod pe care îl ai doar tu.</p>
      <div class="acts"><button class="pill full" data-act="link-make">Fac codul și îl copiez</button>${ui.other ? '' : '<button class="pill" data-act="link-other">Am deja un cod UNLEASH</button>'}</div>
      ${ui.other ? codeForm() : ''}${err}</section>`;
  }
  return `<section class="panel" data-key="nutrix"><h2 class="ph-title">Legătura cu NUTRIX</h2>
    <div class="code-line"><span>Codul</span><b>${esc(code)}</b></div>
    <p class="hint">Trimis ultima dată: ${info.pushed ? esc(when(info.pushed)) : 'încă nu'}.${info.kgDay ? ` Ultima cântărire luată din NUTRIX: ${esc(shortDay(info.kgDay))}.` : ''}</p>
    <p class="hint">Îl lipești o singură dată în NUTRIX, la Setări, unde lipești codul de antrenament. De atunci NUTRIX urmează UNLEASH în locul lui RUNG; ca să revii la RUNG, lipești acolo din nou codul din RUNG. Tot codul acesta îți aduce datele înapoi dacă reinstalezi UNLEASH: păstrează-l și nu-l da nimănui.</p>${err}
    <div class="acts"><button class="pill full" data-act="link-copy">Copiez codul</button><button class="pill" data-act="link-sync">Trimit acum</button><button class="link" data-act="link-off">${isArmed('link-off') ? 'Sigur? Apasă din nou' : 'Dezleg'}</button></div></section>`;
}

function copy(code: string, ok: string): void {
  const no = () => toast('Nu am putut copia. Ține apăsat pe cod și copiază-l.');
  if ('clipboard' in navigator) navigator.clipboard.writeText(code).then(() => toast(ok), no); else no();
}

function restore(f: Found): void {
  const before = written(state), info = syncInfo();
  ui.found = null;
  setLinkCode(f.code);
  setSyncInfo({ pushed: f.at, at: Date.now() });
  adopt(f.state);
  dirty = false;
  toast('Datele tale au revenit.', () => { const old = parse(before); setLinkCode(null); setSyncInfo(info); if (old) adopt(old); });
}

async function use(form: HTMLFormElement): Promise<void> {
  const field = form.elements.namedItem('code'), raw = field instanceof HTMLInputElement ? field.value : '', code = normalizeCode(raw);
  ui.typed = raw.slice(0, 40);
  if (!code) { ui.err = 'Codul are 16 caractere, de forma XXXX-XXXX-XXXX-XXXX.'; render(); return; }
  if (ui.busy) return;
  ui.busy = true; ui.err = ''; render();
  try {
    const row = await pull('unleash', code), s = row && row['app'] === 'unleash' ? parse(JSON.stringify(row['save'] ?? null)) : null;
    if (!row) ui.err = 'Codul nu are date în cloud. Verifică-l.';
    else if (!s) ui.err = 'Codul e al altei aplicații. Pentru UNLEASH faci un cod nou din butonul de mai sus.';
    else {
      const at = typeof row['savedAt'] === 'number' ? row['savedAt'] : 0;
      ui.other = false; ui.typed = '';
      if (state.log.length) ui.found = { code, state: s, at }; else restore({ code, state: s, at });
    }
  } catch { ui.err = navigator.onLine ? 'Nu am putut citi datele. Încearcă din nou.' : 'Ai nevoie de internet ca să aduci datele.'; }
  ui.busy = false;
  render();
}

export const linkActs: Record<string, (d: DOMStringMap) => void> = {
  'link-make'() {
    const code = newCode();
    setLinkCode(code);
    // before any wait: Safari lets a page copy only while the tap is being handled
    copy(code, 'Cod copiat. Lipește-l în NUTRIX.');
    ui.other = false; ui.err = ''; dirty = true;
    render();
    pushLater();
  },
  'link-copy'() { const code = linkCode(); if (code) copy(code, 'Cod copiat.'); },
  'link-other'() { ui.other = true; ui.err = ''; render(); },
  'link-sync'() { void syncNow().then(() => { if (!ui.err) toast('Trimis.'); }); },
  'link-off'() {
    const code = linkCode();
    if (!code) return;
    if (!twice('link-off')) { render(); return; }
    const info = syncInfo();
    window.clearTimeout(timer);
    setLinkCode(null); ui.err = ''; dirty = false;
    render();
    toast('Dezlegat. Datele rămân pe telefon.', () => { setLinkCode(code); setSyncInfo(info); render(); void syncNow(); });
  },
  'link-cancel'() { ui.found = null; render(); },
  'link-remote'() { const f = ui.found; if (f) restore(f); },
  'link-local'() {
    const f = ui.found;
    if (!f) return;
    ui.found = null;
    setLinkCode(f.code); dirty = true;
    render();
    pushLater();
  },
};
export const linkForms: Record<string, (form: HTMLFormElement) => void> = { 'link-use': (form) => { void use(form); } };
