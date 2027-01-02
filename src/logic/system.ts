/* The training system of the research of 2027-01-02 (docs/reports: "Sistem de antrenament pentru atlet complet"), from
   Monday 2027-01-04. Three hard days (Monday, Wednesday, Friday), one medium (Saturday) and three that build the engine
   without breaking the legs; two sessions on most days, the second at least three hours after the first, the harder one
   first. Blocks of five weeks, four that climb and a fifth that unloads and tests, each block with its emphasis in turn:
   foundation, strength, aerobic power, power and speed, fight and anaerobic, then the round again. Strength is lifted in
   reps in reserve (RIR): a top set at the week's RIR, then back-off sets 5% lighter, so the weight follows the day's form.
   The knee decides with one scale: green goes on, yellow goes on after a wall sit, red swaps what loads it and moves the
   running to the bike. No landings and no jumps at this weight. Pure. */
import { liftById } from '../data/lifts.ts';
import { GYM_PLANS, gymIndex, SYS_PROGRAM, type Four, type GymDay, type GymRow } from '../data/system.ts';
import { cardioDose, cardioMin, cardioName, cardioRange, pulseOf, type CardioSpec } from './cardio.ts';
import type { Focus } from './combos.ts';
import { kneeLight, kneeQuiet, type KneeLight } from './knee.ts';
import { ro, suggestHeld, suggestNext, suggestTop, type SetLog, type Suggestion } from './lifting.ts';
import type { Block, Mode, PlanDay } from './plan.ts';
import type { BookTech, LiftDay, LiftPlan } from './ppl.ts';
import { blockAt, easyKmh, halfOf, lastTest, pieceSec, SYSTEM_START, type BlockAt } from './prep.ts';
import { routineById, routineSec, type RoutineId } from './routines.ts';
import { RUN_EDGE, runCap, runStageOf, runWalk, runWalkDose, RUNWALK_SEC } from './runwalk.ts';
import { addDays, weekday, type DayKey } from './time.ts';
import type { Pace, State, TestId } from './types.ts';

export type Emphasis = 'base' | 'strength' | 'aerobic' | 'power' | 'fight';
export const ROTATION: Emphasis[] = ['base', 'strength', 'aerobic', 'power', 'fight'];
export const EMPHASIS_NAMES: Record<Emphasis, string> = { base: 'Fundație', strength: 'Forță', aerobic: 'Putere aerobă', power: 'Putere și viteză', fight: 'Luptă și anaerob' };
export const WEEK_NAMES: Four<string> = ['Introducere', 'Acumulare', 'Acumulare', 'Vârf'];
export const DELOAD_NAME = 'Descărcare și teste';

export interface SysWeek extends BlockAt {
  emphasis: Emphasis;
  /** The first time round the five emphases, or the second. */
  lap: number;
  deload: boolean;
  /** Weeks 1–4 as an index; the deload week takes the numbers of week 4. */
  i: 0 | 1 | 2 | 3;
}
export function sysWeek(s: State, day: DayKey): SysWeek {
  // before the start the system is seen as it will begin: block 1, week 1
  const b = blockAt(s, day < SYSTEM_START ? SYSTEM_START : day), k = (b.n - 1) % ROTATION.length;
  return { ...b, emphasis: ROTATION[k] ?? 'base', lap: Math.floor((b.n - 1) / ROTATION.length) + 1, deload: b.week === 5, i: b.week <= 1 ? 0 : b.week === 2 ? 1 : b.week === 3 ? 2 : 3 };
}
export const weekName = (w: SysWeek): string => (w.deload ? DELOAD_NAME : WEEK_NAMES[w.i]);

