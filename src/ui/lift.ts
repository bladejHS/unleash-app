/* The lifting days of the book: the code that opens it once, the exercises of the day with the reason for every
   substitution, and the way to another exercise, before the timer or inside it. */
import { liftById } from '../data/lifts.ts';
import { cleanCode } from '../logic/book.ts';
import { forget, savedPack, unlock } from '../logic/bookstore.ts';
import { lastDone, ro, suggestNext } from '../logic/lifting.ts';
import { blockOf, VARIANT_FOCUS, type Block } from '../logic/plan.ts';
import { liftDay, TECH_TEXT, type LiftPlan } from '../logic/ppl.ts';
import { liftSession, sessionFor } from '../logic/session.ts';
import { isKey, type DayKey } from '../logic/time.ts';
import { act, render, state, toast, today, twice } from './core.ts';
import { esc, haptic } from './dom.ts';
import { ICON } from './icons.ts';
import { play, swapHtml } from './player.ts';
import { closeSheet, openSheet, paintSheet } from './sheet.ts';

export const BOOK_URL = `${import.meta.env.BASE_URL}book.enc`;
type LiftBlock = Extract<Block, { kind: 'lift' }>;
interface Where { id: string; day: DayKey }

const book: { code: string; busy: boolean; err: string; after: Where | null } = { code: '', busy: false, err: '', after: null };
let view: (Where & { row: number | null }) | null = null;

const liftOf = (w: Where): LiftBlock | undefined => { const b = blockOf(state, w.day, w.id); return b?.kind === 'lift' ? b : undefined; };
const whereOf = (d: DOMStringMap): Where => ({ id: d['id'] ?? '', day: isKey(d['day']) ? d['day'] : today() });

/** The timer with the day of the book, or the code first. */
export function startLift(b: LiftBlock, day: DayKey): void {
  const pack = savedPack();
  if (!pack) { unlockSheet({ id: b.id, day }); return; }
  const d = liftDay(pack, state, today(), b.split, b.variant, b.program);
  if (!d || !d.rows.length) { toast('Ziua asta lipsește din carte.'); return; }
  closeSheet();
  play(liftSession(state, today(), b, d));
}

// ---- the code
function drawUnlock(): string {
  const b = book.after ? liftOf(book.after) : undefined;
  return `<div class="title"><div><p class="kicker">Jeff Nippard · The Muscle Ladder</p><h2>Deschide cartea</h2><p>Zilele de sală vin din programele Push/Pull/Legs ale cărții, ținute criptat în aplicație. Scrii codul o singură dată, același ca în RUNG și NUTRIX, și rămâne pe telefon.</p></div></div>
    <label class="field"><span>Codul</span><input type="text" id="book-code" data-input="book-code" value="${esc(book.code)}" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"></label>
    ${book.err ? `<p class="hint warn">${esc(book.err)}</p>` : ''}
    <button class="wide" data-act="book-open"${book.busy ? ' disabled' : ''}>${book.busy ? 'Deschid…' : 'Deschid cartea'}</button>
    ${b ? '<button class="quiet center-block" data-act="book-fallback">Azi fără carte: calistenia din UNLEASH</button>' : ''}`;
}
export function unlockSheet(after: Where | null): void {
  book.after = after; book.err = ''; book.busy = false;
  openSheet(drawUnlock, { focus: '#book-code' });
}

async function openBook(): Promise<void> {
  const field = document.getElementById('book-code'), code = field instanceof HTMLInputElement ? field.value : book.code;
  if (book.busy) return;
  if (!cleanCode(code)) { book.err = 'Scrie codul.'; paintSheet(); return; }
  book.code = code; book.busy = true; book.err = ''; paintSheet();
  try {
    const { kept } = await unlock(BOOK_URL, code);
    const after = book.after;
    book.busy = false; book.code = ''; book.after = null;
    if (field instanceof HTMLInputElement) field.blur();
    toast(kept ? 'Cartea e deschisă.' : 'Cartea e deschisă, dar telefonul nu a păstrat-o: data viitoare scrii codul din nou.');
    render();
    const b = after ? liftOf(after) : undefined;
    if (after && b) daySheet(after); else closeSheet();
  } catch (err) {
    book.busy = false;
    book.err = err instanceof Error ? err.message : 'Cartea nu s-a deschis. Încearcă din nou.';
    paintSheet();
  }
}

