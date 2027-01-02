/* The four lifting days of the training system (research of 2027-01-02): Lower A on Monday, Upper A on Wednesday,
   Lower B on Friday, Upper B on Saturday. No bar on the back and no barbell on the chest: the trap bar, the hack squat or
   the leg press, dumbbells and machines take their place; power comes from throws and pulls with the feet on the floor,
   never from a landing. The numbers are those of the first block (Fundație) and of its four weeks; the other blocks
   change them in logic/system.ts. RPE = 10 − RIR. */
import type { Lift } from './lifts.ts';

const ex = (e: Lift) => e;

/** The exercises of the system that the library did not have. */
export const SYSTEM_LIFTS: Lift[] = [
  ex({ id: 'trap_bar', name: 'Trap Bar Deadlift', pattern: 'hinge', tier: 'primary', equipment: ['barbell'], targets: { glutes: 1, quads: 0.75, hamstrings: 0.5 }, step: 2.5, techniques: [],
    cues: ['Mânerele înalte. Stai în mijlocul barei, tălpile sub șolduri.', 'Șoldurile în spate, pieptul sus, spatele drept; prinzi mânerele la mijloc.', 'Împingi podeaua: șoldurile și umerii urcă odată.', 'Cobori controlat, pe același drum.'] }),
  ex({ id: 'pallof', name: 'Pallof Press', pattern: 'core', tier: 'isolation', equipment: ['cable'], targets: { abs: 1 }, step: 1.25, techniques: [],
    cues: ['Lateral față de scripete, mânerul la piept, picioarele depărtate.', 'Împingi mânerul drept în față și ții 2 secunde: trunchiul nu se rotește.', 'Revii controlat. Repetările pe fiecare parte.'] }),
  ex({ id: 'hang_pull', name: 'Hang High Pull', pattern: 'power', tier: 'primary', equipment: ['barbell'], targets: { glutes: 0.5, hamstrings: 0.5, traps: 0.5 }, step: 2.5, techniques: [],
    cues: ['Bara la mijlocul coapsei, spatele drept, umerii puțin în fața barei.', 'Întinzi exploziv gleznele, genunchii și șoldurile: bara urcă din șold până la piept, cu coatele sus și în afară.', 'Tălpile rămân pe sol și nu prinzi bara pe umeri: fără nicio aterizare.', 'Setul se oprește când bara încetinește.'] }),
  ex({ id: 'mb_chest_pass', name: 'Med Ball Chest Pass', pattern: 'power', tier: 'isolation', equipment: ['bodyweight'], targets: { chest: 0.25, triceps: 0.25 }, step: 1, techniques: [],
    cues: ['În picioare, la 2–3 m de un perete solid, mingea la piept.', 'O arunci în perete cât de tare poți, din picioare și din brațe; tălpile rămân pe sol.', 'O prinzi din ricoșeu, te reașezi și arunci din nou. Kg = greutatea mingii.'] }),
  ex({ id: 'punch_throw', name: 'Rotational Punch Throw', pattern: 'power', tier: 'isolation', equipment: ['bodyweight'], targets: { abs: 0.5, chest: 0.25 }, step: 1, techniques: [],
    cues: ['În gardă, lateral față de perete, mingea în mâna din spate, la umăr.', 'Rotești șoldul din spate și arunci mingea în perete ca pe un cross, cât de exploziv poți.', 'Alternezi părțile. Tălpile rămân pe sol. Kg = greutatea mingii.'] }),
  ex({ id: 'mb_scoop', name: 'Med Ball Scoop Toss', pattern: 'power', tier: 'isolation', equipment: ['bodyweight'], targets: { glutes: 0.25, abs: 0.25 }, step: 1, techniques: [],
    cues: ['Lateral față de perete, mingea jos, lângă șoldul din spate.', 'Împingi din picioare, rotești șoldurile și arunci mingea în perete, pe diagonală în sus.', 'Tălpile rămân pe sol. Kg = greutatea mingii.'] }),
  ex({ id: 'tib_raise', name: 'Tibialis Raise', pattern: 'calf', tier: 'isolation', equipment: ['bodyweight'], targets: {}, step: 0, techniques: [],
    cues: ['Spatele lipit de perete, călcâiele la 30–40 cm de el.', 'Ridici vârfurile cât de sus poți, o secundă sus, apoi cobori încet.', 'Doar cu greutatea corpului până ajungi la 2 × 25; abia apoi greutate.'] }),
  ex({ id: 'farmer', name: "Farmer's Carry", pattern: 'traps', tier: 'secondary', equipment: ['db'], targets: { traps: 0.5, abs: 0.25 }, step: 2, dist: true, techniques: [],
    cues: ['O gantera grea în fiecare mână, umerii jos și înapoi, pieptul sus.', 'Pași scurți și fermi, corpul drept, fără să se legene.', 'Lași ganterele jos controlat, la capătul distanței.'] }),
  ex({ id: 'db_floor_press', name: 'Dumbbell Floor Press', pattern: 'hPush', tier: 'secondary', equipment: ['db'], targets: { chest: 1, triceps: 0.5 }, step: 2, techniques: [],
    cues: ['Pe spate pe sol, genunchii îndoiți, ganterele deasupra pieptului.', 'Cobori până ating ușor solul cu tricepșii, o clipă de pauză, fără să lași brațele să cadă.', 'Împingi exploziv. Cotul se oprește la sol, iar umerii rămân protejați.'] }),
  ex({ id: 'hammer_press', name: 'Hammer Chest Press Machine', pattern: 'hPush', tier: 'secondary', equipment: ['machine'], targets: { chest: 1, triceps: 0.5 }, step: 5, techniques: ['myo', 'drop', 'lengthened'],
    cues: ['Scaunul reglat cu mânerele la nivelul pieptului de jos; spătarul lipit, omoplații strânși și coborâți.', 'Împingi cu fiecare braț pe brațul lui de pârghie: mânerele merg ușor în jos și spre interior, fără să blochezi coatele.', 'Revii încet până simți întinderea pieptului, coatele la aproximativ 45°.'] }),
  ex({ id: 'decline_press', name: 'Decline Chest Press Machine', pattern: 'hPush', tier: 'secondary', equipment: ['machine'], targets: { chest: 1, triceps: 0.5 }, step: 5, techniques: ['myo', 'drop', 'lengthened', 'forced'],
    cues: ['Mânerele la nivelul pieptului de jos sau puțin sub el; spătarul lipit, pieptul sus.', 'Împingi în jos și înainte, pe linia pieptului de jos, fără să ridici umerii de pe spătar.', 'Revii controlat până la întinderea pieptului; ultima serie din săptămâna a patra merge până la cedare.'] }),
  ex({ id: 'db_step_up', name: 'Dumbbell Step-Up', pattern: 'squat', tier: 'secondary', equipment: ['db', 'bench'], targets: { quads: 1, glutes: 0.75 }, step: 2, kneeHeavy: true, techniques: [],
    cues: ['O treaptă la înălțimea genunchiului sau mai jos, o gantera în fiecare mână.', 'Urci împingând prin toată talpa piciorului de sus, fără elan din cel de jos.', 'Cobori controlat pe același picior. Repetările pe fiecare picior.'] }),
  ex({ id: 'mb_chop', name: 'Med Ball Chop + Lateral Slam', pattern: 'core', tier: 'isolation', equipment: ['bodyweight'], targets: { abs: 1 }, step: 1, techniques: [],
    cues: ['Mingea sus, deasupra unui umăr, picioarele depărtate.', 'O aduci pe diagonală spre șoldul opus, apoi o izbești lateral în sol, lângă picior.', 'Rotația vine din șolduri și trunchi. Repetările pe fiecare parte. Kg = greutatea mingii.'] }),
];

