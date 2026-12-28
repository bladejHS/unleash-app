/* The calisthenics of the plan, for the lifting days while the book is locked: push, pull and lunges.
   The book asks for push-up variations and dips, pull-up variations, lunges, and "progression is mandatory". Each
   exercise is a ladder of variations, easiest first, so a heavy athlete starts where he can do clean reps and climbs.
   Exercise names stay in English; everything said about them is Romanian. */

export type ExType = 'reps' | 'time';

export interface Exercise {
  id: string;
  name: string;
  /** Variations from easier to harder. */
  vars: string[];
  /** How each variation is done, one line each, in the same order. */
  how: string[];
  /** The variation a new athlete starts on. */
  start: number;
  type: ExType;
  sets: number;
  /** The range the reps (or seconds) climb through before the next variation. */
  lo: number;
  hi: number;
  perSide?: boolean;
  /** Rest after a set, in seconds. */
  rest: number;
  muscles: string;
  cue: string;
}

export type WorkoutId = 'push' | 'pull' | 'legs';

export interface Workout {
  id: WorkoutId;
  name: string;
  /** About how long it takes, rests included. */
  min: number;
  ex: Exercise[];
}

const PUSH: Exercise[] = [
  {
    id: 'pushups', name: 'Push-ups', muscles: 'piept, umeri, triceps', type: 'reps', sets: 5, lo: 6, hi: 12, rest: 90, start: 1,
    vars: ['Incline Push-ups (High)', 'Incline Push-ups (Low)', 'Push-ups', 'Decline Push-ups', 'Archer Push-ups'],
    how: [
      'Mâinile pe o masă sau pe o bară la înălțimea șoldului. Corpul drept, pieptul coboară până la margine.',
      'Mâinile pe o bancă sau pe o treaptă: cu cât suprafața e mai joasă, cu atât e mai greu.',
      'Pe sol, mâinile puțin mai late decât umerii, coatele la aproximativ 45°, pieptul aproape de sol.',
      'Picioarele pe o bancă: mai multă greutate trece pe umeri și pe partea de sus a pieptului.',
      'Mâinile foarte depărtate: cobori spre o mână, cealaltă rămâne întinsă. Repetările sunt pe fiecare parte.',
    ],
    cue: 'Corpul drept din cap până în călcâie, abdomenul și fesierii strânși. Cobori controlat, împingi hotărât și te oprești cu 1–2 repetări înainte să cedezi.',
  },
  {
    id: 'dips', name: 'Dips', muscles: 'piept, triceps', type: 'reps', sets: 5, lo: 5, hi: 8, rest: 150, start: 0,
    vars: ['Assisted Dips', 'Negative Dips', 'Parallel Bar Dips', 'Weighted Dips'],
    how: [
      'La aparatul cu contragreutate sau cu o bandă groasă prinsă de bare, sub genunchi. Cobori până la 90° la cot.',
      'Urci sus de pe o cutie, cu brațele întinse, apoi cobori în 4–5 secunde. Revii sus din picioare, nu din brațe.',
      'Dips complete pe bare paralele: trunchiul ușor aplecat în față, coatele spre spate.',
      'Cu o ganteră între glezne sau cu o centură cu greutate. Crești câte 2,5 kg.',
    ],
    cue: 'Umerii jos, departe de urechi, tot timpul. Nu cobori mai jos de 90° la cot: la greutatea ta, umărul plătește fiecare centimetru în plus.',
  },
  {
    id: 'pike', name: 'Pike Push-ups', muscles: 'umeri, triceps', type: 'reps', sets: 4, lo: 6, hi: 10, rest: 120, start: 0,
    vars: ['Pike Push-ups', 'Elevated Pike Push-ups', 'Deficit Pike Push-ups'],
    how: [
      'Șoldurile sus, corpul ca un V întors. Capul coboară spre un punct din fața mâinilor.',
      'Picioarele pe o bancă: trunchiul e mai vertical și umerii duc mai mult.',
      'Picioarele pe bancă și mâinile pe două suporturi joase: capul coboară mai jos decât palmele.',
    ],
    cue: 'Toată munca e în umeri: coatele merg înapoi, nu lateral. Pentru umerii de luptător, înaintea oricărei lovituri drepte.',
  },
  {
    id: 'diamond', name: 'Diamond Push-ups', muscles: 'triceps', type: 'reps', sets: 3, lo: 8, hi: 15, rest: 75, start: 0,
    vars: ['Incline Diamond Push-ups', 'Diamond Push-ups', 'Decline Diamond Push-ups'],
    how: [
      'Mâinile într-un romb pe o bancă, sub piept.',
      'Pe sol, degetele mari și arătătoarele formează un romb sub piept.',
      'Picioarele pe o bancă, mâinile în romb pe sol.',
    ],
    cue: 'Coatele rămân lângă corp. Tricepsul e cel care îți întinde brațul până la capăt în jab și în cross.',
  },
  {
    id: 'taps', name: 'Plank Shoulder Taps', muscles: 'umeri, trunchi', type: 'time', sets: 3, lo: 30, hi: 60, rest: 45, start: 0,
    vars: ['Shoulder Taps (Knees)', 'Plank Shoulder Taps'],
    how: [
      'Pe genunchi și pe palme, corpul drept de la genunchi la cap: atingi pe rând umărul opus.',
      'În plank pe palme, picioarele puțin depărtate: atingi pe rând umărul opus fără să legeni șoldurile.',
    ],
    cue: 'Șoldurile nu se leagănă. Trunchiul care stă pe loc e cel prin care trece puterea din picioare în pumn.',
  },
];

