/* The athletic program (2026-12-30, from the four pictures the athlete sent): Upper 1 and Upper 2 on Tuesday and
   Friday, Lower 1 and Lower 2 taking turns on Sunday, and three running sessions added as a second session on Monday,
   Wednesday and Saturday. The exercises are the printed ones, none swapped (the athlete's choice). Upper 1 is not in
   the pictures, Upper 1 included (sent on 2026-12-31). */
import type { Lift } from './lifts.ts';

const ex = (e: Lift) => e;

/** The exercises of the pictures that the book's library does not have. */
export const ATHLETIC_LIFTS: Lift[] = [
  ex({ id: 'hang_clean', name: 'Hang Clean', pattern: 'power', tier: 'primary', equipment: ['barbell'], targets: { glutes: 0.5, hamstrings: 0.5, traps: 0.5 }, step: 2.5, reps: [3, 3], techniques: [],
    cues: ['Bara la mijlocul coapsei, spatele drept, umerii puțin în fața barei.', 'Împingi podeaua cu picioarele și întinzi șoldurile exploziv: bara urcă din șold, nu din brațe.', 'Coatele trec repede pe sub bară și o prinzi pe umeri, în genuflexiune scurtă.', 'Greutate cu care fiecare repetare e rapidă. Când încetinește, ai terminat.'] }),
  ex({ id: 'broad_jump', name: 'Broad Jump', pattern: 'power', tier: 'isolation', equipment: ['bodyweight'], targets: { quads: 0.25, glutes: 0.25 }, step: 0, reps: [2, 2], techniques: [],
    cues: ['Brațele în spate, coborâre scurtă, apoi sari în față cât de departe poți.', 'Aterizezi pe toată talpa, cu genunchii pe direcția degetelor, și ții poziția o secundă.', 'Te întorci mergând la start: fiecare săritură e proaspătă.'] }),
  ex({ id: 'box_squat', name: 'Box Squat', pattern: 'squat', tier: 'primary', equipment: ['barbell', 'bench'], targets: { quads: 0.75, glutes: 1 }, step: 2.5, axial: true, reps: [5, 5], techniques: [],
    cues: ['Lada la o înălțime la care coapsa ajunge paralelă cu solul.', 'Șoldurile pleacă în spate, tibiile rămân aproape verticale.', 'Te așezi controlat pe ladă, fără să te lași greu, o clipă de pauză.', 'Urci exploziv, cu pieptul sus.'] }),
  ex({ id: 'cmj', name: 'Countermovement Jump', pattern: 'power', tier: 'isolation', equipment: ['bodyweight'], targets: { quads: 0.25, glutes: 0.25 }, step: 0, reps: [3, 3], techniques: [],
    cues: ['Din picioare, cobori rapid până la un sfert de genuflexiune și sari imediat cât de sus poți.', 'Brațele dau elanul.', 'Aterizare moale, pe vârfuri apoi pe toată talpa, genunchii nu se strâng.'] }),
  ex({ id: 'ghd_raise', name: 'Weighted GHD', pattern: 'hinge', tier: 'secondary', equipment: ['machine'], targets: { hamstrings: 0.75, glutes: 0.75 }, step: 2.5, techniques: [],
    cues: ['Bazinul pe pernă, călcâiele fixate.', 'Discul ținut la piept; cobori cu spatele drept până simți femuralii întinși.', 'Urci strângând fesierii, până ce corpul e în linie dreaptă, nu mai sus.'] }),
  ex({ id: 'sl_leg_ext', name: 'Single-Leg Extension', pattern: 'kneeExt', tier: 'isolation', equipment: ['machine'], targets: { quads: 1 }, step: 2.5, techniques: [],
    cues: ['Un picior pe rând, începi cu cel mai slab.', 'O secundă sus, cu cvadricepsul strâns.', 'Cobori în 2–3 secunde.'] }),
  ex({ id: 'dead_bug', name: 'Banded Dead Bug', pattern: 'core', tier: 'isolation', equipment: ['bodyweight'], targets: { abs: 1 }, step: 0, techniques: [],
    cues: ['Pe spate, banda trasă cu brațele spre tavan, spatele jos lipit de sol.', 'Întinzi un picior aproape de sol fără ca spatele să se dezlipească.', 'Expiri lung la fiecare repetare. O repetare = o parte.'] }),
  ex({ id: 'weighted_calf', name: 'Weighted Calf Raise', pattern: 'calf', tier: 'isolation', equipment: ['db'], targets: { calves: 1 }, step: 2, techniques: [],
    cues: ['Vârfurile pe o treaptă, ganterele în mâini.', 'Urci cât de sus poți, o secundă sus.', 'Cobori încet până la întindere completă.'] }),
  ex({ id: 'copenhagen', name: 'Copenhagen Hold', pattern: 'core', tier: 'isolation', equipment: ['bench'], targets: { abs: 0.5 }, step: 0, timed: true, reps: [15, 15], techniques: [],
    cues: ['Sprijin lateral pe antebraț, piciorul de sus pe bancă, de la genunchi (mai ușor) sau de la gleznă (mai greu).', 'Ridici bazinul până ce corpul e drept și ții.', 'Adductorul piciorului de sus lucrează. Câte 15 s pe fiecare parte.'] }),
  ex({ id: 'hip_switch', name: '90/90 Hip Switch', pattern: 'core', tier: 'isolation', equipment: ['bodyweight'], targets: {}, step: 0, techniques: [],
    cues: ['Așezat, ambele genunchi îndoiți la 90°, unul în față, unul în lateral.', 'Rotești genunchii dintr-o parte în cealaltă, cu pieptul sus.', 'Lent, cât de mult te lasă șoldurile.'] }),
  ex({ id: 'banded_bridge', name: 'Banded Glute Bridge', pattern: 'hipExt', tier: 'isolation', equipment: ['bodyweight'], targets: { glutes: 1 }, step: 0, techniques: [],
    cues: ['Banda deasupra genunchilor, tălpile lipite de sol.', 'Urci bazinul strângând fesierii și împingând genunchii în afară.', 'O secundă sus.'] }),
  ex({ id: 'pogos', name: 'Banded Pogos', pattern: 'power', tier: 'isolation', equipment: ['bodyweight'], targets: { calves: 0.5 }, step: 0, techniques: [],
    cues: ['Sărituri mici și rapide pe loc, din glezne, cu genunchii aproape drepți.', 'Contact scurt cu solul, ca pe o plită fierbinte.', 'Banda deasupra genunchilor îi ține pe direcție.'] }),
  ex({ id: 'trapbar_dl', name: 'Banded Trap Bar Deadlift', pattern: 'hinge', tier: 'primary', equipment: ['barbell'], targets: { glutes: 1, hamstrings: 0.5, quads: 0.5 }, step: 2.5, reps: [3, 3], techniques: [],
    cues: ['Stai în mijlocul barei, benzile prinse de bară și de discuri ori sub platformă.', 'Spatele drept, pieptul sus, împingi podeaua.', 'Urci cât de repede poți: benzile se întind și cer mai mult sus.', 'Cobori controlat, fără să lași bara să cadă.'] }),
  ex({ id: 'drop_jump', name: 'Drop Jump', pattern: 'power', tier: 'isolation', equipment: ['bench'], targets: { quads: 0.25, calves: 0.25 }, step: 0, reps: [2, 2], techniques: [],
    cues: ['De pe o ladă joasă (20–30 cm) pășești în gol, nu sari.', 'Atingi solul cu ambele picioare și sari imediat în sus, cu un contact cât mai scurt.', 'Aterizare moale, genunchii pe direcția degetelor.'] }),
  ex({ id: 'ghd_side_plank', name: 'GHD Side Plank + Plate Punch', pattern: 'core', tier: 'isolation', equipment: ['machine'], targets: { abs: 1 }, step: 1.25, techniques: [],
    cues: ['Lateral pe GHD, șoldul pe pernă, picioarele prinse.', 'Corpul drept, discul ținut la piept.', 'Împingi discul în față și îl aduci înapoi fără să cadă șoldul. Repetările pe fiecare parte.'] }),
  ex({ id: 'sl_hip_thrust', name: 'Single-Leg Hip Thrust', pattern: 'hipExt', tier: 'secondary', equipment: ['bench'], targets: { glutes: 1 }, step: 2.5, techniques: [],
    cues: ['Umerii pe bancă, un picior pe sol, celălalt ridicat.', 'Împingi prin călcâi până ce șoldul e în linie cu umerii.', 'Bazinul nu se rotește. Greutatea, dacă vrei, pe șold.'] }),
  ex({ id: 'calf_iso', name: 'Calf Iso Push', pattern: 'calf', tier: 'isolation', equipment: ['bodyweight'], targets: { calves: 1 }, step: 0, timed: true, reps: [10, 10], techniques: [],
    cues: ['Pe vârfuri, sub o bară fixă sau sub un aparat blocat.', 'Împingi în sus cât de tare poți, fără să se miște nimic.', '10 secunde pe fiecare picior.'] }),
  ex({ id: 'ham_slider', name: 'Hamstring Sliders', pattern: 'kneeFlex', tier: 'isolation', equipment: ['bodyweight'], targets: { hamstrings: 1 }, step: 0, techniques: [],
    cues: ['Pe spate, călcâiele pe glisoare sau pe un prosop, bazinul sus.', 'Întinzi picioarele încet, ținând bazinul sus, apoi le tragi înapoi.', 'Mai ușor: doar coborârea, apoi revii din genunchi.'] }),
  ex({ id: 'adductor_squeeze', name: 'Adductor Squeeze', pattern: 'core', tier: 'isolation', equipment: ['bodyweight'], targets: {}, step: 0, timed: true, reps: [10, 10], techniques: [],
    cues: ['Pe spate, genunchii îndoiți, o minge sau un pumn între genunchi.', 'Strângi tare 10 secunde, respirând.', 'Fără durere în zona inghinală.'] }),
  ex({ id: 'sa_pulldown', name: 'Single-Arm Cable Pulldown', pattern: 'vPull', tier: 'secondary', equipment: ['cable'], targets: { back: 1 }, step: 2.5, techniques: [],
    cues: ['Un mâner, scripetele sus, așezat sau în genunchi.', 'Tragi cotul în jos spre buzunar.', 'Revii până la întindere completă, umărul urcă.'] }),
  ex({ id: 'woodchopper', name: 'Cable Woodchopper', pattern: 'core', tier: 'isolation', equipment: ['cable'], targets: { abs: 1 }, step: 1.25, techniques: [],
    cues: ['Lateral față de scripete, brațele aproape întinse.', 'Rotația vine din șolduri și trunchi, nu din brațe.', 'Revii controlat. Repetările pe fiecare parte.'] }),
  ex({ id: 'medball_push', name: 'Lying Flat Medball Push', pattern: 'power', tier: 'isolation', equipment: ['bodyweight'], targets: { chest: 0.25, triceps: 0.25 }, step: 1, reps: [5, 5], techniques: [],
    cues: ['Culcat pe spate, mingea medicinală la piept.', 'O arunci drept în sus cât de exploziv poți, cu brațele întinse complet.', 'O prinzi cu brațele moi și o aduci controlat la piept înainte de următoarea. Kg = greutatea mingii.'] }),
  ex({ id: 'push_press', name: 'Push Press', pattern: 'vPush', tier: 'primary', equipment: ['barbell'], targets: { sideDelts: 0.5, triceps: 0.5 }, step: 2.5, axial: true, reps: [6, 6], techniques: [],
    cues: ['Bara pe umeri, coatele puțin în fața barei, priza puțin mai lată decât umerii.', 'Un dip scurt din genunchi, cu trunchiul vertical, apoi împingi exploziv din picioare.', 'Picioarele dau elanul, brațele termină sus, cu capul trecut prin „fereastră”.', 'Cobori controlat pe umeri, amortizând din genunchi.'] }),
  ex({ id: 'rot_slam', name: 'Rotational Med Ball Slam', pattern: 'power', tier: 'isolation', equipment: ['bodyweight'], targets: { abs: 0.5 }, step: 1, reps: [4, 4], techniques: [],
    cues: ['Mingea sus, deasupra unui umăr.', 'Rotești trunchiul și o izbești în sol lângă piciorul opus, cât de tare poți.', 'Pivotezi pe piciorul din spate. Câte 4 pe fiecare parte. Kg = greutatea mingii.'] }),
  ex({ id: 'ab_rollout', name: 'Ab Rollout', pattern: 'core', tier: 'isolation', equipment: ['bodyweight'], targets: { abs: 1 }, step: 0, techniques: [],
    cues: ['Din genunchi, roata sub umeri, bazinul ușor rotit în față.', 'Rulezi în față doar cât spatele jos rămâne drept, fără să se lase.', 'Te tragi înapoi din abdomen, nu din șolduri.'] }),
];

