/* The athletic program on the timer: the four lifting days as days of the lifting player (no book needed), the turn of
   Lower 1 and Lower 2, and the three running sessions cut into phases, each part of them also a tool of its own. Pure. */
import { liftById } from '../data/lifts.ts';
import { ATH_DAYS, ATH_PLANS, ATH_PROGRAM, athIndex, type AthDay } from '../data/athletic.ts';
import type { LiftDay, LiftPlan } from './ppl.ts';
import type { Phase } from './session.ts';
import { clock, type DayKey } from './time.ts';
import type { Entry } from './types.ts';

export type CondId = 'speed' | 'anaerobic' | 'aerobic' | 'row' | 'zone2';
export type PartId = 'accel' | 'maxv' | 'cones' | 'cycle100' | 'pyramid' | 'prog400' | 'km4' | 'thirty' | 'row10k' | 'z2run';

// ---- the lifting days
const restText = ([a, b]: [number, number]): string => {
  if (b <= 15) return 'fără pauză';
  if (a % 60 === 0 && b % 60 === 0) return `${a / 60}–${b / 60} min`;
  return `${a}–${b} s`;
};
const repsText = ([a, b]: [number, number]): string => (a === b ? String(a) : `${a}–${b}`);

/** A day of the program, ready for the lifting player: the rows in order, the pairs kept together; in a deload week
 *  half the sets of every row, at the same weights. */
export function athDay(id: AthDay, half = false): LiftDay {
  const p = ATH_PLANS[id], groups = new Map<string, number>();
  for (const r of p.rows) { const n = r.pair.replace(/\D/g, ''); groups.set(n, (groups.get(n) ?? 0) + 1); }
  const rows = p.rows.flatMap((r, row): LiftPlan[] => {
    const lift = liftById(r.id);
    if (!lift) return [];
    const n = r.pair.replace(/\D/g, '');
    return [{
      row, key: `ath:${id}:${row}`, lift, printed: lift.name, sets: half ? Math.max(1, Math.ceil(r.sets / 2)) : r.sets, repsText: r.text ?? repsText(r.reps), early: String(r.rpe[0]), last: String(r.rpe[1]), restText: restText(r.rest),
      rx: { reps: r.reps, earlyRpe: r.rpe[0], lastRpe: r.rpe[1], rest: r.rest, warmups: lift.tier === 'primary' ? 2 : 0 },
      tech: null, superset: (groups.get(n) ?? 0) > 1 ? n : '', swapped: '', byHand: false, choices: [], pair: r.pair, ...(r.side ? { side: true } : {}),
    }];
  });
  return { program: ATH_PROGRAM, bookDay: athIndex(id), name: p.title, time: `${p.min} min`, rows, skipped: [] };
}

/** A lifting day at half the sets: the warm-up stays whole. */
export const athHalfMin = (min: number): number => Math.round(min * 0.6);

/** The warm-up of a lifting day, before its first set. */
export const athWarm = (id: AthDay): Phase[] => ATH_PLANS[id].warm.map((w, i, all): Phase => ({ tag: 'move', sec: w.sec, title: w.name, sub: `Încălzirea · ${i + 1} din ${all.length}`, cue: w.cue, say: w.name, lang: 'en' }));

const isAth = (e: Entry): e is Entry & { bookDay: number } => e.kind === 'lift' && e.program === ATH_PROGRAM && e.bookDay !== undefined;
export const athDayOf = (e: Entry): AthDay | undefined => (isAth(e) ? ATH_DAYS[e.bookDay] : undefined);

/** Sunday's lower day: the other one than last time; a day already trained keeps what was done on it. */
export function lowerDay(log: Entry[], day: DayKey): AthDay {
  let last: Entry | undefined;
  for (const e of log) {
    const d = athDayOf(e);
    if ((d !== 'lower1' && d !== 'lower2') || e.day > day) continue;
    if (!last || e.day > last.day || (e.day === last.day && e.at > last.at)) last = e;
  }
  const was = last ? athDayOf(last) : undefined;
  if (!last || !was) return 'lower1';
  if (last.day === day) return was;
  return was === 'lower1' ? 'lower2' : 'lower1';
}

