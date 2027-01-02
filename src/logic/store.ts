/* How the state is kept: read back field by field, so an old or damaged copy gives sensible values instead of a crash. */
import { isKey, monday, todayKey, type DayKey } from './time.ts';
import type { Auto, DayMark, Entry, EntryKind, ExLog, LapLog, LiftLog, LiftSet, Pace, PplPick, PrepLog, Profile, Rules, Settings, Stance, State, TestId, TestResult, Win } from './types.ts';

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown, d: number, lo = -Infinity, hi = Infinity): number => (typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d);
const numOr = (x: unknown, lo: number, hi: number): number | null => (typeof x === 'number' && Number.isFinite(x) && x >= lo && x <= hi ? x : null);
const str = (x: unknown, d: string, max = 4000): string => (typeof x === 'string' ? x.slice(0, max) : d);
const bool = (x: unknown, d: boolean): boolean => (typeof x === 'boolean' ? x : d);
const pick = <T extends string>(x: unknown, options: readonly T[], d: T): T => options.find((o) => o === x) ?? d;

const KINDS: readonly EntryKind[] = ['rounds', 'workout', 'lift', 'prep', 'pace', 'routine', 'intervals', 'run', 'breath', 'meditation', 'shower', 'walk', 'cond'];
const TESTS: readonly TestId[] = ['squats', 'situps', 'pushups', 'pullups', 'run1k'];
const PPL: readonly PplPick[] = ['auto', '18', '19', '20'];
const RULES: readonly Rules[] = ['k1', 'k1clinch', 'lowkick', 'fullcontact'];
const STANCES: readonly Stance[] = ['orthodox', 'southpaw'];
const AUTO: readonly Auto[] = ['auto', 'on', 'off'];
const PACES: readonly Pace[] = ['calm', 'normal', 'fast'];

export const DEFAULT_SETTINGS: Settings = { voice: true, rate: 1, sounds: true, throughMute: false, jumps: 'auto', run: 'steps', restSec: 60, pace: 'normal', ppl: 'auto', noAxial: true, dbMax: 50, runGoal: null, hot: false, z2Hr: null, hrMax: null };

export function fresh(today: DayKey = todayKey()): State {
  return {
    v: 1, born: null,
    profile: { heightCm: null, weightKg: null, weightAt: null, stance: 'orthodox', rules: 'k1' },
    settings: { ...DEFAULT_SETTINGS },
    log: [], days: {}, levels: {}, runStage: 0,
    habit: { name: 'Push-ups', target: 50, unit: 'repetări', start: today },
    why: '', vision: '', wins: [], learnStart: monday(today), said: {}, swaps: {}, tests: [],
  };
}

