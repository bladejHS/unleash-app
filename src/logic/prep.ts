/* Blocks of five weeks (2026-12-31, the athlete's request; four until then): four weeks that progress, the tests in the
   fourth, then a deload week at half the volume with the same weights, so the next block starts rested from the new maxima.
   From 2026-12-28: more reps at push-ups, sit-ups, squats and pull-ups, and a
   faster kilometre. What raises the reps, together:
   - a test in the fourth week of every block (and a first one at the start): the numbers of the next weeks come from it;
   - Monday's ten minutes become a chain of the four, without a break inside a set, at a share of the maximum that rises
     week by week while the pauses between them shrink (specific practice, density);
   - small doses on Saturday, far from failure (practice that does not tire: the grease-the-groove idea);
   - pacing in the tests: two minutes cut into quarters, because most reps are lost by starting too fast;
   - pull-ups: slow lowerings until three clean ones, then sets that never let go of the bar.
   The kilometre, from the second block: the same pace all the time, set by a goal or by the last test, and only the
   distance of the pieces grows (100 m, then 200, 300, 400, then 500–800 m); the fourth week is a 1 km test. Every pace
   also comes as the speed to set on a treadmill (the athlete's request, 2026-12-28). Pure. */
import { addDays, clock, daysBetween, monday, type DayKey } from './time.ts';
import type { State, TestId, TestResult } from './types.ts';

export const BLOCK_WEEKS = 5;
/** The tests close the weeks that progress; the deload follows them. */
export const TEST_WEEK = 4;
export const DELOAD_WEEK = 5;
/** The training system of the research (2027-01-02) replaces the week from this Monday on; its blocks count from here
 *  for whoever started before it. */
export const SYSTEM_START: DayKey = '2027-01-04';
export interface BlockAt { n: number; week: number; from: DayKey; to: DayKey }

/** The block of a day, from the Monday of the athlete's first week, or from the start of the system. */
export function blockAt(s: State, day: DayKey): BlockAt {
  const own = monday(s.born ?? s.learnStart), start = day >= SYSTEM_START && own < SYSTEM_START ? SYSTEM_START : own;
  const weeks = Math.max(0, Math.floor(daysBetween(start, monday(day)) / 7));
  const n = Math.floor(weeks / BLOCK_WEEKS) + 1, from = addDays(start, (n - 1) * BLOCK_WEEKS * 7);
  return { n, week: (weeks % BLOCK_WEEKS) + 1, from, to: addDays(from, BLOCK_WEEKS * 7 - 1) };
}

/** Half the volume, the same weights: sets, rounds, running pieces and second sessions. */
export const isDeload = (s: State, day: DayKey): boolean => blockAt(s, day).week === DELOAD_WEEK;
export const halfOf = (n: number): number => Math.max(1, Math.ceil(n / 2));

/** Squats first while the legs are fresh, pull-ups last, as tests usually run. */
export const REP_TESTS: TestId[] = ['squats', 'situps', 'pushups', 'pullups'];
export const TEST_NAMES: Record<TestId, string> = { squats: 'Squats', situps: 'Sit-ups', pushups: 'Push-ups', pullups: 'Pull-ups', run1k: '1 km' };
/** Two minutes for the three on the floor; pull-ups as many as come without letting go of the bar. */
export const TEST_SEC = 120;

/** The newest result of a test, up to a day. */
export function lastTest(tests: TestResult[], test: TestId, day?: DayKey): TestResult | null {
  let best: TestResult | null = null;
  for (const t of tests) if (t.test === test && (day === undefined || t.day <= day) && (!best || t.day > best.day || (t.day === best.day && t.at > best.at))) best = t;
  return best;
}
export const firstTest = (tests: TestResult[], test: TestId): TestResult | null =>
  tests.filter((t) => t.test === test).sort((a, b) => a.day.localeCompare(b.day) || a.at - b.at)[0] ?? null;

/** The share of the maximum in each of the first three weeks, by block, and the pause between the exercises. */
const SHARE = [[0.6, 0.7, 0.8], [0.7, 0.8, 0.85], [0.8, 0.85, 0.9]];
const PAUSE = [60, 45, 30];
/** Under three clean pull-ups, slow lowerings build them. */
export const NEG_UNDER = 3;

export interface PrepMove { test: TestId; name: string; reps: number; how: string }

