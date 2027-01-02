import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allowed, comboById, COMBOS, FOCUS, isKick, isPunch, LEARN, learnOrder, legStrike, levelFor, poolFor, reactCues, roundThemes, usesLegs, weekCombo, type CallOpts, type Level, type ThemeId } from './combos.ts';
import { ALL_EXERCISES, workoutById } from './exercises.ts';
import { principleOf, PRINCIPLES } from './mind.ts';
import { jumpsGate, kneeSore, nextRunStage, planFor, RUN_SEC, RUN_STEPS, runSegments } from './plan.ts';
import { earnedNext, targets, tooHard } from './progress.ts';
import { ROUTINES, routineSec } from './routines.ts';
import { dayState, fightRounds, habitState, streak } from './stats.ts';
import { fresh, parse, written } from './store.ts';
import { addDays, monday, weekday } from './time.ts';
import type { Entry, Rules, State } from './types.ts';

const MON = '2026-12-28';
const base = (change: (s: State) => void = () => {}): State => { const s = fresh(MON); s.born = MON; s.profile.weightKg = 110; change(s); return s; };
let n = 0;
const entry = (day: string, block: string, more: Partial<Entry> = {}): Entry => ({ id: `e${n++}`, day, at: n, block, kind: 'rounds', title: block, min: 10, ...more });

test('days and weeks', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(weekday(MON), 0);
  assert.equal(weekday('2027-01-03'), 6);
  assert.equal(monday('2027-01-03'), MON);
});

test('a kept state reads back the same, and a damaged one gives sensible values', () => {
  const s = base((x) => { x.log.push(entry(MON, 'mon-bag', { rounds: 5, rpe: 7, mode: 'bag' })); x.days[MON] = { sleep: 7.5, reps: 50 }; x.levels['pushups'] = 2; });
  const back = parse(written(s));
  assert.ok(back);
  assert.equal(back.log.length, 1);
  assert.equal(back.log[0]?.rpe, 7);
  assert.equal(back.days[MON]?.sleep, 7.5);
  assert.equal(back.levels['pushups'], 2);
  assert.equal(parse('{nope'), null);
  assert.equal(parse(JSON.stringify({ v: 2 })), null);
  const odd = parse(JSON.stringify({ v: 1, profile: { weightKg: 'a lot', rules: 'mma' }, settings: { rate: 9, restSec: 1 }, log: [{ id: 1 }, { id: 'x', day: MON, block: 'b', kind: 'dance' }] }));
  assert.ok(odd);
  assert.equal(odd.profile.weightKg, null);
  assert.equal(odd.profile.rules, 'k1');
  assert.equal(odd.settings.rate, 1.3);
  assert.equal(odd.settings.restSec, 15);
  assert.equal(odd.log.length, 0);
});

test('landings: unknown weight, 120 kg and a sore knee hold them; the settings decide over all', () => {
  assert.equal(jumpsGate(base((s) => { s.profile.weightKg = null; }), MON).ok, false);
  assert.equal(jumpsGate(base((s) => { s.profile.weightKg = 130; }), MON).ok, false);
  assert.equal(jumpsGate(base((s) => { s.profile.weightKg = 120; }), MON).ok, false);
  assert.equal(jumpsGate(base((s) => { s.profile.weightKg = 119.5; }), MON).ok, true);
  const sore = base((s) => { s.log.push(entry(addDays(MON, -3), 'sun-jog', { kind: 'run', knee: 6 })); });
  assert.equal(kneeSore(sore.log, MON), true);
  assert.equal(jumpsGate(sore, MON).ok, false);
  // the newest note decides: a quiet knee after a sore one opens them again
  sore.log.push(entry(addDays(MON, -1), 'thu-bag', { knee: 1 }));
  assert.equal(kneeSore(sore.log, MON), false);
  // seven days later the old note no longer counts
  assert.equal(kneeSore(base((s) => { s.log.push(entry(addDays(MON, -7), 'x', { knee: 8 })); }).log, MON), false);
  assert.equal(jumpsGate(base((s) => { s.profile.weightKg = 130; s.settings.jumps = 'on'; }), MON).ok, true);
  assert.equal(jumpsGate(base((s) => { s.settings.jumps = 'off'; }), MON).ok, false);
});

