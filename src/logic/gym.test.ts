import assert from 'node:assert/strict';
import { test } from 'node:test';
import { liftById } from '../data/lifts.ts';
import type { BookDay, BookPack, BookRow } from './book.ts';
import { buildFeed } from './feed.ts';
import { correctSet, suggestNext, type Prescription } from './lifting.ts';
import { ATH_PLANS, ATH_PROGRAM } from '../data/athletic.ts';
import { athDay, condPhases, lapSpread, lowerDay, partToolPhases } from './athletic.ts';
import { liftVariant, planFor, type Block } from './plan.ts';
import { liftDay } from './ppl.ts';
import { athleticSession, liftSession } from './session.ts';
import { fresh, parse, written } from './store.ts';
import { addDays } from './time.ts';
import type { Entry, State } from './types.ts';

const MON = '2027-01-04', TUE = addDays(MON, 1), SUN = addDays(MON, 6);
const row = (id: string, more: Partial<BookRow> = {}): BookRow => ({ ss: '', en: id, id, tech: '', wu: '1-2', ws: 3, reps: '6-8', early: '~7-8', last: '~8-9', rest: '2-3 min', s1: '', s1id: '', s2: '', s2id: '', time: '', ...more });
const day = (name: string, rows: BookRow[]): BookDay => ({ name, time: '45-60 min', rest: '0', rows });
const PACK: BookPack = {
  v: 1, built: 'test', checklists: [],
  programs: [{
    n: 20, split: 'ppl', level: 'all', goal: '', time: '45-60 min', days: [
      day('Push #1', [row('bench', { s1id: 'db_bench' }), row('dip', { s1id: 'machine_press', s2id: 'push_up' }), row('cable_lateral', { ss: '1', tech: 'MR' }), row('pressdown', { ss: '1' })]),
      day('Pull #1', [row('pull_up', { s1id: 'pulldown' }), row('cable_row')]),
      day('Legs #1', [row('hack_squat', { s1id: 'leg_press', s2id: 'goblet_squat' }), row('bulgarian', { s1id: 'leg_ext' }), row('standing_calf', { s1id: 'seated_calf' })]),
      day('Push #2', [row('incline_bench')]), day('Pull #2', [row('chin_up', { s1id: 'pulldown' })]), day('Legs #2', [row('back_squat', { s1id: 'leg_press' })]),
    ],
  }],
};
const base = (kg = 90): State => { const s = fresh(MON); s.born = MON; s.profile.weightKg = kg; return s; };
let n = 0;
const lifted = (d: string, bookDay: number, more: Partial<Entry> = {}): Entry => ({ id: `l${n++}`, day: d, at: n, block: 'tue-push', kind: 'lift', title: 'Push', min: 50, program: 20, bookDay, ...more });

test('the book decides; whatever does not suit the athlete goes to the substitution printed next to it, with the reason', () => {
  const light = liftDay(PACK, base(90), SUN, 'legs', 0, 20);
  assert.ok(light);
  assert.deepEqual(light.rows.map((x) => x.lift.id), ['leg_press', 'bulgarian', 'seated_calf'], 'no load on the back by default');
  assert.match(light.rows[0]?.swapped ?? '', /fără greutate pe spate/);
  const heavy = base(120);
  assert.deepEqual(liftDay(PACK, heavy, TUE, 'push', 0, 20)?.rows.map((x) => x.lift.id), ['bench', 'machine_press', 'cable_lateral', 'pressdown']);
  assert.equal(liftDay(PACK, heavy, addDays(MON, 4), 'pull', 0, 20)?.rows[0]?.lift.id, 'assisted_pull');
  heavy.log.push({ id: 'k', day: addDays(SUN, -1), at: 1, block: 'x', kind: 'rounds', title: 'x', min: 10, knee: 6 });
  assert.equal(liftDay(PACK, heavy, SUN, 'legs', 0, 20)?.rows[1]?.lift.id, 'leg_ext', 'a sore knee moves the split squat');
  heavy.settings.noAxial = false;
  assert.equal(liftDay(PACK, heavy, SUN, 'legs', 0, 20)?.rows[0]?.lift.id, 'hack_squat');
  heavy.swaps['20:2:0'] = 'goblet_squat';
  const picked = liftDay(PACK, heavy, SUN, 'legs', 0, 20)?.rows[0];
  assert.equal(picked?.lift.id, 'goblet_squat');
  assert.equal(picked?.byHand, true);
});

