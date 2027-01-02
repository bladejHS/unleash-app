/* What a block or a tool becomes on the timer: a list of phases, each with its seconds, its words and its sounds. The
   player only walks through them. */
import { athDay, athHalfMin, athWarm, condPhases } from './athletic.ts';
import { ATH_PLANS, type AthDay } from '../data/athletic.ts';
import { GYM_PLANS, LOWER_WARM, UPPER_WARM, type GymDay } from '../data/system.ts';
import { cardioPhases, pulseOf, sprintPhases, type CardioSpec } from './cardio.ts';
import { comboById, levelFor, reactCues, roundThemes, THEMES, themeFor, weekCombo, type CallOpts, type ThemeId } from './combos.ts';
import { workoutById, type WorkoutId } from './exercises.ts';
import { kneeLight } from './knee.ts';
import { jumpsGate, kneeSore, runSegments, runStageOf, WARM_SEC, weekIndex, type Block, type Mode } from './plan.ts';
import type { LiftDay, LiftPlan } from './ppl.ts';
import { doses, isDeload, kmh, kmhText, lastTest, mondayPrep, pieceSec, REP_TESTS, speedText, TEST_NAMES, TEST_SEC, WALK_KMH, type PrepMove } from './prep.ts';
import { lastLog, levelOf, targets } from './progress.ts';
import { routineById, type RoutineId } from './routines.ts';
import { RUN_EDGE, runCap, runSplit, runWalk, type RunWalk } from './runwalk.ts';
import { fightRounds } from './stats.ts';
import { gymDay } from './system.ts';
import { spoken, type DayKey } from './time.ts';
import type { EntryKind, Split, State, TestId } from './types.ts';

export type Tag = 'ready' | 'work' | 'rest' | 'run' | 'walk' | 'cold' | 'warm' | 'medit' | 'breath' | 'move' | 'set' | 'hold' | 'count' | 'lift' | 'score' | 'trial' | 'lap';
export type Calls = 'combo' | 'only' | 'react' | 'feet' | 'rope';

export interface SetInfo { id: string; set: number; of: number; target: number; level: number; time: boolean; perSide: boolean }
/** A working set with weights: the row of the book's table and the set of it. */
export interface LiftInfo { row: number; set: number; of: number; last: boolean }
export interface Phase {
  tag: Tag;
  /** Seconds; 0 = until the athlete taps. */
  sec: number;
  title: string;
  sub: string;
  cue?: string;
  /** Said when the phase starts. */
  say?: string;
  lang?: 'en' | 'ro';
  calls?: Calls;
  theme?: ThemeId;
  /** "Switch sides" at half time. */
  sides?: boolean;
  /** The clapper at ten seconds left. */
  clap?: boolean;
  /** A bell when it starts and when it ends. */
  bell?: boolean;
  set?: SetInfo;
  lift?: LiftInfo;
  /** Reps work: what this exercise aims at; `max`: a test, kept as the new maximum. */
  score?: { test: TestId; target: number; max: boolean };
  /** A beep and a word at every quarter of a two-minute test. */
  quarters?: boolean;
  /** A beep and "jumătate" half way through a piece of the kilometre. */
  half?: boolean;
  /** Said five seconds before the end: on a treadmill, the speed of the next piece, while the belt speeds up. */
  pre?: string;
  /** The last round: the picture of the end is shown. */
  last?: boolean;
  /** Words said at these seconds: the window of a sprint, the steps of a progressive 400 m. */
  splits?: Array<{ at: number; say: string }>;
  /** A stopwatch that starts by itself and stops at a tap: the piece's name and metres (0 for the cones). */
  lap?: { name: string; m: number };
  /** The pulse to stay in, low and high, in beats per minute. */
  hr?: [number, number];
}

export interface Session {
  /** The plan block (e.g. 'mon-bag') or 'tool-…'. */
  key: string;
  kind: EntryKind;
  title: string;
  mode?: Mode;
  phases: Phase[];
  /** What the combinations are drawn from. */
  opts: CallOpts;
  pace: 'calm' | 'normal' | 'fast';
  only?: string;
  /** Asked at the end. */
  rpe: boolean;
  knee: boolean;
  workout?: WorkoutId;
  /** Reps work: 'chain', 'doses' or 'test'. */
  prep?: 'test' | 'chain' | 'doses';
  /** The kilometre: the pace of the pieces, s per km, and whether it is the test. */
  per1k?: number | null;
  trial?: boolean;
  /** A lifting day of the book, with its exercises as chosen today. */
  lift?: LiftDay;
  split?: Split;
  stage?: number;
  /** A run/walk: the seconds of running it holds, and whether the ceiling cut its step short. */
  runSec?: number;
  capped?: boolean;
  /** Minutes it should take. */
  min: number;
}

