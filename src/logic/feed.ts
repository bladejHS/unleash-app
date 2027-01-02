/* What NUTRIX reads from UNLEASH: the plan of last week, this one and the next two, day by day, what was really done, the
   nights slept, the last weigh-in and where strength is going. The same shape as RUNG's and HYBRID's feed, with the kinds
   NUTRIX rates: shadow and bag rounds by their focus, the lifting days as workouts, walks, the jog, the routines.
   Meditation, breathing and the shower are not training and stay out. Pure. */
import { liftById } from '../data/lifts.ts';
import { historyOf, strengthChange } from './lifting.ts';
import { planFor, type Block } from './plan.ts';
import { addDays, monday, type DayKey } from './time.ts';
import type { Entry, State } from './types.ts';

export type FeedKind = 'workout' | 'rounds' | 'amrap' | 'routine' | 'walk' | 'run';
export interface FeedSession { id: string; name: string; kind: FeedKind; min: number; focus?: string }
export interface FeedLog { block: string; name: string; kind: FeedKind; min: number; rpe?: number }
export interface FeedDay { title: string; rest: boolean; easy: boolean; sessions: FeedSession[] }
export interface Feed {
  v: 1; today: DayKey; start: DayKey; days: Record<DayKey, FeedDay>; log: Record<DayKey, FeedLog[]>; sleep: Record<DayKey, number>;
  /** The lifts, %: the last four weeks against the four before. */
  strength: number | null;
  weight?: { body: Array<{ date: DayKey; kg: number }> };
}

/** NUTRIX reads "walk" or "bike" in a run's name as a stroll and "interval" as hard work: the jog is named for what it is,
 *  and the pieces of the kilometre keep "Intervals" in theirs. */
const JOG = 'Easy Jog';

/** The focus NUTRIX rates rounds by: easy shadow, hard bag, footwork, technique. */
function roundsFocus(mode: string | undefined, focus: string | null | undefined): string {
  if (mode === 'rope') return 'rope';
  if (mode === 'feet') return 'ladder';
  if (focus) return focus;
  return mode === 'bag' ? 'power' : 'combo';
}

export function feedSession(b: Block): FeedSession | null {
  switch (b.kind) {
    case 'rounds': return { id: b.id, name: b.title, kind: 'rounds', min: b.min, focus: roundsFocus(b.mode, b.focus) };
    case 'intervals': return { id: b.id, name: b.title, kind: 'rounds', min: b.min, focus: 'legs' };
    case 'lift': case 'workout': case 'ath': case 'gym': return { id: b.id, name: b.title, kind: 'workout', min: b.min };
    case 'cond': case 'cardio': return { id: b.id, name: b.title, kind: 'run', min: b.min };
    case 'prep': return { id: b.id, name: b.title, kind: b.mode === 'doses' ? 'routine' : 'amrap', min: b.min };
    case 'pace': return { id: b.id, name: b.title, kind: 'run', min: b.min };
    case 'routine': return { id: b.id, name: b.title, kind: 'routine', min: b.min };
    case 'walk': return { id: b.id, name: b.title, kind: 'walk', min: b.min };
    case 'run': return { id: b.id, name: JOG, kind: 'run', min: b.min };
    default: return null;
  }
}

const KIND: Partial<Record<Entry['kind'], FeedKind>> = { rounds: 'rounds', intervals: 'rounds', lift: 'workout', workout: 'workout', cond: 'run', routine: 'routine', walk: 'walk', run: 'run', pace: 'run' };

function done(e: Entry, plan: Block[]): { session: FeedSession; log: FeedLog } | null {
  const kind = e.kind === 'prep' ? (e.prepMode === 'doses' ? 'routine' : 'amrap') : KIND[e.kind];
  if (!kind) return null;
  const b = plan.find((x) => x.id === e.block), name = e.kind === 'run' ? JOG : e.title;
  const focus = kind === 'rounds' ? (b?.kind === 'rounds' ? roundsFocus(b.mode, b.focus) : e.kind === 'intervals' ? 'legs' : roundsFocus(e.mode, null)) : undefined;
  return {
    session: { id: e.block, name, kind, min: e.min, ...(focus ? { focus } : {}) },
    log: { block: e.block, name, kind, min: e.min, ...(e.rpe ? { rpe: e.rpe } : {}) },
  };
}

const LIGHT: ReadonlySet<FeedKind> = new Set(['walk', 'routine']);

export function buildFeed(s: State, today: DayKey): Feed {
  const first = addDays(monday(today), -7), days: Feed['days'] = {}, log: Feed['log'] = {};
  for (let i = 0; i < 28; i++) {
    const date = addDays(first, i), plan = planFor(s, date);
    const made = s.log.filter((e) => e.day === date).sort((a, b) => a.at - b.at).flatMap((e) => { const d = done(e, plan.blocks); return d ? [d] : []; });
    // a day gone by is what was done on it; today and the days to come follow the plan
    const sessions = date < today ? made.map((d) => d.session) : plan.blocks.flatMap((b) => { const x = feedSession(b); return x ? [x] : []; });
    days[date] = { title: date < today && !sessions.length ? 'Odihnă' : plan.title, rest: !sessions.length, easy: sessions.length > 0 && sessions.every((x) => LIGHT.has(x.kind)), sessions };
    if (made.length) log[date] = made.map((d) => d.log);
  }
  const sleep: Feed['sleep'] = {};
  for (const [d, mark] of Object.entries(s.days)) if (d >= first && d <= today && mark.sleep !== undefined && mark.sleep > 0) sleep[d] = mark.sleep;
  const ids = new Set(s.log.flatMap((e) => e.lifts ?? []).map((l) => l.id).filter((id) => { const t = liftById(id)?.tier; return t === 'primary' || t === 'secondary'; }));
  const body = s.profile.weightKg ?? 0;
  const strength = strengthChange([...ids].flatMap((id) => { const e = liftById(id); return e ? [historyOf(e, s.log, body)] : []; }), today);
  const p = s.profile, weight = p.weightKg !== null && p.weightAt ? { body: [{ date: p.weightAt, kg: p.weightKg }] } : undefined;
  return { v: 1, today, start: s.born ?? today, days, log, sleep, strength, ...(weight ? { weight } : {}) };
}
