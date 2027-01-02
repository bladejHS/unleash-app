import assert from 'node:assert/strict';
import { test } from 'node:test';
import { liftById } from '../data/lifts.ts';
import { GYM_PLANS } from '../data/system.ts';
import { CARDIO_TOOLS, cardioMin, cardioName, cardioPhases, MAX_GUESS } from './cardio.ts';
import { buildFeed } from './feed.ts';
import { backoffKg, suggestTop, type Prescription } from './lifting.ts';
import { planFor, type Block } from './plan.ts';
import { blockAt, SYSTEM_START } from './prep.ts';
import { nextRunStage, RUNWALK_SEC, runCap, runningOf, runWalk } from './runwalk.ts';
import { cardioSession, gymSession, sessionFor } from './session.ts';
import { fresh } from './store.ts';
import { gymDay, suggestRow, sysWeek, testsDue } from './system.ts';
import { addDays } from './time.ts';
import type { Entry, State, TestId } from './types.ts';

const MON = SYSTEM_START;
/** An athlete who started before the system, as the one using the app. */
const athlete = (kg = 130): State => { const s = fresh('2026-12-28'); s.born = '2026-12-28'; s.profile.weightKg = kg; return s; };
const blockStart = (n: number): string => addDays(MON, 35 * (n - 1));
let n = 0;
const knee = (day: string, v: number): Entry => ({ id: `k${n++}`, day, at: n, block: 'x', kind: 'rounds', title: 'x', min: 10, knee: v });
const testedBefore = (s: State): void => {
  for (const t of ['squats', 'situps', 'pushups', 'pullups', 'run1k'] satisfies TestId[]) s.tests.push({ id: `t${n++}`, day: addDays(MON, -10), at: n, test: t, value: 10 });
};
const kinds = (s: State, day: string, kind: Block['kind']): Block[] => planFor(s, day).blocks.filter((b) => b.kind === kind);

test('the system starts on Monday 4 January, as block 1; the days before keep the old plan', () => {
  const s = athlete();
  assert.equal(kinds(s, addDays(MON, -7), 'gym').length, 0);
  assert.equal(kinds(s, MON, 'gym').length, 1);
  assert.deepEqual([blockAt(s, MON).n, blockAt(s, MON).week], [1, 1]);
  assert.deepEqual([sysWeek(s, '2027-01-02').n, sysWeek(s, '2027-01-02').week], [1, 1], 'before the start it is seen as it begins');
  const deload = sysWeek(s, addDays(MON, 28));
  assert.deepEqual([deload.week, deload.deload], [5, true]);
  assert.deepEqual([2, 3, 4, 5, 6].map((b) => sysWeek(s, blockStart(b)).emphasis), ['strength', 'aerobic', 'power', 'fight', 'base']);
  assert.equal(sysWeek(s, blockStart(6)).lap, 2);
});

test('the week: four days of gym in the first session, the engine and the fight in the second', () => {
  const s = athlete();
  const titles = Array.from({ length: 7 }, (_, i) => planFor(s, addDays(MON, i)).title);
  assert.deepEqual(titles, ['Lower A & Technique', 'Run/Walk & Mobility', 'Upper A & VO2max', 'Tests & Zone 2', 'Lower B & Fight Pace', 'Upper B & Zone 2', '1 km Test & Rest'], 'no tests in the five weeks before: block 1 opens with them');
  const gyms = Array.from({ length: 7 }, (_, i) => kinds(s, addDays(MON, i), 'gym')).flat();
  assert.deepEqual(gyms.map((b) => (b.kind === 'gym' ? b.day : '')), ['lowerA', 'upperA', 'lowerB', 'upperB']);
  assert.ok(gyms.every((b) => !b.second));
  const bag = planFor(s, addDays(MON, 4)).blocks.find((b) => b.id === 'fri-bag');
  assert.ok(bag?.kind === 'rounds' && bag.second === true && bag.pace === 'fast' && bag.bursts === 2);
  testedBefore(s);
  assert.equal(planFor(s, addDays(MON, 3)).title, 'Engine & Knees');
  assert.equal(planFor(s, addDays(MON, 6)).title, 'Active Rest');
  assert.deepEqual(testsDue(s, addDays(MON, 28)), { reps: true, km: true }, 'every fifth week tests');
  assert.equal(planFor(s, addDays(MON, 29)).title, 'Talk Test & Mobility');
});