export type ToolId = 'shadow' | 'bag' | 'react' | 'feet' | 'rope' | 'timer' | 'drill' | 'breath' | 'medit' | 'visual' | 'shower' | 'neck' | 'cooldown' | 'mobility' | 'count';
export interface ToolSetup { tool: ToolId; rounds: number; work: number; rest: number; theme: ThemeId | 'mix'; combo?: string }

export const MIX: ThemeId[] = ['top', 'long', 'dutch', 'kicks', 'counter', 'defense', 'knees', 'power'];
const READY = 10;

export function callOpts(s: State, day: DayKey): CallOpts {
  return { rules: s.profile.rules, kicks: !kneeSore(s.log, day), level: levelFor(fightRounds(s.log)), week: weekCombo(weekIndex(s.learnStart, day), s.profile.rules) };
}
const ready = (sub: string, cue?: string, sec = READY): Phase => ({ tag: 'ready', sec, title: 'Pregătește-te', sub, ...(cue ? { cue } : {}) });
const total = (phases: Phase[]) => Math.round(phases.reduce((t, p) => t + p.sec, 0) / 60);

const MODE_TEXT: Record<Mode, { sub: string; cue: string }> = {
  shadow: { sub: 'Shadow', cue: '' },
  bag: { sub: 'Sac', cue: '' },
  feet: { sub: 'Joc de picioare', cue: 'Pe sol, fără sărituri. Garda sus și bărbia jos tot timpul.' },
  rope: { sub: 'Coardă', cue: 'Pe vârfuri, sărituri mici, încheieturile rotesc coarda.' },
  react: { sub: 'Reacție', cue: 'Garda sus. Aștepți atacul, răspunzi imediat și revii în gardă.' },
  free: { sub: 'Runda', cue: 'Doar timpul: clopoțel la început și la sfârșit, toaca la 10 secunde.' },
};

/** Where the bursts of a fight-pace round start: spread through it, none in the first or the last seconds. */
const burstSplits = (work: number, bursts: number): Array<{ at: number; say: string }> =>
  Array.from({ length: bursts }, (_, k) => Math.round((work * (k + 1)) / (bursts + 1)) - 7).flatMap((at) => [{ at, say: 'Rafală! 15 secunde' }, { at: at + 15, say: 'Revii' }]);

/** Rounds with a bell, a clapper and, for shadow and bag, the caller; `bursts`: 15 seconds all out, a few times a round. */
function roundPhases(n: number, work: number, rest: number, mode: Mode, themes: ThemeId[], bursts = 0): Phase[] {
  const calls: Calls | undefined = mode === 'shadow' || mode === 'bag' ? 'combo' : mode === 'react' ? 'react' : mode === 'feet' ? 'feet' : mode === 'rope' ? 'rope' : undefined;
  const text = (i: number) => {
    const theme = themes[i];
    if (calls === 'combo' && theme) return { sub: THEMES[theme].name, cue: THEMES[theme].cue };
    return MODE_TEXT[mode];
  };
  const out: Phase[] = [ready(text(0).sub, mode === 'shadow' || mode === 'bag' ? `${MODE_TEXT[mode].sub}, ${n} × ${spoken(work)}.` : MODE_TEXT[mode].cue)];
  for (let i = 0; i < n; i++) {
    const t = text(i), theme = themes[i];
    out.push({ tag: 'work', sec: work, title: `Runda ${i + 1}/${n}`, sub: t.sub, ...(t.cue ? { cue: t.cue } : {}), ...(calls ? { calls } : {}), ...(theme ? { theme } : {}), clap: work >= 60, bell: true, ...(bursts > 0 ? { splits: burstSplits(work, bursts) } : {}), ...(i === n - 1 ? { last: true } : {}) });
    if (i < n - 1) { const next = text(i + 1); out.push({ tag: 'rest', sec: rest, title: 'Pauză', sub: `Urmează: ${next.sub}`, ...(next.cue ? { cue: next.cue } : {}) }); }
  }
  return out;
}

