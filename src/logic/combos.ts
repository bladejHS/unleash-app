/* The fighting part of the plan, in kickboxing and built for a tall athlete (around 2 m): long range first (jab,
   teep, inside low kick), the Dutch rule that punches set up the kick, knees for whoever comes in low, checks for the
   long lead leg a shorter man goes after, and an exit at the end of every combination. No jumping techniques (no
   flying knees, no hop switch kicks): the switch kick is a step on the ground.
   Strike names stay in English (they are what the voice calls); notes are Romanian. Sources are linked on the items
   that come from a coach or a fight analysis. */
import type { Rules } from './types.ts';

export interface Ref { t: string; url?: string }
export type Cat = 'basics' | 'long' | 'kicks' | 'dutch' | 'knees' | 'counter' | 'defense';
export type Level = 1 | 2 | 3;

export interface Combo {
  id: string;
  name: string;
  seq: string[];
  /** What the voice says. */
  call: string;
  cat: Cat;
  /** 1 basics, 2 after ~30 rounds, 3 after ~90 rounds. */
  level: Level;
  note: string;
  ref?: Ref;
}

const HOOST: Ref = { t: 'Ernesto Hoost, Dynamic Striking', url: 'https://dynamicstriking.com/blogs/news/combining-our-punches-kicks-with-ernesto-hoost' };
const SCHILT: Ref = { t: 'Schilt – Aerts, analiză', url: 'https://themeparkatitsdarkest.com/2010/09/08/fighting-as-a-taller-fighter/' };
const SHERDOG: Ref = { t: 'Sherdog despre Semmy Schilt', url: 'https://sherdog.com/news/articles/5/Sherdogs-Top-10-Greatest-Combat-Athletes-190359' };
const TALL: Ref = { t: 'Ubud Muay Thai: adversari mai scunzi', url: 'https://www.ubudmuaythai.com/blog/how-to-beat-smaller-opponents-muay-thai' };
const KICK: Ref = { t: 'FightCamp: greșelile la roundhouse', url: 'https://blog.joinfightcamp.com/training/5-common-mistakes-to-avoid-when-doing-a-roundhouse-kick/' };
const SLACK: Ref = { t: 'Jack Slack: reach și distanță', url: 'https://www.vice.com/en/article/yp8zew/on-the-point-of-a-spear-the-game-of-reach-and-range' };

