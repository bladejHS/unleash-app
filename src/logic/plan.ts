/* The plan of a day. From Monday 2027-01-04 it is the training system of the research (system.ts): three hard days and
   four that build the engine, two sessions a day, blocks of five weeks whose emphasis turns. Before that day it stays
   the week the athlete trained until then, kept here so the days already lived keep their blocks: the week of the book
   (page 15) in kickboxing, with the athletic program of the pictures (2026-12-30) and, from 2027-01-02, two sessions a
   day. A rule of the athlete changes everything where it would hurt: no landings from 120 kg up or while a knee hurts. */
import { ATH_PLANS, ATH_PROGRAM, type AthDay } from '../data/athletic.ts';
import type { GymDay } from '../data/system.ts';
import { athHalfMin, condDose, condPhases, COND_NAMES, lowerDay, minutesOf, type CondId } from './athletic.ts';
import type { CardioSpec } from './cardio.ts';
import type { Focus } from './combos.ts';
import type { WorkoutId } from './exercises.ts';
import { jumpsGate, kneeSore } from './knee.ts';
import { halfOf, isDeload, kmhText, legsDose, mondayPrep, pieceSec, SYSTEM_START, sundayRun, WALK_KMH, type Sunday } from './prep.ts';
import type { RoutineId } from './routines.ts';
import { RUN_STEPS } from './runwalk.ts';
import { systemPlan } from './system.ts';
import { daysBetween, weekday, type DayKey } from './time.ts';
import type { Entry, Pace, Split, State } from './types.ts';

export { jumpsGate, KNEE_SORE, kneeNote, kneeSore, LAND_MAX_KG } from './knee.ts';
export { nextRunStage, RUN_SEC, RUN_STEPS, runDose, runSegments, runSplit, runStageOf } from './runwalk.ts';

export type Mode = 'shadow' | 'bag' | 'feet' | 'rope' | 'react' | 'free';

interface BlockBase {
  id: string;
  /** English, like the book. */
  title: string;
  dose: string;
  /** Minutes it takes. */
  min: number;
  /** What the book asks for, in Romanian. */
  book: string;
  /** Why it differs from the book, when it does. */
  swap?: string;
  /** The second session of the day, a few hours after the first. */
  second?: true;
}
export type Block = BlockBase & (
  /** `pace`: the caller's speed whatever the settings say (technique calm, fight pace fast); `bursts`: 15-second
   *  all-out bursts in every round. */
  | { kind: 'rounds'; rounds: number; work: number; rest: number; focus: Focus | null; mode: Mode; pace?: Pace; bursts?: number }
  | { kind: 'workout'; workout: WorkoutId }
  | { kind: 'lift'; split: Split; variant: 0 | 1; program: number }
  | { kind: 'prep'; mode: 'test' | 'chain' | 'doses' }
  | { kind: 'pace'; legs: number[]; rest: number; per1k: number | null; easy: number | null; test: boolean; bike: boolean; warm: number }
  | { kind: 'routine'; routine: RoutineId }
  | { kind: 'walk'; steps: number }
  | { kind: 'shower'; cycles: number }
  | { kind: 'meditation'; sec: number }
  | { kind: 'breath'; sec: number }
  | { kind: 'intervals'; sets: number; work: number; rest: number; move: string; how: string }
  | { kind: 'run'; sec: number }
  | { kind: 'cond'; cond: CondId }
  | { kind: 'ath'; day: AthDay }
  /** A lifting day of the system; `lead`: the bike sprints that open it. */
  | { kind: 'gym'; day: GymDay; lead: number }
  | { kind: 'cardio'; spec: CardioSpec }
);

export interface PlanDay {
  idx: number;
  title: string;
  muscles: string;
  tips: string[];
  blocks: Block[];
}

// ---- the lifting days
export const SPLITS: Split[] = ['push', 'pull', 'legs'];
export const SPLIT_NAMES: Record<Split, string> = { push: 'Push', pull: 'Pull', legs: 'Legs' };
/** The book's two days of each kind: #1 leans on strength, #2 on muscle. */
export const VARIANT_FOCUS = ['Strength Focus', 'Hypertrophy Focus'];
/** Program 20 is the one for little time and every level: the book's lifting days here sit next to kickboxing. */
export const AUTO_PROGRAM = 20;
export const programOf = (s: State): number => (s.settings.ppl === 'auto' ? AUTO_PROGRAM : Number(s.settings.ppl));
/** The day of the program's table: Push #1, Pull #1, Legs #1, Push #2, Pull #2, Legs #2. */
export const bookDayOf = (split: Split, variant: 0 | 1): number => variant * 3 + SPLITS.indexOf(split);