function workoutPhases(s: State, id: WorkoutId): Phase[] {
  const w = workoutById(id), out: Phase[] = [];
  w.ex.forEach((ex, xi) => {
    const level = levelOf(s, ex), t = targets(ex, level, lastLog(s.log, ex.id)), name = ex.vars[level] ?? ex.name;
    for (let k = 0; k < ex.sets; k++) {
      out.push({
        tag: ex.type === 'time' ? 'hold' : 'set', sec: 0, title: name, sub: `Seria ${k + 1} din ${ex.sets}`, cue: ex.how[level] ?? '',
        set: { id: ex.id, set: k, of: ex.sets, target: t[k] ?? ex.lo, level, time: ex.type === 'time', perSide: ex.perSide === true },
      });
      const lastOfAll = xi === w.ex.length - 1 && k === ex.sets - 1;
      if (lastOfAll) continue;
      const nextEx = k < ex.sets - 1 ? ex : w.ex[xi + 1];
      const nextName = nextEx ? nextEx.vars[levelOf(s, nextEx)] ?? nextEx.name : '';
      out.push({ tag: 'rest', sec: ex.rest, title: 'Pauză', sub: k < ex.sets - 1 ? `Urmează seria ${k + 2}: ${nextName}` : `Urmează: ${nextName}` });
    }
  });
  return out;
}
/** The phases of a workout again, after a change of variation: same count, new names and targets. */
export const rebuildWorkout = (s: State, id: WorkoutId): Phase[] => workoutPhases(s, id);

/** A lifting day set by set. A superset goes back and forth between its two exercises; the rests are the printed ones,
 *  their lower end (the +30 s of the rest screen gives the rest). */
function liftPhases(d: LiftDay): Phase[] {
  const groups: LiftPlan[][] = [];
  for (const x of d.rows) {
    const prev = groups[groups.length - 1];
    if (x.superset && prev?.[0]?.superset === x.superset) prev.push(x); else groups.push([x]);
  }
  const out: Phase[] = [];
  groups.forEach((g, gi) => {
    const most = Math.max(...g.map((x) => x.sets));
    for (let k = 0; k < most; k++) {
      const here = g.filter((x) => k < x.sets), later = g.filter((x) => k + 1 < x.sets);
      here.forEach((x, xi) => {
        out.push({ tag: 'lift', sec: 0, title: x.lift.name, sub: `Seria ${k + 1} din ${x.sets}${g.length > 1 ? ' · superset' : ''}`, lift: { row: x.row, set: k, of: x.sets, last: k === x.sets - 1 } });
        const inRound = here[xi + 1], nextRound = later[0], nextGroup = groups[gi + 1]?.[0];
        const next = inRound ?? nextRound ?? nextGroup;
        if (!next) return;
        const set = inRound ? k : nextRound ? k + 1 : 0;
        out.push({ tag: 'rest', sec: x.rx.rest[0], title: 'Pauză', sub: `Urmează: ${next.lift.name}, seria ${set + 1} din ${next.sets}` });
      });
    }
  });
  return out;
}
export const rebuildLift = (d: LiftDay): Phase[] => liftPhases(d);

/** A lifting block with the book open. */
export function liftSession(s: State, day: DayKey, b: Extract<Block, { kind: 'lift' }>, d: LiftDay): Session {
  return { key: b.id, kind: 'lift', title: b.title, opts: callOpts(s, day), pace: s.settings.pace, min: b.min, phases: liftPhases(d), lift: d, split: b.split, rpe: true, knee: b.split === 'legs' };
}

/** A day of the athletic program: its warm-up, then the lifting player. */
export function athleticSession(s: State, day: DayKey, key: string, id: AthDay, half = false): Session {
  const p = ATH_PLANS[id], d = athDay(id, half);
  return { key, kind: 'lift', title: p.title, opts: callOpts(s, day), pace: s.settings.pace, min: half ? athHalfMin(p.min) : p.min, phases: [ready(p.warm[0]?.name ?? '', 'Încălzirea, apoi exercițiile în perechi: 1a, apoi 1b, și tot așa.', 5), ...athWarm(id), ...liftPhases(d)], lift: d, rpe: true, knee: id === 'lower1' || id === 'lower2' };
}

/** Four wall sits before the legs on a red knee, three on a yellow one: the isometric calms the tendon before the load. */
function wallSits(n: number): Phase[] {
  const out: Phase[] = [];
  for (let k = 0; k < n; k++) {
    out.push({ tag: 'move', sec: 40, title: 'Wall Sit', sub: `${k + 1} din ${n} · înainte de picioare`, cue: 'Spatele pe perete, genunchii la 60–90°, cât durerea rămâne sub 3 din 10. Calmează genunchiul înainte de greutăți.', say: 'Wall sit', lang: 'en' });
    if (k < n - 1) out.push({ tag: 'rest', sec: 30, title: 'Pauză', sub: `Urmează: Wall Sit ${k + 2} din ${n}` });
  }
  return out;
}