// ---- the lifting days
/** Under this weight a free pull-up is within reach; over it, the machine helps. */
const FREE_PULL_KG = 100;
/** A red knee: what loads it goes, the hips and the hamstrings fill in. */
const KNEE_SWAP: Record<string, string> = { hack_squat: 'leg_press', bulgarian: 'hip_thrust', db_step_up: 'hip_thrust', leg_ext: 'lying_curl' };
/** The same exercise twice in a day gives way to its neighbour. */
const NEXT_TO: Record<string, string> = { hip_thrust: 'machine_hip_thrust', lying_curl: 'seated_curl', leg_press: 'hack_squat' };
const STRENGTH_RIR: Four<number> = [2, 2, 1, 1];
const POWER_SETS: Four<number> = [4, 4, 5, 5];
const PUSH_PRESS_RIR: Four<number> = [3, 3, 2, 2];

interface Shape { sets: number; reps: [number, number]; rir: number | null; rest: [number, number]; top: boolean; backoff: number; hold: '' | 'deload' | 'keep'; to: string; side: boolean; fail: boolean; partials: boolean; note?: string }
const change = (x: Shape, y: Partial<Shape>): Shape => Object.assign(x, y);

/** A row in this week of this block: the emphasis moves the main lifts, the deload halves the sets and keeps the weights. */
function shape(r: GymRow, day: GymDay, w: SysWeek): Shape {
  const i = w.i, main = r.top === true || (day === 'lowerA' && r.pair === '2a');
  const x: Shape = { sets: r.sets[i], reps: r.reps[i], rir: r.rir ? r.rir[i] : null, rest: r.rest, top: r.top === true, backoff: 0.05, hold: '', to: '', side: r.side === true, fail: r.fail === true && w.week === 4, partials: r.partials === true && (w.week === 3 || w.week === 4) };
  if (w.emphasis === 'strength' && main) change(x, { top: true, sets: 4, reps: [3, 5], rir: STRENGTH_RIR[i], rest: [120, 180], backoff: 0.06 });
  // the strength of the block before is kept with little: a top set and one back-off at its weight
  if ((w.emphasis === 'aerobic' || w.emphasis === 'fight') && r.top) change(x, { sets: 2, reps: [3, 5], rir: 2, hold: 'keep', backoff: 0.06 });
  if (w.emphasis === 'power') {
    // doubles at about 85% of the estimated maximum, as fast as they go, each followed by throws: the trap bar wakes the
    // legs for the ball (contrast training), the feet stay on the floor
    if (day === 'lowerA' && r.pair === '1a') change(x, { top: true, sets: POWER_SETS[i], reps: [2, 2], rir: 3, rest: [240, 300], backoff: 0 });
    if (day === 'lowerA' && r.pair === '1b') change(x, { to: 'mb_scoop', sets: POWER_SETS[i], reps: [3, 3], rir: null, rest: [120, 180], side: false, note: 'O minge de 4,5–6,5 kg, la 4–7 minute după dubla de la trap bar: 3 aruncări cât de explozive poți.' });
    if (day === 'upperA' && r.pair === '1a') change(x, { to: 'push_press', reps: [3, 5], rir: PUSH_PRESS_RIR[i] });
  }
  if (w.deload) change(x, { sets: halfOf(x.sets), rir: x.rir === null ? null : 3, hold: 'deload', fail: false, partials: false });
  return x;
}

const span = (a: number, b: number, unit = ''): string => (a === b ? `${a}${unit}` : `${a}–${b}${unit}`);
function restText([a, b]: [number, number]): string {
  if (a % 60 === 0 && b % 60 === 0) return span(a / 60, b / 60, ' min');
  return span(a, b, ' s');
}