/** Which day of the program: the number kept with a lifting entry, next to its program. */
export type AthDay = 'upper1' | 'upper2' | 'lower1' | 'lower2';
/** A lifting entry of this program carries this number in place of the book's program (18–20). */
export const ATH_PROGRAM = 90;
export const ATH_DAYS: AthDay[] = ['upper1', 'upper2', 'lower1', 'lower2'];
export const athIndex = (d: AthDay): number => ATH_DAYS.indexOf(d);

export interface AthRow {
  /** "1a", "1b", "2a"…: the same number is done back and forth. */
  pair: string;
  id: string;
  sets: number;
  reps: [number, number];
  /** What the picture prints, where it is not a plain range: "5, 4, 3", "AMRAP". */
  text?: string;
  /** Reps or seconds on each side. */
  side?: boolean;
  /** Rest after this exercise, seconds; inside a pair the short one, after the last of the pair the long one. */
  rest: [number, number];
  /** Effort of the sets: early and last. */
  rpe: [number, number];
}
export interface AthWarm { name: string; sec: number; cue: string }
export interface AthDayPlan { id: AthDay; title: string; muscles: string; warm: AthWarm[]; rows: AthRow[]; min: number }

const PAIR_REST: [number, number] = [30, 60];
const POWER: [number, number] = [7, 7];
const HEAVY: [number, number] = [7, 8];
const ACC: [number, number] = [8, 9];