/** A lifting day of the system: the warm-up, the wall sits the knee asks for, the bike sprints, then the pairs. */
export function gymSession(s: State, day: DayKey, key: string, id: GymDay, lead: number, min: number): Session {
  const p = GYM_PLANS[id], d = gymDay(s, day, id), light = kneeLight(s.log, day);
  const warm = (p.lower ? LOWER_WARM : UPPER_WARM).map((w, i, all): Phase => ({ tag: 'move', sec: w.sec, title: w.name, sub: `Încălzirea · ${i + 1} din ${all.length}`, cue: w.cue, say: w.name, lang: 'en' }));
  const knee = p.lower && light !== 'green' ? wallSits(light === 'red' ? 4 : 3) : [];
  const phases = [ready(warm[0]?.title ?? '', 'Încălzirea, apoi exercițiile în perechi: 1a, apoi 1b, și tot așa.', 5), ...warm, ...knee, ...(lead > 0 ? sprintPhases(lead, { z2: s.settings.z2Hr, max: s.settings.hrMax }) : []), ...liftPhases(d)];
  return { key, kind: 'lift', title: p.title, opts: callOpts(s, day), pace: s.settings.pace, min, phases, lift: d, rpe: true, knee: p.lower };
}

/** A conditioning session of the system; the shadow of the circuit is called calmly, a theme each time. */
export function cardioSession(s: State, day: DayKey, key: string, title: string, spec: CardioSpec, min: number): Session {
  const o = callOpts(s, day), phases = cardioPhases(spec, { z2: s.settings.z2Hr, max: s.settings.hrMax });
  const themes = roundThemes('slow', phases.filter((p) => p.calls === 'combo').length, o);
  let k = 0;
  const called = phases.map((p): Phase => (p.calls === 'combo' ? { ...p, theme: themes[k++] ?? 'basics' } : p));
  return { key, kind: 'cond', title, opts: o, pace: 'calm', min, phases: called, rpe: true, knee: true };
}

// ---- reps at the four tests
const scorePhase = (m: PrepMove, sub: string, max = false): Phase => ({ tag: 'score', sec: 0, title: m.name, sub, cue: m.how, score: { test: m.test, target: m.reps, max } });
const PACING = 'Împarte cele 2 minute în patru sferturi egale și pornește calm: cele mai multe repetări se pierd în primele 30 de secunde. Un semnal la fiecare sfert.';

function testPhases(s: State, day: DayKey): Phase[] {
  const out: Phase[] = [];
  REP_TESTS.forEach((t, i) => {
    const name = TEST_NAMES[t], best = lastTest(s.tests, t, day)?.value ?? 0, next = REP_TESTS[i + 1];
    if (t === 'pullups') {
      out.push({ tag: 'score', sec: 0, title: name, sub: 'Câte poți, fără să lași bara', cue: 'Din atârnat cu brațele întinse, bărbia peste bară. La nevoie rămâi atârnat două respirații, dar nu lași bara.', score: { test: t, target: best, max: true } });
    } else {
      out.push(ready(name, t === 'squats' ? `${PACING} La genuflexiuni te oprești la prima durere de genunchi de 5 din 10.` : PACING));
      out.push({ tag: 'work', sec: TEST_SEC, title: name, sub: 'Testul: 2 minute', cue: PACING, quarters: true, bell: true, clap: true });
      out.push({ tag: 'score', sec: 0, title: name, sub: 'Câte ai făcut în 2 minute?', score: { test: t, target: best, max: true } });
    }
    if (next) out.push({ tag: 'rest', sec: 180, title: 'Pauză', sub: `Urmează: ${TEST_NAMES[next]}` });
  });
  return out;
}

function chainPhases(s: State, day: DayKey): Phase[] {
  const plan = mondayPrep(s, day);
  if (plan.test) return testPhases(s, day);
  const out: Phase[] = [];
  plan.moves.forEach((m, i) => {
    out.push(scorePhase(m, m.name === TEST_NAMES[m.test] ? `${Math.round(plan.share * 100)}% din maxim · fără pauză în serie` : '3 coborâri lente, până la 3 tracțiuni curate'));
    const next = plan.moves[i + 1];
    if (next) out.push({ tag: 'rest', sec: plan.pause, title: 'Pauză', sub: `Urmează: ${next.reps} ${next.name}` });
  });
  return out;
}

function dosePhases(s: State, day: DayKey): Phase[] {
  const out: Phase[] = [], list = doses(s, day);
  list.forEach((d, i) => {
    for (let k = 0; k < d.sets; k++) {
      out.push(scorePhase(d.move, `Seria ${k + 1} din ${d.sets} · departe de epuizare`));
      const next = k < d.sets - 1 ? d.move : list[i + 1]?.move;
      if (next) out.push({ tag: 'rest', sec: 60, title: 'Pauză', sub: `Urmează: ${next.reps} ${next.name}` });
    }
  });
  return out;
}