const PULL: Exercise[] = [
  {
    id: 'pullups', name: 'Pull-ups', muscles: 'spate, biceps', type: 'reps', sets: 5, lo: 3, hi: 6, rest: 150, start: 0,
    vars: ['Negative Pull-ups', 'Band-assisted Pull-ups', 'Pull-ups', 'Weighted Pull-ups'],
    how: [
      'Urci cu bărbia peste bară de pe o cutie, apoi cobori în 4–5 secunde, până la brațele întinse.',
      'O bandă groasă prinsă de bară, sub genunchi sau sub talpă. Pieptul spre bară, umerii jos.',
      'Priză puțin mai largă decât umerii, pornești din atârnare cu umerii activi, bărbia trece de bară.',
      'Cu o ganteră între picioare sau cu o centură cu greutate. Crești câte 2,5 kg.',
    ],
    cue: 'Fiecare repetare pornește din omoplați: îi tragi în jos, apoi tragi pieptul spre bară. Fără balans.',
  },
  {
    id: 'rows', name: 'Rows', muscles: 'spate, omoplați', type: 'reps', sets: 4, lo: 8, hi: 12, rest: 90, start: 1,
    vars: ['TRX Rows (Upright)', 'TRX Rows', 'Inverted Rows', 'Feet-elevated Inverted Rows'],
    how: [
      'La TRX, corpul aproape vertical: e cel mai ușor unghi.',
      'La TRX, cu picioarele mai în față: cu cât ești mai orizontal, cu atât e mai greu.',
      'Sub o bară fixă la înălțimea șoldului, corpul drept, tragi pieptul la bară.',
      'La fel, cu picioarele pe o bancă: corpul ajunge orizontal.',
    ],
    cue: 'Fără greutăți: greutatea se reglează din unghiul corpului. Strângi omoplații la capăt și cobori în două secunde.',
  },
  {
    id: 'chin', name: 'Chin-ups', muscles: 'biceps, spate', type: 'reps', sets: 3, lo: 3, hi: 6, rest: 150, start: 0,
    vars: ['Negative Chin-ups', 'Band-assisted Chin-ups', 'Chin-ups'],
    how: [
      'Palmele spre tine. Urci de pe o cutie și cobori în 4–5 secunde.',
      'Palmele spre tine, cu o bandă groasă sub genunchi.',
      'Palmele spre tine, priză la lățimea umerilor, pieptul spre bară.',
    ],
    cue: 'Bicepsul lucrează mai mult decât la tracțiuni. Te oprești cu 1–2 repetări înainte de limită.',
  },
  {
    id: 'face', name: 'Face Pulls', muscles: 'umerii din spate', type: 'reps', sets: 3, lo: 12, hi: 15, rest: 60, start: 1,
    vars: ['Band Pull-Aparts', 'Band Face Pulls', 'TRX Face Pulls'],
    how: [
      'Brațele întinse în față, desfaci banda până la piept și strângi omoplații.',
      'Banda prinsă la înălțimea feței: tragi spre ochi, coatele sus și în afară.',
      'La TRX, tragi mânerele spre frunte cu coatele sus; cu picioarele mai în față e mai greu.',
    ],
    cue: 'Umerii din spate țin umărul la locul lui după sute de pumni pe săptămână.',
  },
  {
    id: 'curls', name: 'Biceps Curls', muscles: 'biceps', type: 'reps', sets: 3, lo: 8, hi: 12, rest: 60, start: 0,
    vars: ['TRX Biceps Curls (Upright)', 'TRX Biceps Curls'],
    how: [
      'La TRX, corpul aproape vertical, palmele în sus: aduci mâinile spre frunte îndoind doar coatele.',
      'La fel, cu picioarele mai în față: corpul mai înclinat, mai greu.',
    ],
    cue: 'Coatele rămân fixe în aer, nu cad. Urci într-o secundă, cobori în două.',
  },
  {
    id: 'hang', name: 'Dead Hang', muscles: 'priză, umeri', type: 'time', sets: 3, lo: 20, hi: 60, rest: 60, start: 0,
    vars: ['Dead Hang', 'Active Hang'],
    how: [
      'Atârni relaxat de bară, brațele întinse, și cobori înainte să cedeze priza.',
      'Atârni cu umerii trași în jos, departe de urechi, tot timpul.',
    ],
    cue: 'Priza ține în clinci, la tracțiuni și la sac. Te dai jos înainte să alunece mâinile.',
  },
];