export const ATH_PLANS: Record<AthDay, AthDayPlan> = {
  upper1: {
    id: 'upper1', title: 'Upper Body 1', muscles: 'piept, spate, umeri, brațe, abdomen', min: 60,
    warm: [
      { name: 'Thoracic Mobility', sec: 90, cue: 'Rotații toracice în patru labe și extensii pe un rulou de spumă.' },
      { name: 'Shoulder Stability', sec: 60, cue: 'Banda: rotații externe cu cotul lipit de corp, câte jumătate de timp pe fiecare braț.' },
      { name: 'Scapular Control', sec: 60, cue: 'Flotări din omoplați și tracțiuni din omoplați, atârnat de bară.' },
    ],
    rows: [
      { pair: '1a', id: 'bench', sets: 3, reps: [3, 5], text: '5, 4, 3', rest: PAIR_REST, rpe: [8, 9] },
      { pair: '1b', id: 'medball_push', sets: 3, reps: [5, 5], rest: [180, 300], rpe: POWER },
      { pair: '2a', id: 'pull_up', sets: 3, reps: [1, 30], text: 'AMRAP', rest: [120, 180], rpe: [9, 10] },
      { pair: '3a', id: 'push_press', sets: 3, reps: [6, 6], rest: PAIR_REST, rpe: HEAVY },
      { pair: '3b', id: 'rot_slam', sets: 3, reps: [4, 4], side: true, rest: [120, 180], rpe: POWER },
      { pair: '4a', id: 'face_pull', sets: 3, reps: [10, 10], rest: PAIR_REST, rpe: ACC },
      { pair: '4b', id: 'ab_rollout', sets: 3, reps: [6, 8], rest: [60, 120], rpe: ACC },
      { pair: '5a', id: 'hammer_curl', sets: 2, reps: [8, 10], rest: PAIR_REST, rpe: ACC },
      { pair: '5b', id: 'pressdown', sets: 2, reps: [8, 10], rest: PAIR_REST, rpe: ACC },
      { pair: '5c', id: 'db_shrug', sets: 2, reps: [8, 10], rest: [60, 120], rpe: ACC },
    ],
  },
  upper2: {
    id: 'upper2', title: 'Upper Body 2', muscles: 'umeri, spate, piept, brațe, abdomen', min: 55,
    warm: [
      { name: 'Thoracic Mobility', sec: 90, cue: 'Rotații toracice în patru labe și extensii pe un rulou de spumă.' },
      { name: 'Shoulder Stability', sec: 60, cue: 'Banda: rotații externe cu cotul lipit de corp, câte jumătate de timp pe fiecare braț.' },
      { name: 'Scapular Control', sec: 60, cue: 'Flotări din omoplați și tracțiuni din omoplați, atârnat de bară.' },
    ],
    rows: [
      { pair: '1a', id: 'db_press', sets: 3, reps: [6, 8], rest: PAIR_REST, rpe: HEAVY },
      { pair: '1b', id: 'chest_row', sets: 3, reps: [6, 8], rest: [120, 180], rpe: HEAVY },
      { pair: '2a', id: 'cable_fly', sets: 3, reps: [10, 10], rest: PAIR_REST, rpe: ACC },
      { pair: '2b', id: 'sa_pulldown', sets: 3, reps: [8, 8], side: true, rest: [60, 120], rpe: ACC },
      { pair: '3a', id: 'db_lateral', sets: 3, reps: [10, 12], rest: PAIR_REST, rpe: ACC },
      { pair: '3b', id: 'woodchopper', sets: 3, reps: [8, 8], side: true, rest: [60, 120], rpe: HEAVY },
      { pair: '4a', id: 'hanging_leg_raise', sets: 3, reps: [8, 8], rest: [60, 90], rpe: ACC },
      { pair: '5a', id: 'ez_curl', sets: 2, reps: [8, 10], rest: PAIR_REST, rpe: ACC },
      { pair: '5b', id: 'oh_cable_ext', sets: 2, reps: [8, 10], rest: [60, 120], rpe: ACC },
    ],
  },
  lower1: {
    id: 'lower1', title: 'Lower Body 1', muscles: 'picioare, putere', min: 60,
    warm: [
      { name: 'General Activation', sec: 180, cue: 'Mers cu genunchii sus, fandări cu rotație, punți pentru fesieri, genuflexiuni ușoare.' },
      { name: 'Light Plyometrics', sec: 120, cue: 'Sărituri mici pe loc, sărituri ușoare în lungime, aterizări controlate: trezești sistemul nervos, nu obosești.' },
    ],
    rows: [
      { pair: '1a', id: 'hang_clean', sets: 3, reps: [3, 3], rest: PAIR_REST, rpe: POWER },
      { pair: '1b', id: 'broad_jump', sets: 3, reps: [2, 2], rest: [120, 180], rpe: POWER },
      { pair: '2a', id: 'box_squat', sets: 3, reps: [5, 5], rest: PAIR_REST, rpe: HEAVY },
      { pair: '2b', id: 'cmj', sets: 2, reps: [3, 3], rest: [120, 180], rpe: POWER },
      { pair: '3a', id: 'ghd_raise', sets: 3, reps: [6, 8], rest: [90, 120], rpe: HEAVY },
      { pair: '4a', id: 'sl_leg_ext', sets: 3, reps: [8, 8], side: true, rest: PAIR_REST, rpe: ACC },
      { pair: '4b', id: 'dead_bug', sets: 3, reps: [10, 10], rest: [60, 90], rpe: HEAVY },
      { pair: '5a', id: 'weighted_calf', sets: 2, reps: [10, 12], rest: PAIR_REST, rpe: ACC },
      { pair: '5b', id: 'copenhagen', sets: 2, reps: [15, 15], side: true, rest: [60, 90], rpe: HEAVY },
    ],
  },
  lower2: {
    id: 'lower2', title: 'Lower Body 2', muscles: 'picioare, putere', min: 60,
    warm: [
      { name: 'General Activation', sec: 120, cue: 'Mers cu genunchii sus, fandări cu rotație, genuflexiuni ușoare.' },
    ],
    rows: [
      { pair: '1a', id: 'hip_switch', sets: 2, reps: [10, 10], rest: [0, 15], rpe: POWER },
      { pair: '1b', id: 'banded_bridge', sets: 2, reps: [10, 10], rest: [0, 15], rpe: POWER },
      { pair: '1c', id: 'pogos', sets: 2, reps: [10, 10], rest: [60, 90], rpe: POWER },
      { pair: '2a', id: 'trapbar_dl', sets: 3, reps: [3, 3], rest: PAIR_REST, rpe: POWER },
      { pair: '2b', id: 'drop_jump', sets: 3, reps: [2, 2], rest: [120, 180], rpe: POWER },
      { pair: '3a', id: 'rdl', sets: 3, reps: [8, 8], rest: PAIR_REST, rpe: HEAVY },
      { pair: '3b', id: 'ghd_side_plank', sets: 3, reps: [5, 5], side: true, rest: [90, 120], rpe: HEAVY },
      { pair: '4a', id: 'bulgarian', sets: 3, reps: [6, 6], side: true, rest: [90, 120], rpe: HEAVY },
      { pair: '5a', id: 'sl_hip_thrust', sets: 3, reps: [6, 8], side: true, rest: PAIR_REST, rpe: ACC },
      { pair: '5b', id: 'calf_iso', sets: 3, reps: [10, 10], side: true, rest: [60, 90], rpe: HEAVY },
      { pair: '6a', id: 'ham_slider', sets: 2, reps: [6, 8], rest: PAIR_REST, rpe: ACC },
      { pair: '6b', id: 'adductor_squeeze', sets: 2, reps: [10, 10], rest: [60, 90], rpe: HEAVY },
    ],
  },
};
