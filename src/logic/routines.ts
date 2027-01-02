/* Guided routines with a timer on every move. A move "on both sides" gets a beep and "switch sides" at half time.
   The book's 15 minutes of full-body stretching open the push and pull days, together with its shoulder warm-up: they
   are done moving, since long still holds right before hard work take strength away; the held stretches come at the
   end of the day, in the cool-down, and on Saturday. */

export interface Move { name: string; sec: number; cue: string; sides?: boolean }
export type RoutineId = 'stretch-push' | 'stretch-pull' | 'mobility' | 'cooldown' | 'neck' | 'stretch' | 'knee' | 'knee-easy';
export interface Routine { id: RoutineId; name: string; intro: string; moves: Move[] }

function stretching(kind: 'push' | 'pull'): Move[] {
  const push = kind === 'push';
  return [
    { name: 'Step Jacks', sec: 60, cue: 'Ca jumping jacks, dar fără săritură: un picior iese lateral și brațele urcă. Pulsul crește fără impact pe genunchi.' },
    { name: 'Arm Circles', sec: 60, cue: '30 de secunde înainte, 30 înapoi. Cercuri mari, relaxate.' },
    { name: 'Neck Mobility', sec: 30, cue: 'Bărbia spre piept, apoi urechea spre fiecare umăr. Lent, fără rotiri forțate.' },
    { name: 'Torso Twists', sec: 45, cue: 'Rotiri relaxate ale trunchiului, brațele libere, privirea urmează mâna din spate.' },
    { name: 'Hip Circles', sec: 45, cue: 'Mâinile pe șolduri, cercuri mari în ambele sensuri.' },
    { name: 'Leg Swings', sec: 60, sides: true, cue: 'Te ții de perete și balansezi piciorul înainte-înapoi, tot mai larg.' },
    { name: 'Inchworm', sec: 60, cue: 'Din picioare, mâinile merg pe sol până în plank, apoi înapoi spre picioare. Genunchii pot fi îndoiți.' },
    { name: 'Cat-Cow', sec: 45, cue: 'În patru labe: arcuiești și rotunjești spatele odată cu respirația.' },
    { name: 'Thoracic Rotations', sec: 60, sides: true, cue: 'În patru labe, cu mâna la ceafă: deschizi cotul spre tavan, în ritm.' },
    { name: "World's Greatest Stretch", sec: 90, sides: true, cue: 'Fandare adâncă, cotul spre sol, apoi rotești brațul spre tavan. Intri și ieși din poziție, nu o ții.' },
    { name: 'Shoulder Dislocates', sec: 60, cue: 'Cu un prosop sau o bandă: brațele întinse trec peste cap, în spate, și revin. Fără să forțezi.' },
    { name: 'Band External Rotation', sec: 60, sides: true, cue: 'Cotul lipit de corp, la 90°: rotești antebrațul în afară cu banda, lent, și revii.' },
    push
      ? { name: 'Scapular Push-ups', sec: 45, cue: 'În poziție de flotare, cu brațele întinse: mișți doar omoplații, apropiați și depărtați.' }
      : { name: 'Scapular Pulls', sec: 45, cue: 'Atârnat de bară, cu brațele întinse: tragi doar din omoplați, câțiva centimetri.' },
    push
      ? { name: 'Wrist Circles', sec: 45, cue: 'Încheieturile pregătite pentru flotări: cercuri, apoi palmele pe sol și balans ușor.' }
      : { name: 'Band Pull-Aparts', sec: 45, cue: 'Brațele întinse în față, desfaci banda până la piept și strângi omoplații.' },
    push
      ? { name: 'Easy Push-ups', sec: 60, cue: 'O serie ușoară, la jumătate din ce poți, la varianta pe care lucrezi azi.' }
      : { name: 'Active Hang', sec: 60, cue: 'Atârni cu umerii trași în jos câteva secunde, te lași ușor și reiei.' },
    { name: 'Easy Shadow', sec: 75, cue: 'Pumni relaxați, brațul întins complet, umerii liberi. Încălzirea se termină în gardă.' },
  ];
}

/** Thursday's work for the knees and the hips, twice around. A quiet knee holds the split squat; a knee that spoke this
 *  week (3 or more) gets the wall sit, the isometric that calms patellar tendon pain. */