// ---- the running sessions
export const COND_NAMES: Record<CondId, string> = { speed: 'Speed', anaerobic: 'Anaerobic Conditioning', aerobic: 'Aerobic Conditioning', row: 'Row 10,000 m', zone2: 'Alergare (Zona 2)' };
export const PART_NAMES: Record<PartId, string> = {
  accel: 'Accelerații 20 m', maxv: 'Viteză maximă 5 × 50 m', cones: 'Conuri: schimbări de direcție', cycle100: '100 m pe ciclu de 30 s',
  pyramid: 'Piramida 30-60-90', prog400: '400 m progresiv', km4: '4 × 1 km constant', thirty: '30/30 × 8', row10k: 'Ramat 10.000 m', z2run: 'Zona 2, 40 min',
};
export const COND_PARTS: Record<CondId, PartId[]> = { speed: ['accel', 'maxv', 'cones'], anaerobic: ['cycle100', 'pyramid', 'prog400'], aerobic: ['km4', 'thirty'], row: ['row10k'], zone2: ['z2run'] };

const move = (title: string, sec: number, cue: string, sub = 'Încălzirea'): Phase => ({ tag: 'move', sec, title, sub, cue, say: title, lang: 'en' });
const onMark = (sub: string, cue: string, sec = 5): Phase => ({ tag: 'ready', sec, title: 'Pe poziție', sub, cue, say: 'Pe poziție', lang: 'ro' });
const pause = (sec: number, sub: string, cue?: string): Phase => ({ tag: 'rest', sec, title: 'Pauză', sub, ...(cue ? { cue } : {}) });
const jog = (sec: number, sub: string): Phase => ({ tag: 'walk', sec, title: 'Jogging lent', sub, cue: 'Alergare foarte ușoară sau mers vioi: respirația revine.', say: 'Lent', lang: 'ro' });

const ROW_WARM: Phase[] = [
  move('Easy Row', 300, 'Ramat ușor, 18–20 de trageri pe minut: picioare, apoi spate, apoi brațe; la întoarcere invers.'),
  move('Build-Ups', 120, 'Trei accelerări de câte 20 de trageri, fiecare puțin mai tare, apoi ușor.'),
];
const WARM: Record<CondId, Phase[]> = {
  row: ROW_WARM,
  zone2: [
    move('Brisk Walk', 300, 'Mers vioi cinci minute: pulsul urcă încet, gleznele și genunchii se încălzesc.'),
  ],
  speed: [
    move('Mobility', 180, 'Șolduri, glezne și coloana toracică: balansuri de picioare, rotații, fandări cu rotație.'),
    move('Activation', 120, 'Punți pentru fesieri, fandări laterale, ridicări pe vârfuri. Corpul cald, nu obosit.'),
    move('Sprint Mechanics', 180, 'A-march, A-skip, B-skip, exercițiul la perete: genunchiul sus, piciorul cade sub șold, brațele de la umăr.'),
    move('Progressive Strides', 180, 'Trei-patru accelerări de 40–60 m: 60%, 75%, 90%, apoi aproape de viteza maximă. Te întorci mergând.'),
  ],
  anaerobic: [
    move('Easy Jog', 300, 'Alergare ușoară, ritm în care poți vorbi.'),
    move('Mobility & Drills', 180, 'Balansuri de picioare, A-skip, B-skip, fandări cu rotație.'),
    move('Strides', 120, 'Două-trei accelerări de 60 m până la 80–90%.'),
  ],
  aerobic: [
    move('Light Jog', 300, 'Cinci minute de alergare ușoară.'),
    move('Mobility', 120, 'Șolduri și glezne: balansuri, cercuri, fandări.'),
    move('Running Mechanics', 120, 'A-skip, B-skip, pași scurți și rapizi: aterizezi sub corp.'),
    move('Strides', 120, 'Accelerări scurte până la cel mult 80% din viteza maximă.'),
  ],
};
const COOL: Record<CondId, Phase[]> = {
  zone2: [
    { tag: 'walk', sec: 300, title: 'Mers', sub: 'Răcirea', say: 'Gata. Mers ușor', lang: 'ro' },
    { tag: 'move', sec: 120, title: 'Stretch', sub: 'Răcirea', cue: 'Gambe, femurali și flexorii șoldului: câte 30 de secunde, fără grabă.', sides: true },
  ],
  row: [
    { tag: 'move', sec: 180, title: 'Easy Row', sub: 'Răcirea', cue: 'Ramat foarte ușor, respirația revine.', say: 'Gata. Ramat ușor', lang: 'ro' },
    { tag: 'move', sec: 120, title: 'Stretch', sub: 'Răcirea', cue: 'Femurali, fesieri și spatele de sus: câte 30 de secunde, fără grabă.', sides: true },
  ],
  speed: [{ tag: 'walk', sec: 180, title: 'Mers', sub: 'Revii', say: 'Gata. Mers ușor', lang: 'ro' }],
  anaerobic: [{ tag: 'walk', sec: 300, title: 'Mers', sub: 'Revii', say: 'Gata. Mers ușor', lang: 'ro' }],
  aerobic: [
    { tag: 'walk', sec: 240, title: 'Mers', sub: 'Răcirea', say: 'Gata. Mers ușor', lang: 'ro' },
    { tag: 'breath', sec: 76, title: 'Respirația', sub: 'Pulsul coboară' },
    { tag: 'breath', sec: 76, title: 'Respirația', sub: 'Pulsul coboară' },
  ],
};