function profile(x: unknown): Profile {
  const p = isObj(x) ? x : {};
  return {
    heightCm: numOr(p['heightCm'], 120, 250), weightKg: numOr(p['weightKg'], 35, 300), weightAt: isKey(p['weightAt']) ? p['weightAt'] : null,
    stance: pick(p['stance'], STANCES, 'orthodox'), rules: pick(p['rules'], RULES, 'k1'),
  };
}
function settings(x: unknown): Settings {
  const s = isObj(x) ? x : {}, d = DEFAULT_SETTINGS;
  return {
    voice: bool(s['voice'], d.voice), rate: num(s['rate'], d.rate, 0.8, 1.3), sounds: bool(s['sounds'], d.sounds), throughMute: bool(s['throughMute'], d.throughMute),
    jumps: pick(s['jumps'], AUTO, d.jumps), run: pick(s['run'], ['steps', 'steady'], d.run), restSec: num(s['restSec'], d.restSec, 15, 180), pace: pick(s['pace'], PACES, d.pace),
    ppl: pick(s['ppl'], PPL, d.ppl), noAxial: bool(s['noAxial'], d.noAxial), dbMax: num(s['dbMax'], d.dbMax, 10, 100), runGoal: numOr(s['runGoal'], 120, 900), hot: bool(s['hot'], d.hot),
    z2Hr: numOr(s['z2Hr'], 80, 220), hrMax: numOr(s['hrMax'], 100, 230),
  };
}
const numbers = (x: unknown): number[] => (Array.isArray(x) ? x.filter((v): v is number => typeof v === 'number' && Number.isFinite(v)).map((v) => Math.max(0, Math.min(9999, v))) : []);
function exLog(x: unknown): ExLog | null {
  if (!isObj(x) || typeof x['id'] !== 'string') return null;
  return { id: x['id'], level: num(x['level'], 0, 0, 20), sets: numbers(x['sets']).slice(0, 20) };
}
function liftSet(x: unknown): LiftSet | null {
  if (!isObj(x)) return null;
  const kg = numOr(x['kg'], 0, 1000), reps = numOr(x['reps'], 0, 999), rpe = numOr(x['rpe'], 1, 10);
  if (kg === null || reps === null) return null;
  return rpe === null ? { kg, reps } : { kg, reps, rpe };
}
function liftLog(x: unknown): LiftLog | null {
  if (!isObj(x) || typeof x['id'] !== 'string') return null;
  const sets = Array.isArray(x['sets']) ? x['sets'].map(liftSet).filter((s): s is LiftSet => s !== null).slice(0, 20) : [];
  return { id: x['id'].slice(0, 40), row: num(x['row'], 0, 0, 20), lo: num(x['lo'], 0, 0, 999), hi: num(x['hi'], 0, 0, 999), sets };
}
function lapLog(x: unknown): LapLog | null {
  if (!isObj(x)) return null;
  const m = numOr(x['m'], 0, 50000), sec = numOr(x['sec'], 1, 7200);
  return m !== null && sec !== null ? { name: str(x['name'], '', 40), m, sec } : null;
}
function prepLog(x: unknown): PrepLog | null {
  if (!isObj(x)) return null;
  const test = TESTS.find((t) => t === x['test']), reps = numOr(x['reps'], 0, 999), target = numOr(x['target'], 0, 999);
  return test && reps !== null ? { test, reps, target: target ?? 0 } : null;
}
function testResult(x: unknown): TestResult | null {
  if (!isObj(x) || typeof x['id'] !== 'string' || !isKey(x['day'])) return null;
  const test = TESTS.find((t) => t === x['test']), value = numOr(x['value'], 0, 3600);
  if (!test || value === null) return null;
  const out: TestResult = { id: x['id'], day: x['day'], at: num(x['at'], 0, 0), test, value };
  return typeof x['entry'] === 'string' ? { ...out, entry: x['entry'] } : out;
}
function entry(x: unknown): Entry | null {
  if (!isObj(x) || typeof x['id'] !== 'string' || !isKey(x['day']) || typeof x['block'] !== 'string') return null;
  const kind = KINDS.find((k) => k === x['kind']);
  if (!kind) return null;
  const n = (key: string, lo: number, hi: number) => numOr(x[key], lo, hi) ?? undefined;
  const ex = Array.isArray(x['ex']) ? x['ex'].map(exLog).filter((l): l is ExLog => l !== null) : undefined;
  const lifts = Array.isArray(x['lifts']) ? x['lifts'].map(liftLog).filter((l): l is LiftLog => l !== null) : undefined;
  const prep = Array.isArray(x['prep']) ? x['prep'].map(prepLog).filter((l): l is PrepLog => l !== null) : undefined;
  const laps = Array.isArray(x['laps']) ? x['laps'].map(lapLog).filter((l): l is LapLog => l !== null).slice(0, 40) : undefined;
  return {
    id: x['id'], day: x['day'], at: num(x['at'], 0, 0), block: x['block'], kind, title: str(x['title'], '', 120), min: num(x['min'], 0, 0, 600),
    rounds: n('rounds', 0, 99), rpe: n('rpe', 1, 10), knee: n('knee', 0, 10), ex, lifts, program: n('program', 1, 99), bookDay: n('bookDay', 0, 20),
    prep, prepMode: typeof x['prepMode'] === 'string' ? x['prepMode'].slice(0, 8) : undefined, trial: n('trial', 60, 3600), pace: n('pace', 60, 3600),
    score: n('score', 0, 999), steps: n('steps', 0, 200000), stage: n('stage', 0, 20), runSec: n('runSec', 0, 36000), laps,
    mode: typeof x['mode'] === 'string' ? x['mode'].slice(0, 12) : undefined, kicks: typeof x['kicks'] === 'boolean' ? x['kicks'] : undefined,
    note: typeof x['note'] === 'string' ? x['note'].slice(0, 600) : undefined,
  };
}
function dayMark(x: unknown): DayMark {
  const d = isObj(x) ? x : {};
  const n = (key: string, lo: number, hi: number) => numOr(d[key], lo, hi) ?? undefined;
  const b = (key: string) => (typeof d[key] === 'boolean' ? d[key] : undefined);
  return { sleep: n('sleep', 0, 16), steps: n('steps', 0, 200000), reps: n('reps', 0, 100000), cold: b('cold'), massage: b('massage'), warrior: b('warrior') };
}
function win(x: unknown): Win | null {
  if (!isObj(x) || typeof x['id'] !== 'string' || !isKey(x['day']) || typeof x['text'] !== 'string') return null;
  return { id: x['id'], day: x['day'], text: x['text'].slice(0, 400) };
}