test('the week follows the book, with the swaps said', () => {
  const heavy = base((s) => { s.profile.weightKg = 130; });
  const thu = planFor(heavy, addDays(MON, 3));
  assert.equal(thu.blocks.length, 4);
  // Thursday: the rowing alone in the first session, the fight in the second
  assert.equal(thu.blocks[0]?.id, 'thu-row');
  assert.deepEqual(thu.blocks.map((b) => b.second === true), [false, true, true, true]);
  const rope = thu.blocks[1];
  assert.ok(rope && rope.kind === 'rounds');
  assert.equal(rope.mode, 'feet');
  assert.ok(rope.swap);
  assert.equal(planFor(base(), addDays(MON, 3)).blocks[1]?.title, 'Jump Rope');
  // no jog on Sunday: only the legs until the kilometre of the blocks
  const sun = planFor(heavy, addDays(MON, 6));
  assert.deepEqual(sun.blocks.map((b) => b.title), ['Lower Body 1']);
  // Tuesday and Friday run in zone 2 as the second session; Monday's speed is one too
  for (const [i, id] of [[0, 'mon-speed'], [1, 'tue-z2'], [4, 'fri-z2']] satisfies Array<[number, string]>) {
    const b = planFor(heavy, addDays(MON, i)).blocks.find((x) => x.id === id);
    assert.ok(b && b.second === true, id);
    assert.ok(planFor(heavy, addDays(MON, i)).blocks.filter((x) => x.id !== id).every((x) => !x.second), id);
  }
  assert.equal(planFor(heavy, addDays(MON, 1)).blocks.find((x) => x.id === 'tue-z2')?.title, 'Alergare (Zona 2)');
  assert.equal(planFor(heavy, addDays(MON, 1)).blocks[1]?.kind, 'ath');
  assert.equal(planFor(heavy, addDays(MON, 4)).blocks[1]?.title, 'Upper Body 2');
  assert.deepEqual([0, 2, 5].map((i) => planFor(heavy, addDays(MON, i)).blocks.at(-1)?.kind), ['cond', 'cond', 'cond']);
  assert.equal(planFor(heavy, MON).blocks[1]?.title, 'Max Test');
  assert.equal(planFor(heavy, addDays(MON, 5)).blocks[1]?.id, 'sat-doses');
  const ids = Array.from({ length: 7 }, (_, i) => planFor(heavy, addDays(MON, i)).blocks.map((b) => b.id)).flat();
  assert.equal(new Set(ids).size, ids.length);
});

test('the jog grows in steps of 20 minutes', () => {
  for (let i = 0; i < RUN_STEPS.length; i++) assert.equal(runSegments(i).reduce((t, x) => t + x.sec, 0), RUN_SEC);
  assert.deepEqual(runSegments(RUN_STEPS.length - 1), [{ kind: 'run', sec: RUN_SEC }]);
  assert.equal(runSegments(0)[0]?.kind, 'run');
  assert.equal(nextRunStage(2, 6, 1), 3);
  assert.equal(nextRunStage(2, 8, 1), 2);
  assert.equal(nextRunStage(2, 6, 5), 1);
  assert.equal(nextRunStage(0, 10, 0), 0);
  assert.equal(nextRunStage(RUN_STEPS.length - 1, 5, 0), RUN_STEPS.length - 1);
});