test('the timer goes back and forth inside a superset, with the printed rests', () => {
  const d = liftDay(PACK, base(), TUE, 'push', 0, 20);
  assert.ok(d);
  const b: Extract<Block, { kind: 'lift' }> = { id: 'tue-push', title: 'Push #1', dose: '', min: 50, book: '', kind: 'lift', split: 'push', variant: 0, program: 20 };
  const tags = liftSession(base(), TUE, b, d).phases.filter((p) => p.tag === 'lift').map((p) => p.title);
  const side = liftById('cable_lateral')?.name, down = liftById('pressdown')?.name;
  assert.deepEqual(tags.slice(6), [side, down, side, down, side, down]);
  assert.equal(d.rows[2]?.tech, 'myo');
  assert.deepEqual(d.rows[0]?.rx.rest, [120, 180]);
});

test('each kind of day alternates between its two variants, and a day trained keeps its own', () => {
  const s = base();
  assert.equal(liftVariant(s.log, TUE, 'push'), 0);
  s.log.push(lifted(TUE, 0));
  assert.equal(liftVariant(s.log, TUE, 'push'), 0);
  assert.equal(liftVariant(s.log, addDays(TUE, 7), 'push'), 1);
  assert.equal(liftVariant(s.log, addDays(TUE, 7), 'pull'), 0);
  s.log.push(lifted(addDays(TUE, 5), 3, { program: ATH_PROGRAM }));
  assert.equal(liftVariant(s.log, addDays(TUE, 7), 'push'), 1);
});

test('the athletic days: every exercise of the pictures is in the library, the pairs go back and forth, Lower takes turns', () => {
  for (const p of Object.values(ATH_PLANS)) assert.equal(athDay(p.id).rows.length, p.rows.length, p.id);
  assert.deepEqual(athDay('upper1').rows.map((x) => [x.pair, x.lift.id, x.repsText]).slice(0, 3), [['1a', 'bench', '5, 4, 3'], ['1b', 'medball_push', '5'], ['2a', 'pull_up', 'AMRAP']]);
  assert.equal(athDay('upper1').rows.at(-1)?.superset, '5');
  const lower = athDay('lower1');
  assert.deepEqual(lower.rows.slice(0, 2).map((x) => [x.lift.id, x.superset, x.rx.rest[0]]), [['hang_clean', '1', 30], ['broad_jump', '1', 120]]);
  assert.equal(lower.rows.find((x) => x.lift.id === 'ghd_raise')?.superset, '');
  assert.ok(lower.rows.every((x) => x.choices.length === 0 && !x.swapped));
  const s = base(130);
  const titles = athleticSession(s, SUN, 'sun-legs', 'lower1').phases.filter((p) => p.tag === 'lift').map((p) => p.title).slice(0, 4);
  assert.deepEqual(titles, ['Hang Clean', 'Broad Jump', 'Hang Clean', 'Broad Jump']);
  assert.equal(lowerDay(s.log, SUN), 'lower1');
  s.log.push(lifted(SUN, 2, { program: ATH_PROGRAM, block: 'sun-legs' }));
  assert.equal(lowerDay(s.log, SUN), 'lower1');
  assert.equal(lowerDay(s.log, addDays(SUN, 7)), 'lower2');
  assert.equal(planFor(s, addDays(SUN, 7)).blocks.find((b) => b.id === 'sun-legs')?.title, 'Lower Body 2');
  const box = planFor(s, SUN).blocks.find((b) => b.id === 'sun-legs');
  assert.ok(box && box.kind === 'ath' && box.swap?.includes('niciunul înlocuit'));
});