/** A lifting day of the system, ready for the lifting player. */
export function gymDay(s: State, day: DayKey, id: GymDay): LiftDay {
  const w = sysWeek(s, day), light = kneeLight(s.log, day), p = GYM_PLANS[id], used = new Set<string>();
  const alt = w.emphasis === 'aerobic' || w.emphasis === 'fight';
  const picked = p.rows.flatMap((r, row) => {
    if (r.base && w.emphasis !== 'base') return [];
    const x = shape(r, id, w);
    let pick = x.to || (alt && r.alt ? r.alt : r.id), why = '';
    if (pick === 'assisted_pull' && s.profile.weightKg !== null && s.profile.weightKg < FREE_PULL_KG) pick = 'pull_up';
    if (pick === 'hack_squat' && s.settings.noAxial) { pick = 'leg_press'; why = 'fără greutate pe umeri, cum ai ales în Setări'; }
    const calm = KNEE_SWAP[pick];
    if (light === 'red' && r.knee && calm) { pick = calm; why = 'genunchiul a durut în ultimele 7 zile: exercițiul care îl încarcă așteaptă'; }
    if (used.has(pick)) pick = NEXT_TO[pick] ?? pick;
    used.add(pick);
    const lift = liftById(pick);
    return lift ? [{ r, row, x, lift, why }] : [];
  });
  const groups = new Map<string, number>();
  for (const { r } of picked) { const g = r.pair.replace(/[ab]$/, ''); groups.set(g, (groups.get(g) ?? 0) + 1); }
  const rows = picked.map(({ r, row, x, lift, why }): LiftPlan => {
    const rpe = x.rir === null ? 0 : 10 - x.rir, lastRpe = x.fail ? 10 : rpe, g = r.pair.replace(/[ab]$/, '');
    const intent = lift.timed ? 'ținere controlată' : 'exploziv';
    const tech: BookTech | null = x.partials && light === 'green' ? 'lengthened' : null;
    const note = id === 'lowerA' && r.pair === '2a' && light === 'red' ? 'Picioarele sus pe platformă, fără să cobori adânc.' : x.note ?? r.note;
    return {
      row, key: `sys:${id}:${row}`, lift, printed: liftById(r.id)?.name ?? lift.name, sets: x.sets,
      rx: { reps: x.reps, earlyRpe: rpe, lastRpe, rest: x.rest, warmups: x.top ? 3 : lift.tier === 'primary' ? 2 : 0 },
      repsText: span(x.reps[0], x.reps[1]), early: rpe ? ro(rpe) : intent, last: x.fail ? '10, până la eșec, o dată' : rpe ? ro(lastRpe) : intent, restText: restText(x.rest), tech,
      superset: (groups.get(g) ?? 0) > 1 ? g : '', swapped: why, byHand: false, choices: [], pair: r.pair,
      ...(x.side ? { side: true } : {}), ...(x.top ? { backoff: x.backoff } : {}), ...(x.hold ? { hold: x.hold } : {}), ...(note ? { note } : {}),
    };
  });
  return { program: SYS_PROGRAM, bookDay: gymIndex(id), name: p.title, time: `${gymMin(id, w.deload)} min`, rows, skipped: [] };
}
/** What a row of the day aims at: the top set from the estimated maximum, a weight held on purpose, or the double
 *  progression of the other rows. */
export function suggestRow(x: LiftPlan, last: SetLog[] | undefined, dbMax: number): Suggestion {
  if (x.rx.earlyRpe === 0) return suggestHeld(x.lift, x.rx, last, 'intent');
  if (x.hold) return suggestHeld(x.lift, x.rx, last, x.hold);
  if (x.backoff !== undefined) return suggestTop(x.lift, x.rx, last, dbMax);
  return suggestNext(x.lift, x.rx, last, dbMax);
}
export const gymMin = (id: GymDay, deload: boolean): number => (deload ? Math.round(GYM_PLANS[id].min * 0.6) : GYM_PLANS[id].min);
export const isSysLift = (program: number | undefined): boolean => program === SYS_PROGRAM;

// ---- the tests
const REP_IDS: TestId[] = ['squats', 'situps', 'pushups', 'pullups'];
/** The tests close every block, in its fifth week. The first block also opens with them when none were done in the five
 *  weeks before it, so its numbers start from a measure. */
export function testsDue(s: State, day: DayKey, w: SysWeek = sysWeek(s, day)): { reps: boolean; km: boolean } {
  if (w.deload) return { reps: true, km: true };
  if (w.n !== 1 || w.week !== 1) return { reps: false, km: false };
  const from = addDays(w.from, -35), recent = (t: TestId) => s.tests.some((x) => x.test === t && x.day >= from && x.day < w.from);
  return { reps: !REP_IDS.some(recent), km: !recent('run1k') };
}