export const COMBOS: Combo[] = [
  // ---- the basics: known already, always in the caller
  {
    id: 'b-jab', name: 'Jab', seq: ['Jab'], call: 'Jab', cat: 'basics', level: 1,
    note: 'Arma numărul unu a unui om înalt. Pornește din umăr și din șold, brațul se întinde complet și revine pe același drum la bărbie. Umărul din față urcă și acoperă bărbia, mâna din spate stă lipită de față.',
  },
  {
    id: 'b-double-jab', name: 'Double Jab', seq: ['Jab', 'Jab'], call: 'Double jab', cat: 'basics', level: 1,
    note: 'Primul jab măsoară, al doilea lovește. Al doilea poate veni cu un pas mic înainte: îl prinde pe cel care s-a retras din primul.',
  },
  {
    id: 'b-12', name: 'Jab – Cross', seq: ['Jab', 'Cross'], call: 'One, two', cat: 'basics', level: 1, ref: SLACK,
    note: 'Cross-ul pleacă din piciorul din spate: călcâiul se ridică, șoldul și umărul se rotesc, bărbia rămâne în spatele umărului. Pentru omul mai lung, loviturile drepte ajung primele.',
  },
  {
    id: 'b-body-jab', name: 'Body Jab – Jab', seq: ['Body Jab', 'Jab'], call: 'Body jab, jab', cat: 'basics', level: 2,
    note: 'Pentru jabul la corp îndoi genunchii, nu te apleci din talie. Garda lui coboară, iar al doilea jab merge sus. La un adversar mai scund, corpul lui e aproape de nivelul pumnului tău.',
  },

  // ---- single techniques with the legs
  {
    id: 'kb-teep', name: 'Lead Teep', seq: ['Lead Teep'], call: 'Teep', cat: 'kicks', level: 1, ref: TALL,
    note: 'Jabul picioarelor și arma ta principală de distanță. Genunchiul din față urcă spre piept, apoi împingi talpa prin pieptul sau șoldul lui și duci șoldul înainte. Îl dai când pășește spre tine. Piciorul se întoarce pe același drum.',
  },
  {
    id: 'kb-low', name: 'Rear Low Kick', seq: ['Rear Low Kick'], call: 'Low kick', cat: 'kicks', level: 1, ref: KICK,
    note: 'Pas mic în afară cu piciorul din față, apoi pivot pe vârful piciorului de sprijin până când călcâiul ajunge spre el: așa genunchiul nu se răsucește. Lovești cu tibia, nu cu laba, în exteriorul coapsei, și revii imediat în gardă.',
  },
  {
    id: 'kb-inside', name: 'Inside Low Kick', seq: ['Lead Inside Low Kick'], call: 'Inside low kick', cat: 'kicks', level: 1,
    note: 'Scurtă și rapidă, cu piciorul din față, în interiorul coapsei sau al gambei lui. De la distanța ta lungă îi strică pasul și echilibrul. Nu e o lovitură de KO, e una care îl deranjează mereu.',
  },
  {
    id: 'kb-body', name: 'Rear Body Kick', seq: ['Rear Body Kick'], call: 'Body kick', cat: 'kicks', level: 1, ref: TALL,
    note: 'Aceeași mecanică ca low kick-ul, cu pivotul complet, dar ținta sunt coastele. La un adversar mai scund, corpul lui e cam la înălțimea șoldului tău: ajungi acolo cu mai puțină mobilitate decât îi trebuie lui pentru corpul tău.',
  },
  {
    id: 'kb-knee', name: 'Rear Knee', seq: ['Rear Knee'], call: 'Knee', cat: 'knees', level: 1, ref: SCHILT,
    note: 'Când intră sau se apleacă: împingi șoldul înainte și duci genunchiul din spate drept în corpul lui, ridicat pe vârful piciorului de sprijin. Te lași puțin pe spate ca să-ți scoți capul din linie. Fără săritură.',
  },
  {
    id: 'kb-check', name: 'Check', seq: ['Check'], call: 'Check', cat: 'defense', level: 1,
    note: 'Apărarea de bază a unui om înalt: piciorul tău lung din față e ținta preferată a celor mai scunzi. Ridici genunchiul din față, ușor în afară, ca lovitura lui să se oprească în tibia ta, cu garda sus. Pui piciorul jos și răspunzi imediat.',
  },
  {
    id: 'kb-rear-teep', name: 'Rear Teep', seq: ['Rear Teep'], call: 'Rear teep', cat: 'kicks', level: 2,
    note: 'Teep cu piciorul din spate: pleacă mai încet, dar împinge mult mai tare. Îl folosești când l-ai dezechilibrat deja sau când vrei să-l trimiți spre corzi.',
  },
  {
    id: 'kb-switch', name: 'Step-Switch Kick', seq: ['Switch step', 'Lead Body Kick'], call: 'Switch kick', cat: 'kicks', level: 3,
    note: 'Piciorul din spate pășește lângă cel din față, apoi lovești în corp cu piciorul din față, cu tot șoldul. Fără săritură: schimbarea e un pas pe sol. Vine pe partea pe care se așteaptă mai puțin.',
  },

  // ---- long range: where you reach him and he does not reach you
  {
    id: 'kb-jab-teep', name: 'Jab – Teep', seq: ['Jab', 'Lead Teep'], call: 'Jab, teep', cat: 'long', level: 1, ref: TALL,
    note: 'Cele două arme lungi, una după alta. Jabul măsoară distanța și îi ia privirea, teep-ul îl împinge înapoi la capătul picioarelor tale. Rămâi acolo unde tu ajungi la el și el nu ajunge la tine.',
  },
  {
    id: 'kb-jab-inside', name: 'Jab – Inside Low Kick', seq: ['Jab', 'Lead Inside Low Kick'], call: 'Jab, inside low kick', cat: 'long', level: 1,
    note: 'Cel mai sigur atac de la distanță lungă. Jabul îi ține privirea sus, iar low kick-ul pe interior vine imediat după, tot cu partea din față. Garda nu se deschide deloc.',
  },
  {
    id: 'kb-jab-body', name: 'Jab – Body Kick', seq: ['Jab', 'Rear Body Kick'], call: 'Jab, body kick', cat: 'long', level: 1,
    note: 'Jabul îi ia privirea și îl face să ridice garda, iar body kick-ul din spate vine imediat, cu pivotul complet. E cel mai simplu mod în care un om lung lovește la corp de departe.',
  },
  {
    id: 'kb-12-teep', name: 'Jab – Cross – Teep', seq: ['Jab', 'Cross', 'Lead Teep'], call: 'Jab, cross, teep', cat: 'long', level: 2, ref: SLACK,
    note: 'După 1-2 vrea să-ți răspundă; teep-ul îl împinge înapoi înaintea contrei lui și te pune din nou la distanța ta.',
  },
  {
    id: 'lr-jab-out', name: 'Jab – Step Back', seq: ['Jab', 'Step back'], call: 'Jab, step back', cat: 'long', level: 1,
    note: 'Intri doar cu mâna, picioarele te scot. Jab și imediat un pas înapoi la distanța ta: el rămâne să lovească aerul. Exersezi ritmul în care el nu te poate prinde.',
  },

  // ---- punches, then the kick
  {
    id: 'kb-12-low', name: 'Jab – Cross – Low Kick – Pivot', seq: ['Jab', 'Cross', 'Rear Low Kick', 'Pivot out'], call: 'Jab, cross, low kick, pivot', cat: 'dutch', level: 1, ref: TALL,
    note: 'Combinația de bază a kickboxingului: pumnii ridică garda și privirea, piciorul închide. După kick pivotezi sau ieși în unghi, ca să nu-i rămâi în față pentru contră.',
  },
  {
    id: 'kb-double-jab-low', name: 'Double Jab – Low Kick', seq: ['Jab', 'Jab', 'Rear Low Kick'], call: 'Double jab, low kick', cat: 'dutch', level: 1,
    note: 'Jaburile îi acoperă privirea și îl țin pe loc, iar low kick-ul vine pe sub ele. La 2 m, jabul tău ajunge de departe, deci și kick-ul de după el.',
  },
  {
    id: 'kb-12-inside', name: 'Jab – Cross – Inside Low Kick', seq: ['Jab', 'Cross', 'Lead Inside Low Kick'], call: 'Jab, cross, inside low kick', cat: 'dutch', level: 2,
    note: 'După cross, greutatea e pe piciorul din față și șoldul s-a rotit: piciorul din față e gata pentru un low kick scurt pe interior. Trei lovituri de la distanța ta, fără să intri în raza lui.',
  },
  {
    id: 'kb-123-low', name: 'Jab – Cross – Hook – Low Kick', seq: ['Jab', 'Cross', 'Lead Hook', 'Rear Low Kick'], call: 'Jab, cross, hook, low kick', cat: 'dutch', level: 2, ref: HOOST,
    note: 'Clasicul olandez. Croșeul cu mâna din față îți încarcă șoldul pentru low kick-ul din spate: după o lovitură, șoldul e deja rotit pentru următoarea. Croșeul îl dai doar dacă 1-2 te-a adus în distanță.',
  },
  {
    id: 'kb-hook-body', name: 'Lead Hook – Body Kick', seq: ['Lead Hook', 'Rear Body Kick'], call: 'Hook, body kick', cat: 'dutch', level: 2, ref: HOOST,
    note: 'Croșeul îl face să-și strângă garda la cap, iar coastele rămân libere pentru kick. Fiecare atac îi cere o apărare, iar apărarea deschide altă țintă.',
  },
  {
    id: 'kb-cross-lbody', name: 'Cross – Lead Body Kick', seq: ['Cross', 'Lead Body Kick'], call: 'Cross, lead body kick', cat: 'dutch', level: 2, ref: HOOST,
    note: 'După cross, șoldul s-a rotit și piciorul din față e încărcat, iar kick-ul cu el ajunge la ficat. Fără săritură: piciorul pleacă din loc sau după un pas mic în afară.',
  },
  {
    id: 'kb-fake-teep-low', name: 'Fake Teep – Low Kick', seq: ['Fake teep', 'Rear Low Kick'], call: 'Fake teep, low kick', cat: 'dutch', level: 2,
    note: 'Ridici genunchiul din față ca pentru teep, iar el se oprește sau coboară mâna să-l prindă. Pui piciorul jos în față și tragi low kick-ul. Fenta merge doar dacă teep-ul tău adevărat l-a durut înainte.',
  },
  {
    id: 'kb-hoost-chain', name: 'Hoost Chain', seq: ['Cross', 'Lead Hook', 'Rear Low Kick', 'Lead Hook', 'Cross', 'Lead Body Kick'], call: 'Cross, hook, low kick. Hook, cross, lead body kick', cat: 'dutch', level: 3, ref: HOOST,
    note: 'Lanțul lui Ernesto Hoost, de patru ori campion K-1: pumn, pumn, kick, de două ori la rând. Fiecare lovitură o încarcă pe următoarea. La sac îl lucrezi întâi lent, pe bucăți, apoi legat.',
  },
  {
    id: 'kb-body-high', name: 'Body Kick – Jab – High Kick', seq: ['Rear Body Kick', 'Jab', 'Rear High Kick'], call: 'Body kick, jab, high kick', cat: 'dutch', level: 3, ref: HOOST,
    note: 'După câteva body kick-uri își coboară cotul ca să-și apere coastele, iar același kick urcă la cap. Doar cât de sus îți permite mobilitatea: un body kick curat bate un high kick smucit.',
  },

  // ---- knees, for whoever comes in low (K-1 only)
  {
    id: 'kb-jab-knee', name: 'Jab – Knee', seq: ['Jab', 'Rear Knee'], call: 'Jab, knee', cat: 'knees', level: 2, ref: SHERDOG,
    note: 'Jabul îl face să se aplece sau să intre pe sub el, iar genunchiul îl așteaptă. Unui adversar mai scund care intră aplecat, genunchiul tău îi ajunge înaintea pumnilor lui.',
  },
  {
    id: 'kb-upper-knee', name: 'Lead Uppercut – Knee', seq: ['Lead Uppercut', 'Rear Knee'], call: 'Uppercut, knee', cat: 'knees', level: 3,
    note: 'Pentru cel care intră aplecat sub jabul tău: uppercut-ul scurt îi ridică capul, genunchiul din spate îl găsește la corp. La un om înalt, uppercut-ul e lovitura naturală pentru cine vine de jos.',
  },
  {
    id: 'kb-123-knee', name: 'Jab – Cross – Hook – Knee', seq: ['Jab', 'Cross', 'Lead Hook', 'Rear Knee'], call: 'Jab, cross, hook, knee', cat: 'knees', level: 3,
    note: 'Pumnii îl fac să-și strângă garda și să se aplece înainte ca să scape, iar genunchiul din spate îl prinde la mijloc. După genunchi, un pas înapoi și garda sus.',
  },
  {
    id: 'kb-clinch-knee', name: 'Clinch: Stand Tall – Knee – Out', seq: ['Clinch', 'Rear Knee', 'Frame', 'Lead Teep'], call: 'Clinch, knee, out', cat: 'knees', level: 3, ref: TALL,
    note: 'În clinci stai drept, deasupra lui, și îi controlezi capul. Un genunchi la corp, apoi antebrațele pe umerii lui: faci spațiu și ieși cu un teep. În K-1 clinciul e scurt: o lovitură, apoi separarea.',
  },

  // ---- counters: he attacks, you answer
  {
    id: 'lr-parry-cross', name: 'Parry – Cross', seq: ['Parry', 'Cross'], call: 'Parry, cross', cat: 'counter', level: 1,
    note: 'Mâna din spate deviază jabul lui cu o mișcare scurtă, ca și cum ai prinde o minge, și pleacă imediat înapoi în cross. Apărarea și contra sunt aproape o singură mișcare.',
  },
  {
    id: 'kb-check-cross', name: 'Check – Cross', seq: ['Check', 'Cross'], call: 'Check, cross', cat: 'counter', level: 1,
    note: 'El dă low kick, tu îl oprești cu tibia, pui piciorul jos în față și răspunzi cu cross-ul înainte să-și revină. O apărare fără răspuns îl lasă să încerce din nou.',
  },
  {
    id: 'kb-check-teep', name: 'Check – Teep', seq: ['Check', 'Lead Teep'], call: 'Check, teep', cat: 'counter', level: 2,
    note: 'Piciorul cu care ai blocat e deja sus: îl împingi direct în teep și îl trimiți înapoi la distanța ta. Contra ideală pentru un om înalt, fiindcă îți ia înapoi spațiul imediat.',
  },
  {
    id: 'lr-pull-counter', name: 'Pull – Cross', seq: ['Lean back', 'Cross'], call: 'Pull back, cross', cat: 'counter', level: 2,
    note: 'Te lași pe piciorul din spate doar cât jabul lui să se oprească la un deget de bărbie, apoi cross-ul pe mâna lui care se întoarce. Picioarele nu fug, doar trunchiul se mută.',
  },
  {
    id: 'kb-low-on-step', name: 'Low Kick on His Step', seq: ['Read his step', 'Rear Low Kick'], call: 'On his step, low kick', cat: 'counter', level: 2, ref: TALL,
    note: 'Când pășește spre tine, greutatea lui e pe piciorul din față: atunci aterizează low kick-ul, exact pe pasul lui. În shadow îți imaginezi intrarea lui; cu un partener, exersați momentul.',
  },
  {
    id: 'kb-stepback-low', name: 'Step Back – Low Kick', seq: ['Step back', 'Rear Low Kick'], call: 'Step back, low kick', cat: 'counter', level: 2,
    note: 'Când vine cu un kick sau cu o serie: un pas înapoi doar cât să treacă pe lângă tine, apoi low kick pe piciorul pe care revine. Lungimea ta îți permite să ieși și să răspunzi din același loc.',
  },
  {
    id: 'kb-lean-knee', name: 'Lean Back – Knee', seq: ['Lean back', 'Rear Knee', 'Step back'], call: 'Lean back, knee', cat: 'counter', level: 3, ref: SCHILT,
    note: 'Ce făcea Semmy Schilt (2,12 m) când adversarul ajungea aproape: își scotea capul din linie lăsându-se pe spate și aducea genunchiul în același timp. Nu rămâi pe spate: după genunchi faci un pas înapoi și revii în gardă.',
  },
  {
    id: 'kb-checkhook-low', name: 'Check Hook – Low Kick', seq: ['Lead Hook', 'Pivot out', 'Rear Low Kick'], call: 'Check hook, low kick', cat: 'counter', level: 3,
    note: 'Când năvălește peste tine: croșeu scurt cu mâna din față în timp ce pivotezi pe piciorul din față și ieși din linia lui. Rămâne întors spre locul în care erai, iar piciorul lui din față e liber pentru low kick.',
  },

  // ---- defence and exits: never stay in front, never back up in a straight line
  {
    id: 'kb-teep-on-entry', name: 'Teep on His Entry – Reset', seq: ['Read his step', 'Lead Teep', 'Reset'], call: 'He steps in, teep, reset', cat: 'defense', level: 1, ref: TALL,
    note: 'Exercițiul de bază pentru un om înalt: când intră, teep la piept sau la șold, apoi îți refaci poziția. Nu-l lași să ajungă la distanța lui.',
  },
  {
    id: 'lr-12-pivot', name: 'Jab – Cross – Pivot Out', seq: ['Jab', 'Cross', 'Pivot out'], call: 'One, two, pivot', cat: 'defense', level: 1,
    note: 'După 1-2 nu rămâi în fața lui: pivotezi pe piciorul din față și ieși în unghi. El răspunde spre locul în care erai.',
  },
  {
    id: 'kb-circle-teep', name: 'Circle Out – Teep', seq: ['Circle out', 'Lead Teep'], call: 'Circle, teep', cat: 'defense', level: 2, ref: SCHILT,
    note: 'Când te presează, nu te retragi în linie dreaptă: așa ajungi la corzi, unde lungimea ta nu mai contează. Ieși în cerc, apoi dai teep când vine după tine.',
  },
  {
    id: 'lr-corner-exit', name: 'Corner Exit', seq: ['Cover', 'Pivot out', 'Jab'], call: 'Cover, pivot out, jab', cat: 'defense', level: 2,
    note: 'Cu spatele la corzi sau la perete: garda strânsă, pivotezi pe piciorul din față și ieși pe lângă el, apoi jab ca să-l ții pe loc. Un om înalt în colț își pierde tot avantajul.',
  },
];