test('double progression: one more rep inside the range, the next variation at the top of it', () => {
  const push = workoutById('push').ex[0];
  assert.ok(push);
  assert.deepEqual(targets(push, 1, undefined), [6, 6, 6, 6, 6]);
  assert.deepEqual(targets(push, 1, { id: 'pushups', level: 1, sets: [8, 8, 7, 6, 5] }), [9, 9, 8, 7, 6]);
  assert.deepEqual(targets(push, 1, { id: 'pushups', level: 1, sets: [12, 12, 12, 12, 11] }), [12, 12, 12, 12, 12]);
  assert.deepEqual(targets(push, 2, { id: 'pushups', level: 1, sets: [12, 12, 12, 12, 12] }), [6, 6, 6, 6, 6]);
  assert.equal(earnedNext(push, { id: 'pushups', level: 1, sets: [12, 12, 12, 12, 12] }), true);
  assert.equal(earnedNext(push, { id: 'pushups', level: 1, sets: [12, 12, 12, 12] }), false);
  assert.equal(earnedNext(push, { id: 'pushups', level: 4, sets: [12, 12, 12, 12, 12] }), false);
  assert.equal(tooHard(push, { id: 'pushups', level: 2, sets: [4, 3, 3] }), true);
  assert.equal(tooHard(push, { id: 'pushups', level: 0, sets: [4, 3, 3] }), false);
  const hang = workoutById('pull').ex.find((e) => e.id === 'hang');
  assert.ok(hang);
  assert.deepEqual(targets(hang, 0, { id: 'hang', level: 0, sets: [25, 22, 20] }), [30, 27, 25]);
  for (const ex of ALL_EXERCISES) assert.equal(ex.vars.length, ex.how.length, ex.id);
});

test('combinations: rules, knees and levels decide what the caller uses', () => {
  assert.equal(new Set(COMBOS.map((c) => c.id)).size, COMBOS.length);
  for (const id of LEARN) assert.ok(COMBOS.some((c) => c.id === id), id);
  assert.equal(new Set(LEARN).size, LEARN.length);
  const knee = COMBOS.find((c) => c.id === 'kb-jab-knee'), low = COMBOS.find((c) => c.id === 'kb-123-low');
  assert.ok(knee && low);
  assert.equal(allowed(knee, 'lowkick'), false);
  assert.equal(allowed(low, 'lowkick'), true);
  assert.equal(allowed(low, 'fullcontact'), false);
  assert.ok(learnOrder('fullcontact').every((c) => !c.seq.some((x) => /Knee|Low Kick|Check|Clinch/.test(x))));
  assert.equal(weekCombo(0, 'k1')?.id, 'kb-teep');
  assert.equal(weekCombo(learnOrder('k1').length, 'k1')?.id, 'kb-teep');
  assert.equal(levelFor(0), 1);
  assert.equal(levelFor(30), 2);
  assert.equal(levelFor(90), 3);
  // every round of every block draws from at least two combinations, for every set of rules, level and knee
  const rules: Rules[] = ['k1', 'k1clinch', 'lowkick', 'fullcontact'];
  for (const r of rules) for (const level of [1, 2, 3] satisfies Level[]) for (const kicks of [true, false]) {
    const o = { rules: r, kicks, level };
    for (const [focus] of Object.entries(FOCUS)) {
      if (focus !== 'jab' && focus !== 'move' && focus !== 'slow' && focus !== 'combo' && focus !== 'power' && focus !== 'distance') continue;
      for (const theme of roundThemes(focus, 10, o)) {
        const pool = poolFor(theme, o);
        assert.ok(pool.length >= 2, `${r} L${level} kicks=${kicks} ${focus}/${theme}`);
        assert.ok(pool.every((c) => allowed(c, r) && c.level <= level && (kicks || !usesLegs(c))), `${r} L${level} ${theme}`);
      }
    }
  }
  assert.ok(reactCues('fullcontact', true).every((c) => !c.answer.some((x) => /Knee|Low Kick|Check/.test(x))));
  assert.ok(reactCues('k1', false).every((c) => !c.answer.some((x) => /Kick|Teep|Knee|Check/.test(x))));
});