/** A kept copy back into a state, or null when it is not one of ours. */
export function parse(raw: string | null): State | null {
  if (!raw) return null;
  let x: unknown;
  try { x = JSON.parse(raw); } catch { return null; }
  if (!isObj(x) || x['v'] !== 1) return null;
  const base = fresh();
  const days: Record<DayKey, DayMark> = {};
  if (isObj(x['days'])) for (const [k, v] of Object.entries(x['days'])) if (isKey(k)) days[k] = dayMark(v);
  const levels: Record<string, number> = {};
  if (isObj(x['levels'])) for (const [k, v] of Object.entries(x['levels'])) if (typeof v === 'number' && Number.isFinite(v)) levels[k] = Math.max(0, Math.min(20, Math.round(v)));
  const said: Record<string, DayKey> = {};
  if (isObj(x['said'])) for (const [k, v] of Object.entries(x['said'])) if (isKey(v)) said[k] = v;
  const swaps: Record<string, string> = {};
  if (isObj(x['swaps'])) for (const [k, v] of Object.entries(x['swaps'])) if (/^\d+:\d+:\d+$/.test(k) && typeof v === 'string') swaps[k] = v.slice(0, 40);
  const h = isObj(x['habit']) ? x['habit'] : {};
  return {
    v: 1, born: isKey(x['born']) ? x['born'] : null,
    profile: profile(x['profile']), settings: settings(x['settings']),
    log: Array.isArray(x['log']) ? x['log'].map(entry).filter((e): e is Entry => e !== null) : [],
    days, levels, runStage: num(x['runStage'], 0, 0, 20),
    habit: { name: str(h['name'], base.habit.name, 60) || base.habit.name, target: num(h['target'], base.habit.target, 1, 100000), unit: str(h['unit'], base.habit.unit, 30), start: isKey(h['start']) ? h['start'] : base.habit.start },
    why: str(x['why'], ''), vision: str(x['vision'], ''),
    wins: Array.isArray(x['wins']) ? x['wins'].map(win).filter((w): w is Win => w !== null) : [],
    learnStart: isKey(x['learnStart']) ? x['learnStart'] : base.learnStart, said, swaps,
    tests: Array.isArray(x['tests']) ? x['tests'].map(testResult).filter((t): t is TestResult => t !== null) : [],
  };
}

export const written = (s: State): string => JSON.stringify(s);

/** A short random id. */
export const newId = (): string => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