const HOW: Record<Exclude<TestId, 'run1k'>, string> = {
  squats: 'Mâinile la ceafă, coapsele până la paralel cu solul. O bancă joasă în spate îți arată adâncimea: o atingi ușor și te ridici.',
  situps: 'Tălpile ținute, mâinile la ceafă. Urci până cu trunchiul vertical, iar coborârea e pauza ta: te lași, nu frânezi.',
  pushups: 'Corpul drept, cotul la 90° jos, brațele întinse complet sus. Expiri la fiecare împins.',
  pullups: 'Din atârnat cu brațele întinse până cu bărbia peste bară. Nu lași bara până la ultima: la nevoie rămâi atârnat două respirații.',
};
const NEG_HOW = 'Urci cu bărbia peste bară de pe o cutie sau dintr-o săritură mică, apoi cobori în 5 secunde, până la brațele întinse.';

function move(test: Exclude<TestId, 'run1k'>, max: number | null, share: number, fallback: number): PrepMove {
  if (test === 'pullups' && (max === null || max < NEG_UNDER)) return { test, name: 'Negative Pull-ups', reps: 3, how: NEG_HOW };
  return { test, name: TEST_NAMES[test], reps: max === null ? fallback : Math.max(1, Math.round(max * share)), how: HOW[test] };
}

const FALLBACK: Record<Exclude<TestId, 'run1k'>, number> = { squats: 15, situps: 10, pushups: 8, pullups: 3 };
const repTests = (): Array<Exclude<TestId, 'run1k'>> => ['squats', 'situps', 'pushups', 'pullups'];

/** The maximum the numbers come from: the last test, or a set without pause done since then that went past it. */
export function maxOf(s: State, test: Exclude<TestId, 'run1k'>, day: DayKey): number | null {
  const t = lastTest(s.tests, test, day);
  if (!t) return null;
  let top = t.value;
  for (const e of s.log) if (e.kind === 'prep' && e.day > t.day && e.day <= day) for (const x of e.prep ?? []) if (x.test === test) top = Math.max(top, x.reps);
  return top;
}

export type Monday = { test: true; why: string } | { test: false; share: number; pause: number; moves: PrepMove[]; why: string };

/** Monday's ten minutes: the test, or the chain at this week's share of the last maximum. */
export function mondayPrep(s: State, day: DayKey): Monday {
  const b = blockAt(s, day), tested = repTests().some((t) => lastTest(s.tests, t, addDays(day, -1)));
  if (!tested) return { test: true, why: 'Primul test: din el ies numerele săptămânilor următoare.' };
  if (b.week === TEST_WEEK) return { test: true, why: `Săptămâna ${TEST_WEEK} din bloc: testul, apoi deloadul, iar blocul următor pornește de la noile maxime.` };
  if (b.week === DELOAD_WEEK) {
    const moves = repTests().map((t) => move(t, maxOf(s, t, day), 0.5, FALLBACK[t]));
    return { test: false, share: 0.5, pause: 60, moves, why: 'Săptămâna de deload: lanțul la 50% din maxim, cu 60 s între exerciții. Corpul se odihnește după test.' };
  }
  const share = SHARE[Math.min(b.n - 1, SHARE.length - 1)]?.[b.week - 1] ?? 0.6, pause = PAUSE[b.week - 1] ?? 60;
  const moves = repTests().map((t) => move(t, maxOf(s, t, day), share, FALLBACK[t]));
  return { test: false, share, pause, moves, why: `Lanțul la ${Math.round(share * 100)}% din maximul de la ultimul test, cu ${pause} s între exerciții. Fiecare serie fără pauză în ea.` };
}

export interface Dose { move: PrepMove; sets: number }
/** Saturday: a few sets far from failure, the practice that adds reps without tiring. */
export function doses(s: State, day: DayKey): Dose[] {
  const max = (t: Exclude<TestId, 'run1k'>) => maxOf(s, t, day), pull = max('pullups');
  const pulls: Dose = pull !== null && pull >= NEG_UNDER ? { move: move('pullups', pull, 0.5, FALLBACK.pullups), sets: 4 } : { move: move('pullups', null, 0, FALLBACK.pullups), sets: 1 };
  const list: Dose[] = [
    { move: move('pushups', max('pushups'), 0.5, FALLBACK.pushups), sets: 4 },
    { move: move('situps', max('situps'), 0.45, FALLBACK.situps), sets: 2 },
    { move: move('squats', max('squats'), 0.45, FALLBACK.squats), sets: 2 },
    pulls,
  ];
  return isDeload(s, day) ? list.map((d) => ({ ...d, sets: halfOf(d.sets) })) : list;
}

// ---- the kilometre
export interface PaceWeek { legs: number[]; rest: number }
const rep = (n: number, m: number) => Array.from({ length: n }, () => m);
/** By block from the second one: the three weeks before the test. The pace stays, the pieces grow. */
export const PACE_TABLE: PaceWeek[][] = [
  [{ legs: rep(8, 100), rest: 60 }, { legs: rep(10, 100), rest: 60 }, { legs: rep(6, 200), rest: 120 }],
  [{ legs: rep(8, 200), rest: 120 }, { legs: rep(5, 300), rest: 180 }, { legs: rep(4, 400), rest: 210 }],
  [{ legs: rep(3, 500), rest: 240 }, { legs: [600, 400, 400], rest: 300 }, { legs: [800, 300, 300], rest: 360 }],
];