function knee(sore: boolean): Routine {
  const first: Move = sore
    ? { name: 'Wall Sit', sec: 45, cue: 'Spatele pe perete, genunchii la 60–90°, cât durerea rămâne sub 3 din 10. Ține și respiră.' }
    : { name: 'Split-Squat Hold', sec: 50, sides: true, cue: 'Fandare pe loc, genunchiul din spate la o palmă de sol: ții 25 de secunde pe fiecare picior, trunchiul drept.' };
  const round: Move[] = [
    first,
    { name: 'Single-Leg Glute Bridge', sec: 60, sides: true, cue: 'Pe spate, un picior sus: urci șoldul strângând fesierul, 10 repetări lente pe fiecare parte.' },
    { name: 'Side-Lying Abduction', sec: 60, sides: true, cue: 'Culcat pe o parte, piciorul de sus întins urcă fără să se rotească: 15 repetări pe fiecare parte.' },
    { name: 'Copenhagen Hold', sec: 40, sides: true, cue: 'Pe o parte, genunchiul de sus pe bancă, șoldul sus: 20 de secunde pe fiecare parte.' },
  ];
  return {
    id: sore ? 'knee-easy' : 'knee', name: 'Knee & Hip Work',
    intro: sore ? 'Genunchiul a vorbit săptămâna asta: zidul în loc de fandare, restul la fel. Două ture.' : 'Genunchii și șoldurile, de două ori: fandarea ținută, puntea pe un picior, abducția, Copenhaga.',
    moves: [...round, { name: 'Rest', sec: 30, cue: 'Respiri. Urmează a doua tură.' }, ...round],
  };
}