test('combinations for 2 m: the ranking, the clinch, the bag-only chain, the kicks of full contact', () => {
  const ranks = new Set(COMBOS.flatMap((c) => (c.top ? [c.top.n] : [])));
  for (let i = 1; i <= 14; i++) assert.ok(ranks.has(i), `place ${i}`);
  assert.ok(COMBOS.every((c) => !c.top || (c.top.why !== '' && c.top.who !== '' && c.ref !== undefined)));
  // every combination but the three known basics is learned, once, and the top of the ranking comes first
  const known = new Set(['b-jab', 'b-double-jab', 'b-12']);
  assert.deepEqual([...LEARN].sort(), COMBOS.map((c) => c.id).filter((id) => !known.has(id)).sort());
  assert.equal(weekCombo(1, 'k1')?.id, 'kb-teep-jab');
  // nothing jumps, and every token is drawn as a strike or as a known move
  const moves = new Set(['Switch step', 'Step back', 'Pivot out', 'Fake teep', 'Clinch', 'Frame', 'Parry', 'Lean back', 'Read his step', 'Reset', 'Circle out', 'Cover', 'Feint']);
  for (const c of COMBOS) for (const s of c.seq) {
    assert.ok(!/jump|flying|superman|spinning/i.test(s), `${c.id}: ${s}`);
    assert.ok(isPunch(s) || legStrike(s) || moves.has(s), `${c.id}: ${s}`);
  }
  // a hold only where one knee from it is legal; free knees under both K-1 rules
  const clinch = comboById('kb-clinch-knee'), kneeUp = comboById('kb-lknee-low');
  assert.ok(clinch && kneeUp);
  assert.equal(allowed(clinch, 'k1'), false);
  assert.equal(allowed(clinch, 'k1clinch'), true);
  assert.equal(allowed(kneeUp, 'k1'), true);
  assert.equal(allowed(kneeUp, 'lowkick'), false);
  const held = (r: Rules) => reactCues(r, true).find((c) => c.id === 'clinch')?.answer ?? [];
  assert.ok(!held('k1').includes('Stand tall') && held('k1').includes('Frame'));
  assert.ok(held('k1clinch').includes('Rear Knee'));
  assert.deepEqual(reactCues('lowkick', true).find((c) => c.id === 'duck')?.answer, ['Rear Uppercut', 'Pivot out']);
  // the six-strike chain is bag work only
  const o: CallOpts = { rules: 'k1', kicks: true, level: 3 };
  assert.ok(poolFor('dutch', o, true).some((c) => c.id === 'kb-hoost-chain'));
  assert.ok(!poolFor('dutch', o, false).some((c) => c.id === 'kb-hoost-chain'));
  // full contact asks for six kicks a round: the kicking combinations get at least half of the draws
  for (const level of [1, 2, 3] satisfies Level[]) for (const theme of ['top', 'long', 'basics', 'counter', 'defense', 'power'] satisfies ThemeId[]) {
    const pool = poolFor(theme, { rules: 'fullcontact', kicks: true, level });
    const kicking = pool.filter((c) => c.seq.some(isKick)).length;
    if (kicking) assert.ok(kicking * 2 >= pool.length, `${theme} L${level}`);
  }
});

test('the week of the log: done days, streak, rounds, the daily routine', () => {
  const s = base();
  const all = (day: string) => planFor(s, day).blocks.forEach((b) => s.log.push(entry(day, b.id, { mode: 'bag', rounds: 5 })));
  all(addDays(MON, -2)); all(addDays(MON, -1));
  assert.equal(dayState(s, addDays(MON, -1)).full, true);
  s.born = addDays(MON, -10);
  assert.equal(streak(s, MON), 2);
  all(MON);
  assert.equal(streak(s, MON), 3);
  assert.equal(fightRounds(s.log), 50);
  s.habit.start = addDays(MON, -3);
  s.days[addDays(MON, -2)] = { reps: 50 }; s.days[addDays(MON, -1)] = { reps: 60 }; s.days[MON] = { reps: 20 };
  const h = habitState(s, MON);
  assert.equal(h.day, 4);
  assert.equal(h.run, 2);
  assert.equal(h.doneToday, false);
  assert.equal(h.next?.day, 7);
});

test('the nine principles come back every nine days; routines have their minutes', () => {
  assert.equal(PRINCIPLES.length, 9);
  assert.equal(principleOf(0).n, 1);
  assert.equal(principleOf(9).n, 1);
  assert.equal(principleOf(-1).n, 9);
  const push = ROUTINES.find((r) => r.id === 'stretch-push'), mob = ROUTINES.find((r) => r.id === 'mobility');
  assert.ok(push && mob);
  assert.ok(Math.abs(routineSec(push) - 900) <= 60, String(routineSec(push)));
  assert.ok(Math.abs(routineSec(mob) - 1800) <= 120, String(routineSec(mob)));
});
