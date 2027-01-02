/* The training system on the page: the exercises of a lifting day with today's weights, and every session of the system
   as a tool of its own: the four days of the gym, the engine, the knees and the neck. */
import { GYM_DAYS, GYM_PLANS, LOWER_WARM, UPPER_WARM, type GymDay } from '../data/system.ts';
import { CARDIO_TOOLS, cardioDose, cardioMin, cardioName } from '../logic/cardio.ts';
import { lastDone, ro } from '../logic/lifting.ts';
import { TECH_TEXT, type LiftPlan } from '../logic/ppl.ts';
import { routineById, routineSec, type RoutineId } from '../logic/routines.ts';
import { cardioSession, gymSession, routineSession } from '../logic/session.ts';
import { EMPHASIS_NAMES, gymDay, gymMin, suggestRow, sysWeek, weekName } from '../logic/system.ts';
import { isKey, type DayKey } from '../logic/time.ts';
import { state, today } from './core.ts';
import { esc } from './dom.ts';
import { ICON } from './icons.ts';
import { play } from './player.ts';
import { closeSheet, openSheet } from './sheet.ts';

const ROUTINES: Array<{ id: RoutineId; name: string }> = [
  { id: 'knee', name: 'Knee & Hip Work' }, { id: 'knee-easy', name: 'Knee & Hip Work: Wall Sit' }, { id: 'neck', name: 'Neck Isometrics' },
  { id: 'stretch', name: 'Stretch' }, { id: 'mobility', name: 'Mobility Training' },
];
const isGym = (x: unknown): x is GymDay => GYM_DAYS.some((d) => d === x);
const isRoutine = (x: unknown): x is RoutineId => ROUTINES.some((r) => r.id === x);

const tool = (k: string, v: string, icon: string, name: string, text: string): string =>
  `<li><button class="tool" data-act="sys-tool" data-k="${k}" data-v="${v}"><span class="ic">${icon}</span><b>${esc(name)}</b><small>${esc(text)}</small></button></li>`;

/** The sessions of the system, each on its own. */
export function sysToolsHtml(): string {
  return `<p class="lead first">Orice sesiune a sistemului, pornită separat, la doza unei prime săptămâni. Ce faci de aici se salvează pe ziua de azi.</p>
    <h3 class="sub">Zilele de sală</h3>
    <ul class="tools">${GYM_DAYS.map((d) => tool('gym', d, ICON.plan, GYM_PLANS[d].title, `${GYM_PLANS[d].muscles} · ${GYM_PLANS[d].min} min`)).join('')}</ul>
    <h3 class="sub">Motorul</h3>
    <ul class="tools">${CARDIO_TOOLS.map((c, i) => tool('cardio', String(i), ICON.timer, cardioName(c), `${cardioDose(c)} · ${cardioMin(c)} min`)).join('')}</ul>
    <h3 class="sub">Genunchi, gât, întinderi</h3>
    <ul class="tools">${ROUTINES.map((r) => { const x = routineById(r.id); return tool('routine', r.id, ICON.timer, r.name, `${x.intro} · ${Math.round(routineSec(x) / 60)} min`); }).join('')}</ul>`;
}