export const ROUTINES: Routine[] = [
  {
    id: 'stretch-push', name: 'Full Body Stretching',
    intro: '15 minute în mișcare: tot corpul, apoi umerii pentru flotări și dips. Fiecare exercițiu are timerul lui.',
    moves: stretching('push'),
  },
  {
    id: 'stretch-pull', name: 'Full Body Stretching',
    intro: '15 minute în mișcare: tot corpul, apoi umerii, omoplații și priza pentru bară.',
    moves: stretching('pull'),
  },
  {
    id: 'mobility', name: 'Mobility Training',
    intro: '30 de minute: picioare, șolduri și partea de sus a corpului. Respiri lent în fiecare poziție și mergi doar până unde nu doare.',
    moves: [
      { name: 'Leg Swings (Front-Back)', sec: 60, sides: true, cue: 'Te ții de perete și balansezi piciorul înainte-înapoi.' },
      { name: 'Leg Swings (Side)', sec: 60, sides: true, cue: 'Balans lateral, prin fața corpului.' },
      { name: 'Hip Circles', sec: 60, cue: 'Mâinile pe șolduri, cercuri mari în ambele sensuri.' },
      { name: '90/90 Hip Switches', sec: 90, cue: 'Așezat, cu ambii genunchi la 90°: rotești genunchii dintr-o parte în alta.' },
      { name: 'Pigeon Stretch', sec: 120, sides: true, cue: 'Gamba în fața ta, piciorul din spate întins. Respiri și cobori.' },
      { name: 'Couch Stretch', sec: 120, sides: true, cue: 'Genunchiul lângă perete, laba sus pe perete: se întind coapsa și flexorii șoldului.' },
      { name: 'Lizard Stretch', sec: 90, sides: true, cue: 'Fandare adâncă, cu ambele mâini în interiorul piciorului din față.' },
      { name: 'Frog Stretch', sec: 90, cue: 'În patru labe, cu genunchii larg: împingi șoldurile în spate.' },
      { name: 'Cossack Squats', sec: 90, cue: 'Te muți lent de pe un picior pe altul, cu piciorul întins pe călcâi.' },
      { name: 'Wide Hip Shifts', sec: 90, cue: 'Picioarele larg, mâinile pe sol: muți greutatea dintr-o parte în alta, piciorul opus rămâne întins.' },
      { name: 'Straddle Sink', sec: 90, cue: 'Picioarele foarte depărtate, mâinile în față: cobori șoldurile spre sol la fiecare expirație.' },
      { name: 'Seated Hamstring Stretch', sec: 90, cue: 'Picioarele întinse în față, cobori pieptul spre genunchi cu spatele drept.' },
      { name: 'Butterfly Stretch', sec: 60, cue: 'Tălpile lipite, genunchii cad spre sol.' },
      { name: 'Calf Stretch', sec: 60, sides: true, cue: 'Mâinile pe perete, piciorul din spate întins, călcâiul pe sol.' },
      { name: 'Deep Squat Hold', sec: 90, cue: 'Ghemuit cât de jos poți, călcâiele jos, pieptul sus. Te poți ține de ceva.' },
      { name: 'Arm Circles', sec: 60, cue: 'Cercuri mari cu brațele, în ambele sensuri.' },
      { name: 'Thread the Needle', sec: 90, sides: true, cue: 'În patru labe, strecori un braț pe sub corp și rotești toracele.' },
      { name: 'Open Book Stretch', sec: 90, sides: true, cue: 'Întins pe o parte, cu genunchii la 90°: deschizi brațul de sus ca pe o carte.' },
      { name: "Child's Pose", sec: 60, cue: 'Stai pe călcâie, brațele întinse înainte, fruntea jos.' },
      { name: 'Cobra Stretch', sec: 60, cue: 'Pe burtă, împingi pieptul sus, șoldurile rămân pe sol.' },
      { name: 'Doorway Chest Stretch', sec: 60, cue: 'Antebrațul pe tocul ușii, pășești înainte până simți pieptul.' },
      { name: 'Sleeper Stretch', sec: 60, sides: true, cue: 'Întins pe o parte, brațul de jos la 90°: împingi ușor palma spre sol.' },
      { name: 'Neck Stretch', sec: 60, sides: true, cue: 'Urechea spre umăr, umărul opus coboară.' },
    ],
  },
  {
    id: 'cooldown', name: 'Cool-down Stretch',
    intro: '5 minute de întinderi ținute, după antrenament, când mușchii sunt calzi.',
    moves: [
      { name: 'Doorway Chest Stretch', sec: 60, cue: 'Antebrațul pe tocul ușii, pășești înainte. Respiri lent.' },
      { name: 'Lat Stretch', sec: 80, sides: true, cue: 'Te ții de tocul ușii și împingi șoldul în spate: se întinde dorsalul.' },
      { name: 'Triceps Stretch', sec: 60, sides: true, cue: 'Cotul sus, palma pe spate, cealaltă mână împinge ușor cotul.' },
      { name: 'Hip Flexor Stretch', sec: 100, sides: true, cue: 'Genunchiul din spate pe sol, strângi fesierul și împingi șoldul înainte.' },
    ],
  },
  {
    id: 'neck', name: 'Neck Isometrics',
    intro: 'Miercuri după sală și joi seara: un gât puternic ține capul la loviturile din kickboxing. Mâna doar se opune, capul nu se mișcă.',
    moves: [
      { name: 'Neck Hold: Front', sec: 15, cue: 'Palma pe frunte: împingi capul în ea, fără să se miște.' },
      { name: 'Neck Hold: Back', sec: 15, cue: 'Palmele la ceafă: împingi capul înapoi în ele.' },
      { name: 'Neck Hold: Left', sec: 15, cue: 'Palma pe partea stângă: împingi capul spre ea.' },
      { name: 'Neck Hold: Right', sec: 15, cue: 'Palma pe partea dreaptă: împingi capul spre ea.' },
      { name: 'Rest', sec: 20, cue: 'Respiri, umerii jos. Urmează a doua tură.' },
      { name: 'Neck Hold: Front', sec: 15, cue: 'Palma pe frunte.' },
      { name: 'Neck Hold: Back', sec: 15, cue: 'Palmele la ceafă.' },
      { name: 'Neck Hold: Left', sec: 15, cue: 'Palma pe partea stângă.' },
      { name: 'Neck Hold: Right', sec: 15, cue: 'Palma pe partea dreaptă.' },
    ],
  },
  {
    id: 'stretch', name: 'Stretch',
    intro: '10 minute de întinderi ținute, la finalul zilei, când mușchii sunt calzi. Respiri lent și mergi doar până unde nu doare.',
    moves: [
      { name: 'Doorway Chest Stretch', sec: 60, cue: 'Antebrațul pe tocul ușii, pășești înainte până simți pieptul.' },
      { name: 'Lat Stretch', sec: 80, sides: true, cue: 'Te ții de tocul ușii și împingi șoldul în spate: se întinde dorsalul.' },
      { name: 'Hip Flexor Stretch', sec: 100, sides: true, cue: 'Genunchiul din spate pe sol, strângi fesierul și împingi șoldul înainte.' },
      { name: 'Seated Hamstring Stretch', sec: 90, cue: 'Picioarele întinse în față, cobori pieptul spre genunchi cu spatele drept.' },
      { name: 'Pigeon Stretch', sec: 120, sides: true, cue: 'Gamba în fața ta, piciorul din spate întins. Respiri și cobori.' },
      { name: 'Calf Stretch', sec: 60, sides: true, cue: 'Mâinile pe perete, piciorul din spate întins, călcâiul pe sol.' },
      { name: "Child's Pose", sec: 60, cue: 'Stai pe călcâie, brațele întinse înainte, fruntea jos.' },
      { name: 'Neck Stretch', sec: 30, sides: true, cue: 'Urechea spre umăr, umărul opus coboară.' },
    ],
  },
  knee(false),
  knee(true),
];

export function routineById(id: RoutineId): Routine {
  return ROUTINES.find((r) => r.id === id) ?? { id, name: '', intro: '', moves: [] };
}
export const routineSec = (r: Routine): number => r.moves.reduce((s, m) => s + m.sec, 0);