// ---- the kilometre
function pacePhases(b: Extract<Block, { kind: 'pace' }>): Phase[] {
  const out: Phase[] = [];
  if (b.bike) {
    out.push(ready('AirBike sau rower', 'Aceleași bucăți ca la alergare, fără impact pe genunchi. 5 minute ușor, apoi tare.'));
    out.push({ tag: 'walk', sec: 300, title: 'Ușor', sub: 'Încălzirea', say: 'Ușor', lang: 'ro' });
  } else {
    const belt = `Pe bandă: 1% înclinare${b.easy ? `, alergarea la ${kmhText(b.easy)}` : ''}, mersul la ${kmhText(WALK_KMH)}.`;
    out.push(ready('Încălzirea', `Zece minute de alergare ușoară, în ritm în care poți vorbi. ${belt}`));
    for (const x of runSegments(b.warm, WARM_SEC)) {
      const speed = x.kind === 'run' ? (b.easy ? kmhText(b.easy) : '') : kmhText(WALK_KMH);
      out.push({ tag: x.kind, sec: x.sec, title: x.kind === 'run' ? 'Alergare ușoară' : 'Mers', sub: `Încălzirea · ${spoken(x.sec)}${speed ? ` · ${speed}` : ''}`, say: x.kind === 'run' ? 'Alergare' : 'Mers', lang: 'ro' });
    }
    if (b.test) {
      for (let k = 0; k < 2; k++) {
        out.push({ tag: 'work', sec: 20, title: 'Accelerare', sub: `${k + 1} din 2 · 20 s`, cue: 'Urci treptat până aproape de viteza testului, apoi revii la mers.', bell: true });
        out.push({ tag: 'walk', sec: 40, title: 'Mers', sub: k === 0 ? 'Urmează a doua accelerare' : 'Urmează startul', say: 'Mers', lang: 'ro' });
      }
    }
    const go = !b.test && b.per1k ? { cue: `Mers la ${kmhText(WALK_KMH)}. În ultimele 5 secunde urci viteza la ${speedText(b.per1k)}, ca banda să fie la viteză când pornește bucata.`, pre: `Crește viteza la ${String(kmh(b.per1k)).replace('.', ',')}` } : {};
    out.push({ tag: 'walk', sec: 60, title: 'La start', sub: b.test ? 'Urmează 1000 m contra timp' : `Urmează ${b.legs.length} bucăți${b.per1k ? ` la ${speedText(b.per1k)}` : ''}`, say: 'La start', lang: 'ro', ...go });
  }
  if (b.test && !b.bike) {
    out.push({ tag: 'trial', sec: 0, title: '1000 m', sub: b.per1k ? `Contra timp · ținta ${speedText(b.per1k)}` : 'Contra timp', cue: b.per1k
      ? `Pe bandă: pornești la ${speedText(b.per1k)} și apeși Start. Ții viteza până la 600 m, apoi o urci dacă poți; ultimii 200 m dai tot. Oprești la 1,00 km pe ecranul benzii.`
      : 'Pe bandă: pornești la o viteză la care încă poți spune câteva cuvinte și urci cu 0,5 km/h la fiecare 200 m, cât poți; ultimii 200 m dai tot. Oprești la 1,00 km pe ecranul benzii.' });
  } else if (b.test) {
    out.push({ tag: 'work', sec: 240, title: '4 minute tare', sub: 'AirBike sau rower', cue: 'Efort 8 din 10, constant de la început la sfârșit.', bell: true, half: true, last: true });
  } else {
    const speed = !b.bike && b.per1k ? speedText(b.per1k) : '';
    b.legs.forEach((m, i) => {
      const sec = b.per1k ? pieceSec(b.per1k, m) : Math.round(m * 0.33);
      out.push({ tag: 'work', sec, title: b.bike ? `Bucata ${i + 1}` : `${m} m`, sub: `${i + 1} din ${b.legs.length}${b.bike ? ` · ${spoken(sec)} tare` : `${speed ? ` · ${speed}` : ''} · în ${spoken(sec)}`}`, cue: b.bike ? 'Efort 8 din 10.' : speed ? `Pe bandă ții ${speed} până la semnal. Afară ajungi la ${m} m odată cu semnalul, iar semnalul de la jumătate îți spune dacă ești în urmă.` : 'Ajungi la capăt odată cu semnalul. La jumătate auzi un semnal: dacă ești în urmă, grăbește puțin pasul.', bell: true, half: true, ...(i === b.legs.length - 1 ? { last: true } : {}) });
      const next = b.legs[i + 1];
      if (next === undefined) return;
      const belt = speed && b.per1k ? { cue: `Banda la ${kmhText(WALK_KMH)}. În ultimele 5 secunde urci la ${speed}.`, pre: `Crește viteza la ${String(kmh(b.per1k)).replace('.', ',')}` } : {};
      out.push({ tag: 'walk', sec: b.rest, title: 'Mers', sub: `Urmează: ${b.bike ? `bucata ${i + 2}` : `${next} m${speed ? ` la ${speed}` : ''}`}`, say: 'Mers', lang: 'ro', ...belt });
    });
  }
  out.push(b.test
    ? { tag: 'walk', sec: 180, title: 'Mers', sub: 'Revii · pulsul după 1 și 2 minute', cue: 'Notează pulsul maxim și pulsul la 1 și la 2 minute după final: cât de repede scade arată cât de repede te refaci. Scrie-le în notă.', say: 'Gata. Mers ușor. Notează pulsul', lang: 'ro', splits: [{ at: 60, say: 'Un minut. Notează pulsul.' }, { at: 120, say: 'Două minute. Notează pulsul.' }] }
    : { tag: 'walk', sec: 180, title: 'Mers', sub: 'Revii', say: 'Gata. Mers ușor', lang: 'ro' });
  return out;
}