// ---- the blocks
const mins = (list: RoutineId): number => Math.round(routineSec(routineById(list)) / 60);
const later = (b: Block): Block => ({ ...b, second: true });
function rounds(id: string, title: string, n: number, focus: Focus, mode: Mode, pace: Pace, swap: string, bursts = 0): Block {
  const dose = `${n} × 3 min, 1 min pauză${bursts ? `, ${bursts} rafale de 15 s pe rundă` : ''}`;
  return { id, title, dose, min: Math.round((n * 180 + (n - 1) * 60) / 60), book: '', kind: 'rounds', rounds: n, work: 180, rest: 60, focus, mode, pace, ...(bursts ? { bursts } : {}), swap };
}
const cardio = (id: string, spec: CardioSpec, swap: string): Block => ({ id, title: cardioName(spec), dose: cardioDose(spec), min: cardioMin(spec), book: '', kind: 'cardio', spec, swap });
const routine = (id: string, title: string, r: RoutineId, swap?: string): Block => ({ id, title, dose: `${mins(r)} min`, min: mins(r), book: '', kind: 'routine', routine: r, ...(swap ? { swap } : {}) });
const breath = (id: string, min: number): Block => ({ id, title: 'Breathing: 4-7-8', dose: `${min} min`, min, book: '', kind: 'breath', sec: min * 60 });
const medit = (id: string, min: number): Block => ({ id, title: 'Meditation', dose: `${min} min`, min, book: '', kind: 'meditation', sec: min * 60 });
function gym(id: string, day: GymDay, w: SysWeek, lead: number, swap: string): Block {
  const min = gymMin(day, w.deload) + Math.round((lead * 108) / 60);
  return { id, title: GYM_PLANS[day].title, dose: `${min} min`, min, book: '', kind: 'gym', day, lead, swap: w.deload ? `${swap} Săptămâna 5: jumătate din serii, aceleași kilograme ca în săptămâna 4, te oprești cu 3 repetări în rezervă.` : swap };
}