/** The newest time of a piece of this length, from the log. */
export function lastLap(log: Entry[], m: number): number | null {
  let best: Entry | undefined;
  for (const e of log) if (e.laps?.some((x) => x.m === m) && (!best || e.at > best.at)) best = e;
  const list = best?.laps?.filter((x) => x.m === m).map((x) => x.sec) ?? [];
  return list.length ? Math.round(list.reduce((t, x) => t + x, 0) / list.length) : null;
}

const STARTS = [
  { name: 'Two-Point Start', cue: 'Din picioare, un picior în față, greutatea pe el, trunchiul aplecat.' },
  { name: 'Three-Point Start', cue: 'O mână pe sol, șoldurile puțin mai sus decât umerii.' },
  { name: 'Push-Up Start', cue: 'Culcat pe piept, palmele sub umeri. La semnal te ridici și sprintezi.' },
];
const CONES = [
  { name: 'Pro Agility 5-10-5', cue: 'Trei conuri la 5 m. Din mijloc: 5 m într-o parte, 10 m în cealaltă, 5 m înapoi prin mijloc. Atingi linia cu mâna.' },
  { name: 'T-Drill', cue: '10 m înainte, pași laterali 5 m la stânga, 10 m la dreapta, 5 m înapoi la mijloc, apoi alergare cu spatele la start.' },
  { name: 'L-Drill', cue: 'Trei conuri în L, la 5 m: înainte și înapoi, apoi în jurul celui de-al treilea con în opt și înapoi la start.' },
  { name: 'Box Drill', cue: 'Patru conuri într-un pătrat de 5 m: sprint înainte, pași laterali, alergare cu spatele, pași laterali.' },
  { name: 'Zig-Zag', cue: 'Cinci conuri în zig-zag la 5 m: frânezi scurt la fiecare con, cu centrul de greutate jos, și pleci în noua direcție.' },
];

