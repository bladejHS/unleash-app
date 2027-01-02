/* Today: the card of the day, its two sessions with their blocks and what to drink at them, the questions of the
   day, the combination of the week and the principle the mind works on. */
import { principleOf } from '../logic/mind.ts';
import { planFor, type Block } from '../logic/plan.ts';
import { blockAt, DELOAD_WEEK } from '../logic/prep.ts';
import { newId } from '../logic/store.ts';
import { dayState, doneIds, streak } from '../logic/stats.ts';
import { DAY_RO, dayMonth, daysBetween, weekday, type DayKey } from '../logic/time.ts';
import { act, state, today } from './core.ts';
import { esc } from './dom.ts';
import { closeSheet, openSheet } from './sheet.ts';
import { ICON, RIP } from './icons.ts';
import { hydrationHtml } from './hydration.ts';
import { blockRow, comboCard, habitHtml, kneeWarn, num, posterLines, posterTitle, sessionHead, tally, top, warriorHtml, weekOf } from './parts.ts';

export function todayHtml(): string {
  const day = today(), plan = planFor(state, day), done = doneIds(state.log, day), st = dayState(state, day), run = streak(state, day);
  const next = plan.blocks.find((b) => !done.has(b.id))?.id;
  const mark = state.days[day] ?? {};
  const p = principleOf(daysBetween(state.born ?? day, day));
  const sleep = mark.sleep, block = blockAt(state, day);
  const first = plan.blocks.filter((b) => !b.second), second = plan.blocks.filter((b) => b.second);
  const session = (n: 0 | 1 | 2, list: Block[]) => list.length ? `<section class="session" data-key="s${n}">${sessionHead(n, list)}<ol class="blocks">${list.map((b, i) => blockRow(b, i, day, b.id === next)).join('')}</ol></section>` : '';
  return `${top()}
  <section class="poster">
    ${RIP}
    <div class="poster-head"><span class="poster-day">${esc(DAY_RO[weekday(day)] ?? '')}</span><p class="poster-when">${esc(dayMonth(day))}<small>Blocul\u00a0${block.n}, săptămâna\u00a0${block.week}</small></p>${block.week === DELOAD_WEEK ? '<span class="stamp">Deload</span>' : ''}</div>
    ${posterTitle(posterLines(plan.title))}
    ${plan.muscles ? `<p class="poster-muscles">${esc(plan.muscles)}</p>` : ''}
    <ul class="tips">${plan.tips.map((t) => `<li>${esc(t)}</li>`).join(' ')}</ul>
    <div class="poster-foot">${tally(st.done, st.total)}<p>${st.full ? 'Ziua e gata' : `${st.done} din ${st.total} gata`}${run > 1 ? `<small>${run} zile la rând</small>` : ''}</p></div>
  </section>
  ${!state.profile.weightKg ? '<a class="note warn" href="#/setari"><p>Scrie-ți greutatea în Setări: de ea depind săriturile din plan.</p></a>' : ''}
  ${kneeWarn(day)}
  ${session(second.length ? 1 : 0, first)}
  ${session(2, second)}
  ${hydrationHtml(day)}
  <section class="panel day-panel">
    <h2 class="ph-title">Ziua ta</h2>
    ${warriorHtml(day)}
    <h3 class="sub">Rutina zilnică</h3>
    ${habitHtml(day)}
    <div class="two">
      <div class="mini"><span>Somn azi-noapte</span><div class="stepper small"><button class="round" data-act="sleep" data-by="-0.5" aria-label="Mai puțin">${ICON.minus}</button><b>${sleep !== undefined ? `${num(sleep, 1)} h` : '—'}</b><button class="round" data-act="sleep" data-by="0.5" aria-label="Mai mult">${ICON.plus}</button></div></div>
      <label class="mini"><span>Pași azi</span><input type="text" inputmode="numeric" pattern="[0-9]*" data-change="steps" placeholder="0" value="${mark.steps ? String(mark.steps) : ''}"></label>
    </div>
    <div class="chips"><button class="chip${mark.cold ? ' on won' : ''}" data-act="mark" data-k="cold" aria-pressed="${mark.cold === true}">${ICON.cold}<span>Duș rece</span></button><button class="chip${mark.massage ? ' on won' : ''}" data-act="mark" data-k="massage" aria-pressed="${mark.massage === true}">Masaj</button></div>
  </section>
  ${comboCard(weekOf(day), day)}
  <a class="panel principle" href="#/minte" data-act="to-sub" data-page="minte" data-v="steps">
    <p class="kicker">Principiul ${p.n} din 9 · ${esc(p.en)}</p>
    <h2>${esc(p.title)}</h2>
    <p>${esc(p.idea)}</p>
    <p class="todo"><b>Azi:</b> ${esc(p.todo)}</p>
  </a>`;
}

