/* What the log shows: the week, the streak, the minutes, the block and its tests with how the reps grow, the gym, where
   each calisthenics exercise stands, the jog, the body, sleep and steps, and every session, with the way to take one
   back. */
import { liftById } from '../data/lifts.ts';
import { comboLevel, average, fightRounds, minutesIn, streak, totals, weekStates, weeksMinutes } from '../logic/stats.ts';
import { ALL_EXERCISES, exerciseById } from '../logic/exercises.ts';
import { bestE1rm, historyOf, ro, sessionsOf, strengthChange, strengthTrend } from '../logic/lifting.ts';
import { jumpsGate, RUN_STEPS, runDose, runSplit, runStageOf } from '../logic/plan.ts';
import { BLOCK_WEEKS, blockAt, DELOAD_WEEK, TEST_WEEK, firstTest, lastTest, REP_TESTS, speedText, TEST_NAMES } from '../logic/prep.ts';
import { best, levelOf } from '../logic/progress.ts';
import { addDays, clock, DAY_RO, longDay, monday, shortDay, type DayKey } from '../logic/time.ts';
import type { TestId } from '../logic/types.ts';
import { act, state, today } from './core.ts';
import { esc } from './dom.ts';
import { ICON } from './icons.ts';
import { num, summary, top } from './parts.ts';

/** How the reps at the four tests and the kilometre grow, in the order the plan uses them. */
const HOW_REPS: Array<[string, string]> = [
  ['Exact mișcarea testată', 'Luni lanțul, sâmbătă dozele mici: aceleași patru exerciții, cu aceeași amplitudine ca la test.'],
  ['Procent din maxim', 'Lanțul pornește de la 60% din maximul ultimului test și urcă spre 90% de la un bloc la altul, iar pauza dintre exerciții scade de la 60 la 30 de secunde.'],
  ['Des și departe de epuizare', 'Sâmbătă, serii la jumătate din maxim: exersezi fără să obosești, iar mișcarea iese tot mai ușor.'],
  ['Ritm egal la test', 'Cele două minute se împart în patru sferturi. Cele mai multe repetări se pierd pornind prea repede; semnalul de la fiecare sfert te ține în ritm.'],
  ['Tracțiuni fără să lași bara', 'Sub 3 tracțiuni curate, coborâri lente de 5 secunde. De la 3 în sus, serii pe care le termini fără să cobori de pe bară, ca la test.'],
  ['Forță și kilograme', 'Sala ridică forța, iar fiecare kilogram pierdut se simte la flotări și la tracțiuni. Mâncarea e în NUTRIX.'],
  ['1 km în bucăți', 'Același ritm la fiecare bucată, crește doar distanța: 100 m, 200 m, 300–400 m, apoi 500–800 m. Testul din săptămâna 4 mută ritmul.'],
];

function testsHtml(day: DayKey): string {
  const b = blockAt(state, day), ids: TestId[] = [...REP_TESTS, 'run1k'];
  const shown = (t: TestId, v: number) => (t === 'run1k' ? clock(v) : String(v));
  return `<section class="panel">
    <div class="ph"><h2>Blocul ${b.n} · săptămâna ${b.week} din ${BLOCK_WEEKS}${b.week === DELOAD_WEEK ? ' · deload' : ''}</h2></div>
    <p class="lead first">${esc(shortDay(b.from))} – ${esc(shortDay(b.to).replace(/\.$/, ''))}. Patru săptămâni de progresie, cu testele în săptămâna ${TEST_WEEK} (luni repetările, duminică 1 km), apoi săptămâna ${DELOAD_WEEK} de deload: jumătate din volum, aceleași kilograme.</p>
    <ul class="ex-list">${ids.map((t) => {
      const last = lastTest(state.tests, t), first = firstTest(state.tests, t), moved = last && first && last.id !== first.id;
      const better = moved ? (t === 'run1k' ? first.value - last.value : last.value - first.value) : 0;
      const note = last ? `${shortDay(last.day)}${t === 'run1k' ? ` · ${speedText(last.value)}` : ''}${moved ? ` · la început ${shown(t, first.value)}` : ''}` : t === 'run1k' ? 'Primul test: duminică, la finalul blocului 1' : 'Primul test: lunea care vine';
      return `<li data-key="t-${t}"><span><b>${esc(TEST_NAMES[t])}</b><small>${esc(note)}</small></span><em class="${better > 0 ? 'lime' : ''}">${last ? shown(t, last.value) : '—'}</em></li>`;
    }).join('')}</ul>
  </section>
  <section class="panel">
    <div class="ph"><h2>Cum cresc repetările</h2></div>
    <ul class="notes">${HOW_REPS.map(([t, p]) => `<li><b>${esc(t)}.</b> ${esc(p)}</li>`).join('')}</ul>
  </section>`;
}