function partPhases(id: PartId, log: Entry[], half = false): Phase[] {
  const out: Phase[] = [];
  switch (id) {
    case 'accel':
      STARTS.forEach((st, si) => {
        for (let k = 0; k < 3; k++) {
          out.push(onMark(`${st.name} · ${k + 1} din 3`, st.cue));
          out.push({ tag: 'work', sec: 5, title: 'Sprint 20 m', sub: `${st.name} · ${k + 1} din 3`, cue: 'Primii pași scurți și puternici, trunchiul aplecat, împingi podeaua înapoi.', bell: true });
          if (si < STARTS.length - 1 || k < 2) out.push(pause(105, `Urmează: ${k < 2 ? st.name : STARTS[si + 1]?.name ?? ''}`, 'Pauza e completă: 90–120 s. Mergi încet înapoi la start.'));
        }
      });
      return out;
    case 'maxv':
      for (let k = 0; k < 5; k++) {
        out.push(onMark(`Viteză maximă · ${k + 1} din 5`, 'Pornire din picioare, cu elan scurt dacă ai loc.'));
        out.push({ tag: 'work', sec: 10, title: 'Sprint 50 m', sub: `${k + 1} din 5`, cue: 'Accelerezi pe primii 20 m, apoi ții viteza maximă relaxat: fața și umerii moi, brațele de la umăr.', bell: true });
        if (k < 4) out.push(pause(240, `Urmează sprintul ${k + 2} din 5`, 'Pauză completă, 3–5 minute: viteza maximă cere un corp odihnit. +30 s dacă ai nevoie.'));
      }
      return out;
    case 'cones':
      CONES.forEach((c, k) => {
        out.push(onMark(c.name, c.cue));
        out.push({ tag: 'lap', sec: 0, title: c.name, sub: `Conuri · ${k + 1} din ${CONES.length}`, cue: `${c.cue} Apeși Gata când treci linia.`, lap: { name: c.name, m: 0 }, bell: true });
        if (k < CONES.length - 1) out.push(pause(75, `Urmează: ${CONES[k + 1]?.name ?? ''}`, 'Pauza: 60–90 s.'));
      });
      return out;
    case 'cycle100':
      for (let set = 0; set < 2; set++) {
        out.push({ tag: 'ready', sec: 10, title: 'La start', sub: `Setul ${set + 1} din 2 · 6 × 100 m`, cue: 'Un sprint de 100 m la fiecare 30 de secunde. Ținta: 14–17 s, apoi stai până la semnal.', say: 'La start', lang: 'ro' });
        for (let k = 0; k < 6; k++) {
          out.push({ tag: 'work', sec: 30, title: '100 m', sub: `Setul ${set + 1} din 2 · ${k + 1} din 6`, cue: 'Auzi „14” și „17”: între ele trebuie să treci linia. Restul ciclului e pauza.', bell: true, ...(k < 5 ? { pre: 'Pregătește-te' } : {}), splits: [{ at: 14, say: '14' }, { at: 17, say: '17' }] });
        }
        if (set === 0) out.push(pause(120, 'Urmează setul 2 din 2', 'Două minute între seturi.'));
      }
      return out;
    case 'pyramid': {
      const steps = [30, 60, 90, 90, 60, 30];
      steps.forEach((sec, k) => {
        out.push({ tag: 'work', sec, title: `${sec} s tare`, sub: `Piramida · ${k + 1} din ${steps.length}`, cue: 'Tare, dar ritm pe care îl ții până la capăt.', bell: true, ...(sec >= 60 ? { half: true } : {}) });
        if (k < steps.length - 1) out.push(jog(sec, `Urmează ${steps[k + 1] ?? 0} s tare`));
      });
      return out;
    }
    case 'prog400': {
      const est = lastLap(log, 400);
      const splits = est ? [{ at: Math.round(est / 4), say: 'Optzeci' }, { at: Math.round(est / 2), say: 'Nouăzeci' }, { at: Math.round((est * 3) / 4), say: 'Maxim' }] : [];
      for (let k = 0; k < 2; k++) {
        out.push({ tag: 'ready', sec: 10, title: 'La start', sub: `400 m · ${k + 1} din 2`, cue: 'Pornești la 70% și urci la fiecare 100 m: 80%, 90%, apoi maximul pe care îl ții.', say: 'La start', lang: 'ro' });
        out.push({ tag: 'lap', sec: 0, title: '400 m progresiv', sub: `${k + 1} din 2`, cue: est ? `Ultima dată, cam ${clock(est)}: auzi „Optzeci”, „Nouăzeci” și „Maxim” la fiecare 100 m. Apeși Gata la linie.` : '70% primii 100 m, 80% următorii, 90% al treilea, apoi maxim susținut. Apeși Gata la linie.', lap: { name: '400 m', m: 400 }, bell: true, say: 'Șaptezeci', lang: 'ro', splits });
        if (k === 0) out.push(pause(120, 'Urmează al doilea 400 m'));
      }
      return out;
    }
    case 'km4': {
      const est = lastLap(log, 1000);
      for (let k = 0; k < 4; k++) {
        if (k === 0) out.push({ tag: 'ready', sec: 10, title: 'La start', sub: '4 × 1 km', cue: 'RPE 6–7: respiri greu, dar poți spune câteva cuvinte. Același timp la fiecare kilometru.', say: 'La start', lang: 'ro' });
        out.push({ tag: 'lap', sec: 0, title: `1 km · ${k + 1} din 4`, sub: 'RPE 6–7', cue: est ? `Data trecută, în medie ${clock(est)} pe km. Pornește calm, nu mai repede decât primul.` : 'Pornește calm: primul kilometru dă ritmul celorlalți. Apeși Gata la 1 km.', lap: { name: '1 km', m: 1000 }, bell: true, ...(est ? { splits: [{ at: Math.round(est / 2), say: 'Jumătate' }] } : {}) });
        if (k < 3) out.push({ tag: 'walk', sec: 90, title: 'Revenire', sub: `Urmează km ${k + 2} din 4`, cue: 'Mers sau jogging foarte ușor. 90 de secunde.', say: 'Revenire', lang: 'ro' });
      }
      return out;
    }
    case 'row10k': {
      const total = half ? 5000 : 10000, label = half ? '5.000 m' : '10.000 m', full = lastLap(log, 10000);
      const est = half ? (full ? Math.round(full / 2) : lastLap(log, 5000)) : full;
      const marks = [total / 4, total / 2, (total * 3) / 4];
      const splits = est ? marks.map((m) => ({ at: Math.round((est * m) / total), say: `${m === total / 2 ? 'Jumătate' : `${m} de metri`}, după ritmul de data trecută` })) : (half ? [10, 20] : [10, 20, 30, 40, 50]).map((m) => ({ at: m * 60, say: `${m} de minute` }));
      out.push({ tag: 'ready', sec: 10, title: 'La aparat', sub: label, cue: `Tălpile prinse, monitorul pe ${label}. Pornești ramatul și apeși Start odată cu el.`, say: 'La aparat', lang: 'ro' });
      out.push({ tag: 'lap', sec: 0, title: label, sub: half ? 'Deload · ritm ușor' : 'Ritm constant · RPE 6–7', cue: est ? `Ritmul de data trecută: ${clock(Math.round(est / (total / 500)))} la 500 m. ${half ? 'Săptămâna de deload: același ritm sau puțin mai lent, doar jumătate din distanță.' : 'Ține același ritm la 500 m pe tot drumul.'} Apeși Gata când monitorul arată ${label}.` : `Ritm pe care îl poți ține ${half ? '20–25' : '40–50'} de minute: 20–24 de trageri pe minut, același timp la 500 m pe tot drumul. Apeși Gata când monitorul arată ${label}.`, lap: { name: label, m: total }, bell: true, splits });
      return out;
    }
    case 'z2run': {
      // the talk test is the measure that needs no watch; a heart-rate number would depend on the runner's own maximum
      const min = half ? 20 : 40, checks = (half ? [10] : [10, 20, 30]).map((m) => ({ at: m * 60, say: `${m} de minute. Poți vorbi în propoziții întregi? Dacă nu, mai încet sau mergi un minut.` }));
      out.push({ tag: 'work', sec: min * 60, title: 'Zona 2', sub: `${min} min · ritm de conversație${half ? ' · deload' : ''}`, cue: 'Atât de încet încât poți vorbi în propoziții întregi, respirând pe nas cât se poate. Dacă respirația se întețește, încetinești sau mergi vioi un minut: contează timpul petrecut ușor, nu viteza. Pe bandă: viteza la care vorbești liniștit, 1% înclinare.', bell: true, half: true, splits: checks, last: true });
      return out;
    }
    case 'thirty':
      for (let k = 0; k < 8; k++) {
        out.push({ tag: 'work', sec: 30, title: 'Alergare', sub: `${k + 1} din 8 · RPE 7–8`, cue: 'Alert, dar nu sprint: un ritm pe care îl repeți de opt ori.', bell: true, ...(k === 7 ? { last: true } : {}) });
        if (k < 7) out.push(jog(30, `Urmează ${k + 2} din 8`));
      }
      return out;
  }
}