export const CAT_NAMES: Record<Cat, string> = {
  basics: 'Bazele',
  long: 'Distanță lungă',
  kicks: 'Lovituri de picior',
  dutch: 'Pumni, apoi piciorul',
  knees: 'Genunchi și clinci',
  counter: 'Contre',
  defense: 'Apărare și ieșiri',
};
export const CATS: Cat[] = ['long', 'dutch', 'kicks', 'knees', 'counter', 'defense', 'basics'];

export const RULE_NAMES: Record<Rules, string> = { k1: 'K-1', lowkick: 'Low-kick', fullcontact: 'Full contact' };
export const RULE_NOTES: Record<Rules, string> = {
  k1: 'Pumni, lovituri de picior la picioare, corp și cap, genunchi și un clinci scurt: cele mai multe unelte pentru un om înalt.',
  lowkick: 'Pumni și lovituri de picior, inclusiv la picioare. Fără genunchi și fără clinci.',
  fullcontact: 'Pumni și lovituri de picior doar deasupra centurii. Fără low kick, fără genunchi, fără clinci.',
};

// ---- what a token is
const PUNCH = /Jab|Cross|Hook|Uppercut/;
const KICKS = /Kick|Teep/;
const KNEE = /Knee/;
const LOW = /Low Kick/;
export const isPunch = (s: string): boolean => PUNCH.test(s);
export const isKick = (s: string): boolean => KICKS.test(s) && !s.startsWith('Fake');
export const isKnee = (s: string): boolean => KNEE.test(s);
/** A technique of the legs: a kick, a teep, a knee or a check (a fake teep is not one). */
export const legStrike = (s: string): boolean => isKick(s) || isKnee(s) || s === 'Check';
export const usesLegs = (c: Combo): boolean => c.seq.some(legStrike);
export const isMove = (s: string): boolean => !isPunch(s) && !legStrike(s);