/** Seconds for 1 km the pieces are run at: the goal, but never more than 8% faster than the last test, so every piece
 *  can be held; without a goal, 5% faster than the last test. After pieces that were at the limit (9–10 out of 10),
 *  3% slower until the next test. Null before the first test. */
export const paceFrom = (test: number, goal: number | null): number => (goal !== null ? Math.max(goal, Math.round(test * 0.92)) : Math.round(test * 0.95));
export function racePace(s: State, day: DayKey): number | null {
  const t = lastTest(s.tests, 'run1k', day);
  if (!t) return null;
  const aim = paceFrom(t.value, s.settings.runGoal);
  let last: { at: number; rpe?: number } | null = null;
  for (const e of s.log) if (e.kind === 'pace' && e.trial === undefined && e.day > t.day && e.day < day && (!last || e.at > last.at)) last = e;
  return last && (last.rpe ?? 0) >= 9 ? Math.round(aim * 1.03) : aim;
}

export type Sunday = { base: true } | { base: false; test: boolean; legs: number[]; rest: number; per1k: number | null; easy: number | null; why: string };
/** The jog of the book for the first three weeks; the 1 km test at the end of every block; the pieces in between. */
export function sundayRun(s: State, day: DayKey): Sunday {
  const b = blockAt(s, day), before = lastTest(s.tests, 'run1k', addDays(day, -1));
  if ((b.n === 1 && b.week < TEST_WEEK) || b.week === DELOAD_WEEK) return { base: true };
  const easy = before ? easyKmh(before.value) : null;
  if (b.week === TEST_WEEK || !before) {
    const aim = before ? Math.round(before.value * 0.97) : null;
    return { base: false, test: true, legs: [1000], rest: 0, per1k: aim, easy, why: before && aim ? `Săptămâna ${TEST_WEEK} din bloc: testul de 1 km. Ținta: ${clock(aim)}, cu 3% sub ultimul test, adică ${speedText(aim)} pe bandă.` : 'Primul test de 1 km: din timpul lui ies viteza bucăților și blocurile următoare.' };
  }
  const per1k = racePace(s, day) ?? before.value;
  const row = PACE_TABLE[Math.min(b.n - 2, PACE_TABLE.length - 1)]?.[b.week - 1] ?? { legs: rep(8, 100), rest: 60 };
  return { base: false, test: false, legs: row.legs, rest: row.rest, per1k, easy, why: `Fiecare bucată la ${speedText(per1k)} pe bandă, adică ${clock(per1k)} pe km. De la o săptămână la alta crește doar distanța, viteza rămâne.` };
}

/** Seconds for a piece at a pace per km. */
export const pieceSec = (per1k: number, metres: number): number => Math.round((per1k * metres) / 1000);
/** The speed for a pace, with one decimal, as a treadmill takes it. */
export const kmh = (per1k: number): number => Math.round(36000 / per1k) / 10;
/** "10,2 km/h". */
export const kmhText = (v: number): string => `${String(v).replace('.', ',')} km/h`;
export const speedText = (per1k: number): string => kmhText(kmh(per1k));
/** The walks of the warm-up and between the pieces. */
export const WALK_KMH = 5;
/** The easy running of the warm-up: about 70% of the speed of the last 1 km test, in half km/h steps, never under 6. */
export const easyKmh = (test: number): number => Math.max(6, Math.round(kmh(test) * 0.7 * 2) / 2);
/** "5:53 pe km (10,2 km/h)". */
export const paceText = (per1k: number): string => `${clock(per1k)} pe km (${speedText(per1k)})`;
/** "8 × 100 m la 10,2 km/h, fiecare în 35 s", "600 + 400 + 400 m la 10,2 km/h". */
export function legsDose(legs: number[], per1k: number | null): string {
  const [first] = legs;
  if (!per1k || first === undefined) return legsText(legs);
  const sec = pieceSec(per1k, first);
  return legs.every((m) => m === first) ? `${legsText(legs)} la ${speedText(per1k)}, fiecare în ${sec < 60 ? `${sec} s` : clock(sec)}` : `${legsText(legs)} la ${speedText(per1k)}`;
}
/** "8 × 100 m", "600 + 400 + 400 m". */
export function legsText(legs: number[]): string {
  const [first] = legs;
  if (first !== undefined && legs.every((x) => x === first)) return legs.length === 1 ? `${first} m` : `${legs.length} × ${first} m`;
  return `${legs.join(' + ')} m`;
}