const LEGS: Exercise[] = [
  {
    id: 'lunges', name: 'Lunges', muscles: 'cvadricepși, fesieri', type: 'reps', sets: 4, lo: 10, hi: 15, perSide: true, rest: 75, start: 0,
    vars: ['Split Squats', 'Reverse Lunges', 'Walking Lunges', 'Dumbbell Reverse Lunges'],
    how: [
      'Picioarele rămân pe loc, unul în față, unul în spate: cobori vertical până când genunchiul din spate aproape atinge solul.',
      'Pășești înapoi și cobori: e varianta cea mai blândă cu genunchiul din față.',
      'Pășești înainte, cobori, apoi pășești cu celălalt picior, ca într-un mers.',
      'Fandări înapoi cu câte o ganteră în fiecare mână.',
    ],
    cue: 'Genunchiul din față merge în direcția degetelor, nu spre interior. Durerea de genunchi peste 3 din 10 înseamnă varianta de dinainte.',
  },
];

export const WORKOUTS: Workout[] = [
  { id: 'push', name: 'Calisthenics: Push', min: 55, ex: PUSH },
  { id: 'pull', name: 'Calisthenics: Pull', min: 55, ex: PULL },
  { id: 'legs', name: 'Lunges', min: 14, ex: LEGS },
];

export function workoutById(id: WorkoutId): Workout {
  return WORKOUTS.find((w) => w.id === id) ?? { id: 'push', name: 'Calisthenics: Push', min: 55, ex: PUSH };
}
export function exerciseById(id: string): Exercise | undefined {
  for (const w of WORKOUTS) for (const e of w.ex) if (e.id === id) return e;
  return undefined;
}
/** Every exercise whose variation is kept. */
export const ALL_EXERCISES: Exercise[] = WORKOUTS.flatMap((w) => w.ex);
