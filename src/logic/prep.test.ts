import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planFor } from './plan.ts';
import { blockAt, doses, easyKmh, kmh, legsDose, legsText, maxOf, mondayPrep, PACE_TABLE, paceFrom, pieceSec, racePace, speedText, sundayRun } from './prep.ts';
import { sessionFor } from './session.ts';
import { fresh } from './store.ts';
import { addDays } from './time.ts';
import type { Entry, State, TestId } from './types.ts';

const MON = '2027-01-04';
const base = (): State => { const s = fresh(MON); s.born = MON; s.profile.weightKg = 100; return s; };
let n = 0;
const tested = (s: State, day: string, test: TestId, value: number) => { s.tests.push({ id: `t${n++}`, day, at: n, test, value }); };
const logged = (day: string, more: Partial<Entry>): Entry => ({ id: `e${n++}`, day, at: n, block: 'x', kind: 'prep', title: 'x', min: 10, ...more });
const maxima = (s: State, day: string) => { tested(s, day, 'squats', 40); tested(s, day, 'situps', 30); tested(s, day, 'pushups', 20); tested(s, day, 'pullups', 5); };

test('blocks of four weeks from the Monday of the first week', () => {
  const s = base();
  assert.deepEqual(blockAt(s, MON), { n: 1, week: 1, from: MON, to: addDays(MON, 27) });
  assert.equal(blockAt(s, addDays(MON, 6)).week, 1);
  assert.equal(blockAt(s, addDays(MON, 7)).week, 2);
  assert.equal(blockAt(s, addDays(MON, 27)).week, 4);
  assert.deepEqual([blockAt(s, addDays(MON, 28)).n, blockAt(s, addDays(MON, 28)).week], [2, 1]);
  s.born = addDays(MON, 3);
  assert.equal(blockAt(s, addDays(MON, 7)).week, 2);
});

test('Monday: the first test, then the chain at a rising share of the maximum, the test again in week 4', () => {
  const s = base();
  assert.equal(mondayPrep(s, MON).test, true);
  maxima(s, MON);
  assert.equal(mondayPrep(s, MON).test, true, 'the day of the test stays a test');
  const w2 = mondayPrep(s, addDays(MON, 7));
  assert.ok(!w2.test);
  assert.deepEqual([w2.share, w2.pause], [0.7, 45]);
  assert.deepEqual(w2.moves.map((m) => m.reps), [28, 21, 14, 4]);
  assert.equal(mondayPrep(s, addDays(MON, 14)).test, false);
  assert.equal(mondayPrep(s, addDays(MON, 21)).test, true);
  tested(s, addDays(MON, 21), 'pushups', 30);
  const b2 = mondayPrep(s, addDays(MON, 28));
  assert.ok(!b2.test);
  assert.deepEqual([b2.share, b2.pause], [0.7, 60]);
  assert.equal(b2.moves.find((m) => m.test === 'pushups')?.reps, 21);
  const b3 = mondayPrep(s, addDays(MON, 63));
  assert.ok(!b3.test);
  assert.equal(b3.share, 0.85);
});

test('a set without pause past the test is the new maximum; pull-ups under three are slow lowerings', () => {
  const s = base();
  tested(s, MON, 'pushups', 20); tested(s, MON, 'pullups', 1);
  s.log.push(logged(addDays(MON, 7), { prep: [{ test: 'pushups', reps: 25, target: 14 }] }));
  assert.equal(maxOf(s, 'pushups', addDays(MON, 14)), 25);
  assert.equal(maxOf(s, 'pushups', addDays(MON, 6)), 20);
  const w3 = mondayPrep(s, addDays(MON, 14));
  assert.ok(!w3.test);
  assert.equal(w3.moves.find((m) => m.test === 'pullups')?.name, 'Negative Pull-ups');
  assert.equal(w3.moves.find((m) => m.test === 'pushups')?.reps, 20);
  assert.equal(w3.moves.find((m) => m.test === 'squats')?.reps, 15, 'no test yet: a safe start');
  const sat = doses(s, addDays(MON, 12));
  assert.equal(sat.find((d) => d.move.test === 'pushups')?.move.reps, 13);
  assert.equal(sat.find((d) => d.move.test === 'pullups')?.sets, 1);
});