test('the blocks move the main lifts: triples for strength, two sets held in the aerobic and fight blocks, doubles and throws for power', () => {
  const s = athlete();
  s.settings.noAxial = false;
  const first = gymDay(s, MON, 'lowerA');
  assert.deepEqual(first.rows.slice(0, 2).map((x) => [x.pair, x.lift.id]), [['1a', 'trap_bar'], ['1b', 'pallof']]);
  assert.deepEqual([first.rows[0]?.sets, first.rows[0]?.rx.reps, first.rows[0]?.rx.earlyRpe, first.rows[0]?.backoff], [3, [4, 6], 7, 0.05]);
  const strength = gymDay(s, blockStart(2), 'lowerA');
  assert.deepEqual([strength.rows[0]?.sets, strength.rows[0]?.rx.reps, strength.rows[0]?.backoff], [4, [3, 5], 0.06]);
  assert.equal(strength.rows.find((x) => x.pair === '2a')?.lift.id, 'hack_squat');
  const aerobic = gymDay(s, blockStart(3), 'lowerA');
  assert.deepEqual([aerobic.rows[0]?.sets, aerobic.rows[0]?.hold], [2, 'keep']);
  assert.equal(aerobic.rows.find((x) => x.pair === '2a')?.lift.id, 'leg_press', 'the aerobic block takes the variant');
  const power = gymDay(s, blockStart(4), 'lowerA');
  assert.deepEqual([power.rows[0]?.rx.reps, power.rows[0]?.backoff, power.rows[1]?.lift.id, power.rows[1]?.rx.earlyRpe], [[2, 2], 0, 'mb_scoop', 0]);
  assert.equal(gymDay(s, blockStart(4), 'upperA').rows.find((x) => x.pair === '1a')?.lift.id, 'push_press');
  assert.ok(planFor(s, blockStart(5)).blocks.some((b) => b.id === 'mon-sit'));
  assert.ok(planFor(s, blockStart(10)).blocks.some((b) => b.id === 'mon-ladder'), 'the second lap climbs the ladder');
  s.settings.noAxial = true;
  const moved = gymDay(s, blockStart(2), 'lowerA').rows.find((x) => x.pair === '2a');
  assert.equal(moved?.lift.id, 'leg_press');
  assert.match(moved?.swapped ?? '', /Setări/);
  assert.equal(gymDay(athlete(95), MON, 'upperA').rows.find((x) => x.pair === '1b')?.lift.id, 'pull_up', 'under 100 kg, the free pull-up');
});

test('the deload: half the sets of the peak week, the same weights, three in reserve, no failure', () => {
  const s = athlete(), d = addDays(MON, 28);
  const peak = gymDay(s, addDays(MON, 21), 'lowerA').rows, deload = gymDay(s, d, 'lowerA').rows;
  assert.deepEqual(deload.map((x) => x.sets), peak.map((x) => Math.max(1, Math.ceil(x.sets / 2))));
  assert.ok(deload.every((x) => x.rx.earlyRpe === 0 || (x.rx.earlyRpe === 7 && x.hold === 'deload')));
  const upperB = gymDay(s, addDays(MON, 26), 'upperB').rows.find((x) => x.pair === '1a');
  assert.equal(upperB?.rx.lastRpe, 10, 'failure once, in the peak week');
  assert.equal(gymDay(s, addDays(d, 5), 'upperB').rows.find((x) => x.pair === '1a')?.rx.lastRpe, 7);
});