const BETWEEN: Partial<Record<PartId, string>> = { maxv: 'Urmează viteza maximă', cones: 'Urmează conurile', pyramid: 'Urmează piramida', prog400: 'Urmează 2 × 400 m progresiv', thirty: 'Urmează 8 × 30/30' };

/** The parts of a session; in a deload week the first half of them, and the single-part ones at half the length. */
export const partsOf = (id: CondId, half = false): PartId[] => (half ? COND_PARTS[id].slice(0, Math.ceil(COND_PARTS[id].length / 2)) : COND_PARTS[id]);

/** A whole running session: warm-up, its parts with a rest between them, the cool-down. */
export function condPhases(id: CondId, log: Entry[], half = false): Phase[] {
  const out: Phase[] = [{ tag: 'ready', sec: 10, title: 'Pregătește-te', sub: half ? `${COND_NAMES[id]} · deload` : COND_NAMES[id], cue: half ? 'Săptămâna de deload: jumătate din volum. Întâi încălzirea, apoi părțile, fără să forțezi.' : 'Întâi încălzirea, apoi fiecare parte cu pauza ei. Ecranul îți spune ce urmează.' }, ...WARM[id]];
  partsOf(id, half).forEach((part, i) => {
    if (i > 0) out.push(pause(180, BETWEEN[part] ?? PART_NAMES[part], 'Trei minute între părți: mers ușor și apă.'));
    out.push(...partPhases(part, log, half));
  });
  return [...out, ...COOL[id]];
}