export type GymDay = 'lowerA' | 'upperA' | 'lowerB' | 'upperB';
/** A lifting entry of the system carries this number in place of the book's program. */
export const SYS_PROGRAM = 91;
export const GYM_DAYS: GymDay[] = ['lowerA', 'upperA', 'lowerB', 'upperB'];
export const gymIndex = (d: GymDay): number => GYM_DAYS.indexOf(d);

export type Four<T> = readonly [T, T, T, T];
/** The same value in each of the four weeks. */
export const four = <T>(x: T): Four<T> => [x, x, x, x];
export const range4 = (lo: number, hi: number): Four<[number, number]> => [[lo, hi], [lo, hi], [lo, hi], [lo, hi]];
export interface GymRow {
  /** "1a", "1b", "P": rows with the same number are done back and forth. */
  pair: string;
  id: string;
  /** The exercise of the blocks whose emphasis is not strength or power: the variants turn, the pattern stays. */
  alt?: string;
  /** Sets and reps in weeks 1–4 of a block. */
  sets: Four<number>;
  reps: Four<[number, number]>;
  side?: true;
  /** Seconds after this exercise; inside a pair the short one, after its last row the long one. */
  rest: [number, number];
  /** Reps in reserve in weeks 1–4; null for power, done at full intent and stopped when the speed drops, and for holds. */
  rir: Four<number> | null;
  /** The main lift: a top set at the week's RIR, then back-off sets 5% lighter. */
  top?: true;
  /** The knee carries it: swapped on a red knee. */
  knee?: true;
  /** Only in the blocks of the foundation: Copenhagen three times a week at the start, twice after. */
  base?: true;
  /** Week 4: the last set to failure, once, to calibrate the reps in reserve. */
  fail?: true;
  /** Weeks 3–4 with a green knee: lengthened partials after the last set. */
  partials?: true;
  note?: string;
}
export interface GymWarm { name: string; sec: number; cue: string }
export interface GymPlan { id: GymDay; title: string; muscles: string; min: number; lower: boolean; rows: GymRow[] }