/** Which of the two days of a kind is next: the other one than last time, so a missed week does not skip one. A day
 *  already trained keeps what was done on it. */
export function liftVariant(log: Entry[], day: DayKey, split: Split): 0 | 1 {
  const at = SPLITS.indexOf(split);
  let last: Entry | undefined;
  for (const e of log) {
    if (e.kind !== 'lift' || (e.program ?? 0) >= ATH_PROGRAM || e.bookDay === undefined || e.bookDay % 3 !== at || e.day > day) continue;
    if (!last || e.day > last.day || (e.day === last.day && e.at > last.at)) last = e;
  }
  if (!last || last.bookDay === undefined) return 0;
  const was: 0 | 1 = last.bookDay >= 3 ? 1 : 0;
  if (last.day === day) return was;
  return was === 0 ? 1 : 0;
}

const ATH_SWAP = 'Din programul de atletism din pozele tale: exercițiile în perechi (1a, apoi 1b), cu kilogramele notate la fiecare serie. Exercițiile sunt cele din poze, niciunul înlocuit.';
function athBlock(id: string, day: AthDay, book: string, half: boolean): Block {
  const p = ATH_PLANS[day], min = half ? athHalfMin(p.min) : p.min;
  return { id, title: p.title, dose: `${min} min`, min, book, kind: 'ath', day, swap: half ? 'Săptămâna de deload: jumătate din seriile fiecărui exercițiu, cu aceleași kilograme. Încălzirea rămâne întreagă.' : ATH_SWAP };
}
const COND_MIN: Record<CondId, number> = { speed: 60, anaerobic: 45, aerobic: 55, row: 55, zone2: 52 };
const Z2_SWAP = 'La cererea ta: 40 de minute de alergare ușoară în zona 2, la ritm de conversație.';
/** A running or rowing session; unless said otherwise, the second of the day. */
function condBlock(id: string, cond: CondId, half: boolean, swap = 'Din programul de atletism din pozele tale.', second = true): Block {
  const when: { second?: true } = second ? { second: true } : {};
  if (half) return { id, title: cond === 'row' ? 'Row 5,000 m' : COND_NAMES[cond], dose: condDose(cond, true), min: minutesOf(condPhases(cond, [], true)), book: '', kind: 'cond', cond, swap: 'Săptămâna de deload: jumătate din sesiune, în ritm ușor. Încălzirea și răcirea rămân întregi.', ...when };
  return { id, title: COND_NAMES[cond], dose: condDose(cond), min: COND_MIN[cond], book: '', kind: 'cond', cond, swap, ...when };
}
const inSecond = (b: Block): Block => ({ ...b, second: true });

// ---- the kilometre, from the second block
/** Ten minutes of easy running before the pieces. */
export const WARM_SEC = 600;
/** Without the Sunday jog there are no run/walk steps to climb: the warm-up runs all of its ten minutes, as the zone 2
 *  runs of Tuesday and Friday do for forty. */
const WARM_STEP = RUN_STEPS.length - 1;
function paceBlock(s: State, day: DayKey, run: Extract<Sunday, { base: false }>): Block {
  const { test, legs, rest, per1k, easy, why } = run;
  const bike = kneeSore(s.log, day), work = legs.reduce((t, m) => t + (per1k ? pieceSec(per1k, m) : Math.round(m * 0.33)), 0);
  const min = Math.round((WARM_SEC + 60 + work + rest * Math.max(0, legs.length - 1) + 180) / 60);
  const title = bike ? (test ? 'AirBike Interval Test' : 'AirBike Intervals') : test ? '1 km Test' : '1 km Intervals';
  const dose = bike ? (test ? '4 min tare' : `${legs.length} bucăți`) : test ? '1000 m contra timp' : legsDose(legs, per1k);
  const swap = bike
    ? `Genunchiul a durut în ultimele 7 zile: ${test ? 'patru minute tare' : 'aceleași bucăți'} pe AirBike sau pe rower, fără impact.`
    : `${why} Înainte: 10 minute de alergare ușoară${easy ? ` la ${kmhText(easy)}` : ''} și mers la ${kmhText(WALK_KMH)}, cu banda la 1% înclinare.`;
  return { id: 'sun-jog', title, dose, min, book: '20 min jogging', swap, kind: 'pace', legs, rest, per1k, easy, test, bike, warm: WARM_STEP };
}

// ---- the days
const roundsMin = (rounds: number, work: number, rest: number) => Math.round((rounds * work + (rounds - 1) * rest) / 60);