test('the top set: from the estimated maximum of the last one, at most 7.5% over it; the back-offs a share lighter', () => {
  const trap = liftById('trap_bar');
  assert.ok(trap);
  const rx: Prescription = { reps: [4, 6], earlyRpe: 7, lastRpe: 7, rest: [60, 90], warmups: 3 };
  assert.equal(suggestTop(trap, rx, [{ kg: 100, reps: 6, rpe: 7 }], 30).kg, 102.5);
  assert.equal(suggestTop(trap, rx, [{ kg: 100, reps: 12, rpe: 7 }], 30).kg, 107.5);
  assert.equal(backoffKg(trap, 102.5, 0.05), 97.5);
  assert.equal(backoffKg(trap, 102.5, 0), 102.5);
  const s = athlete(), top = gymDay(s, MON, 'lowerA').rows[0], held = gymDay(s, addDays(MON, 28), 'lowerA').rows[0];
  assert.ok(top && held);
  assert.equal(suggestRow(top, [{ kg: 100, reps: 6, rpe: 7 }], 30).kg, 102.5);
  assert.equal(suggestRow(held, [{ kg: 100, reps: 6, rpe: 7 }], 30).kg, 100);
});

test('the knee decides: yellow adds wall sits, red swaps what loads it and moves the run to the bike', () => {
  const walls = (s: State, day: string): number => gymSession(s, day, 'x', 'lowerA', 0, 60).phases.filter((p) => p.title === 'Wall Sit').length;
  const green = athlete(), yellow = athlete(), red = athlete();
  yellow.log.push(knee(MON, 3));
  red.log.push(knee(MON, 5));
  assert.deepEqual([walls(green, MON), walls(yellow, MON), walls(red, MON)], [0, 3, 4]);
  assert.equal(gymSession(red, MON, 'x', 'upperA', 0, 55).phases.filter((p) => p.title === 'Wall Sit').length, 0);
  const tue = addDays(MON, 1);
  assert.equal(planFor(green, tue).blocks[0]?.kind, 'run');
  const moved = planFor(red, tue).blocks[0];
  assert.ok(moved?.kind === 'cardio' && moved.spec.id === 'z2');
  const lowerB = gymDay(red, addDays(MON, 4), 'lowerB').rows;
  assert.equal(lowerB.find((x) => x.pair === '2a')?.lift.id, 'hip_thrust');
  assert.equal(lowerB.find((x) => x.pair === '3a')?.lift.id, 'lying_curl');
  red.settings.noAxial = false;
  const hack = gymDay(red, MON, 'lowerA').rows.find((x) => x.pair === '2a');
  assert.equal(hack?.lift.id, 'leg_press');
  assert.match(hack?.note ?? '', /Picioarele sus/);
  const power = athlete();
  assert.ok(planFor(power, blockStart(4)).blocks.some((b) => b.id === 'mon-hills'), 'hills after seven quiet days');
  power.log.push(knee(addDays(blockStart(4), -2), 3));
  assert.ok(planFor(power, blockStart(4)).blocks.some((b) => b.id === 'mon-alactic'), 'a yellow knee keeps the sprints on the bike');
});

test('run/walk: the running stops at 10% over the longest run of the last 30 days; the step climbs only when run whole', () => {
  const cut = runWalk(3, 480);
  assert.equal(cut.segs.reduce((t, x) => t + x.sec, 0), RUNWALK_SEC);
  assert.deepEqual([cut.ran, runningOf(cut.segs), cut.capped], [480, 480, true]);
  const whole = runWalk(0, 480);
  assert.deepEqual([whole.ran, whole.capped], [480, false]);
  const s = athlete();
  assert.equal(runCap(s.log, MON), 480);
  s.log.push({ id: 'r', day: addDays(MON, -3), at: 1, block: 'tue-run', kind: 'run', title: 'Run', min: 34, runSec: 900 });
  assert.equal(runCap(s.log, MON), 990);
  assert.deepEqual([nextRunStage(3, 6, 1, true), nextRunStage(3, 6, 1), nextRunStage(3, 9, 1)], [3, 4, 2]);
  const run = planFor(athlete(), addDays(MON, 1)).blocks[0];
  assert.ok(run);
  const played = sessionFor(athlete(), addDays(MON, 1), run);
  assert.deepEqual([played.runSec, played.capped], [480, false]);
  const walks = played.phases.filter((p) => p.tag === 'walk');
  assert.deepEqual([walks[0]?.sec, walks.at(-1)?.sec], [300, 300], 'five minutes of walking before and after');
});