function routinePhases(id: RoutineId): Phase[] {
  const r = routineById(id);
  return [ready(r.moves[0]?.name ?? '', r.intro, 5), ...r.moves.map((m, i): Phase => ({ tag: 'move', sec: m.sec, title: m.name, sub: `${i + 1} din ${r.moves.length}${m.sides ? ' · pe fiecare parte' : ''}`, cue: m.cue, say: m.name, lang: 'en', ...(m.sides ? { sides: true } : {}) }))];
}

/** A routine of the system on its own, as a tool. */
export function routineSession(s: State, day: DayKey, key: string, id: RoutineId): Session {
  const phases = routinePhases(id);
  return { key, kind: 'routine', title: routineById(id).name, opts: callOpts(s, day), pace: s.settings.pace, phases, rpe: false, knee: false, min: total(phases) };
}

const MEDIT_CUE = 'Stai drept, ochii închiși. Respiri pe nas, lent. Când apare un gând, îl observi și revii la respirație.';
/** Sets of four breaths (76 s) with 30 s of normal breathing between them, as many as fit in the minutes. */
function breathPhases(sec = 600): Phase[] {
  const n = Math.max(1, Math.round((sec + 30) / 106));
  const out: Phase[] = [ready('Respirația 4-7-8', 'Inspiri pe nas 4 secunde, ții 7, expiri pe gură 8. Patru cicluri, apoi respiri normal.', 5)];
  for (let i = 0; i < n; i++) {
    out.push({ tag: 'breath', sec: 76, title: '4-7-8', sub: `Setul ${i + 1} din ${n}` });
    if (i < n - 1) out.push({ tag: 'rest', sec: 30, title: 'Respiră normal', sub: `Urmează setul ${i + 2}` });
  }
  return out;
}
function showerPhases(cycles: number): Phase[] {
  const out: Phase[] = [ready('Duș rece și cald', 'Un minut rece, un minut cald. Respiri lent și adânc când vine apa rece.')];
  for (let i = 0; i < cycles; i++) {
    out.push({ tag: 'cold', sec: 60, title: 'Rece', sub: `Ciclul ${i + 1} din ${cycles}`, say: 'Rece', lang: 'ro' });
    out.push({ tag: 'warm', sec: 60, title: 'Cald', sub: `Ciclul ${i + 1} din ${cycles}`, say: 'Cald', lang: 'ro' });
  }
  return out;
}
/** The run/walk: five minutes of walking, the step's intervals up to the ceiling, five minutes of walking. */
function runWalkPhases(rw: RunWalk, stage: number, z2: number | null, max: number | null): Phase[] {
  const p = pulseOf({ z2, max }), run: [number, number] = [p.z2 - 12, p.z2], walk: [number, number] = [Math.round(p.max * 0.55), Math.round(p.max * 0.68)];
  const easy = `pulsul între ${run[0]} și ${run[1]}, poți vorbi în propoziții întregi`;
  const plan = `${runSplit(stage)}${rw.capped ? `, până la ${Math.round(rw.ran / 60)} minute de alergare; restul, mers` : ''}`;
  return [
    ready('Mers, apoi alergare cu mers', `Cinci minute de mers vioi, apoi ${plan}. Ritm ușor: ${easy}.`),
    { tag: 'walk', sec: RUN_EDGE, title: 'Mers vioi', sub: 'Încălzirea · 5 min', cue: 'Mers vioi: pulsul urcă încet, gleznele și genunchii se încălzesc.', say: 'Mers', lang: 'ro', hr: walk },
    ...rw.segs.map((x, i): Phase => ({
      tag: x.kind, sec: x.sec, title: x.kind === 'run' ? 'Alergare' : 'Mers', sub: `${spoken(x.sec)} · ${i + 1} din ${rw.segs.length}`,
      cue: x.kind === 'run' ? `Ritm ușor: ${easy}. Pași scurți, aterizezi sub corp, nu în fața lui.` : 'Mers vioi, umerii relaxați, respirația revine.',
      say: x.kind === 'run' ? 'Alergare' : 'Mers', lang: 'ro', hr: x.kind === 'run' ? run : walk,
    })),
    { tag: 'walk', sec: RUN_EDGE, title: 'Mers', sub: 'Răcirea · 5 min', cue: 'Mers ușor, respirația revine.', say: 'Gata. Mers ușor', lang: 'ro', hr: [Math.round(p.max * 0.5), Math.round(p.max * 0.6)] },
  ];
}