export const DAY_TITLES = ['Combat & Speed', 'Upper Body 1', 'Off Day & Anaerobic', 'Combat Training II', 'Upper Body 2', 'Mobility & Aerobic', 'Lower Body'];

/** The day of the plan: the system from its first Monday; before it the old week, whose fifth week was the deload. */
export function planFor(s: State, day: DayKey): PlanDay {
  if (day >= SYSTEM_START) return systemPlan(s, day);
  const half = isDeload(s, day), plan = weekPlan(s, day, half);
  return half ? { ...plan, tips: ['Săptămâna de deload: jumătate din volum, aceleași kilograme', ...plan.tips] } : plan;
}

function weekPlan(s: State, day: DayKey, half: boolean): PlanDay {
  const idx = weekday(day), rest = s.settings.restSec;
  const rounds = (id: string, title: string, all: number, work: number, pause: number, focus: Focus | null, mode: Mode, book: string, swap?: string): Block => {
    const n = half ? halfOf(all) : all;
    return {
    id, title, dose: `${n} × ${work / 60} min`, min: roundsMin(n, work, pause), book, kind: 'rounds', rounds: n, work, rest: pause, focus, mode, ...(swap ? { swap } : {}),
    };
  };
  switch (idx) {
    case 0: {
      const prep = mondayPrep(s, day);
      return {
        idx, title: DAY_TITLES[0] ?? '', muscles: '', tips: ['Accent pe jab și pe jocul de picioare', 'Genuflexiuni, abdomene, flotări și tracțiuni', 'Mișcare și lovituri', 'A doua sesiune: viteză, pe pistă'],
        blocks: [
          rounds('mon-shadow', 'Shadow Kickboxing', 5, 180, rest, 'jab', 'shadow', '5 × 3 min shadow boxing'),
          prep.test
            ? { id: 'mon-bw', title: 'Max Test', dose: 'squats, sit-ups, push-ups, pull-ups', min: 16, book: '10 min bodyweight workout: genuflexiuni, flotări, tracțiuni', kind: 'prep', mode: 'test', swap: `${prep.why} Două minute la fiecare, tracțiunile fără să lași bara.` }
            : { id: 'mon-bw', title: 'Bodyweight Chain', dose: `${Math.round(prep.share * 100)}% din maxim · ${prep.pause} s pauză`, min: 10, book: '10 min bodyweight workout: genuflexiuni, flotări, tracțiuni', kind: 'prep', mode: 'chain', swap: prep.why },
          rounds('mon-bag', 'Heavy Bag', 5, 180, rest, 'move', 'bag', '5 × 3 min heavy bag training'),
          condBlock('mon-speed', 'speed', half),
        ],
      };
    }
    case 1: return {
      idx, title: DAY_TITLES[1] ?? '', muscles: ATH_PLANS.upper1.muscles, tips: ['Încălzirea umerilor', 'Upper 1 în perechi, cu kilograme', 'Mișcări lente și curate', 'A doua sesiune: alergare în Zona 2'],
      blocks: [
        { id: 'tue-stretch', title: 'Full Body Stretching', dose: '15 min', min: 15, book: '15 min full body stretching, cu încălzirea umerilor', kind: 'routine', routine: 'stretch-push' },
        athBlock('tue-push', 'upper1', '60 min calisthenics: flotări (variante) și dips', half),
        rounds('tue-easy', 'Easy Shadow Kickboxing', 3, 180, 30, 'slow', 'shadow', '10 min easy shadow boxing'),
        condBlock('tue-z2', 'zone2', half, Z2_SWAP),
      ],
    };
    case 2: return {
      idx, title: DAY_TITLES[2] ?? '', muscles: '', tips: ['Mers prin natură', '1 minut rece, 1 minut cald', 'Un loc liniștit pentru meditație', 'A doua sesiune: efort anaerob, pe pistă'],
      blocks: [
        { id: 'wed-walk', title: 'Walk', dose: '10.000 de pași', min: 80, book: 'o plimbare de 10.000 de pași', kind: 'walk', steps: 10000 },
        { id: 'wed-shower', title: 'Cold & Warm Shower', dose: '3 × (1 min rece, 1 min cald)', min: 6, book: 'dușuri reci și calde, câte 1 minut', kind: 'shower', cycles: 3 },
        { id: 'wed-medit', title: 'Meditation', dose: '10 min', min: 10, book: 'meditație, într-un loc liniștit', kind: 'meditation', sec: 600 },
        condBlock('wed-anaer', 'anaerobic', half),
      ],
    };
    case 3: {
      const gate = jumpsGate(s, day);
      return {
        idx, title: DAY_TITLES[3] ?? '', muscles: '', tips: ['Prima sesiune: doar ramatul, în ritm constant', 'A doua sesiune: bătaia', 'Accent pe combinații', 'Schimbări de unghi și putere'],
        blocks: [
          condBlock('thu-row', 'row', half, 'La cererea ta, singur în prima sesiune: 10.000 m la aparatul de ramat, în ritm constant, cu timpul notat. Fără impact pe genunchi.', false),
          inSecond(gate.ok
            ? rounds('thu-rope', 'Jump Rope', 5, 180, 60, null, 'rope', '5 × 3 min jumping rope')
            : rounds('thu-rope', 'Footwork Rounds', 5, 180, 60, null, 'feet', '5 × 3 min jumping rope', `În loc de coardă, pași de luptă pe sol, fără aterizări. ${gate.why}`)),
          inSecond(rounds('thu-shadow', 'Shadow Kickboxing', 3, 180, rest, 'combo', 'shadow', '3 × 3 min shadow boxing')),
          inSecond(rounds('thu-bag', 'Heavy Bag', 10, 180, rest, 'power', 'bag', '10 × 3 min heavy bag training')),
        ],
      };
    }
    case 4: return {
      idx, title: DAY_TITLES[4] ?? '', muscles: ATH_PLANS.upper2.muscles, tips: ['Încălzirea umerilor', 'Upper 2 în perechi, cu kilograme', 'Lucru pe distanță', 'A doua sesiune: alergare în Zona 2'],
      blocks: [
        { id: 'fri-stretch', title: 'Full Body Stretching', dose: '15 min', min: 15, book: '15 min full body stretching, cu încălzirea umerilor', kind: 'routine', routine: 'stretch-pull' },
        athBlock('fri-pull', 'upper2', '60 min calisthenics: tracțiuni (variante)', half),
        rounds('fri-easy', 'Easy Shadow Kickboxing', 3, 180, 30, 'distance', 'shadow', '10 min easy shadow boxing'),
        condBlock('fri-z2', 'zone2', half, Z2_SWAP),
      ],
    };
    case 5: return {
      idx, title: DAY_TITLES[5] ?? '', muscles: '', tips: ['Întinderi: picioare, șolduri, partea de sus', 'Respirația 4-7-8', 'A doua sesiune: alergare aerobă, același timp la fiecare km'],
      blocks: [
        { id: 'sat-mob', title: 'Mobility Training', dose: '30 min', min: 30, book: '30 min mobility training', kind: 'routine', routine: 'mobility' },
        { id: 'sat-doses', title: 'Small Doses', dose: 'push-ups, sit-ups, squats, pull-ups', min: 8, book: '', kind: 'prep', mode: 'doses', swap: 'Adăugat pentru repetări: câteva serii departe de epuizare. Exersezi mișcarea fără să te obosească.' },
        { id: 'sat-medit', title: 'Meditation', dose: '10 min', min: 10, book: '10 min meditație', kind: 'meditation', sec: 600 },
        { id: 'sat-breath', title: 'Breathing: 4-7-8', dose: '10 min', min: 10, book: '10 min exerciții de respirație, metoda 4-7-8', kind: 'breath', sec: 600 },
        condBlock('sat-aerob', 'aerobic', half),
      ],
    };
    default: {
      // no jog any more (the athlete's request, 2027-01-02): the kilometre of the blocks, its test and its pieces, stay
      const run = sundayRun(s, day), lower = lowerDay(s.log, day), legs = athBlock('sun-legs', lower, '10 × 1 min jumping squats și 4 × 15 fandări pe fiecare picior', half);
      return {
        idx, title: DAY_TITLES[6] ?? '', muscles: ATH_PLANS[lower].muscles,
        tips: [...(run.base ? ['Începi încet, cu încălzirea întreagă'] : [run.test ? 'Întâi 1 km contra timp' : 'Întâi 1 km în bucăți, același ritm la fiecare']), `${ATH_PLANS[lower].title}: săriturile rapide, cu aterizări moi`, 'Genunchiul, notat la final'],
        blocks: run.base ? [legs] : [paceBlock(s, day, run), legs],
      };
    }
  }
}

export const blockOf = (s: State, day: DayKey, id: string): Block | undefined => planFor(s, day).blocks.find((b) => b.id === id);

/** The plan's day of a block id, from its prefix ('thu-bag' → 3). */
export const dayOfBlock = (id: string): number => ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(id.slice(0, 3));

/** Days since the first week of the combination order. */
export const weekIndex = (start: DayKey, day: DayKey): number => Math.max(0, Math.floor(daysBetween(start, day) / 7));