/** The numbers coaches call: 1 jab, 2 cross, 3 lead hook, 4 rear hook, 5 lead uppercut, 6 rear uppercut. */
export const NUMBERS: Record<string, string> = { Jab: '1', 'Body Jab': '1', Cross: '2', 'Lead Hook': '3', 'Rear Hook': '4', 'Lead Uppercut': '5', 'Rear Uppercut': '6' };

/** Whether a combination is legal under a ruleset. */
export function allowed(c: Combo, rules: Rules): boolean {
  if (rules === 'k1') return true;
  const close = c.seq.some((s) => isKnee(s) || s === 'Clinch');
  if (rules === 'lowkick') return !close;
  return !close && !c.seq.some((s) => LOW.test(s) || s === 'Check');
}

export const comboById = (id: string): Combo | undefined => COMBOS.find((c) => c.id === id);

/** Rounds of shadow and bag work that open the next level of the library. */
export const LEVEL_AT: Record<Level, number> = { 1: 0, 2: 30, 3: 90 };
export function levelFor(rounds: number): Level {
  if (rounds >= LEVEL_AT[3]) return 3;
  if (rounds >= LEVEL_AT[2]) return 2;
  return 1;
}

/**
 * One new item a week, in this order: the kicking basics one at a time, each followed by what it opens, the long
 * chains and the high kick last. The basics (jab, double jab, 1-2) are known and are not in it.
 */
