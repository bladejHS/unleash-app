/* The athletic program on the page: the exercises of a lifting day, what a running session holds, and every session
   and every part of them as a tool of its own. */
import { ATH_DAYS, ATH_PLANS, type AthDay } from '../data/athletic.ts';
import { athDay, COND_NAMES, condPhases, partsOf, lastLap, minutesOf, PART_NAMES, partToolPhases, type CondId, type PartId } from '../logic/athletic.ts';
import { lastDone, ro, suggestNext } from '../logic/lifting.ts';
import { athleticSession, callOpts } from '../logic/session.ts';
import { blockOf } from '../logic/plan.ts';
import { isDeload } from '../logic/prep.ts';
import { clock, isKey, type DayKey } from '../logic/time.ts';
import { state, today } from './core.ts';
import { esc } from './dom.ts';
import { ICON } from './icons.ts';
import { play } from './player.ts';
import { closeSheet, openSheet } from './sheet.ts';

const CONDS: CondId[] = ['speed', 'anaerobic', 'aerobic', 'row', 'zone2'];
const PARTS: PartId[] = ['accel', 'maxv', 'cones', 'cycle100', 'pyramid', 'prog400', 'km4', 'thirty', 'row10k', 'z2run'];
const isCond = (x: unknown): x is CondId => CONDS.some((c) => c === x);
const isPart = (x: unknown): x is PartId => PARTS.some((c) => c === x);
const isDay = (x: unknown): x is AthDay => ATH_DAYS.some((c) => c === x);

const COND_TEXT: Record<CondId, string> = {
  speed: 'Accelerații din trei poziții, 5 × 50 m la viteză maximă, 5 trasee cu conuri.',
  anaerobic: '2 × 6 × 100 m pe ciclu de 30 s, piramida 30-60-90, 2 × 400 m progresiv.',
  aerobic: '4 × 1 km la RPE 6–7 cu timpii notați, apoi 8 × 30/30 și respirația la final.',
  row: '10.000 m la aparatul de ramat, ritm constant, cu încălzire, timpul notat și răcire.',
  zone2: '5 min mers vioi, 40 min alergare ușoară la ritm de conversație, 5 min mers și întinderi.',
};
const HALF_TEXT: Record<CondId, string> = {
  speed: 'doar accelerațiile și viteza maximă, fără conuri.',
  anaerobic: 'doar 100 m pe ciclu și piramida, fără 400 m progresiv.',
  aerobic: 'doar 4 × 1 km, ușor, fără 30/30.',
  row: '5.000 m în loc de 10.000, în ritm ușor.',
  zone2: '20 de minute în loc de 40.',
};
const PART_TEXT: Record<PartId, string> = {
  accel: '9 sprinturi de 20 m, câte 3 din fiecare poziție de start, 90–120 s pauză',
  maxv: '5 sprinturi de 50 m, 3–5 min pauză, cu numărătoare',
  cones: '5 trasee de agilitate, cronometrate, 60–90 s pauză',
  cycle100: '2 × 6 sprinturi, „14” și „17” spuse cu voce, 2 min între seturi',
  pyramid: '30, 60, 90, 90, 60, 30 s tare, cu jogging egal între ele',
  prog400: '2 × 400 m: 70, 80, 90%, apoi maxim, cu pauză 2 min',
  km4: '4 × 1 km cronometrați, 90 s revenire, verifici cât de constant',
  thirty: '30 s alergare, 30 s jogging lent, de 8 ori',
  row10k: 'Doar cei 10.000 m, cronometrați, cu vocea la fiecare sfert',
  z2run: '40 de minute ușor, cu verificarea respirației la fiecare 10 minute',
};

const startCond = (id: CondId, key: string): void => {
  const phases = condPhases(id, state.log), day = today();
  closeSheet();
  play({ key, kind: 'cond', title: COND_NAMES[id], phases, opts: callOpts(state, day), pace: state.settings.pace, rpe: true, knee: true, min: minutesOf(phases) });
};
const startPart = (id: PartId): void => {
  const phases = partToolPhases(id, state.log), day = today();
  closeSheet();
  play({ key: `tool-${id}`, kind: 'cond', title: PART_NAMES[id], phases, opts: callOpts(state, day), pace: state.settings.pace, rpe: true, knee: true, min: minutesOf(phases) });
};
const startDay = (id: AthDay, key: string): void => { closeSheet(); play(athleticSession(state, today(), key, id)); };

const tool = (k: string, v: string, icon: string, name: string, text: string): string =>
  `<li><button class="tool" data-act="ath-tool" data-k="${k}" data-v="${v}"><span class="ic">${icon}</span><b>${esc(name)}</b><small>${esc(text)}</small></button></li>`;

/** The tools of the program, on the plan page: the whole sessions, their parts one by one, the days of the gym. */
export function athToolsHtml(): string {
  const km = lastLap(state.log, 1000);
  return `<p class="lead first">Fiecare sesiune din poze, întreagă sau pe bucăți, și cele patru zile de sală. Ce faci de aici se salvează pe ziua de azi.</p>
    <h3 class="sub">Sesiunile întregi</h3>
    <ul class="tools">${CONDS.map((c) => tool('cond', c, ICON.timer, COND_NAMES[c], COND_TEXT[c])).join('')}</ul>
    <h3 class="sub">Pe bucăți</h3>
    <ul class="tools">${PARTS.filter((p) => p !== 'row10k' && p !== 'z2run').map((p) => tool('part', p, ICON.timer, PART_NAMES[p], p === 'km4' && km ? `${PART_TEXT[p]} · ultima medie ${clock(km)}` : PART_TEXT[p])).join('')}</ul>
    <h3 class="sub">Zilele de sală</h3>
    <ul class="tools">${ATH_DAYS.map((d) => tool('day', d, ICON.plan, ATH_PLANS[d].title, `${ATH_PLANS[d].muscles} · ${ATH_PLANS[d].min} min`)).join('')}</ul>`;
}