/** A block of the plan, on the timer. */
export function sessionFor(s: State, day: DayKey, b: Block): Session {
  const o = callOpts(s, day), base = { key: b.id, title: b.title, opts: o, pace: s.settings.pace, min: b.min };
  switch (b.kind) {
    case 'rounds': {
      const themes = b.focus ? roundThemes(b.focus, b.rounds, o) : [];
      return { ...base, kind: 'rounds', mode: b.mode, phases: roundPhases(b.rounds, b.work, b.rest, b.mode, themes, b.bursts ?? 0), rpe: true, knee: true, pace: b.pace ?? (b.focus === 'slow' ? 'calm' : s.settings.pace) };
    }
    case 'workout': return { ...base, kind: 'workout', workout: b.workout, phases: workoutPhases(s, b.workout), rpe: true, knee: b.workout === 'legs' };
    // without the book: the calisthenics of this app for the same muscles
    case 'lift': { const w = workoutById(b.split); return { ...base, title: w.name, kind: 'workout', workout: b.split, phases: workoutPhases(s, b.split), rpe: true, knee: b.split === 'legs', min: w.min }; }
    case 'prep': {
      const test = b.mode === 'test' || (b.mode === 'chain' && mondayPrep(s, day).test);
      const phases = b.mode === 'doses' ? dosePhases(s, day) : test ? testPhases(s, day) : chainPhases(s, day);
      return { ...base, kind: 'prep', prep: test ? 'test' : b.mode === 'doses' ? 'doses' : 'chain', phases, rpe: b.mode !== 'doses', knee: b.mode !== 'doses' };
    }
    case 'pace': return { ...base, kind: 'pace', phases: pacePhases(b), per1k: b.per1k, trial: b.test && !b.bike, rpe: true, knee: true, stage: b.warm };
    case 'routine': return { ...base, kind: 'routine', phases: routinePhases(b.routine), rpe: false, knee: false };
    case 'walk': return { ...base, kind: 'walk', phases: [], rpe: false, knee: false };
    case 'shower': return { ...base, kind: 'shower', phases: showerPhases(b.cycles), rpe: false, knee: false };
    case 'meditation': return { ...base, kind: 'meditation', phases: [ready('Un loc liniștit', MEDIT_CUE, 5), { tag: 'medit', sec: b.sec, title: 'Meditație', sub: spoken(b.sec), cue: MEDIT_CUE, bell: true }], rpe: false, knee: false };
    case 'breath': return { ...base, kind: 'breath', phases: breathPhases(b.sec), rpe: false, knee: false };
    case 'intervals': {
      const out: Phase[] = [ready(b.move, b.how)];
      for (let i = 0; i < b.sets; i++) {
        out.push({ tag: 'work', sec: b.work, title: `Seria ${i + 1}/${b.sets}`, sub: b.move, cue: b.how, bell: true, ...(i === b.sets - 1 ? { last: true } : {}) });
        if (i < b.sets - 1) out.push({ tag: 'rest', sec: b.rest, title: 'Pauză', sub: `Urmează seria ${i + 2}` });
      }
      return { ...base, kind: 'intervals', phases: out, rpe: true, knee: true };
    }
    case 'run': {
      const stage = runStageOf(s), rw = runWalk(stage, runCap(s.log, day), b.sec);
      return { ...base, kind: 'run', stage, runSec: rw.ran, capped: rw.capped, phases: runWalkPhases(rw, stage, s.settings.z2Hr, s.settings.hrMax), rpe: true, knee: true };
    }
    case 'cond': return { ...base, kind: 'cond', phases: condPhases(b.cond, s.log, isDeload(s, day)), rpe: true, knee: true };
    case 'ath': return athleticSession(s, day, b.id, b.day, isDeload(s, day));
    case 'gym': return gymSession(s, day, b.id, b.day, b.lead, b.min);
    case 'cardio': return cardioSession(s, day, b.id, b.title, b.spec, b.min);
  }
}
export const TOOL_NAMES: Record<ToolId, string> = {
  shadow: 'Shadow cu apel', bag: 'Sac cu apel', react: 'Reacție', feet: 'Joc de picioare', rope: 'Coardă', timer: 'Timer de runde', drill: 'Exersează combinația',
  breath: 'Respirația 4-7-8', medit: 'Meditație', visual: 'Vizualizare', shower: 'Duș rece și cald', neck: 'Gât izometric', cooldown: 'Întinderi la final', mobility: 'Mobilitate', count: 'Numărător',
};
/** Settings a round tool starts with. */
export function toolDefaults(tool: ToolId): ToolSetup {
  if (tool === 'react' || tool === 'feet') return { tool, rounds: 3, work: 120, rest: 60, theme: 'mix' };
  if (tool === 'drill') return { tool, rounds: 1, work: 180, rest: 60, theme: 'mix' };
  return { tool, rounds: tool === 'timer' ? 5 : 3, work: 180, rest: 60, theme: 'mix' };
}