export const LEARN = [
  'kb-teep', 'kb-jab-teep', 'kb-low', 'kb-12-low', 'kb-check', 'kb-check-cross', 'kb-knee', 'kb-teep-on-entry', 'kb-inside', 'kb-jab-inside',
  'kb-body', 'kb-jab-body', 'lr-12-pivot', 'lr-parry-cross', 'kb-double-jab-low', 'kb-jab-knee', 'kb-123-low', 'kb-low-on-step', 'kb-circle-teep',
  'kb-check-teep', 'kb-hook-body', 'lr-pull-counter', 'kb-12-inside', 'kb-stepback-low', 'kb-cross-lbody', 'kb-12-teep', 'kb-fake-teep-low',
  'kb-rear-teep', 'lr-corner-exit', 'lr-jab-out', 'b-body-jab', 'kb-lean-knee', 'kb-checkhook-low', 'kb-upper-knee', 'kb-123-knee',
  'kb-clinch-knee', 'kb-switch', 'kb-hoost-chain', 'kb-body-high',
];

/** The order under a ruleset: what it forbids is left out. */
export function learnOrder(rules: Rules): Combo[] {
  return LEARN.map(comboById).filter((c): c is Combo => c !== undefined && allowed(c, rules));
}
/** The combination of week `week` (0 = the first week). */
export function weekCombo(week: number, rules: Rules): Combo | undefined {
  const all = learnOrder(rules);
  return all.length ? all[((week % all.length) + all.length) % all.length] : undefined;
}