function rowHtml(x: LiftPlan): string {
  const last = lastDone(x.lift.id, x.rx.reps, state.log), sug = suggestRow(x, last?.sets, state.settings.dbMax);
  const unit = x.lift.timed ? ' s' : x.lift.dist ? ' m' : '';
  const effort = x.rx.earlyRpe > 0 ? `RPE ${x.early === x.last ? x.early : `${x.early} / ${x.last}`}` : x.early;
  const rx = [`${x.sets} × ${x.repsText}${unit}${x.side ? ' pe parte' : ''}`, effort, `pauză ${x.restText}`];
  const how = [
    x.backoff === undefined ? '' : x.backoff ? `set de vârf, apoi serii cu ${Math.round(x.backoff * 100)}% mai ușoare` : 'aceeași greutate la toate seriile',
    x.tech ? `ultima serie: ${TECH_TEXT[x.tech].name.toLowerCase()}` : '',
    x.swapped ? `în loc de ${x.printed}: ${x.swapped}` : '',
    x.note ?? '',
  ].filter((t) => t !== '');
  const said = how.join('. ');
  const aim = sug.kg !== null && sug.kg > 0 ? `Azi: ${ro(sug.kg)} kg, ${sug.reps}${unit || ' repetări'}` : last ? '' : x.lift.step > 0 ? 'Prima dată: greutatea o alegi la prima serie.' : '';
  return `<li data-key="r${x.row}"><div class="lr-head"><span><b>${esc(x.pair ?? '')} · ${esc(x.lift.name)}</b><small>${rx.map(esc).join(' · ')}</small></span></div>${said ? `<small>${esc(said.charAt(0).toUpperCase() + said.slice(1))}</small>` : ''}${aim ? `<small class="got">${esc(aim)}</small>` : ''}</li>`;
}

/** The bike sprints before Lower A, in the tools as in the first week. */
const toolLead = (id: GymDay): number => (id === 'lowerA' ? 4 : 0);

function gymSheet(id: GymDay, day: DayKey, lead: number, start: string): void {
  openSheet(() => {
    const w = sysWeek(state, day), p = GYM_PLANS[id], d = gymDay(state, day, id), warm = p.lower ? LOWER_WARM : UPPER_WARM;
    return `<div class="title"><div><p class="kicker">Blocul ${w.n}, ${esc(EMPHASIS_NAMES[w.emphasis])} · săptămâna ${w.week}: ${esc(weekName(w))}</p><h2>${esc(p.title)}</h2><p>${esc(p.muscles)}</p></div></div>
      <ul class="notes">${warm.map((x) => `<li><b>${esc(x.name)}.</b> ${esc(x.cue)}</li>`).join('')}${lead > 0 ? `<li><b>Bike Sprint.</b> ${lead} sprinturi de 6–8 s, cu 100 s de pedalat ușor între ele: viteză fără impact, înainte de greutăți.</li>` : ''}</ul>
      <ol class="lift-rows">${d.rows.map(rowHtml).join('')}</ol>
      <p class="hint">Perechile merg 1a, pauză scurtă, 1b, pauza lungă, și tot așa. RPE înseamnă 10 minus repetările rămase în rezervă. Setul de vârf urcă singur, din maximul estimat; celelalte exerciții urcă după dubla progresie: întâi repetările până sus, apoi greutatea.</p>
      ${start}`;
  });
}

const sheetDay = (d: DOMStringMap): DayKey => (isKey(d['day']) ? d['day'] : today());

export const sysActs: Record<string, (d: DOMStringMap) => void> = {
  'gym-day'(d) {
    const v = d['v'], id = d['id'] ?? '', day = sheetDay(d), lead = Number(d['lead'] ?? 0);
    if (isGym(v)) gymSheet(v, day, Number.isFinite(lead) ? lead : 0, `<button class="wide" data-act="start" data-id="${esc(id)}" data-day="${day}">${ICON.play}<span>Pornesc</span></button>`);
  },
  'sys-tool'(d) {
    const k = d['k'], v = d['v'];
    if (k === 'gym' && isGym(v)) { gymSheet(v, today(), toolLead(v), `<button class="wide" data-act="sys-go" data-v="${v}">${ICON.play}<span>Pornesc</span></button>`); return; }
    if (k === 'cardio') {
      const c = CARDIO_TOOLS[Number(v)];
      if (c) { closeSheet(); play(cardioSession(state, today(), `tool-${c.id}`, cardioName(c), c, cardioMin(c))); }
      return;
    }
    if (k === 'routine' && isRoutine(v)) { closeSheet(); play(routineSession(state, today(), `tool-${v}`, v)); }
  },
  'sys-go'(d) {
    const v = d['v'];
    if (isGym(v)) { closeSheet(); play(gymSession(state, today(), `tool-${v}`, v, toolLead(v), gymMin(v, false))); }
  },
};