/** A tool on the timer, outside the plan. */
export function toolSession(s: State, day: DayKey, t: ToolSetup): Session {
  const o = callOpts(s, day), key = `tool-${t.tool}`, title = TOOL_NAMES[t.tool], plain = { key, title, opts: o, pace: s.settings.pace };
  const rounds = (mode: Mode, themes: ThemeId[] = []): Session => {
    const phases = roundPhases(t.rounds, t.work, t.rest, mode, themes);
    return { ...plain, kind: 'rounds', mode, phases, rpe: true, knee: true, min: total(phases) };
  };
  switch (t.tool) {
    case 'shadow': case 'bag': {
      const list = t.theme === 'mix' ? MIX : [t.theme];
      return rounds(t.tool, Array.from({ length: t.rounds }, (_, i) => themeFor(list[i % list.length] ?? 'long', o)));
    }
    case 'react': case 'feet': case 'timer': return rounds(t.tool === 'timer' ? 'free' : t.tool);
    case 'rope': return rounds(jumpsGate(s, day).ok ? 'rope' : 'feet');
    case 'drill': {
      const c = comboById(t.combo ?? '');
      const phases: Phase[] = [ready(c?.name ?? '', c ? `Doar combinația asta, ${spoken(t.work)}, în ritm calm. Fiecare lovitură revine pe același drum.` : undefined), { tag: 'work', sec: t.work, title: c?.name ?? 'Runda', sub: 'O singură combinație', calls: 'only', clap: true, bell: true, last: true }];
      return { ...plain, title: c?.name ?? title, kind: 'rounds', mode: 'shadow', phases, rpe: false, knee: false, min: total(phases), pace: 'calm', ...(c ? { only: c.id } : {}) };
    }
    case 'breath': { const phases = breathPhases(); return { ...plain, kind: 'breath', phases, rpe: false, knee: false, min: total(phases) }; }
    case 'medit': return { ...plain, kind: 'meditation', phases: [ready('Un loc liniștit', MEDIT_CUE, 5), { tag: 'medit', sec: 600, title: 'Meditație', sub: '10 min', cue: MEDIT_CUE, bell: true }], rpe: false, knee: false, min: 10 };
    case 'visual': {
      const cue = s.vision.trim() || 'Vezi-te la capătul drumului: cum arăți, cum te miști în ring, ce simți. Apoi vezi pasul de azi care te duce acolo.';
      return { ...plain, kind: 'meditation', phases: [{ tag: 'medit', sec: 60, title: 'Vizualizare', sub: '1 minut', cue, bell: true }], rpe: false, knee: false, min: 1 };
    }
    case 'shower': { const phases = showerPhases(3); return { ...plain, kind: 'shower', phases, rpe: false, knee: false, min: total(phases) }; }
    case 'neck': case 'cooldown': case 'mobility': {
      const phases = routinePhases(t.tool);
      return { ...plain, kind: 'routine', phases, rpe: false, knee: false, min: total(phases) };
    }
    case 'count': return { ...plain, title: s.habit.name, kind: 'routine', phases: [{ tag: 'count', sec: 0, title: s.habit.name, sub: `Ținta: ${s.habit.target} ${s.habit.unit}` }], rpe: false, knee: false, min: 0 };
  }
}

/** A react cue at random, never the same twice in a row. */
export function reactPick(s: State, kicks: boolean, prev: string | null, rnd: () => number = Math.random) {
  const all = reactCues(s.profile.rules, kicks), choices = all.filter((c) => c.id !== prev);
  return choices[Math.floor(rnd() * choices.length)] ?? all[0];
}