// ---- what the caller uses in each block
export type Focus = 'jab' | 'move' | 'slow' | 'combo' | 'power' | 'distance';
export type ThemeId = 'long' | 'kicks' | 'dutch' | 'knees' | 'counter' | 'defense' | 'basics' | 'power' | 'punches';
export interface Theme { name: string; cue: string; pick: (c: Combo) => boolean }

const longOnly = (c: Combo) => c.seq.every((s) => isMove(s) || s === 'Jab' || s === 'Body Jab' || s.endsWith('Teep') || s === 'Cross' || s === 'Lead Inside Low Kick');

export const THEMES: Record<ThemeId, Theme> = {
  long: { name: 'Jab și teep', cue: 'Doar armele lungi: jab, dublu jab, teep. Stai la capătul lor, unde tu ajungi și el nu.', pick: (c) => c.cat === 'long' || (c.cat !== 'counter' && longOnly(c)) },
  kicks: { name: 'Lovituri de picior', cue: 'Teep, low kick, body kick: pivot pe vârf, călcâiul spre țintă, apoi revii imediat în gardă.', pick: (c) => c.cat === 'kicks' || (c.seq.some(isKick) && c.seq.length <= 2) },
  dutch: { name: 'Pumni, apoi piciorul', cue: 'Stil olandez: pumnii pregătesc, piciorul închide. După kick ieși în unghi.', pick: (c) => c.cat === 'dutch' },
  knees: { name: 'Genunchi la intrare', cue: 'Când intră sau se apleacă: genunchiul din spate, stai înalt, capul puțin pe spate.', pick: (c) => c.seq.some(isKnee) },
  counter: { name: 'Contre', cue: 'Îți imaginezi atacul lui înainte de fiecare apel. El lovește primul, tu răspunzi imediat.', pick: (c) => c.cat === 'counter' },
  defense: { name: 'Check, teep și ieșiri', cue: 'Check la low kick, teep când intră, ieși în cerc, nu înapoi în linie dreaptă.', pick: (c) => c.cat === 'defense' || c.id === 'kb-check-cross' || c.id === 'kb-check-teep' },
  basics: { name: 'Lent și curat', cue: 'Fiecare lovitură revine pe același drum în gardă. Viteza vine singură, forma nu.', pick: (c) => c.level === 1 && c.seq.length <= 2 },
  power: { name: 'Putere și unghiuri', cue: 'Serii lungi: fiecare lovitură o încarcă pe următoarea, iar ultima te scoate în unghi.', pick: (c) => c.seq.length >= 3 && c.seq.some((s) => isPunch(s)) },
  punches: { name: 'Doar pumni', cue: 'Genunchiul are nevoie de odihnă: azi doar pumni, eschive și pași.', pick: (c) => !usesLegs(c) },
};