test('the running sessions: a 30 s cycle with its window, laps that wait for a tap, kilometres checked for evenness', () => {
  const s = base();
  const anaer = condPhases('anaerobic', s.log);
  const cycles = anaer.filter((p) => p.title === '100 m');
  assert.equal(cycles.length, 12);
  assert.ok(cycles.every((p) => p.sec === 30 && p.splits?.map((x) => x.at).join() === '14,17'));
  assert.deepEqual(anaer.filter((p) => p.tag === 'work' && /s tare/.test(p.title)).map((p) => p.sec), [30, 60, 90, 90, 60, 30]);
  assert.equal(anaer.filter((p) => p.tag === 'lap').length, 2);
  const km = partToolPhases('km4', s.log).filter((p) => p.tag === 'lap');
  assert.equal(km.length, 4);
  assert.ok(km.every((p) => p.sec === 0 && p.lap?.m === 1000 && !p.splits));
  s.log.push({ id: 'k', day: MON, at: 5, block: 'sat-aerob', kind: 'cond', title: 'Aerobic', min: 50, laps: [{ name: '1 km', m: 1000, sec: 400 }, { name: '1 km', m: 1000, sec: 410 }] });
  assert.equal(partToolPhases('km4', s.log).find((p) => p.tag === 'lap')?.splits?.[0]?.at, 203);
  const speed = condPhases('speed', s.log);
  assert.equal(speed.filter((p) => p.title === 'Sprint 20 m').length, 9);
  assert.equal(speed.filter((p) => p.title === 'Sprint 50 m').length, 5);
  assert.equal(speed.filter((p) => p.tag === 'lap').length, 5);
  assert.deepEqual(lapSpread([400, 404, 398, 402]), { gap: 6, even: true });
  assert.equal(lapSpread([380, 420])?.even, false);
  const back = parse(written(s));
  assert.deepEqual(back?.log[0]?.laps, s.log[0]?.laps);
});

test('double progression with the effort: more weight at the top of the range, less after a set past the target', () => {
  const bench = liftById('bench');
  assert.ok(bench);
  const rx: Prescription = { reps: [6, 8], earlyRpe: 7.5, lastRpe: 8.5, rest: [120, 180], warmups: 2 };
  assert.equal(suggestNext(bench, rx, undefined, 50).why, 'first');
  const top = suggestNext(bench, rx, [{ kg: 60, reps: 8, rpe: 8 }, { kg: 60, reps: 8, rpe: 8 }, { kg: 60, reps: 8, rpe: 8.5 }], 50);
  assert.deepEqual([top.kg, top.why], [62.5, 'top']);
  const hard = suggestNext(bench, rx, [{ kg: 60, reps: 7, rpe: 9 }, { kg: 60, reps: 6, rpe: 10 }], 50);
  assert.deepEqual([hard.kg, hard.why], [55, 'hard']);
  assert.equal(correctSet(bench, 60, 8, 7.5, 50), null);
  assert.equal(correctSet(bench, 60, 10, 7.5, 50)?.kg, 55);
  assert.equal(correctSet(bench, 60, 5, 7.5, 50)?.kg, 65);
});

test('a kept state carries the sets, the tests, the picks and the goal; NUTRIX gets the gym and the kilometre', () => {
  const s = base();
  s.log.push(lifted(TUE, 0, { lifts: [{ id: 'bench', row: 0, lo: 6, hi: 8, sets: [{ kg: 60, reps: 8, rpe: 8 }, { kg: 60, reps: 7 }] }] }));
  s.log.push({ id: 'p', day: MON, at: 9, block: 'mon-bw', kind: 'prep', title: 'Max Test', min: 16, prep: [{ test: 'pushups', reps: 20, target: 0 }], prepMode: 'test' });
  s.tests.push({ id: 't', day: MON, at: 9, test: 'pushups', value: 20, entry: 'p' });
  s.swaps['20:0:1'] = 'push_up';
  s.settings.runGoal = 300;
  const back = parse(written(s));
  assert.ok(back);
  assert.deepEqual(back.log[0]?.lifts, s.log[0]?.lifts);
  assert.equal(back.log[1]?.prepMode, 'test');
  assert.deepEqual(back.tests, s.tests);
  assert.deepEqual(back.swaps, { '20:0:1': 'push_up' });
  assert.equal(back.settings.runGoal, 300);
  const feed = buildFeed(s, addDays(MON, 2));
  assert.equal(feed.days[TUE]?.sessions.find((x) => x.id === 'tue-push')?.kind, 'workout');
  assert.equal(feed.days[MON]?.sessions.find((x) => x.id === 'mon-bw')?.kind, 'amrap');
  assert.equal(feed.days[SUN]?.sessions.some((x) => x.id === 'sun-jog'), false, 'no jog on Sunday any more');
  s.tests.push({ id: 'k', day: addDays(MON, 27), at: 10, test: 'run1k', value: 360 });
  const later = buildFeed(s, addDays(MON, 37));
  assert.match(later.days[addDays(MON, 41)]?.sessions.find((x) => x.id === 'sun-jog')?.name ?? '', /Intervals/);
});
