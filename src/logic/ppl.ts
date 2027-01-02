/* The lifting days, as the book prints them: the day of the Push/Pull/Legs program, its rows with sets, reps, RPE, rest
   and the technique of the last set. Only an exercise that does not suit the athlete changes, first with the two
   substitutions printed next to it, and every change says why. Pure. */
import { byHandOnly, LIFTS, liftById, type Lift, type Technique } from '../data/lifts.ts';
import { programByNumber, type BookDay, type BookPack, type BookRow } from './book.ts';
import { pair, restSec, show, middle, type Prescription } from './lifting.ts';
import { bookDayOf, kneeSore } from './plan.ts';
import type { DayKey } from './time.ts';
import type { Split, State } from './types.ts';

/** What makes an exercise wrong for the athlete today. */
export interface Limits { noAxial: boolean; kneeSensitive: boolean; weightKg: number | null }
export const limitsOf = (s: State, day: DayKey): Limits => ({ noAxial: s.settings.noAxial, kneeSensitive: kneeSore(s.log, day), weightKg: s.profile.weightKg });

/** From this body weight the exercises that lift the whole body go to their substitutions (chapter 4 sends whoever cannot
 *  do pull-ups yet to the machine). */
export const HEAVY = 100;
const WHOLE_BODY = ['pull_up', 'chin_up', 'dip', 'ghr', 'nordic', 'hanging_leg_raise', 'dragon_flag'];
export const tooHeavy = (e: Lift, l: Limits): boolean => l.weightKg !== null && l.weightKg >= HEAVY && WHOLE_BODY.includes(e.id);

/** Why an exercise does not suit the athlete, or an empty string when it does. */
export function whyNot(e: Lift, l: Limits): string {
  if (l.noAxial && e.axial) return 'fără greutate pe spate';
  if (l.kneeSensitive && e.kneeHeavy) return 'genunchiul a durut în ultimele 7 zile';
  return tooHeavy(e, l) ? 'prea greu deocamdată la greutatea ta' : '';
}

/** The codes of the table's "Last Set Intensity Technique" column. */
export type BookTech = Extract<Technique, 'lengthened' | 'drop' | 'myo' | 'cheat'>;
const TECH: Record<string, BookTech> = { LP: 'lengthened', DS: 'drop', MR: 'myo', CR: 'cheat' };
export const TECH_TEXT: Record<BookTech, { name: string; how: string }> = {
  lengthened: { name: 'Parțiale în întindere', how: 'După ultima repetare completă mai faci 4–5 jumătăți de repetare, în partea în care mușchiul e întins.' },
  drop: { name: 'Dropset', how: 'La capătul seriei scazi greutatea cu un sfert și continui imediat cu încă 3–5 repetări.' },
  myo: { name: 'Myo-reps', how: 'După serie, 3–4 respirații adânci, apoi încă 3–4 repetări. Repeți de 2–3 ori, cu aceeași greutate.' },
  cheat: { name: 'Repetări trișate', how: 'Ultimele 2–3 repetări le urci cu un elan mic, apoi cobori încet, controlat.' },
};

/** Where an option comes from: the printed exercise, then the two substitutions printed next to it. */
export const FROM_TEXT = ['cel din carte', 'prima variantă din carte', 'a doua variantă din carte'];
export const swapKey = (program: number, bookDay: number, row: number): string => `${program}:${bookDay}:${row}`;

interface Option { e: Lift; from: 0 | 1 | 2 }

/** The printed exercise and its substitutions. The table leaves the help on pull-ups to the lifter: whoever is too heavy
 *  for free ones gets the machine. */
function options(r: BookRow, l: Limits): Option[] {
  const list: Option[] = [], help = liftById('assisted_pull');
  const add = (id: string, from: 0 | 1 | 2) => {
    const own = liftById(id), e = own && help && id === 'pull_up' && tooHeavy(own, l) && !whyNot(help, l) ? help : own;
    if (e && !list.some((o) => o.e.id === e.id)) list.push({ e, from });
  };
  add(r.id, 0); add(r.s1id, 1); add(r.s2id, 2);
  return list;
}

export interface Choice { e: Lift; swapped: string; byHand: boolean }
/** A row nothing in the library suits: left out, with the reason. */
export interface Skipped { skip: string }