/** The theme of each round, per focus; the book's focus of each block, now in kickboxing. */
export const FOCUS: Record<Focus, { name: string; themes: ThemeId[] }> = {
  jab: { name: 'Jab și joc de picioare', themes: ['long', 'long', 'kicks', 'defense', 'long'] },
  move: { name: 'Mișcare și lovituri', themes: ['dutch', 'kicks', 'long', 'defense', 'dutch'] },
  slow: { name: 'Mișcări lente și curate', themes: ['basics', 'basics', 'basics'] },
  combo: { name: 'Combinații', themes: ['dutch', 'counter', 'knees'] },
  power: { name: 'Unghiuri și putere', themes: ['dutch', 'kicks', 'power', 'knees', 'defense', 'dutch', 'power', 'kicks', 'counter', 'power'] },
  distance: { name: 'Lucru pe distanță', themes: ['long', 'defense', 'counter'] },
};

export interface CallOpts { rules: Rules; kicks: boolean; level: Level; week?: Combo | undefined }

const usable = (c: Combo, o: CallOpts) => allowed(c, o.rules) && (o.kicks || !usesLegs(c)) && c.level <= o.level;

/** The theme a round really gets: no knees under rules without them, only punches while the knee rests. */
export function themeFor(id: ThemeId, o: CallOpts): ThemeId {
  if (!o.kicks) return 'punches';
  if (id === 'knees' && o.rules !== 'k1') return 'power';
  return id;
}

/** The themes of a block of `rounds` rounds. */
export function roundThemes(focus: Focus, rounds: number, o: CallOpts): ThemeId[] {
  const list = FOCUS[focus].themes;
  return Array.from({ length: rounds }, (_, i) => themeFor(list[i % list.length] ?? 'long', o));
}

/** What the caller draws from in a round: the theme, at the athlete's level, with the week's combination weighted up. */
export function poolFor(id: ThemeId, o: CallOpts): Combo[] {
  const theme = THEMES[id];
  let pool = COMBOS.filter((c) => usable(c, o) && theme.pick(c));
  if (pool.length < 2) pool = COMBOS.filter((c) => usable(c, o) && (c.cat === 'basics' || c.cat === 'long' || theme.pick(c)));
  if (pool.length < 2) pool = COMBOS.filter((c) => allowed(c, o.rules) && !usesLegs(c) && c.level === 1);
  const week = o.week;
  if (week && allowed(week, o.rules) && (o.kicks || !usesLegs(week)) && theme.pick(week)) pool = [...pool.filter((c) => c.id !== week.id), week, week, week];
  return pool;
}

/** The next combination: any but the one just called. */
export function pickNext(pool: Combo[], prev: string | null, rnd: () => number = Math.random): Combo | undefined {
  const choices = pool.length > 1 ? pool.filter((c) => c.id !== prev) : pool;
  return choices[Math.floor(rnd() * choices.length)];
}

/** Seconds to the next call, by pace, plus time for a longer combination. */
export const GAPS: Record<'calm' | 'normal' | 'fast', [number, number]> = { calm: [7, 11], normal: [5, 8], fast: [3.5, 6] };
export function gapAfter(c: Combo, pace: 'calm' | 'normal' | 'fast', rnd: () => number = Math.random): number {
  const [lo, hi] = GAPS[pace];
  return lo + rnd() * (hi - lo) + 0.7 * Math.max(0, c.seq.length - 1);
}

// ---- reaction rounds: his attack at a moment you cannot guess, your answer at once
export interface React { id: string; call: string; attack: string; answer: string[] }

export function reactCues(rules: Rules, kicks: boolean): React[] {
  const k1 = rules === 'k1', full = rules === 'fullcontact';
  const list: React[] = [
    { id: 'jab', call: 'Jab!', attack: 'Jab', answer: ['Lean back', 'Cross'] },
    { id: 'hook', call: 'Hook!', attack: 'Croșeu', answer: ['Cover', 'Cross'] },
    { id: 'press', call: 'Pressure!', attack: 'Te presează', answer: kicks ? ['Circle out', 'Lead Teep'] : ['Circle out', 'Jab'] },
    { id: 'step', call: 'Step in!', attack: 'Intră peste tine', answer: kicks ? ['Lead Teep'] : ['Jab', 'Step back'] },
    { id: 'duck', call: 'Comes in low!', attack: 'Intră aplecat', answer: kicks && k1 ? ['Rear Knee'] : ['Lead Uppercut', 'Pivot out'] },
  ];
  if (!full) list.push({ id: 'low', call: 'Low kick!', attack: 'Low kick', answer: kicks ? ['Check', 'Cross'] : ['Step back', 'Jab'] });
  list.push({ id: 'body', call: 'Body kick!', attack: 'Body kick', answer: kicks && !full ? ['Step back', 'Rear Low Kick'] : ['Cover', 'Cross'] });
  if (k1) list.push({ id: 'clinch', call: 'Clinch!', attack: 'Te prinde în clinci', answer: kicks ? ['Stand tall', 'Rear Knee', 'Frame'] : ['Frame', 'Pivot out', 'Jab'] });
  return list;
}
/** Seconds between two attacks: random, and long enough to answer and reset. */
export const REACT_GAP: [number, number] = [3, 7];