/** One part on its own, as a tool: a word about warming up, then the part. */
export function partToolPhases(id: PartId, log: Entry[]): Phase[] {
  return [{ tag: 'ready', sec: 10, title: 'Pregătește-te', sub: PART_NAMES[id], cue: 'Încălzit? Dacă nu, întâi 10 minute de alergare ușoară și câteva accelerări.' }, ...partPhases(id, log)];
}

export const minutesOf = (phases: Phase[]): number => Math.round(phases.reduce((t, p) => t + (p.sec || (p.lap ? (p.lap.m >= 10000 ? 2700 : p.lap.m >= 5000 ? 1350 : p.lap.m >= 1000 ? 360 : p.lap.m >= 400 ? 110 : 20) : 0)), 0) / 60);

/** How even the kilometres were: the gap between the fastest and the slowest. */
export function lapSpread(secs: number[]): { gap: number; even: boolean } | null {
  if (secs.length < 2) return null;
  const gap = Math.max(...secs) - Math.min(...secs), avg = secs.reduce((t, x) => t + x, 0) / secs.length;
  return { gap, even: gap <= Math.max(5, avg * 0.03) };
}

export const condDose = (id: CondId, half = false): string => (half && id === 'row' ? 'Ramat 5.000 m' : half && id === 'zone2' ? 'Zona 2, 20 min' : partsOf(id, half).map((p) => PART_NAMES[p]).join(' · '));