function gymHtml(day: DayKey): string {
  const body = state.profile.weightKg ?? 0;
  const ids = [...new Set(state.log.flatMap((e) => e.lifts ?? []).map((l) => l.id))];
  const rows = ids.flatMap((id) => {
    const e = liftById(id), typed = sessionsOf(id, state.log).at(-1);
    return e && typed ? [{ e, typed, h: historyOf(e, state.log, body) }] : [];
  }).sort((a, b) => b.typed.at - a.typed.at);
  if (!rows.length) return '<section class="panel"><p class="lead first">Aici apar exercițiile de sală, cu ultima serie și maximul estimat, după prima zi de Push, Pull sau Legs.</p></section>';
  const change = strengthChange(rows.filter((x) => x.e.tier === 'primary' || x.e.tier === 'secondary').map((x) => x.h), day);
  return `<section class="panel">
    ${change !== null ? `<p class="lead first">Forța, ultimele 4 săptămâni față de cele 4 dinainte: <b>${change > 0 ? '+' : ''}${num(change, 1)}%</b>.</p>` : ''}
    <ul class="ex-list">${rows.map(({ e, typed, h }) => {
      const trend = strengthTrend(h), top = bestE1rm(h.at(-1)?.sets ?? []), first = typed.sets[0];
      const line = `${shortDay(typed.day)}: ${first ? `${ro(first.kg)} kg × ` : ''}${typed.sets.map((x) => x.reps).join(', ')}${trend !== null ? ` · ${trend > 0 ? '+' : ''}${num(trend, 1)}% de la început` : ''}`;
      return `<li data-key="l-${e.id}"><span><b>${esc(e.name)}</b><small>${esc(line)}</small></span><em>${top ? ro(top) : '—'}</em></li>`;
    }).join('')}</ul>
    <p class="hint">În dreapta, maximul estimat la o repetare din cea mai bună serie a ultimei zile, cu greutatea corpului la tracțiuni și dips.</p>
  </section>`;
}