const WHY = {
  lowerA: 'Forța întâi, în ziua grea: un set de vârf la RIR-ul săptămânii, apoi serii cu 5% mai ușoare. Sprinturile scurte pe bicicletă deschid sala: viteză fără impact, iar picioarele rămân proaspete.',
  upperA: 'Aruncările cu mingea medicinală aduc puterea pentru lovituri, fără aterizări; apoi împinsul deasupra capului și tracțiunile, în perechi.',
  lowerB: 'Lanțul posterior, un picior pe rând și genunchii întăriți: Copenhaga pentru adductori, tibialul, extensiile cu parțiale în săptămânile 3–4 dacă genunchiul e verde.',
  upperB: 'Ziua medie: hipertrofie în 8–12 repetări. În săptămâna 4, ultima serie la presă merge o dată până la eșec, ca să-ți calibrezi RIR-ul.',
  technique: 'Tehnica vine seara, la cel puțin 3 ore după sală: apel calm, 8–12 secunde între combinații, fiecare lovitură curată.',
  fight: 'Ritm de luptă: apel rapid, rafale de 15 secunde și pulsul la 85–90% din maxim la finalul rundei. Niciodată peste 8 runde.',
  run: 'Alergare cu mers, în zona 2, cu 5 minute de mers înainte și după. Plafonul: cel mult 110% din cea mai lungă alergare a ultimelor 30 de zile, pentru că vârfurile bruște, nu volumul săptămânii, au prezis accidentările la alergători. Treapta urcă doar după o sesiune ușoară, cu genunchiul liniștit, alergată întreagă.',
  runRed: 'Genunchiul a durut în ultimele 7 zile: în loc de alergare, zona 2 pe bicicletă.',
  vo2: 'VO2max pe bicicletă, în intervale de 3–4 minute: cele lungi au crescut VO2max cel mai mult, iar bicicleta cruță genunchii.',
  row: 'Zona 2 pe aparatul de ramat: motorul aerob crește fără impact.',
  circuit: 'Bicicletă și shadow în zona 2: volum aerob care seamănă cu lupta, fără să obosească picioarele pentru vineri.',
  cycling: 'Zona 2 lungă pe bicicletă, sau un mers lent în pantă: cel mai ieftin drum spre un motor mare.',
  practice: 'Câteva serii departe de eșec din exercițiile testelor: exersezi fără să obosești.',
  talk: 'Săptămâna 5: în loc de alergare, testul vorbirii pe bicicletă. Pulsul ultimei trepte confortabile devine plafonul zonei 2, iar pulsul treptei fixe arată dacă motorul a crescut.',
  tests: 'Testele, la finalul blocului: din ele pornesc numerele blocului următor. Genuflexiunile se opresc la prima durere de genunchi de 5 din 10.',
  km: '1 km contra timp, după 10 minute ușor. Notezi timpul, pulsul maxim și cât scade pulsul după 1 și 2 minute.',
  kmRed: 'Genunchiul a durut în ultimele 7 zile: testul devine 4 minute tare pe AirBike sau la ramat.',
  walk: 'Odihnă activă: un mers lung și ușor. Dacă ziua e roșie (somn slab, genunchi dureros, oboseală mare), odihnă completă.',
  knee: 'Genunchii și șoldurile: fandarea ținută (sau zidul, dacă genunchiul a vorbit), puntea pe un picior, abducția, Copenhaga.',
  neck: 'Gâtul ține capul la lovituri: izometrie în patru direcții, cu mâna.',
  sit: 'Blocul de luptă: sprinturi de 30 de secunde pe bicicletă, capacitate anaerobă fără impact.',
  ladder: 'Blocul de luptă, a doua oară: scara 30-60-90, altfel decât sprinturile de 30 de secunde.',
  hills: 'Blocul de viteză: sprinturi scurte în pantă, după 7 zile cu genunchiul verde. Panta scurtează pasul și micșorează impactul.',
  alactic: 'Blocul de viteză: sprinturi de 5 secunde pe bicicletă. În pantă, doar după 7 zile cu genunchiul verde.',
  v3015: 'Blocul de viteză: VO2max o dată pe săptămână, ca 30/15.',
  rowVo2: 'Blocul aerob: al doilea VO2max al săptămânii, pe aparatul de ramat, după sală.',
};

/** The 1 km test of the fifth week, or four hard minutes on the bike when the knee is red. */
function kmTest(s: State, day: DayKey, light: KneeLight): Block {
  const bike = light === 'red', before = lastTest(s.tests, 'run1k', addDays(day, -1));
  const per1k = before ? Math.round(before.value * 0.97) : null, easy = before ? easyKmh(before.value) : null;
  // ten minutes of warm-up, the start and two pick-ups, the kilometre (or the four minutes), three of walking
  const min = 13 + (bike ? 4 : Math.round((per1k ? pieceSec(per1k, 1000) : 330) / 60)) + 3;
  return { id: 'sun-km', title: bike ? 'AirBike Interval Test' : '1 km Test', dose: bike ? '4 min tare' : '1000 m contra timp', min, book: '', kind: 'pace', legs: [1000], rest: 0, per1k, easy, test: true, bike, warm: runStageOf(s), swap: bike ? WHY.kmRed : WHY.km };
}

function runBlock(s: State, day: DayKey, id: string): Block {
  const stage = runStageOf(s), rw = runWalk(stage, runCap(s.log, day));
  return { id, title: 'Run/Walk Zone 2', dose: `${runWalkDose(stage, rw)}, cu 5 min de mers înainte și după`, min: Math.round((RUNWALK_SEC + 2 * RUN_EDGE) / 60), book: '', kind: 'run', sec: RUNWALK_SEC, swap: WHY.run };
}