function rowsHtml(id: AthDay, half: boolean): string {
  return athDay(id, half).rows.map((x) => {
    const last = lastDone(x.lift.id, x.rx.reps, state.log), sug = suggestNext(x.lift, x.rx, last?.sets, state.settings.dbMax);
    const rx = [`${x.sets} × ${x.repsText}${x.lift.timed ? ' s' : ''}${x.side ? ' pe parte' : ''}`, `RPE ${x.early === x.last ? x.early : `${x.early} / ${x.last}`}`, `pauză ${x.restText}`];
    const aim = sug.kg !== null && sug.kg > 0 ? `Azi: ${ro(sug.kg)} kg, ${sug.reps} repetări` : last ? '' : x.lift.step > 0 ? 'Prima dată: greutatea o alegi la prima serie.' : '';
    return `<li data-key="r${x.row}"><div class="lr-head"><span><b>${esc(x.pair ?? '')} · ${esc(x.lift.name)}</b><small>${rx.map(esc).join(' · ')}</small></span></div>${aim ? `<small class="got">${esc(aim)}</small>` : ''}</li>`;
  }).join('');
}

function daySheet(id: AthDay, start: string, half = false): void {
  openSheet(() => {
    const p = ATH_PLANS[id];
    return `<div class="title"><div><p class="kicker">Programul de atletism · ${half ? 'deload: jumătate din serii' : `${p.min} min`}</p><h2>${esc(p.title)}</h2><p>${esc(p.muscles)}</p></div></div>
      <ul class="notes">${p.warm.map((w) => `<li><b>${esc(w.name)}.</b> ${esc(w.cue)}</li>`).join('')}</ul>
      <ol class="lift-rows">${rowsHtml(id, half)}</ol>
      <p class="hint">Perechile merg 1a, pauză scurtă, 1b, pauza lungă, și tot așa. Săriturile și exercițiile explozive se fac rapid, departe de epuizare; restul, cu kilogramele urcate după dubla progresie.</p>
      ${start}`;
  });
}

function condSheet(id: CondId, start: string, half: boolean, second: boolean): void {
  openSheet(() => `<div class="title"><div><p class="kicker">${second ? 'A doua sesiune' : 'Prima sesiune'} · ${esc(half ? `Deload: ${HALF_TEXT[id]}` : COND_TEXT[id])}</p><h2>${esc(COND_NAMES[id])}</h2></div></div>
    <ol class="blocks">${partsOf(id, half).map((p, i) => `<li class="block"><span class="idx" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div class="bl-text"><b>${esc(PART_NAMES[p])}</b><small>${esc(PART_TEXT[p])}</small></div><button class="play" data-act="ath-tool" data-k="part" data-v="${p}" aria-label="Doar partea asta: ${esc(PART_NAMES[p])}">${ICON.play}</button></li>`).join('')}</ol>
    <p class="hint">${id === 'zone2' ? 'Încălzirea și răcirea sunt în cronometru. Zona 2 înseamnă efort ușor: poți vorbi în propoziții întregi tot timpul. Afară sau pe bandă; vocea te întreabă la fiecare 10 minute dacă mai poți vorbi.' : id === 'row' ? 'Încălzirea și răcirea sunt în cronometru. Pe aparatul de ramat, cu monitorul pe 10.000 m; vocea îți spune sferturile.' : 'Încălzirea și răcirea sunt în cronometru. Pe pistă sau pe un teren plat; vocea îți spune pozițiile, pauzele și timpii. Pentru o singură parte, apasă pe ea.'}</p>
    ${start}`);
}

const sheetDay = (d: DOMStringMap): DayKey => (isKey(d['day']) ? d['day'] : today());
const startButton = (d: DOMStringMap): string => {
  const id = d['id'] ?? '', day = isKey(d['day']) ? d['day'] : today();
  return `<button class="wide" data-act="start" data-id="${esc(id)}" data-day="${day}">${ICON.play}<span>Pornesc</span></button>`;
};

export const athActs: Record<string, (d: DOMStringMap) => void> = {
  'ath-day'(d) { const v = d['v']; if (isDay(v)) daySheet(v, startButton(d), isDeload(state, sheetDay(d))); },
  'ath-cond'(d) { const v = d['v'], day = sheetDay(d); if (isCond(v)) condSheet(v, startButton(d), isDeload(state, day), blockOf(state, day, d['id'] ?? '')?.second === true); },
  'ath-tool'(d) {
    const k = d['k'], v = d['v'];
    if (k === 'cond' && isCond(v)) startCond(v, `tool-${v}`);
    else if (k === 'part' && isPart(v)) startPart(v);
    else if (k === 'day' && isDay(v)) daySheet(v, `<button class="wide" data-act="ath-go" data-v="${v}">${ICON.play}<span>Pornesc</span></button>`);
  },
  'ath-go'(d) { const v = d['v']; if (isDay(v)) startDay(v, `tool-${v}`); },
};
