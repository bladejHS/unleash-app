/* Drinking during training, after Alex Viada (The Ultimate Hybrid Athlete, chapter 7), moved here from HYBRID at the
   athlete's request on 2026-12-31. An isotonic drink (water, salt, a little sugar) is absorbed fastest during effort,
   and recovery for the next session starts in this one, so it is drunk even in short sessions. Pure. */
import type { PlanDay } from './plan.ts';

/** What counts as training here: the walk, the shower, meditation, breathing and stretching do not call for a drink. */
const TRAINING = new Set(['rounds', 'workout', 'lift', 'prep', 'pace', 'intervals', 'run', 'cond', 'ath', 'gym', 'cardio']);

export interface Session { name: string; min: number }
/** The day's two sessions, as the plan cuts them: the first, and the second a few hours later. */
export function sessionsOf(plan: PlanDay): Session[] {
  const training = plan.blocks.filter((b) => TRAINING.has(b.kind)), first = training.filter((b) => !b.second), second = training.filter((b) => b.second);
  const out: Session[] = [];
  const min1 = first.reduce((t, b) => t + b.min, 0), min2 = second.reduce((t, b) => t + b.min, 0);
  if (min1 > 0) out.push({ name: second.length ? 'Prima sesiune' : 'Antrenamentul', min: min1 });
  if (min2 > 0) out.push({ name: second.length === 1 ? second[0]?.title ?? 'A doua sesiune' : 'A doua sesiune', min: min2 });
  return out;
}

/** How much and when, for a session of `min` minutes; `hot`: heat, or a lot of sweat. */
export function drinkFor(min: number, hot: boolean): string {
  const every = hot ? 150 : 100, during = Math.max(1, Math.round(min / 10)) * every;
  if (min > 150 || (hot && min > 60)) return '800 ml cu 90 min înainte, 400 ml cu 30 min înainte, apoi ~750 ml pe oră în timpul efortului';
  if (min > 60) return `400 ml cu 30 min înainte, apoi ~${during} ml în timpul efortului (${every} ml la 10 minute)`;
  return `~${during} ml, chiar înainte și în timpul efortului (${every} ml la 10 minute)`;
}