// ---- feet: the rope when landings are allowed, footwork on the ground when they are not
export interface FootMove { name: string; call: string; note: string }

export const ROPE_MOVES: FootMove[] = [
  { name: 'Basic Bounce', call: 'Basic bounce', note: 'Sărituri mici, pe vârfuri; încheieturile rotesc coarda, nu brațele.' },
  { name: 'Boxer Step', call: 'Boxer step', note: 'Transferi greutatea de pe un picior pe altul, relaxat.' },
  { name: 'Alternate Feet', call: 'Alternate feet', note: 'Ca o alergare pe loc: la fiecare rotație, alt picior.' },
  { name: 'Side to Side', call: 'Side to side', note: 'Sari stânga-dreapta, pași mici.' },
  { name: 'Front-Back', call: 'Front, back', note: 'Înainte-înapoi, ca la intrarea și ieșirea din distanță.' },
  { name: 'High Knees', call: 'High knees', note: 'Genunchii sus, ritm alert, 20–30 de secunde.' },
];

export const FOOT_MOVES: FootMove[] = [
  { name: 'Shadow Rope', call: 'Shadow rope', note: 'Rotești o coardă imaginară din încheieturi și pășești pe loc, de pe un picior pe altul, fără să te desprinzi de sol.' },
  { name: 'Step-Drag Forward', call: 'Step drag forward', note: 'Piciorul din față pășește, cel din spate vine după: distanța dintre picioare rămâne aceeași.' },
  { name: 'Step-Drag Back', call: 'Step drag back', note: 'Piciorul din spate pleacă primul, cel din față îl urmează.' },
  { name: 'Lateral Steps', call: 'Lateral steps', note: 'Pas lateral, apoi celălalt picior vine după. Nu încrucișezi niciodată picioarele.' },
  { name: 'In and Out', call: 'In and out', note: 'Un pas în distanță cu un jab, un pas afară. Pași scurți, pe sol.' },
  { name: 'Pivot', call: 'Pivot', note: 'Pe vârful piciorului din față, piciorul din spate face un arc de 45–90°. Garda sus.' },
  { name: 'Circle Left', call: 'Circle left', note: 'Pași mici în cerc spre stânga, în jurul unui adversar imaginar.' },
  { name: 'Circle Right', call: 'Circle right', note: 'Pași mici în cerc spre dreapta.' },
  { name: 'Angle Step', call: 'Angle step', note: 'Pas în diagonală înainte, în afara piciorului lui din față, apoi te întorci spre el.' },
  { name: 'Switch Stance', call: 'Switch stance', note: 'Schimbi garda dintr-un pas, nu dintr-o săritură, apoi revii.' },
];

/** What a tall kickboxer keeps in mind in every round. */
export const TALL_RULES: Array<{ t: string; p: string }> = [
  { t: 'Distanța e a ta', p: 'Stai la capătul jabului și al teep-ului, acolo unde tu ajungi la el și el nu ajunge la tine.' },
  { t: 'Lovituri drepte, apoi piciorul', p: 'Jab, cross, teep, low kick. Croșeele vin doar după ce 1-2 te-a adus în distanță.' },
  { t: 'Fiecare combinație are o ieșire', p: 'Pivot, pas în unghi sau teep. Nu rămâi în fața lui după ultima lovitură.' },
  { t: 'Piciorul din față e ținta lui', p: 'Cei mai scunzi atacă piciorul lung din față: check la low kick și răspuns imediat.' },
  { t: 'Cine intră aplecat întâlnește genunchiul', p: 'În K-1, genunchiul; fără genunchi, uppercut-ul și pivotul.' },
  { t: 'Nu te retrage în linie dreaptă', p: 'Ieși în cerc. Cu spatele la corzi, lungimea ta nu mai contează.' },
  { t: 'Pivot pe vârf la fiecare kick', p: 'Călcâiul de sprijin se întoarce spre țintă, ca genunchiul să nu se răsucească sub greutatea ta.' },
];
