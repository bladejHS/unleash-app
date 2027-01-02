import type { DayKey } from './time.ts';

export type Stance = 'orthodox' | 'southpaw';
/** K-1: punches, kicks and knees, no hold (WAKO, 2026). K-1 with the clinch: a hold for a single knee (Glory). Low-kick:
 *  no knees, leg kicks on the thigh only. Full contact: kicks above the belt only. */
export type Rules = 'k1' | 'k1clinch' | 'lowkick' | 'fullcontact';
export type Auto = 'auto' | 'on' | 'off';
export type Pace = 'calm' | 'normal' | 'fast';
/** The three lifting days of the week, from the Push/Pull/Legs programs of "The Muscle Ladder". */
export type Split = 'push' | 'pull' | 'legs';
/** Which of the book's three Push/Pull/Legs programs: chosen by the app, or by the athlete. */
export type PplPick = 'auto' | '18' | '19' | '20';
/** The tests at the end of each block: reps in two minutes (pull-ups: without letting go), and the kilometre in seconds. */
export type TestId = 'squats' | 'situps' | 'pushups' | 'pullups' | 'run1k';
export interface TestResult { id: string; day: DayKey; at: number; test: TestId; value: number; entry?: string }

export interface Profile {
  heightCm: number | null;
  weightKg: number | null;
  weightAt: DayKey | null;
  stance: Stance;
  rules: Rules;
}

export interface Settings {
  /** The caller speaks the combinations. */
  voice: boolean;
  /** Speed of the voice, 0.8–1.3. */
  rate: number;
  /** Bells, claps and beeps. */
  sounds: boolean;
  /** iPhone: the sounds play with the silent switch on (they also stop the music). */
  throughMute: boolean;
  /** Landings (rope, jump squats): by weight and knees, or always, or never. */
  jumps: Auto;
  /** Sunday's jog: run/walk steps that grow, or 20 minutes straight away. */
  run: 'steps' | 'steady';
  /** Rest between the rounds of shadow and bag work, in seconds. */
  restSec: number;
  /** How quickly the caller gives the next combination. */
  pace: Pace;
  /** The Push/Pull/Legs program of the book. */
  ppl: PplPick;
  /** No load on the back or the shoulders (back squat, hack squat, standing calf raise): the book's substitutions instead. */
  noAxial: boolean;
  /** The heaviest dumbbells at hand, kg: past them, progress comes from reps and tempo. */
  dbMax: number;
  /** The kilometre the athlete aims at, seconds; null = from the tests alone. */
  runGoal: number | null;
  /** Heat, or a lot of sweat: more isotonic drink during training. */
  hot: boolean;
  /** The ceiling of zone 2, beats per minute, from the talk test; null until it was done. */
  z2Hr: number | null;
  /** The highest heart rate reached (a kilometre, the last interval), for the targets in percent. */
  hrMax: number | null;
}

export type EntryKind = 'rounds' | 'workout' | 'lift' | 'prep' | 'pace' | 'routine' | 'intervals' | 'run' | 'breath' | 'meditation' | 'shower' | 'walk' | 'cond';
/** A timed piece of a running session: the cones, a 400 m, a kilometre. */
export interface LapLog { name: string; m: number; sec: number }
/** One exercise of the reps work: what it aimed at and what was done. */
export interface PrepLog { test: TestId; reps: number; target: number }

/** One exercise of a session: the variation it was done at and the reps (or seconds) of each set. */
export interface ExLog { id: string; level: number; sets: number[] }

/** A working set with weights; `kg` is what was added (plates, dumbbells, the stack), or the help on the assisted machine. */
export interface LiftSet { kg: number; reps: number; rpe?: number }
/** One exercise of a lifting session: the library id, the row of the book's table, the rep range it aimed at. */
export interface LiftLog { id: string; row: number; lo: number; hi: number; sets: LiftSet[] }

/** Something done: a block of the plan, or a tool used on its own. */
export interface Entry {
  id: string;
  day: DayKey;
  /** When it was saved, in ms. */
  at: number;
  /** The plan block (e.g. 'mon-bag') or the tool ('tool-rounds'). */
  block: string;
  kind: EntryKind;
  title: string;
  min: number;
  rounds?: number;
  /** Effort 1–10. */
  rpe?: number;
  /** Knee pain 0–10, after a session that loads the knees. */
  knee?: number;
  ex?: ExLog[];
  /** A lifting session: the exercises with their sets, the program and the day of its table (0–5). */
  lifts?: LiftLog[];
  program?: number;
  bookDay?: number;
  /** The reps work (chain, small doses, test) exercise by exercise. */
  prep?: PrepLog[];
  /** Reps work: 'chain', 'doses' or 'test'. */
  prepMode?: string;
  /** The kilometre: the time of a test, s, and the pace the pieces were run at, s per km. */
  trial?: number;
  pace?: number;
  score?: number;
  steps?: number;
  /** The run/walk step it was run at. */
  stage?: number;
  /** Seconds of running in a run/walk, for the ceiling of the next ones. */
  runSec?: number;
  /** The timed pieces of a running session. */
  laps?: LapLog[];
  /** Rounds: shadow, bag, footwork, rope, reaction or a free timer. */
  mode?: string;
  /** The caller used kicks and knees. */
  kicks?: boolean;
  note?: string;
}

/** What a day holds besides the sessions: sleep, steps, the daily routine, recovery. */
export interface DayMark {
  sleep?: number;
  steps?: number;
  /** Reps (or minutes) of the daily routine. */
  reps?: number;
  cold?: boolean;
  massage?: boolean;
  /** The answer to "victim or warrior?". */
  warrior?: boolean;
}

/** The one simple thing done every single day (the book's routine exercise). */
export interface Habit { name: string; target: number; unit: string; start: DayKey }

export interface Win { id: string; day: DayKey; text: string }

export interface State {
  v: 1;
  /** The day the start questions were answered; null = not yet. */
  born: DayKey | null;
  profile: Profile;
  settings: Settings;
  log: Entry[];
  days: Record<DayKey, DayMark>;
  /** Exercise id → index of the variation in use. */
  levels: Record<string, number>;
  /** Sunday's jog: index of the run/walk step. */
  runStage: number;
  habit: Habit;
  why: string;
  vision: string;
  wins: Win[];
  /** Week 0 of the order in which the combinations are learned. */
  learnStart: DayKey;
  /** Notes already seen, with the day. */
  said: Record<string, DayKey>;
  /** Exercises picked by hand for a row of the book's tables: "program:day:row" → library id. */
  swaps: Record<string, string>;
  tests: TestResult[];
}