export const todayActs: Record<string, (d: DOMStringMap) => void> = {
  warrior(d) {
    const day = today(), v = d['v'] === '1', mark = state.days[day] ?? {};
    act(() => { mark.warrior = mark.warrior === v ? undefined : v; state.days[day] = mark; });
  },
  sleep(d) {
    const day = today(), by = Number(d['by'] ?? 0), mark = state.days[day] ?? {};
    act(() => { mark.sleep = mark.sleep === undefined ? 7 : Math.max(0, Math.min(14, mark.sleep + by)); state.days[day] = mark; });
  },
  mark(d) {
    const day = today(), k = d['k'], mark = state.days[day] ?? {};
    if (k !== 'cold' && k !== 'massage') return;
    act(() => { mark[k] = !mark[k]; state.days[day] = mark; });
  },
  reps(d) {
    const day = today(), n = Number(d['n'] ?? 0), mark = state.days[day] ?? {};
    act(() => { mark.reps = (mark.reps ?? 0) + n; state.days[day] = mark; }, `+${n} ${state.habit.unit}`);
  },
  'reps-clear'() {
    const day = today(), mark = state.days[day] ?? {};
    act(() => { mark.reps = 0; state.days[day] = mark; }, 'Rutina de azi, de la zero');
  },
};

type Walk = Extract<Block, { kind: 'walk' }>;
const walkOf = (day: DayKey): Walk | undefined => planFor(state, day).blocks.find((b): b is Walk => b.kind === 'walk');
/** Steps of the day; on the day of the walk, enough of them are the walk itself. */
function keepSteps(day: DayKey, n: number): string {
  const mark = state.days[day] ?? {}, walk = walkOf(day), steps = Math.min(200000, Math.max(0, Math.round(n)));
  mark.steps = steps || undefined;
  state.days[day] = mark;
  if (walk && steps >= walk.steps && !doneIds(state.log, day).has(walk.id)) {
    state.log.push({ id: newId(), day, at: Date.now(), block: walk.id, kind: 'walk', title: walk.title, min: Math.round(steps / 110), steps });
    return `${walk.title}: ${steps.toLocaleString('ro-RO')} de pași, bifat`;
  }
  return '';
}

let walking: Walk | null = null;
export function walkSheet(b: Walk): void {
  const day = today(), had = state.days[day]?.steps;
  walking = b;
  openSheet(() => `<div class="title"><div><p class="kicker">${esc(b.dose)}</p><h2>${esc(b.title)}</h2><p>Mers prin natură, în ritmul tău. Pașii îi iei din telefon sau din ceas.</p></div></div>
    <label class="field"><span>Câți pași ai făcut azi</span><input type="text" inputmode="numeric" pattern="[0-9]*" id="walk-steps" value="${had ? String(had) : ''}" placeholder="${b.steps}"></label>
    <div class="chips"><button class="chip" data-act="walk-fill" data-n="${b.steps}">${b.steps.toLocaleString('ro-RO')}</button><button class="chip" data-act="walk-fill" data-n="12000">12.000</button><button class="chip" data-act="walk-fill" data-n="15000">15.000</button></div>
    <button class="wide" data-act="walk-save">Salvez</button>`, { focus: '#walk-steps' });
}

export const todayChanges: Record<string, (value: string) => void> = {
  steps(v) {
    const n = Number(v.replace(/\D/g, ''));
    if (Number.isFinite(n)) act(() => keepSteps(today(), n), (said) => said);
  },
};

export const walkActs: Record<string, (d: DOMStringMap) => void> = {
  'walk-fill'(d) { const x = document.getElementById('walk-steps'); if (x instanceof HTMLInputElement) x.value = d['n'] ?? ''; },
  'walk-save'() {
    const x = document.getElementById('walk-steps'), n = x instanceof HTMLInputElement ? Number(x.value.replace(/\D/g, '')) : 0;
    if (!Number.isFinite(n) || n <= 0) return;
    const day = today(), walk = walking ?? walkOf(day);
    closeSheet();
    act(() => {
      const said = keepSteps(day, n);
      // on another day, or under the mark, the walk is kept as it was
      if (!said && walk && !doneIds(state.log, day).has(walk.id)) state.log.push({ id: newId(), day, at: Date.now(), block: walk.id, kind: 'walk', title: walk.title, min: Math.round(n / 110), steps: Math.round(n) });
      return said || `${Math.round(n).toLocaleString('ro-RO')} de pași`;
    }, (said) => said);
  },
};
