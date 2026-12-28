/* "Progression is mandatory": every session asks for a little more than the last one, and when every set reaches the
   top of its range the exercise moves to the next variation by itself. */
import type { Exercise } from './exercises.ts';
import type { DayKey } from './time.ts';
import type { Entry, ExLog, State } from './types.ts';

export const levelOf = (s: State, ex: Exercise): number => {
  const v = s.levels[ex.id];
  return v === undefined ? ex.start : Math.min(ex.vars.length - 1, Math.max(0, v));
};

/** The newest session of an exercise. */
export function lastLog(log: Entry[], id: string): ExLog | undefined {
  let at = -1, found: ExLog | undefined;
  for (const e of log) {
    if (e.at <= at || !e.ex) continue;
    const x = e.ex.find((l) => l.id === id && l.sets.length > 0);
    if (x) { at = e.at; found = x; }
  }
  return found;
}

/** What each set aims at today: one more rep (or 5 more seconds) than last time, inside the range. */
export function targets(ex: Exercise, level: number, last: ExLog | undefined): number[] {
  const step = ex.type === 'time' ? 5 : 1;
  if (!last || last.level !== level) return Array.from({ length: ex.sets }, () => ex.lo);
  return Array.from({ length: ex.sets }, (_, i) => {
    const before = last.sets[i] ?? last.sets[last.sets.length - 1] ?? ex.lo;
    return Math.min(ex.hi, Math.max(ex.lo, before + step));
  });
}

/** Every set at the top of the range: the next variation is earned. */
export const earnedNext = (ex: Exercise, l: ExLog): boolean => l.level < ex.vars.length - 1 && l.sets.length >= ex.sets && l.sets.every((r) => r >= ex.hi);
/** Every set under the range at a variation above the first: the one before would fit better. */
export const tooHard = (ex: Exercise, l: ExLog): boolean => l.level > 0 && l.sets.length > 0 && l.sets.every((r) => r < ex.lo);

export interface Best { level: number; value: number; day: DayKey }
/** The best set ever: the hardest variation first, then the most reps (or seconds) at it. */
export function best(log: Entry[], id: string): Best | null {
  let top: Best | null = null;
  for (const e of log) for (const l of e.ex ?? []) {
    if (l.id !== id) continue;
    const value = Math.max(0, ...l.sets);
    if (!value) continue;
    if (!top || l.level > top.level || (l.level === top.level && value > top.value)) top = { level: l.level, value, day: e.day };
  }
  return top;
}
/** A set better than any before it at the same variation. */
export function isRecord(log: Entry[], l: ExLog): boolean {
  const value = Math.max(0, ...l.sets);
  if (!value) return false;
  let before = 0, seen = false;
  for (const e of log) for (const x of e.ex ?? []) if (x.id === l.id && x.level === l.level) { seen = true; before = Math.max(before, ...x.sets); }
  return seen && value > before;
}