export function progressHtml(): string {
  const day = today(), week = weekStates(state, day), run = streak(state, day), all = totals(state.log);
  const weekMin = minutesIn(state.log, monday(day), addDays(monday(day), 6)), weeks = weeksMinutes(state.log, day, 8), most = Math.max(60, ...weeks.map((w) => w.min));
  const sleep = average(state, day, 'sleep'), steps = average(state, day, 'steps'), gate = jumpsGate(state, day), stage = runStageOf(state);
  const byDay = new Map<string, typeof state.log>();
  for (const e of [...state.log].sort((a, b) => b.at - a.at).slice(0, 60)) { const list = byDay.get(e.day) ?? []; list.push(e); byDay.set(e.day, list); }
  return `${top()}
  <section class="hero small"><p class="kicker">Progres</p><h1><span>Fiecare</span> săptămână, puțin mai mult</h1></section>
  <section class="panel">
    <ol class="week-strip">${week.map((w, i) => `<li class="${w.full ? 'full' : w.done ? 'some' : ''}${w.day === day ? ' now' : ''}" style="--v:${(w.done / Math.max(1, w.total)).toFixed(3)}"><i></i><span>${esc((DAY_RO[i] ?? '').slice(0, 2))}</span></li>`).join('')}</ol>
    <div class="figures"><div><b>${run}</b><span>${run === 1 ? 'zi' : 'zile'} la rând cu tot planul</span></div><div><b>${num(weekMin)}</b><span>minute săptămâna asta</span></div><div><b>${num(fightRounds(state.log))}</b><span>runde de luptă</span></div></div>
  </section>
  <section class="panel">
    <div class="ph"><h2>Minute pe săptămână</h2></div>
    <ol class="bars">${weeks.map((w, i) => `<li style="--v:${(w.min / most).toFixed(3)}"${i === weeks.length - 1 ? ' class="now"' : ''}><b>${w.min ? num(w.min) : ''}</b><i></i><span>${esc(shortDay(w.monday).replace('.', ''))}</span></li>`).join('')}</ol>
    <p class="hint">${num(all.sessions)} sesiuni, ${num(Math.round(all.min / 60))} ore în total · ${num(all.fightMin)} minute de luptă.</p>
  </section>
  <h2 class="section">Blocuri și teste</h2>
  ${testsHtml(day)}
  <h2 class="section">Sala</h2>
  ${gymHtml(day)}
  <h2 class="section">Calistenie</h2>
  <p class="lead">Pentru zilele de sală fără carte.</p>
  <section class="panel">
    <ul class="ex-list">${ALL_EXERCISES.map((ex) => {
      const level = levelOf(state, ex), top3 = best(state.log, ex.id);
      return `<li data-key="${ex.id}"><span><b>${esc(ex.vars[level] ?? ex.name)}</b><small>${esc(ex.name)} · varianta ${level + 1} din ${ex.vars.length}${top3 ? ` · cel mai bun: ${top3.value}${ex.type === 'time' ? ' s' : ''} la ${esc(ex.vars[top3.level] ?? '')}` : ''}</small></span>
        <span class="turns"><button class="round" data-act="level" data-id="${ex.id}" data-by="-1" aria-label="Varianta mai ușoară"${level <= 0 ? ' disabled' : ''}>${ICON.left}</button><button class="round" data-act="level" data-id="${ex.id}" data-by="1" aria-label="Varianta mai grea"${level >= ex.vars.length - 1 ? ' disabled' : ''}>${ICON.right}</button></span></li>`;
    }).join('')}</ul>
    <p class="hint">Urci singur când toate seriile ajung la capătul intervalului. Săgețile sunt pentru când știi mai bine.</p>
  </section>
  <section class="panel">
    <div class="ph"><h2>Duminică: alergarea</h2><span class="turns"><button class="round" data-act="run-step" data-by="-1" aria-label="Un pas înapoi"${stage <= 0 || state.settings.run === 'steady' ? ' disabled' : ''}>${ICON.left}</button><button class="round" data-act="run-step" data-by="1" aria-label="Un pas înainte"${stage >= RUN_STEPS.length - 1 || state.settings.run === 'steady' ? ' disabled' : ''}>${ICON.right}</button></span></div>
    <p class="lead first">Pasul ${stage + 1} din ${RUN_STEPS.length}: ${esc(runSplit(stage))}, 20 de minute. Din blocul 2 aceiași pași sunt încălzirea dinaintea intervalelor.</p>
    <div class="ph"><h2>Combinațiile</h2></div>
    <p class="lead first">Nivelul ${comboLevel(state.log)} din 3.</p>
  </section>
  <h2 class="section">Corp și refacere</h2>
  <section class="panel">
    <form class="inline" data-form="weight"><label class="grow"><span class="label">Greutatea${state.profile.weightAt ? `, notată pe ${esc(shortDay(state.profile.weightAt))}` : ''}</span><input type="text" inputmode="decimal" name="kg" placeholder="kg" value="${state.profile.weightKg ? String(state.profile.weightKg).replace('.', ',') : ''}"></label><button class="pill full" type="submit">Salvez</button></form>
    <p class="hint">${esc(gate.why)}</p>
    <div class="figures"><div><b>${sleep !== null ? `${num(sleep, 1)} h` : '—'}</b><span>somn, media pe 7 zile</span></div><div><b>${steps !== null ? num(Math.round(steps)) : '—'}</b><span>pași, media pe 7 zile</span></div></div>
  </section>
  <h2 class="section">Istoric</h2>
  ${byDay.size ? [...byDay.entries()].map(([d, list]) => `<section class="panel history"><h3>${esc(longDay(d))}</h3><ul>${list.map((e) => `<li data-key="${e.id}"><span><b>${esc(e.title)}</b><small>${esc(summary(e))}</small>${e.note ? `<small class="note-line">${esc(e.note)}</small>` : ''}</span><button class="round" data-act="entry-del" data-id="${e.id}" aria-label="Șterg">${ICON.trash}</button></li>`).join('')}</ul></section>`).join('') : '<p class="empty">Aici apar sesiunile salvate. Prima e pe pagina Azi.</p>'}`;
}

export const progressActs: Record<string, (d: DOMStringMap) => void> = {
  level(d) {
    const ex = exerciseById(d['id'] ?? ''), by = Number(d['by'] ?? 0);
    if (!ex) return;
    const to = Math.max(0, Math.min(ex.vars.length - 1, levelOf(state, ex) + by));
    act(() => { state.levels[ex.id] = to; }, `${ex.name}: ${ex.vars[to] ?? ''}`);
  },
  'run-step'(d) {
    const to = Math.max(0, Math.min(RUN_STEPS.length - 1, state.runStage + Number(d['by'] ?? 0)));
    act(() => { state.runStage = to; }, `Alergarea: ${runDose(to)}`);
  },
  'entry-del'(d) {
    const e = state.log.find((x) => x.id === d['id']);
    if (e) act(() => { state.log = state.log.filter((x) => x.id !== e.id); state.tests = state.tests.filter((t) => t.entry !== e.id); }, `Șters: ${e.title}`);
  },
};

export const progressForms: Record<string, (form: HTMLFormElement) => void> = {
  weight(form) {
    const field = form.elements.namedItem('kg'), kg = field instanceof HTMLInputElement ? Number(field.value.replace(',', '.')) : NaN;
    if (!Number.isFinite(kg) || kg < 35 || kg > 300) return;
    if (field instanceof HTMLInputElement) field.blur();
    act(() => { state.profile.weightKg = Math.round(kg * 10) / 10; state.profile.weightAt = today(); }, `Greutatea: ${num(kg, 1)} kg`);
  },
};