test('the kilometre: the jog in block 1, the first test at its end, the pieces at one pace, the test in week 4', () => {
  const s = base();
  assert.deepEqual(sundayRun(s, addDays(MON, 6)), { base: true });
  assert.deepEqual(sundayRun(s, addDays(MON, 20)), { base: true });
  const first = sundayRun(s, addDays(MON, 27));
  assert.ok(!first.base && first.test);
  tested(s, addDays(MON, 27), 'run1k', 360);
  const w1 = sundayRun(s, addDays(MON, 34));
  assert.ok(!w1.base && !w1.test);
  assert.deepEqual(w1.legs, PACE_TABLE[0]?.[0]?.legs);
  assert.equal(w1.per1k, 342);
  s.settings.runGoal = 250;
  assert.equal(racePace(s, addDays(MON, 34)), 331, 'never more than 8% past the test');
  s.settings.runGoal = 340;
  assert.equal(racePace(s, addDays(MON, 34)), 340);
  s.settings.runGoal = null;
  s.log.push(logged(addDays(MON, 34), { kind: 'pace', rpe: 10, pace: 342, rounds: 8 }));
  assert.equal(racePace(s, addDays(MON, 41)), 352, 'pieces at the limit: 3% slower');
  const w4 = sundayRun(s, addDays(MON, 55));
  assert.ok(!w4.base && w4.test);
  assert.equal(w4.per1k, 349);
  assert.deepEqual(sundayRun(s, addDays(MON, 62 + 7 * 4)).base, false);
  assert.equal(pieceSec(300, 200), 60);
  assert.equal(paceFrom(300, null), 285);
  assert.equal(legsText([100, 100]), '2 × 100 m');
  assert.equal(legsText([600, 400, 400]), '600 + 400 + 400 m');
});

test('a sore knee moves the pieces to the bike, and NUTRIX reads them as intervals', () => {
  const s = base();
  tested(s, addDays(MON, 27), 'run1k', 360);
  s.log.push(logged(addDays(MON, 33), { kind: 'rounds', knee: 6 }));
  const b = planFor(s, addDays(MON, 34)).blocks[0];
  assert.ok(b && b.kind === 'pace' && b.bike);
  assert.match(b.title, /Interval/);
});

test('the timer: the test has two minutes and a count for each, pull-ups without a clock; the chain its pauses', () => {
  const s = base();
  const t = planFor(s, MON).blocks.find((x) => x.id === 'mon-bw');
  assert.ok(t && t.kind === 'prep');
  const test1 = sessionFor(s, MON, t);
  assert.equal(test1.prep, 'test');
  assert.equal(test1.phases.filter((p) => p.tag === 'score').length, 4);
  const works = test1.phases.filter((p) => p.tag === 'work');
  assert.equal(works.length, 3);
  assert.ok(works.every((p) => p.sec === 120 && p.quarters));
  maxima(s, MON);
  const chain = planFor(s, addDays(MON, 7)).blocks.find((x) => x.id === 'mon-bw');
  assert.ok(chain && chain.kind === 'prep');
  const c = sessionFor(s, addDays(MON, 7), chain);
  assert.deepEqual(c.phases.map((p) => p.tag), ['score', 'rest', 'score', 'rest', 'score', 'rest', 'score']);
  assert.ok(c.phases.filter((p) => p.tag === 'rest').every((p) => p.sec === 45));
  tested(s, addDays(MON, 27), 'run1k', 360);
  const run = planFor(s, addDays(MON, 34)).blocks[0];
  assert.ok(run && run.kind === 'pace');
  const r = sessionFor(s, addDays(MON, 34), run);
  assert.equal(r.phases.filter((p) => p.tag === 'work').length, 8);
  assert.ok(r.phases.filter((p) => p.tag === 'work').every((p) => p.sec === 34 && p.half));
  const trial = planFor(s, addDays(MON, 55)).blocks[0];
  assert.ok(trial && trial.kind === 'pace');
  assert.equal(sessionFor(s, addDays(MON, 55), trial).phases.filter((p) => p.tag === 'trial').length, 1);
});

test('every pace also comes as the speed to set on the treadmill, and the timer says it before each piece', () => {
  assert.equal(kmh(353), 10.2);
  assert.equal(speedText(353), '10,2 km/h');
  assert.equal(speedText(360), '10 km/h');
  assert.equal(easyKmh(372), 7);
  assert.equal(easyKmh(600), 6, 'never a jog slower than 6 km/h');
  assert.equal(legsDose([100, 100], 353), '2 × 100 m la 10,2 km/h, fiecare în 35 s');
  assert.equal(legsDose([600, 400, 400], 353), '600 + 400 + 400 m la 10,2 km/h');
  const s = base();
  tested(s, addDays(MON, 27), 'run1k', 372);
  const run = planFor(s, addDays(MON, 34)).blocks[0];
  assert.ok(run && run.kind === 'pace');
  assert.match(run.dose, /la 10,2 km\/h/);
  assert.match(run.swap ?? '', /7 km\/h/);
  const phases = sessionFor(s, addDays(MON, 34), run).phases;
  assert.ok(phases.filter((p) => p.tag === 'work').every((p) => p.sub.includes('10,2 km/h')));
  assert.equal(phases.filter((p) => p.pre === 'Crește viteza la 10,2').length, 8, 'before the first piece and in every walk between');
  assert.ok(phases.some((p) => p.tag === 'run' && p.sub.includes('7 km/h')));
  const trial = planFor(s, addDays(MON, 55)).blocks[0];
  assert.ok(trial && trial.kind === 'pace');
  assert.match(sessionFor(s, addDays(MON, 55), trial).phases.find((p) => p.tag === 'trial')?.sub ?? '', /ținta 10 km\/h/);
});