const Z2_ROW: Record<Emphasis, Four<number>> = { base: [30, 35, 40, 45], strength: [45, 45, 45, 45], aerobic: [45, 45, 45, 45], power: [35, 35, 40, 40], fight: [35, 35, 40, 40] };
const Z2_BIKE: Record<Emphasis, Four<number>> = { base: [35, 40, 45, 50], strength: [50, 50, 50, 50], aerobic: [50, 50, 50, 50], power: [40, 40, 45, 45], fight: [40, 40, 45, 45] };
const LEAD: Four<number> = [4, 5, 6, 6];
const TECH_BAG: Four<number> = [3, 4, 5, 6];
const FIGHT_BAG: Record<Emphasis, Four<number>> = { base: [4, 5, 6, 6], strength: [4, 4, 4, 4], aerobic: [3, 3, 3, 3], power: [4, 4, 4, 4], fight: [5, 6, 7, 8] };
const BURSTS: Four<number> = [2, 2, 3, 3];
const VO2_REPS: Record<Emphasis, Four<number>> = { base: [4, 4, 5, 5], strength: [4, 4, 4, 4], aerobic: [4, 4, 5, 5], power: [4, 4, 4, 4], fight: [4, 4, 4, 4] };
const VO2_WORK: Record<Emphasis, Four<number>> = { base: [180, 240, 240, 240], strength: [240, 240, 240, 240], aerobic: [240, 240, 240, 240], power: [240, 240, 240, 240], fight: [240, 240, 240, 240] };
const V3015_SETS: Four<number> = [2, 2, 3, 3];
const V3015_REPS: Four<number> = [10, 12, 10, 12];
const ROW_VO2: Four<number> = [4, 5, 6, 6];
const CIRCUIT: Record<Emphasis, Four<number>> = { base: [3, 3, 4, 4], strength: [4, 4, 4, 4], aerobic: [4, 4, 4, 4], power: [3, 3, 3, 3], fight: [3, 3, 3, 3] };
const SIT: Four<number> = [4, 5, 6, 6];
const HILLS: Four<number> = [6, 8, 10, 10];
const ALACTIC: Four<number> = [3, 3, 4, 4];
const LADDER: Four<number> = [2, 2, 3, 3];

const TITLES = {
  mon: { base: 'Lower A & Technique', strength: 'Lower A & Technique', aerobic: 'Lower A & Technique', power: 'Lower A & Speed', fight: 'Lower A & Sprints' },
  tue: 'Run/Walk & Mobility', wed: 'Upper A & VO2max', thu: 'Engine & Knees', fri: 'Lower B & Fight Pace', sat: 'Upper B & Zone 2', sun: 'Active Rest',
};