/** The exercise done for each row of a day: the printed one, a printed substitution, or the nearest one in the library. */
export function choices(day: BookDay, l: Limits, picked: (row: number) => string | undefined): Array<Choice | Skipped> {
  const lists = day.rows.map((r) => options(r, l));
  // one line per exercise and day: the athlete's picks stand, each of them once, and the other rows go around them
  const hands = new Set<string>();
  const byHand = day.rows.map((_, j) => {
    const e = liftById(picked(j) ?? '');
    if (!e || hands.has(e.id)) return undefined;
    hands.add(e.id);
    return e;
  });
  const taken = new Set([...hands, ...lists.flatMap((opts, j) => opts.filter((o) => o.from === 0 && !byHand[j] && !whyNot(o.e, l)).map((o) => o.e.id))]);
  return day.rows.map((r, j) => {
    const opts = lists[j] ?? [], own = opts.find((o) => o.from === 0)?.e;
    const hand = byHand[j];
    if (hand) return { e: hand, swapped: hand.id === r.id || hand.id === own?.id ? '' : 'ales de tine în locul celui din tabel', byHand: true };
    const why = own ? whyNot(own, l) || (hands.has(own.id) ? 'îl ai deja azi, ales de tine' : '') : 'nu e în bibliotecă';
    if (own && !why) return { e: own, swapped: '', byHand: false };
    const printed = opts.find((o) => o.from > 0 && !whyNot(o.e, l) && !taken.has(o.e.id));
    if (printed) { taken.add(printed.e.id); return { e: printed.e, swapped: `${why}: înlocuirea ${printed.from} din carte`, byHand: false }; }
    const near = own ? LIFTS.find((e) => e.pattern === own.pattern && !byHandOnly(e) && !whyNot(e, l) && !taken.has(e.id)) : undefined;
    if (near) { taken.add(near.id); return { e: near, swapped: `${why}: nici înlocuirile din carte nu se potrivesc, așa că am ales același tip de mișcare`, byHand: false }; }
    return { skip: `${r.en}: ${why}, iar biblioteca nu are o variantă potrivită` };
  });
}

/** One exercise of the day, ready for the timer. */
export interface LiftPlan {
  row: number;
  key: string;
  lift: Lift;
  /** The English name the table prints. */
  printed: string;
  sets: number;
  rx: Prescription;
  repsText: string;
  early: string;
  last: string;
  restText: string;
  tech: BookTech | null;
  /** The superset's number, or empty. */
  superset: string;
  swapped: string;
  byHand: boolean;
  /** What a tap can switch to, with why one does not fit. */
  choices: Array<{ id: string; name: string; from: 0 | 1 | 2; why: string }>;
  /** The athletic program: the label of the pair ("1a") and reps counted on each side. */
  pair?: string;
  side?: boolean;
  /** The system: a top set at the week's RIR, then back-off sets this share lighter (0: the same weight). */
  backoff?: number;
  /** A deload or a block that keeps the strength: the weight of last time, held. */
  hold?: 'deload' | 'keep';
  /** How it is done today: the handles, the tempo, the stance. */
  note?: string;
}
export interface LiftDay { program: number; bookDay: number; name: string; time: string; rows: LiftPlan[]; skipped: string[] }

function planned(r: BookRow, c: Choice, row: number, first: boolean, l: Limits, key: string): LiftPlan {
  const wu = pair(r.wu), timedRow = /s$/.test(r.reps);
  const reps: [number, number] = c.e.reps ?? (c.e.timed && !timedRow ? [15, 60] : timedRow && !c.e.timed ? [10, 15] : pair(r.reps));
  const repsText = c.e.reps ? c.e.reps.join('–') : c.e.timed && !timedRow ? '15–60 s' : timedRow && !c.e.timed ? '10–15' : show(r.reps);
  const printedTech = TECH[r.tech];
  const tech = printedTech && (c.e.id === r.id || c.e.techniques.includes(printedTech)) ? printedTech : null;
  return {
    row, key, lift: c.e, printed: r.printed ?? r.en, sets: r.ws, repsText, early: show(r.early), last: show(r.last), restText: show(r.rest), tech, superset: r.ss,
    rx: { reps, earlyRpe: middle(r.early), lastRpe: middle(r.last), rest: restSec(r.rest), warmups: first ? wu[1] : wu[0] },
    swapped: c.swapped, byHand: c.byHand,
    choices: options(r, l).map((o) => ({ id: o.e.id, name: o.e.name, from: o.from, why: whyNot(o.e, l) })),
  };
}

/** The day of the program for a lifting block; null when the book has no such day. */
export function liftDay(pack: BookPack, s: State, day: DayKey, split: Split, variant: 0 | 1, program: number): LiftDay | null {
  const d = programByNumber(pack, program)?.days[bookDayOf(split, variant)];
  if (!d) return null;
  const index = bookDayOf(split, variant), l = limitsOf(s, day);
  const picks = choices(d, l, (j) => s.swaps[swapKey(program, index, j)]);
  const rows = d.rows.flatMap((r, j) => { const c = picks[j]; return c && 'e' in c ? [planned(r, c, j, j === 0, l, swapKey(program, index, j))] : []; });
  const skipped = picks.flatMap((c) => (c && 'skip' in c ? [c.skip] : []));
  // a partner left out: the other half is done on its own, with a rest of its own
  for (const x of rows) if (x.superset && !rows.some((y) => y !== x && y.superset === x.superset)) { x.superset = ''; x.rx.rest = [60, 120]; x.restText = '1–2 min'; }
  return { program, bookDay: index, name: d.name, time: show(d.time), rows, skipped };
}