const BIKE: GymWarm = { name: 'Easy Bike', sec: 180, cue: 'Pedalat ușor: pulsul urcă încet, genunchii se încălzesc fără impact.' };
const BACK: GymWarm = { name: 'Backward Walk', sec: 150, cue: 'Mers cu spatele pe banda oprită sau pe o suprafață plată și liberă: pași mici, pe vârfuri. Genunchii lucrează fără impact.' };
export const LOWER_WARM: GymWarm[] = [BIKE, BACK, { name: 'Dynamic Mobility', sec: 120, cue: 'Balansuri de picioare, fandări cu rotație, punți pentru fesieri, ridicări pe vârfuri. Fără sărituri.' }];
export const UPPER_WARM: GymWarm[] = [BIKE, { ...BACK, sec: 120 }, { name: 'Shoulder Prep', sec: 120, cue: 'Rotații toracice, rotații externe cu banda, flotări din omoplați, atârnat la bară.' }];

export const GYM_PLANS: Record<GymDay, GymPlan> = {
  lowerA: {
    id: 'lowerA', title: 'Lower A', muscles: 'picioare: lanț posterior, cvadricepși, adductori', min: 60, lower: true,
    rows: [
      { pair: '1a', id: 'trap_bar', sets: four(3), reps: range4(4, 6), rest: [60, 90], rir: [3, 2, 2, 1], top: true, note: 'Mânerele înalte.' },
      { pair: '1b', id: 'pallof', sets: four(2), reps: range4(8, 8), side: true, rest: [90, 120], rir: [3, 3, 3, 3] },
      { pair: '2a', id: 'hack_squat', alt: 'leg_press', sets: four(3), reps: range4(6, 8), rest: [60, 90], rir: [3, 2, 2, 1], knee: true, note: 'Coborâre în 3 secunde.' },
      { pair: '2b', id: 'copenhagen', sets: four(2), reps: [[15, 15], [20, 20], [25, 25], [30, 30]], side: true, rest: [45, 60], rir: null, note: 'Pârghie scurtă: piciorul de sus pe bancă de la genunchi.' },
      { pair: '3a', id: 'nordic', sets: [2, 2, 3, 3], reps: [[3, 5], [4, 6], [3, 5], [4, 6]], rest: [60, 60], rir: [3, 2, 2, 2], note: 'Asistat din mâini, tălpile fixate sub o bară încărcată sau sub rola unui aparat.' },
      { pair: '3b', id: 'seated_calf', alt: 'press_calf', sets: four(3), reps: range4(10, 15), rest: [45, 60], rir: [2, 2, 1, 1] },
    ],
  },
  upperA: {
    id: 'upperA', title: 'Upper A', muscles: 'umeri, spate, piept, brațe, gât', min: 60, lower: false,
    rows: [
      { pair: 'Pa', id: 'mb_chest_pass', sets: four(3), reps: range4(5, 5), rest: [30, 45], rir: null, note: 'O minge de 2–4 kg. Setul se oprește când mingea încetinește.' },
      { pair: 'Pb', id: 'punch_throw', sets: four(3), reps: range4(6, 6), rest: [60, 90], rir: null, note: 'O minge de 2–4 kg. Alternezi părțile: 3 pe fiecare.' },
      { pair: '1a', id: 'ohp', sets: four(3), reps: range4(4, 6), rest: [60, 90], rir: [3, 2, 2, 1], top: true, note: 'În picioare, fesierii strânși.' },
      { pair: '1b', id: 'assisted_pull', sets: four(3), reps: range4(4, 8), rest: [90, 120], rir: [3, 2, 2, 1] },
      { pair: '2a', id: 'hammer_press', sets: four(3), reps: range4(6, 10), rest: [60, 60], rir: [3, 2, 2, 1] },
      { pair: '2b', id: 'chest_row', alt: 'db_row', sets: four(3), reps: range4(6, 10), rest: [60, 60], rir: [3, 2, 2, 1] },
      { pair: '3a', id: 'oh_cable_ext', sets: four(3), reps: range4(10, 15), rest: [30, 45], rir: [2, 2, 1, 1] },
      { pair: '3b', id: 'face_pull', sets: four(3), reps: range4(12, 15), rest: [45, 60], rir: [2, 2, 2, 2] },
      { pair: '4a', id: 'pec_deck', sets: four(3), reps: range4(10, 15), rest: [45, 60], rir: [2, 2, 1, 1], note: 'Pauză de o secundă cu brațele apropiate, revenire lentă până la întinderea pieptului.' },
    ],
  },
  lowerB: {
    id: 'lowerB', title: 'Lower B', muscles: 'picioare: femurali, fesieri, un picior pe rând, genunchi', min: 60, lower: true,
    rows: [
      { pair: 'P', id: 'hang_pull', sets: four(3), reps: range4(3, 3), rest: [120, 120], rir: null, note: 'Setul se oprește când bara încetinește.' },
      { pair: '1a', id: 'rdl', alt: 'hip_thrust', sets: four(3), reps: range4(6, 8), rest: [60, 90], rir: [3, 2, 2, 1] },
      { pair: '1b', id: 'woodchopper', alt: 'mb_chop', sets: four(2), reps: range4(8, 10), side: true, rest: [60, 90], rir: [3, 3, 3, 3] },
      { pair: '2a', id: 'bulgarian', alt: 'db_step_up', sets: four(3), reps: range4(8, 10), side: true, rest: [45, 60], rir: [3, 2, 2, 1], knee: true },
      { pair: '2b', id: 'copenhagen', sets: four(2), reps: [[15, 15], [20, 20], [25, 25], [30, 30]], side: true, rest: [45, 60], rir: null, base: true },
      { pair: '3a', id: 'leg_ext', sets: four(3), reps: range4(10, 15), rest: [30, 45], rir: [2, 2, 1, 0.5], knee: true, partials: true },
      { pair: '3b', id: 'seated_curl', sets: four(3), reps: range4(10, 12), rest: [45, 60], rir: [2, 2, 1, 0.5] },
      { pair: '4a', id: 'abduction', sets: four(2), reps: range4(12, 20), rest: [30, 30], rir: [2, 2, 1, 1] },
      { pair: '4b', id: 'tib_raise', sets: four(2), reps: range4(15, 25), rest: [30, 45], rir: [2, 2, 2, 2], note: 'Fără greutate până ajungi la 2 × 25.' },
    ],
  },
  upperB: {
    id: 'upperB', title: 'Upper B', muscles: 'piept, spate, umeri, brațe', min: 60, lower: false,
    rows: [
      { pair: '1a', id: 'decline_press', sets: four(3), reps: range4(8, 12), rest: [60, 60], rir: [2, 2, 1, 0.5], fail: true },
      { pair: '1b', id: 'pulldown', sets: four(3), reps: range4(8, 12), rest: [60, 60], rir: [2, 2, 1, 1], note: 'Priză neutră.' },
      { pair: '2a', id: 'db_incline', sets: four(3), reps: range4(8, 12), rest: [60, 60], rir: [2, 2, 1, 1] },
      { pair: '2b', id: 'cable_row', sets: four(3), reps: range4(10, 12), rest: [60, 60], rir: [2, 2, 1, 1] },
      { pair: '3a', id: 'machine_shoulder', sets: four(2), reps: range4(8, 12), rest: [45, 45], rir: [2, 2, 1, 1] },
      { pair: '3b', id: 'cable_lateral', sets: four(3), reps: range4(12, 20), rest: [45, 45], rir: [2, 1, 1, 0.5] },
      { pair: '4a', id: 'pressdown', sets: four(2), reps: range4(10, 15), rest: [30, 30], rir: [2, 1, 1, 0.5] },
      { pair: '4b', id: 'cable_curl', sets: four(3), reps: range4(10, 15), rest: [30, 45], rir: [2, 1, 1, 0.5] },
      { pair: '5a', id: 'face_pull', sets: four(2), reps: range4(15, 15), rest: [30, 30], rir: [2, 2, 2, 2] },
      { pair: '5b', id: 'farmer', sets: four(2), reps: range4(30, 40), rest: [30, 45], rir: [2, 2, 2, 2], note: 'Metri, nu repetări: 30–40 m pe serie.' },
    ],
  },
};
