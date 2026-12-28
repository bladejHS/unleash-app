/* What the log says: days done, the week, streaks, totals, the daily routine, sleep and steps. */
import { levelFor, type Level } from './combos.ts';
import { HABIT_STEPS } from './mind.ts';
import { planFor } from './plan.ts';
import { addDays, daysBetween, monday, type DayKey } from './time.ts';
import type { Entry, State } from './types.ts';

export const doneIds = (log: Entry[], day: DayKey): Set<string> => new Set(log.filter((e) => e.day === day).map((e) => e.block));

export interface DayState { day: DayKey; done: number; total: number; full: boolean }
export function dayState(s: State, day: DayKey): DayState {
  const ids = doneIds(s.log, day), blocks = planFor(s, day).blocks;
  const done = blocks.filter((b) => ids.has(b.id)).length;
  return { day, done, total: blocks.length, full: done >= blocks.length && blocks.length > 0 };
}

/** The seven days of the week of `today`. */
export const weekStates = (s: State, today: DayKey): DayState[] => Array.from({ length: 7 }, (_, i) => dayState(s, addDays(monday(today), i)));

/** Days in a row with the whole plan done; today counts once it is done, and does not break the run before. */
export function streak(s: State, today: DayKey): number {
  let n = 0, day = dayState(s, today).full ? today : addDays(today, -1);
  const born = s.born ?? today;
  while (day >= born && dayState(s, day).full) { n++; day = addDays(day, -1); }
  return n;
}

export const minutesIn = (log: Entry[], from: DayKey, to: DayKey): number => log.filter((e) => e.day >= from && e.day <= to).reduce((m, e) => m + e.min, 0);

/** Training minutes of the last `n` weeks, oldest first. */
export function weeksMinutes(log: Entry[], today: DayKey, n = 8): Array<{ monday: DayKey; min: number }> {
  const first = addDays(monday(today), -7 * (n - 1));
  return Array.from({ length: n }, (_, i) => { const m = addDays(first, 7 * i); return { monday: m, min: minutesIn(log, m, addDays(m, 6)) }; });
}

const FIGHT = new Set(['shadow', 'bag', 'react', 'free']);
/** Rounds of shadow, bag and reaction work: what opens the next level of the library. */
export const fightRounds = (log: Entry[]): number => log.reduce((n, e) => n + (e.kind === 'rounds' && FIGHT.has(e.mode ?? '') ? e.rounds ?? 0 : 0), 0);
export const comboLevel = (log: Entry[]): Level => levelFor(fightRounds(log));

export function totals(log: Entry[]): { sessions: number; min: number; rounds: number; fightMin: number } {
  let min = 0, rounds = 0, fightMin = 0;
  for (const e of log) {
    min += e.min;
    if (e.kind === 'rounds' && FIGHT.has(e.mode ?? '')) { rounds += e.rounds ?? 0; fightMin += e.min; }
  }
  return { sessions: log.length, min, rounds, fightMin };
}

// ---- the daily routine of the book: one simple thing, every single day
export interface HabitState {
  /** Day of the 28, from 1. */
  day: number;
  today: number;
  doneToday: boolean;
  /** Days in a row it was done; today counts once done. */
  run: number;
  /** The next mark of the four (7, 14, 21, 28), or null after 28. */
  next: (typeof HABIT_STEPS)[number] | null;
  reached: Array<(typeof HABIT_STEPS)[number]>;
}
export function habitState(s: State, today: DayKey): HabitState {
  const h = s.habit, done = (d: DayKey) => (s.days[d]?.reps ?? 0) >= h.target;
  const now = s.days[today]?.reps ?? 0;
  let run = 0, d = done(today) ? today : addDays(today, -1);
  while (d >= h.start && done(d)) { run++; d = addDays(d, -1); }
  return {
    day: Math.max(1, daysBetween(h.start, today) + 1), today: now, doneToday: now >= h.target, run,
    next: HABIT_STEPS.find((x) => x.day > run) ?? null, reached: HABIT_STEPS.filter((x) => x.day <= run),
  };
}

/** The mean of the last `n` days that have the value, or null. */
export function average(s: State, today: DayKey, key: 'sleep' | 'steps', n = 7): number | null {
  const values: number[] = [];
  for (let i = 0; i < n; i++) { const v = s.days[addDays(today, -i)]?.[key]; if (typeof v === 'number' && v > 0) values.push(v); }
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}