test('the engine: the pulse said when it is known, the talk checked in zone 2, themes for the shadow, minutes that add up', () => {
  const vo2 = cardioPhases({ id: 'vo2', machine: 'bike', reps: 4, work: 240, rest: 180, up: false }, { z2: null, max: 190 });
  assert.ok(vo2.some((p) => (p.cue ?? '').includes('171–181 bpm')));
  const z2 = cardioPhases({ id: 'z2', machine: 'row', min: 30 }, { z2: 135, max: null });
  assert.deepEqual(z2.flatMap((p) => p.splits ?? []).map((x) => x.say), ['10 minute. Pulsul sub 135?', '20 minute. Pulsul sub 135?']);
  const circuit = cardioSession(athlete(), MON, 'x', 'Fighter Aerobic Circuit', { id: 'circuit', rounds: 3 }, 30);
  const shadow = circuit.phases.filter((p) => p.calls === 'combo');
  assert.ok(shadow.length > 0 && shadow.every((p) => p.theme !== undefined));
  for (const c of CARDIO_TOOLS) assert.ok(cardioMin(c) > 0 && /\S/.test(cardioName(c)), cardioName(c));
  const bag = planFor(athlete(), addDays(MON, 4)).blocks.find((b) => b.id === 'fri-bag');
  assert.ok(bag);
  const round = sessionFor(athlete(), addDays(MON, 4), bag).phases.find((p) => p.tag === 'work');
  assert.deepEqual(round?.splits?.map((x) => [x.at, x.say]), [[53, 'Rafală! 15 secunde'], [68, 'Revii'], [113, 'Rafală! 15 secunde'], [128, 'Revii']]);
  const breath = planFor(athlete(), MON).blocks.find((b) => b.kind === 'breath');
  assert.ok(breath);
  assert.equal(sessionFor(athlete(), MON, breath).phases.filter((p) => p.tag === 'breath').length, 3, 'five minutes: three sets');
});

test('NUTRIX reads the system: the gym as a workout, the intervals by their names, zone 2 as an easy run', () => {
  const feed = buildFeed(athlete(), MON);
  const wed = feed.days[addDays(MON, 2)]?.sessions ?? [], sat = feed.days[addDays(MON, 5)]?.sessions ?? [];
  assert.equal(wed.find((x) => x.id === 'wed-gym')?.kind, 'workout');
  assert.match(wed.find((x) => x.id === 'wed-vo2')?.name ?? '', /interval/i);
  const z2 = sat.find((x) => x.id === 'sat-z2');
  assert.equal(z2?.kind, 'run');
  assert.doesNotMatch(`${z2?.id ?? ''} ${z2?.name ?? ''}`, /threshold|-thr\b|interval|tempo|walk|bike/i);
  const tue = feed.days[addDays(MON, 1)]?.sessions.find((x) => x.id === 'tue-run');
  assert.deepEqual([tue?.kind, tue?.name], ['run', 'Easy Jog']);
});

test('every piece of a conditioning session says the pulse to stay in, under the maximum', () => {
  for (const h of [{ z2: null, max: null }, { z2: 140, max: 188 }]) {
    for (const c of CARDIO_TOOLS) {
      for (const p of cardioPhases(c, h)) {
        if (p.tag === 'ready') continue;
        assert.ok(p.hr, `${cardioName(c)}: ${p.title}`);
        const [lo, hi] = p.hr;
        assert.ok(lo < hi && hi <= (h.max ?? MAX_GUESS), `${cardioName(c)}: ${p.title} ${lo}–${hi}`);
      }
    }
  }
  assert.deepEqual(cardioPhases({ id: 'z2', machine: 'row', min: 30 }, { z2: 140, max: 188 }).find((p) => p.title === 'Zona 2')?.hr, [128, 140]);
});

test('the chest machines of Upper A and Upper B', () => {
  const ids = (d: 'upperA' | 'upperB'): string[] => GYM_PLANS[d].rows.map((r) => r.id);
  assert.ok(ids('upperA').includes('hammer_press') && !ids('upperA').includes('db_bench'));
  assert.ok(ids('upperB').includes('decline_press') && !ids('upperB').includes('machine_press'));
});