/** The day of the system. */
/** The day of the plan, with the pulse to stay in written on every conditioning session. */
export function systemPlan(s: State, day: DayKey): PlanDay {
  const d = dayOf(s, day), h = { z2: s.settings.z2Hr, max: s.settings.hrMax }, p = pulseOf(h);
  return {
    ...d,
    blocks: d.blocks.map((b) => (b.kind === 'cardio' && b.spec ? { ...b, dose: `${b.dose} · puls ${cardioRange(b.spec, h)}` } : b.kind === 'run' ? { ...b, dose: `${b.dose} · puls ${p.z2 - 12}–${p.z2} bpm` } : b)),
  };
}
function dayOf(s: State, day: DayKey): PlanDay {
  const w = sysWeek(s, day), e = w.emphasis, i = w.i, idx = weekday(day), light = kneeLight(s.log, day);
  const label = `Blocul ${w.n}, ${EMPHASIS_NAMES[e]} · săptămâna ${w.week}: ${weekName(w)}`;
  const technique = (prefix: string, bag: number): Block[] => [
    later(rounds(`${prefix}-shadow`, 'Technical Shadow', 2, 'jab', 'shadow', 'calm', WHY.technique)),
    later(rounds(`${prefix}-bag`, 'Technical Bag', bag, 'combo', 'bag', 'calm', WHY.technique)),
  ];
  switch (idx) {
    case 0: {
      const second: Block[] = w.deload || e === 'base' || e === 'strength' || e === 'aerobic'
        ? technique('mon', w.deload ? 3 : e === 'base' ? TECH_BAG[i] : 4)
        : e === 'power'
          ? [later(kneeQuiet(s.log, day) && light === 'green' ? cardio('mon-hills', { id: 'hills', reps: HILLS[i] }, WHY.hills) : cardio('mon-alactic', { id: 'alactic', sets: ALACTIC[i] }, WHY.alactic))]
          : [later(w.lap > 1 ? cardio('mon-ladder', { id: 'ladder', sets: LADDER[i] }, WHY.ladder) : cardio('mon-sit', { id: 'sit', reps: SIT[i] }, WHY.sit))];
      return {
        idx, title: w.deload ? TITLES.mon.base : TITLES.mon[e], muscles: GYM_PLANS.lowerA.muscles,
        tips: [label, 'Zi grea: sala dimineața, a doua sesiune la cel puțin 3 ore după', 'Fără apă rece după sală: încetinește câștigurile de forță'],
        blocks: [gym('mon-gym', 'lowerA', w, w.deload ? 3 : e === 'base' ? LEAD[i] : 4, WHY.lowerA), ...second, later(routine('mon-stretch', 'Stretch', 'stretch')), later(breath('mon-breath', 5))],
      };
    }
    case 1: {
      const first = w.deload ? cardio('tue-talk', { id: 'talk' }, WHY.talk) : light === 'red' ? cardio('tue-z2', { id: 'z2', machine: 'bike', min: 35 }, WHY.runRed) : runBlock(s, day, 'tue-run');
      return {
        idx, title: w.deload ? 'Talk Test & Mobility' : TITLES.tue, muscles: '',
        tips: [label, 'Zi ușoară: poți vorbi tot timpul', 'Duș rece și cald, dacă vrei, din Unelte: doar în zilele fără sală'],
        blocks: [first, later(routine('tue-mob', 'Mobility Training', 'mobility')), later(breath('tue-breath', 10)), later(medit('tue-medit', 10))],
      };
    }
    case 2: {
      const vo2: CardioSpec = w.deload ? { id: 'vo2', machine: 'bike', reps: 2, work: 240, rest: 180, up: false }
        : e === 'power' ? { id: 'v3015', sets: V3015_SETS[i], reps: V3015_REPS[i] }
          : { id: 'vo2', machine: 'bike', reps: VO2_REPS[e][i], work: VO2_WORK[e][i], rest: 180, up: w.week === 4 };
      return {
        idx, title: TITLES.wed, muscles: GYM_PLANS.upperA.muscles,
        tips: [label, 'Zi grea: sala, apoi intervalele la cel puțin 3 ore', 'Intervalele: primul minut după senzație, finalul după puls'],
        blocks: [gym('wed-gym', 'upperA', w, 0, WHY.upperA), routine('wed-neck', 'Neck Isometrics', 'neck', WHY.neck), later(cardio('wed-vo2', vo2, e === 'power' && !w.deload ? WHY.v3015 : WHY.vo2)), later(breath('wed-breath', 5))],
      };
    }
    case 3: {
      const due = testsDue(s, day, w), kneeWork = routine('thu-knee', 'Knee & Hip Work', light === 'green' ? 'knee' : 'knee-easy', WHY.knee);
      const first: Block[] = due.reps
        ? [{ id: 'thu-test', title: 'Max Test', dose: 'squats, sit-ups, push-ups, pull-ups', min: 16, book: '', kind: 'prep', mode: 'test', swap: WHY.tests }, cardio('thu-row', { id: 'z2', machine: 'row', min: 15 }, WHY.row)]
        : [e === 'aerobic' && light !== 'red' ? runBlock(s, day, 'thu-run') : cardio('thu-row', { id: 'z2', machine: 'row', min: Z2_ROW[e][i] }, WHY.row),
          { id: 'thu-doses', title: 'Test Practice', dose: 'push-ups, sit-ups, squats, pull-ups', min: 10, book: '', kind: 'prep', mode: 'doses', swap: WHY.practice }];
      const second: Block[] = w.deload || due.reps ? [kneeWork]
        : e === 'power' || e === 'fight' ? [...technique('thu', 4), kneeWork, routine('thu-neck', 'Neck Isometrics', 'neck', WHY.neck)]
          : [cardio('thu-circuit', { id: 'circuit', rounds: CIRCUIT[e][i] }, WHY.circuit), kneeWork, routine('thu-neck', 'Neck Isometrics', 'neck', WHY.neck)];
      return {
        idx, title: due.reps ? 'Tests & Zone 2' : e === 'power' || e === 'fight' ? 'Engine & Technique' : TITLES.thu, muscles: '',
        tips: [label, due.reps ? 'Testele întâi, odihnit' : 'Zi ușoară: motorul, fără impact', 'Genunchii și gâtul, în a doua sesiune'],
        blocks: [...first, ...second.map(later), later(routine('thu-stretch', 'Stretch', 'stretch')), later(medit('thu-medit', 10))],
      };
    }
    case 4: {
      const bag: Block[] = w.deload ? [rounds('fri-bag', 'Technical Bag', 3, 'combo', 'bag', 'calm', 'Săptămâna 5: sacul devine tehnic, 3 runde la efort de cel mult 6 din 10.')]
        : e === 'aerobic' ? [rounds('fri-tech', 'Technical Bag', 3, 'combo', 'bag', 'calm', WHY.technique), rounds('fri-bag', 'Fight Pace Bag', FIGHT_BAG[e][i], 'power', 'bag', 'fast', WHY.fight, BURSTS[i])]
          : [rounds('fri-bag', 'Fight Pace Bag', FIGHT_BAG[e][i], 'power', 'bag', 'fast', WHY.fight, BURSTS[i])];
      return {
        idx, title: TITLES.fri, muscles: GYM_PLANS.lowerB.muscles,
        tips: [label, 'Zi grea: sala, apoi sacul la cel puțin 6 ore', 'Genunchiul, notat după fiecare sesiune'],
        blocks: [gym('fri-gym', 'lowerB', w, 0, WHY.lowerB), ...bag.map(later), later(breath('fri-breath', 5))],
      };
    }
    case 5: {
      const aerobic = e === 'aerobic' && !w.deload;
      const blocks: Block[] = aerobic
        ? [gym('sat-gym', 'upperB', w, 0, WHY.upperB), cardio('sat-vo2', { id: 'vo2', machine: 'row', reps: ROW_VO2[i], work: 180, rest: 180, up: false }, WHY.rowVo2),
          later({ id: 'sat-walk', title: 'Easy Walk', dose: '30–45 min', min: 40, book: '', kind: 'walk', steps: 5000, swap: 'Seara: un mers ușor și mobilitatea, după două eforturi tari.' }), later(routine('sat-mob', 'Mobility Training', 'mobility'))]
        : [gym('sat-gym', 'upperB', w, 0, WHY.upperB), later(cardio('sat-z2', { id: 'z2', machine: 'bike', min: w.deload ? 25 : Z2_BIKE[e][i] }, WHY.cycling)), later(routine('sat-stretch', 'Stretch', 'stretch'))];
      return { idx, title: aerobic ? 'Upper B & VO2max' : TITLES.sat, muscles: GYM_PLANS.upperB.muscles, tips: [label, 'Zi medie: sala, apoi motorul în ritm ușor', 'Pașii: 8–10 mii pe zi, cel puțin 7 mii în zilele de tură'], blocks };
    }
    default: {
      const due = testsDue(s, day, w);
      const first: Block = due.km ? kmTest(s, day, light) : { id: 'sun-walk', title: 'Long Walk', dose: '60–90 min', min: 75, book: '', kind: 'walk', steps: 8000, swap: WHY.walk };
      return {
        idx, title: due.km ? '1 km Test & Rest' : TITLES.sun, muscles: '',
        tips: [label, due.km ? 'Testul dimineața, odihnit; restul zilei, odihnă' : 'Odihnă activă: mers, mobilitate, respirație', 'Seara: privești săptămâna în Progres'],
        blocks: [first, later(routine('sun-mob', 'Mobility Training', 'mobility')), later(breath('sun-breath', 10)), later(medit('sun-medit', 10))],
      };
    }
  }
}
