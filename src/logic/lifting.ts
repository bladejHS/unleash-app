/* Progression with weights, the same rules as RUNG (chapters 4 and 7 of "The Muscle Ladder"): double progression,
   corrections of 5–10% when a set's effort misses its target, the dumbbell ceiling, the estimated maximum (Epley) and
   where strength is going. Pure. */
import { barOf, type Lift } from '../data/lifts.ts';
import { addDays, daysBetween, type DayKey } from './time.ts';
import type { Entry, LiftLog } from './types.ts';

export interface SetLog { kg: number; reps: number; rpe: number | null }
export interface Prescription {
  reps: [number, number];
  earlyRpe: number;
  lastRpe: number;
  /** Seconds between sets, as printed: "2-3 min" is [120, 180]. */
  rest: [number, number];
  warmups: number;
}

/** What moved the weight, or kept it. */
export type Why = 'first' | 'top' | 'easy' | 'over' | 'hard' | 'under' | 'same';
export interface Suggestion { kg: number | null; reps: string; note: string; why: Why }

// ---- the printed table, in numbers
/** "6-8", "~7-8", "3-4 min", "30 sec" as a pair of numbers. */
export function pair(text: string): [number, number] {
  const n = [...text.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
  const lo = n[0] ?? 0;
  return [lo, n[1] ?? lo];
}
export const middle = (text: string): number => { const [a, b] = pair(text); return (a + b) / 2; };
export const restSec = (text: string): [number, number] => { const [a, b] = pair(text); return /sec|\ds$/.test(text) ? [a, b] : [a * 60, b * 60]; };
/** En dashes and Romanian units, for the screen. */
export const show = (text: string): string => text.replace(/(\d)-(\d)/g, '$1–$2').replace(/\s*sec$/, ' s');

/** "1 repetare", "8 repetări", "20 de repetări". */
export function many(n: number, one: string, more: string): string {
  const r = Math.abs(n) % 100, de = n !== 0 && (r === 0 || r >= 20) && Number.isInteger(n);
  return `${ro(n)} ${n === 1 ? one : `${de ? 'de ' : ''}${more}`}`;
}

/** Two decimals at most: the small plates give weights such as 11,25. */
export const ro = (v: number): string => v.toLocaleString('ro-RO', { maximumFractionDigits: 2 });
const roundTo = (v: number, step: number) => (step > 0 ? Math.round(v / step) * step : Math.round(v * 2) / 2);

/** What a set really lifts, kg: pull-ups and dips carry the body plus any plates, the assisted machine takes its own off. */
export const loadOf = (e: Lift, kg: number, bodyKg: number): number => (e.assisted ? Math.max(0, bodyKg - kg) : bodyKg * (e.body ?? 0) + kg);

const setsOf = (l: LiftLog): SetLog[] => l.sets.filter((s) => s.reps > 0).map((s) => ({ kg: s.kg, reps: s.reps, rpe: s.rpe ?? null }));

/** One session of an exercise. */
export interface Done { day: DayKey; at: number; lo: number; hi: number; sets: SetLog[] }

/** Every session of an exercise, oldest first, as typed. */
export function sessionsOf(id: string, log: Entry[]): Done[] {
  const out: Done[] = [];
  for (const e of log) for (const l of e.lifts ?? []) {
    if (l.id !== id) continue;
    const sets = setsOf(l);
    if (sets.length) out.push({ day: e.day, at: e.at, lo: l.lo, hi: l.hi, sets });
  }
  return out.sort((a, b) => a.at - b.at);
}

/** The sessions with what each set really lifted, for the estimated maximum. */
export const historyOf = (e: Lift, log: Entry[], bodyKg: number): Done[] =>
  sessionsOf(e.id, log).map((d) => ({ ...d, sets: d.sets.map((s) => ({ ...s, kg: loadOf(e, s.kg, bodyKg) })) }));

/** The last working sets of an exercise. When it is done with other reps on another day, the session with the same reps
 *  counts, if it is not much older: 50 kg × 4 says little about a set of 8. */
export function lastDone(id: string, reps: [number, number], log: Entry[]): Done | undefined {
  const all = sessionsOf(id, log), latest = all.at(-1);
  const same = [...all].reverse().find((d) => d.lo === reps[0] && d.hi === reps[1]);
  return latest && same && daysBetween(same.day, latest.day) <= 21 ? same : latest;
}

/** The weight for these reps when last time's were far from them, from the estimated maximum. Null when they are close
 *  enough to go on from the same weight. */
function converted(e: Lift, rx: Prescription, sets: SetLog[], dbMax: number): number | null {
  const [lo, hi] = rx.reps, kg = sets[0]?.kg ?? 0;
  if (e.body || e.assisted || e.timed || e.step <= 0 || kg <= 0) return null;
  if (!sets.every((s) => s.reps < lo - 1) && !sets.every((s) => s.reps > hi + 2)) return null;
  const goal = bestE1rm(sets) / (1 + (Math.min(lo + 1, hi) + 10 - rx.lastRpe) / 30);
  return Math.min(Math.max(e.step, Math.min(kg, barOf(e)), roundTo(goal, e.step)), e.equipment.includes('db') ? dbMax : Infinity);
}

/** The least a weight can go down to: one step, or the empty bar once it was reached. */
const least = (e: Lift, kg: number) => Math.max(e.step, kg >= barOf(e) ? barOf(e) : 0);

/** A share off a working weight, in steps the exercise has; the weight itself when one step would take off far more. */
function down(e: Lift, kg: number, share: number): number {
  if (e.step <= 0 || kg <= 0) return kg;
  const near = roundTo(kg * (1 - share), e.step), next = near < kg ? near : e.step / kg <= 0.15 ? kg - e.step : kg;
  return next < least(e, kg) ? Math.min(kg, least(e, kg)) : next;
}

/** What to aim for next time, from the last session's working sets. */
export function suggestNext(e: Lift, rx: Prescription, last: SetLog[] | undefined, dbMax: number): Suggestion {
  const [lo, hi] = rx.reps;
  const range = `${lo}–${hi}`;
  const sets = (last ?? []).filter((x) => x.reps > 0);
  if (!sets.length) {
    if (e.timed) return { kg: null, reps: range, why: 'first', note: 'Prima dată: ține poziția cât o poți ține corect și oprește-te când nu mai e curată.' };
    if (e.body || e.step === 0) return { kg: null, reps: range, why: 'first', note: `Prima dată: doar cu greutatea corpului. Dacă nu ies ${many(lo, 'repetare', 'repetări')} curate, ia o variantă mai ușoară.` };
    return { kg: null, reps: range, why: 'first', note: e.assisted
      ? 'Prima dată: alege un ajutor cu care faci repetările curat. Kilogramele aparatului te ajută, deci progresul înseamnă mai puține.'
      : 'Prima dată: alege o greutate cu care ești sigur că faci repetările curat. Dacă la ultima serie îți mai rămân 2–3 repetări, urci data viitoare.' };
  }
  const fit = converted(e, rx, sets, dbMax);
  if (fit != null) {
    const done = sets.map((x) => x.reps), few = Math.min(...done), most = Math.max(...done), was = sets[0]?.kg ?? 0;
    return { kg: fit, reps: range, why: fit < was ? 'under' : fit > was ? 'over' : 'same', note: `Data trecută ai făcut ${few === most ? '' : `${few}–`}${many(most, 'repetare', 'repetări')}. ${fit === was ? `După maximul tău estimat, aceeași greutate merge și pentru ${range}.` : `Pentru ${range}, din maximul tău estimat ies ${ro(fit)} kg.`}` };
  }
  const first = sets[0], lastSet = sets[sets.length - 1];
  if (!first || !lastSet) return { kg: null, reps: range, why: 'first', note: '' };
  const kg = first.kg, step = e.step;
  const atCeiling = e.equipment.includes('db') && kg + step > dbMax;
  // overshoot: an effort more than one point above the target means 5–10% less (chapter 7)
  if (lastSet.rpe != null && lastSet.rpe > rx.lastRpe + 1) {
    const over = `Ultima serie a ieșit la RPE ${ro(lastSet.rpe)}, peste ținta de ${ro(rx.lastRpe)}`;
    if (e.assisted) return { kg: kg + step, reps: range, why: 'hard', note: `${over}: cu ${ro(step)} kg mai mult ajutor.` };
    if (kg <= 0) return { kg, reps: range, why: 'hard', note: `${over}: oprește-te cu o repetare mai devreme sau ia o variantă mai ușoară.` };
    const next = e.body ? Math.max(0, kg - step) : down(e, kg, 0.07);
    return { kg: next, reps: range, why: 'hard', note: next === kg ? `${over}: rămâi la ${ro(kg)} kg și oprește-te cu o repetare mai devreme.` : `${over}: ${next > 0 ? `cobori la ${ro(next)} kg` : 'renunți la greutatea în plus'} și rămâi în interval.` };
  }
  const allTop = sets.every((x) => x.reps >= hi);
  const easy = lastSet.rpe != null && lastSet.rpe < rx.lastRpe - 1 && lastSet.reps >= lo;
  const why = allTop ? 'top' : 'easy';
  if ((allTop || easy) && step > 0) {
    if (e.assisted) {
      if (kg <= step) return { kg: 0, reps: range, why, note: 'Aproape fără ajutor: încearcă Pull-Up liber.' };
      return { kg: kg - step, reps: range, why, note: `${allTop ? `Toate seriile au atins ${many(hi, 'repetare', 'repetări')}` : `RPE ${ro(lastSet.rpe ?? 0)}, sub țintă`}: cu ${ro(step)} kg mai puțin ajutor.` };
    }
    if (atCeiling) return { kg, reps: `${hi}+`, why, note: `Ai ajuns la cele mai grele gantere, de ${dbMax} kg. Progresezi altfel: repetări peste interval, coborâre de 3 secunde și o pauză de o secundă în întindere.` };
    const next = roundTo(kg + step, step), more = ro(next - kg);
    return { kg: next, reps: range, why, note: easy && !allTop ? `RPE ${ro(lastSet.rpe ?? 0)}, sub țintă: urci greutatea cu ${more} kg.` : `Toate seriile au atins ${many(hi, 'repetare', 'repetări')}: +${more} kg și revii la ${lo}.` };
  }
  const kept = e.assisted ? 'Același ajutor' : kg > 0 ? 'Aceeași greutate' : e.timed ? 'Aceeași poziție' : 'Tot cu greutatea corpului';
  if (allTop && step === 0) {
    const own = kg > 0 ? kg : null;
    return { kg: own, reps: `${hi + 2}`, why, note: `${kept}: adaugi repetări, o coborâre mai lentă sau o variantă mai grea.` };
  }
  const weakest = sets.reduce((a, b) => (b.reps < a.reps ? b : a));
  return { kg, reps: `${Math.min(hi, weakest.reps + 1)}+`, why: 'same', note: `${kept}. Încearcă cel puțin o repetare în plus pe seria cu ${weakest.reps}.` };
}

const span = (lo: number, hi: number): string => (lo === hi ? String(lo) : `${lo}–${hi}`);

/** The top set of a main lift (the training system, 2027-01-04): the weight for the week's reps at its reps in reserve,
 *  from the estimated maximum of the last top set, never more than 7.5% over it. Only the first set counts: the back-off
 *  sets after it are lighter on purpose. */
export function suggestTop(e: Lift, rx: Prescription, last: SetLog[] | undefined, dbMax: number): Suggestion {
  const top = (last ?? []).find((x) => x.reps > 0);
  if (!top || top.kg <= 0 || e.step <= 0 || e.body || e.assisted || e.timed) return suggestNext(e, rx, last, dbMax);
  const [lo, hi] = rx.reps, rir = Math.max(0, 10 - rx.lastRpe), max = e1rm(top.kg, top.reps, top.rpe);
  const goal = roundTo(max / (1 + (Math.min(lo + 1, hi) + rir) / 30), e.step);
  const kg = Math.max(least(e, top.kg), Math.min(goal, roundTo(top.kg * 1.075, e.step), e.equipment.includes('db') ? dbMax : Infinity));
  return { kg, reps: span(lo, hi), why: kg > top.kg ? 'over' : kg < top.kg ? 'under' : 'same', note: `Setul de vârf: ${ro(kg)} kg pentru ${span(lo, hi)} repetări cu ${ro(rir)} în rezervă, din maximul estimat de ${ro(max)} kg. Apoi seriile mai ușoare.` };
}

/** A weight held on purpose: the deload week, a block that keeps the strength with little, or power and holds done by
 *  intent, where the load stays and the speed (or the seconds) is the aim. */
export function suggestHeld(e: Lift, rx: Prescription, last: SetLog[] | undefined, why: 'deload' | 'keep' | 'intent'): Suggestion {
  const kg = (last ?? []).find((x) => x.reps > 0)?.kg;
  if (kg === undefined) return suggestNext(e, rx, last, Infinity);
  const [lo, hi] = rx.reps, reps = span(lo, hi);
  const note = why === 'deload' ? 'Săptămâna 5: aceleași kilograme ca data trecută; te oprești cu 3 repetări în rezervă.'
    : why === 'keep' ? 'Blocul ăsta păstrează forța: aceleași kilograme ca data trecută, un set de vârf și o serie mai ușoară.'
      : e.timed ? `Ții ${reps} s pe fiecare parte, controlat.` : 'Aceeași greutate: fiecare repetare cât de rapid poți; seria se oprește când încetinește.';
  return { kg, reps, why: 'same', note };
}

/** The back-off sets after a top set: a share lighter, in the steps the exercise has. */
export const backoffKg = (e: Lift, kg: number, share: number): number => (share > 0 ? down(e, kg, share) : kg);

/** Inside the session: a set more than one RPE point off its target moves the next set's weight by 5–10%. */
export function correctSet(e: Lift, kg: number, rpe: number | null, target: number, dbMax: number): { kg: number; note: string } | null {
  if (rpe == null || (kg <= 0 && !e.body) || e.step <= 0) return null;
  const off = rpe - target;
  if (Math.abs(off) <= 1) return null;
  const share = Math.abs(off) >= 2 ? 0.1 : 0.05;
  const goal = ro(target);
  // here the body is most of the load, so a percentage of the plates means nothing: they move by whole steps
  if (e.assisted || e.body) {
    const next = Math.max(0, kg + e.step * (share > 0.05 ? 2 : 1) * (off > 0 === !!e.assisted ? 1 : -1));
    return next === kg ? null : { kg: next, note: `Mai ${off > 0 ? 'greu' : 'ușor'} decât ținta (RPE ${goal}): seria următoare cu ${ro(next)} kg ${e.assisted ? 'ajutor' : 'în plus'}.` };
  }
  if (off > 0) {
    const next = Math.max(least(e, kg), Math.min(kg - e.step, roundTo(kg * (1 - share), e.step)));
    return next < kg ? { kg: next, note: `Mai greu decât ținta (RPE ${goal}): seria următoare cu ${ro(next)} kg.` } : null;
  }
  const next = Math.max(kg + e.step, roundTo(kg * (1 + share), e.step));
  if ((e.equipment.includes('db') && next > dbMax) || next > kg * 1.15) return { kg, note: `Mai ușor decât ținta (RPE ${goal}), dar saltul de greutate e prea mare: aceeași greutate, 1–3 repetări în plus.` };
  return { kg: next, note: `Mai ușor decât ținta (RPE ${goal}): seria următoare cu ${ro(next)} kg.` };
}

/** Estimated maximum for one rep (Epley), with the reps left in reserve added when the effort is known. */
export function e1rm(kg: number, reps: number, rpe: number | null = null): number {
  if (kg <= 0 || reps <= 0) return 0;
  const total = reps + (rpe != null ? Math.max(0, 10 - rpe) : 0);
  return Math.round((total <= 1 ? kg : kg * (1 + total / 30)) * 10) / 10;
}
export const bestE1rm = (sets: SetLog[]): number => sets.reduce((m, x) => Math.max(m, e1rm(x.kg, x.reps, x.rpe)), 0);

/** A session whose estimated maximum beats every one before it. */
export function isRecord(e: Lift, sets: SetLog[], before: Entry[], bodyKg: number): boolean {
  const now = bestE1rm(sets.map((s) => ({ ...s, kg: loadOf(e, s.kg, bodyKg) })));
  const past = historyOf(e, before, bodyKg);
  return now > 0 && past.length > 0 && now > Math.max(...past.map((d) => bestE1rm(d.sets)));
}

/** Specific warm-up sets for a working weight (chapter 4). `least`: the empty bar, for a barbell lift. */
export function warmupSets(workKg: number, count: number, step = 2.5, floor = 0): { kg: number; reps: string }[] {
  const plans: Record<number, [number, string][]> = {
    1: [[0.6, '6–10']],
    2: [[0.5, '6–10'], [0.7, '4–6']],
    3: [[0.45, '6–10'], [0.65, '4–6'], [0.85, '3–4']],
    4: [[0.45, '6–10'], [0.6, '4–6'], [0.75, '3–5'], [0.85, '2–4']],
  };
  const plan = plans[Math.min(4, Math.max(1, count))] ?? [];
  const r = (v: number) => (step > 0 ? Math.round(v / step) * step : Math.round(v));
  const ramp = count <= 0 ? [] : plan.map(([pct, reps]) => ({ kg: Math.max(floor, r(workKg * pct)), reps }));
  // under a light working weight there is room for fewer steps
  return ramp.filter((s, i) => s.kg > 0 && s.kg < workKg && s.kg !== ramp[i - 1]?.kg);
}

/** The average of the two best sessions: one exceptional day is not the new normal. */
function usualBest(h: Done[]): number {
  const top = h.map((d) => bestE1rm(d.sets)).sort((a, b) => b - a).slice(0, 2);
  return top.reduce((a, b) => a + b, 0) / Math.max(1, top.length);
}

/** Where strength is going, for NUTRIX: each lift's last four weeks against the four before, %, and of all these the one
 *  in the middle, so a weight typed wrong moves nothing. Null until two lifts were trained in both stretches. */
export function strengthChange(lifts: Done[][], today: DayKey): number | null {
  const from = addDays(today, -28), before = addDays(from, -28);
  const moved = lifts.flatMap((h) => {
    const now = h.filter((d) => d.day > from && d.day <= today), then = h.filter((d) => d.day > before && d.day <= from);
    const base = usualBest(then);
    return now.length >= 2 && then.length >= 2 && base > 0 ? [(usualBest(now) / base - 1) * 100] : [];
  }).sort((a, b) => a - b);
  const low = moved[Math.floor((moved.length - 1) / 2)], high = moved[Math.floor(moved.length / 2)];
  return moved.length >= 2 && low != null && high != null ? Math.round((low + high) * 5) / 10 : null;
}

/** Strength change, %, between the first session and the best of the last two. */
export function strengthTrend(history: Done[]): number | null {
  if (history.length < 2) return null;
  const first = bestE1rm(history[0]?.sets ?? []);
  const last = Math.max(...history.slice(-2).map((h) => bestE1rm(h.sets)));
  return first > 0 ? Math.round(((last - first) / first) * 1000) / 10 : null;
}