// ---- the day
function rowHtml(x: LiftPlan, open: boolean): string {
  const last = lastDone(x.lift.id, x.rx.reps, state.log), sug = suggestNext(x.lift, x.rx, last?.sets, state.settings.dbMax);
  const unit = x.lift.assisted ? ' ajutor' : x.lift.body ? ' în plus' : '';
  const rx = [`${x.sets} × ${x.repsText}${x.lift.timed ? ' s' : ''}`, `RPE ${x.early} / ${x.last}`, `pauză ${x.restText}`, ...(x.superset ? [`superset\u00a0${x.superset}`] : []), ...(x.tech ? [TECH_TEXT[x.tech].name] : [])];
  const aim = sug.kg !== null ? `Azi: ${ro(sug.kg)} kg${unit}, ${sug.reps} repetări` : last ? '' : 'Prima dată: greutatea o alegi la prima serie.';
  return `<li data-key="r${x.row}">
    <div class="lr-head"><span><b>${esc(x.lift.name)}</b><small>${rx.map(esc).join(' · ')}</small></span><button class="link" data-act="lift-swaps" data-row="${x.row}">${open ? 'Ascund' : 'Schimb'}</button></div>
    ${x.swapped ? `<small class="swap">În loc de ${esc(x.printed)}: ${esc(x.swapped)}.</small>` : ''}
    ${aim ? `<small class="got">${esc(aim)}</small>` : ''}
    ${open ? swapHtml(x, 'lift-pick') : ''}
  </li>`;
}

function drawDay(): string {
  const v = view, b = v ? liftOf(v) : undefined, pack = savedPack();
  if (!v || !b) return '<p class="lead">Ziua nu mai e în plan.</p>';
  if (!pack) return drawUnlock();
  const d = liftDay(pack, state, today(), b.split, b.variant, b.program);
  if (!d) return '<p class="lead">Ziua asta lipsește din carte.</p>';
  return `<div class="title"><div><p class="kicker">Programul ${d.program} · ${esc(VARIANT_FOCUS[b.variant] ?? '')}</p><h2>${esc(b.title)}</h2><p>Jeff Nippard, „The Muscle Ladder” · ${esc(d.time)}</p></div></div>
    <ol class="lift-rows">${d.rows.map((x) => rowHtml(x, v.row === x.row)).join('')}</ol>
    ${d.skipped.length ? `<p class="hint">Scos azi: ${d.skipped.map(esc).join('; ')}.</p>` : ''}
    <p class="hint">Kilogramele de azi vin din ultima ședință: dubla progresie din carte, întâi repetările până la capătul intervalului, apoi greutatea.</p>
    <button class="wide" data-act="start" data-id="${b.id}" data-day="${v.day}">${ICON.play}<span>Pornesc</span></button>`;
}
function daySheet(w: Where): void {
  view = { ...w, row: null };
  openSheet(drawDay, { closed: () => { view = null; } });
}

export const liftActs: Record<string, (d: DOMStringMap) => void> = {
  'lift-day'(d) {
    const w = whereOf(d);
    if (!liftOf(w)) return;
    if (savedPack()) daySheet(w); else unlockSheet(w);
  },
  'lift-swaps'(d) { const v = view, row = Number(d['row']); if (v) { v.row = v.row === row ? null : row; haptic(); paintSheet(); } },
  'lift-pick'(d) {
    const v = view, b = v ? liftOf(v) : undefined, pack = savedPack();
    if (!v || !b || !pack) return;
    const x = liftDay(pack, state, today(), b.split, b.variant, b.program)?.rows.find((y) => y.row === Number(d['row']));
    if (!x) return;
    const id = d['id'] ?? '';
    v.row = null;
    act(() => { if (id) state.swaps[x.key] = id; else delete state.swaps[x.key]; }, id ? `${x.printed}: ${liftById(id)?.name ?? id}` : `${x.printed}: alegerea automată`);
  },
  'book-unlock'() { unlockSheet(null); },
  'book-open'() { void openBook(); },
  'book-fallback'() {
    const after = book.after, b = after ? liftOf(after) : undefined;
    if (!b) return;
    closeSheet();
    play(sessionFor(state, today(), b));
  },
  'book-forget'() {
    if (!twice('book-forget')) { render(); return; }
    forget();
    render();
    toast('Cartea e închisă pe telefonul acesta. O redeschizi cu același cod.');
  },
  'swaps-reset'() {
    if (!Object.keys(state.swaps).length) return;
    act(() => { state.swaps = {}; }, 'Exercițiile se aleg din nou singure');
  },
};
export const liftInputs: Record<string, (value: string) => void> = { 'book-code': (v) => { book.code = v.slice(0, 64); } };
