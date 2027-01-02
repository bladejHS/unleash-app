/* The conditioning of the training system (research of 2027-01-02) on the timer. The bike and the rower carry the hard
   work, because at this weight they load the heart without the impact a run puts on the knees: VO2max intervals of
   3–4 minutes (the longer ones raised VO2max most in the meta-analyses), 30/15, sprints of 6–30 seconds, zone 2 under
   the ceiling of the talk test. Heart rates are said in beats when the athlete wrote them in Settings, otherwise the
   cue is the breath. Pure. */
import type { Phase } from './session.ts';

export type Machine = 'bike' | 'row';
export type CardioSpec =
  | { id: 'vo2'; machine: Machine; reps: number; work: number; rest: number; up: boolean }
  | { id: 'v3015'; sets: number; reps: number }
  | { id: 'z2'; machine: Machine; min: number }
  | { id: 'circuit'; rounds: number }
  | { id: 'talk' }
  | { id: 'sit'; reps: number }
  | { id: 'alactic'; sets: number }
  | { id: 'hills'; reps: number }
  | { id: 'ladder'; sets: number }
  | { id: 'sprints'; reps: number };
export type CardioId = CardioSpec['id'];
/** The ceiling of zone 2 and the highest heart rate reached, from Settings. */
export interface Heart { z2: number | null; max: number | null }

/** The names carry the words NUTRIX reads: "Intervals" for hard work, no "Bike" or "Walk" in an easy session. */
export function cardioName(c: CardioSpec): string {
  switch (c.id) {
    case 'vo2': return c.machine === 'row' ? 'VO2max Row Intervals' : 'VO2max Bike Intervals';
    case 'v3015': return '30/15 Intervals';
    case 'z2': return c.machine === 'row' ? 'Zone 2 Row' : 'Zone 2 Cycling';
    case 'circuit': return 'Fighter Aerobic Circuit';
    case 'talk': return 'Talk Test';
    case 'sit': return 'Sprint Intervals (SIT)';
    case 'alactic': return 'Alactic Sprint Intervals';
    case 'hills': return 'Hill Sprint Intervals';
    case 'ladder': return 'Glycolytic Ladder Intervals';
    case 'sprints': return 'Bike Sprints';
  }
}

const mins = (sec: number): string => (sec % 60 ? `${sec} s` : `${sec / 60} min`);
export function cardioDose(c: CardioSpec): string {
  switch (c.id) {
    case 'vo2': return `${c.reps} × ${mins(c.work)}, ${mins(c.rest)} ușor între${c.up ? ', +3–5% putere' : ''}`;
    case 'v3015': return `${c.sets} × ${c.reps} × (30 s tare, 15 s ușor)`;
    case 'z2': return `${c.min} min în zona 2`;
    case 'circuit': return `${c.rounds} × (2 min bicicletă, 2 min shadow, 2 min bicicletă)`;
    case 'talk': return 'trepte de 3 min, până la primul „nesigur”';
    case 'sit': return `${c.reps} × 30 s la maxim, 3,5 min ușor între`;
    case 'alactic': return `${c.sets} × (3 × 5 s la maxim), 2 min între serii`;
    case 'hills': return `${c.reps} × 8–10 s în pantă, cobori mergând`;
    case 'ladder': return `${c.sets} × (30, 60, 90 s tare), 5 min între`;
    case 'sprints': return `${c.reps} × 6–8 s la maxim, 90–120 s ușor`;
  }
}

/** Used when Settings has no maximum: where the usual age formulas land for a man in his twenties. */
export const MAX_GUESS = 190;
/** The ceiling of zone 2 when no talk test gave one: about 72% of the maximum. */
const Z2_SHARE = 0.72;
export interface Pulse { max: number; z2: number }
export const pulseOf = (h: Heart): Pulse => {
  const max = h.max ?? MAX_GUESS;
  return { max, z2: h.z2 ?? Math.round(max * Z2_SHARE) };
};
type Zone = [number, number];
const pct = (p: Pulse, lo: number, hi: number): Zone => [Math.round(p.max * lo), Math.round(p.max * hi)];
const zone2 = (p: Pulse): Zone => [p.z2 - 12, p.z2];

const move = (title: string, sec: number, hr: Zone, cue: string, sub = 'Încălzirea'): Phase => ({ tag: 'move', sec, title, sub, cue, say: title, lang: 'en', hr });
const easy = (p: Pulse, sec: number, sub: string, cue = 'Ușor, respirația revine. Apă.'): Phase => ({ tag: 'walk', sec, title: 'Ușor', sub, cue, say: 'Ușor', lang: 'ro', hr: pct(p, 0.55, 0.7) });
const start = (sub: string, cue: string): Phase => ({ tag: 'ready', sec: 10, title: 'Pregătește-te', sub, cue });
const under = (p: Pulse): string => `pulsul între ${p.z2 - 12} și ${p.z2}, poți vorbi în propoziții întregi`;

const bikeWarm = (p: Pulse): Phase[] => [
  move('Easy Bike', 300, pct(p, 0.55, 0.65), 'Pedalat ușor, cadență 80–90: pulsul urcă încet, genunchii se încălzesc fără impact.'),
  move('Build-Ups', 180, pct(p, 0.65, 0.8), 'Trei accelerări de 15 secunde, fiecare mai tare decât cea de dinainte, cu pedalat ușor între ele.'),
];
const rowWarm = (p: Pulse): Phase[] => [
  move('Easy Row', 300, pct(p, 0.55, 0.65), 'Ramat ușor, 18–20 de trageri pe minut: picioare, apoi spate, apoi brațe; la întoarcere invers.'),
  move('Build-Ups', 120, pct(p, 0.65, 0.8), 'Trei accelerări de câte 10 trageri, fiecare puțin mai tare, apoi ușor.'),
];
const hillWarm = (p: Pulse): Phase[] => [
  move('Brisk Walk', 300, pct(p, 0.5, 0.62), 'Mers vioi până la pantă: pulsul urcă, gleznele și genunchii se încălzesc.'),
  move('Drills', 180, pct(p, 0.55, 0.68), 'A-march, balansuri de picioare, fandări cu rotație, ridicări pe vârfuri. Fără sărituri.'),
  move('Uphill Strides', 120, pct(p, 0.65, 0.8), 'Două urcări scurte în pantă la 70–80%, cobori mergând.'),
];
const cool = (p: Pulse, sec = 300): Phase => ({ tag: 'walk', sec, title: 'Ușor', sub: 'Răcirea', cue: 'Ritm foarte ușor, pulsul coboară.', say: 'Gata. Ușor', lang: 'ro', hr: pct(p, 0.5, 0.6) });
const stretch = (p: Pulse, cue: string): Phase => ({ tag: 'move', sec: 120, title: 'Stretch', sub: 'Răcirea', cue, sides: true, hr: pct(p, 0.45, 0.6) });

/** The bike sprints that open Lower A: short enough to leave the legs fresh for the trap bar. A sprint of 8 seconds ends
 *  before the heart catches up, so its range is lower than the effort. */
export function sprintPhases(reps: number, h: Heart = { z2: null, max: null }): Phase[] {
  const p = pulseOf(h), out: Phase[] = [];
  for (let k = 0; k < reps; k++) {
    out.push({ tag: 'work', sec: 8, title: 'Bike Sprint', sub: `${k + 1} din ${reps} · 6–8 s`, cue: 'Rezistență mare, din șezut: tot ce ai 6–8 secunde. Te oprești înainte să încetinești. Pulsul rămâne în urma efortului: contează puterea, nu pulsul.', bell: true, hr: pct(p, 0.75, 0.88), ...(k === reps - 1 ? { last: true } : {}) });
    out.push(easy(p, 100, k < reps - 1 ? `Urmează sprintul ${k + 2}` : 'Apoi sala', 'Pedalat ușor 90–120 s: sprintul următor pornește odihnit.'));
  }
  return out;
}

/** A session of the system, warm-up and cool-down included. */
export function cardioPhases(c: CardioSpec, h: Heart): Phase[] {
  const p = pulseOf(h), out: Phase[] = [];
  switch (c.id) {
    case 'vo2': {
      const row = c.machine === 'row', where = row ? 'aparatul de ramat' : 'bicicletă', [lo, hi] = pct(p, 0.9, 0.95);
      out.push(start(cardioName(c), `Încălzirea, apoi ${c.reps} intervale de ${mins(c.work)} cu ${mins(c.rest)} ușor între ele.`), ...(row ? rowWarm(p) : bikeWarm(p)));
      for (let k = 0; k < c.reps; k++) {
        out.push({
          tag: 'work', sec: c.work, title: `Intervalul ${k + 1}/${c.reps}`, sub: `${where} · RPE 8`, bell: true, half: true, hr: [lo, hi], ...(k === c.reps - 1 ? { last: true } : {}),
          cue: `Primul minut după senzație: RPE 8, greu dar controlat; pulsul urcă abia după el. Ultimele două minute: ${lo}–${hi} bpm.${c.up ? ' Săptămâna asta cu 3–5% mai multă putere decât săptămâna trecută.' : ''}`,
          splits: c.work > 150 ? [{ at: c.work - 120, say: `Două minute. Pulsul între ${lo} și ${hi}.` }] : [],
        });
        if (k < c.reps - 1) out.push(easy(p, c.rest, `Urmează intervalul ${k + 2}`));
      }
      out.push(cool(p));
      return out;
    }
    case 'v3015': {
      const hard = pct(p, 0.85, 0.95);
      out.push(start(cardioName(c), `${c.sets} serii: 30 de secunde tare, 15 ușor, de ${c.reps} ori.`), ...bikeWarm(p));
      for (let set = 0; set < c.sets; set++) {
        for (let k = 0; k < c.reps; k++) {
          out.push({ tag: 'work', sec: 30, title: 'Tare', sub: `Seria ${set + 1}/${c.sets} · ${k + 1} din ${c.reps}`, cue: `RPE 8–9: o putere pe care o ții la fiecare repetare. Pulsul urcă de la o repetare la alta și ajunge spre final la ${hard[0]}–${hard[1]}.`, bell: true, hr: hard, ...(set === c.sets - 1 && k === c.reps - 1 ? { last: true } : {}) });
          if (k < c.reps - 1) out.push({ ...easy(p, 15, `Urmează ${k + 2} din ${c.reps}`, 'Pedalat ușor 15 secunde.'), hr: pct(p, 0.75, 0.9) });
        }
        if (set < c.sets - 1) out.push(easy(p, 180, `Urmează seria ${set + 2}`));
      }
      out.push(cool(p));
      return out;
    }
    case 'z2': {
      const row = c.machine === 'row', checks = Array.from({ length: Math.max(0, Math.ceil(c.min / 10) - 1) }, (_, i) => (i + 1) * 10);
      out.push(start(cardioName(c), row ? 'Pe aparatul de ramat, 18–22 de trageri pe minut.' : 'Bicicleta de acasă, cadență 80–90, sau un mers lent în pantă.'));
      out.push({
        tag: 'work', sec: c.min * 60, title: 'Zona 2', sub: `${c.min} min · ${row ? 'aparatul de ramat' : 'bicicletă'}`, bell: true, last: true, hr: zone2(p),
        cue: `Efort ușor: ${under(p)}. Respiri pe nas cât se poate. Dacă respirația se întețește, încetinești: contează minutele ușoare, nu viteza.`,
        splits: checks.map((m) => ({ at: m * 60, say: `${m} minute. Pulsul sub ${p.z2}?` })),
      });
      out.push(stretch(p, row ? 'Femurali, fesieri și spatele de sus: câte 30 de secunde.' : 'Cvadricepși, flexorii șoldului și gambe: câte 30 de secunde.'));
      return out;
    }
    case 'circuit':
      out.push(start(cardioName(c), `Bicicletă, shadow, bicicletă, câte 2 minute, de ${c.rounds} ori, tot timpul în zona 2: ${under(p)}.`));
      for (let k = 0; k < c.rounds; k++) {
        const sub = `Runda ${k + 1}/${c.rounds}`;
        out.push({ tag: 'work', sec: 120, title: 'Bike', sub, cue: `Pedalat ușor, ${under(p)}.`, say: 'Bicicletă', lang: 'ro', bell: true, hr: zone2(p) });
        out.push({ tag: 'work', sec: 120, title: 'Shadow', sub, cue: 'Shadow ușor, pe apel: tehnică curată, fără să urci peste zona 2.', calls: 'combo', say: 'Shadow', lang: 'ro', hr: zone2(p) });
        out.push({ tag: 'work', sec: 120, title: 'Bike', sub, cue: `Pedalat ușor, ${under(p)}.`, say: 'Bicicletă', lang: 'ro', hr: zone2(p), ...(k === c.rounds - 1 ? { last: true } : {}) });
        if (k < c.rounds - 1) out.push({ tag: 'walk', sec: 60, title: 'Mers', sub: `Urmează runda ${k + 2}`, cue: 'Mers ușor și apă.', say: 'Mers', lang: 'ro', hr: pct(p, 0.5, 0.65) });
      }
      out.push(stretch(p, 'Umeri, piept, șolduri: câte 30 de secunde.'));
      return out;
    case 'talk': {
      const read = 'Citește cu voce tare: „Pedalez ușor și constant. Respir pe nas, umerii sunt relaxați, iar picioarele împing fără grabă. Dacă spun aceste rânduri fără să mă opresc, efortul e încă ușor.” Apoi răspunde-ți: confortabil, nesigur sau inconfortabil?';
      out.push(start(cardioName(c), 'Pe bicicletă. Trepte de 3 minute, fiecare un nivel mai greu (sau 15–20 W în plus). În ultimul minut citești un text cu voce tare și notezi pulsul.'));
      out.push(move('Easy Bike', 300, pct(p, 0.5, 0.6), 'Pedalat ușor, cadență 80–90.'));
      for (let k = 0; k < 6; k++) {
        out.push({
          tag: 'work', sec: 180, title: `Treapta ${k + 1}`, sub: k === 0 ? 'Ușor' : k === 1 ? 'Treapta fixă · aceeași la fiecare test' : 'Un nivel mai greu', bell: true, hr: pct(p, 0.55 + k * 0.05, 0.62 + k * 0.05), ...(k === 5 ? { last: true } : {}),
          cue: `${k === 1 ? 'Treapta fixă: aceeași putere la fiecare test. Pulsul ei mediu din ultimul minut e reperul tău: dacă scade de la un bloc la altul, motorul a crescut. ' : ''}Pulsul de aici e doar orientativ: testul îl măsoară pe al tău. ${read}`,
          splits: [{ at: 120, say: 'Citește textul cu voce tare.' }, { at: 170, say: 'Notează pulsul.' }],
        });
      }
      out.push({ ...cool(p), cue: 'Pulsul ultimei trepte la care ai răspuns „confortabil” e plafonul zonei 2. Scrie-l în Setări: de acum toate intervalele de puls se calculează din el.' });
      return out;
    }
    case 'sit': {
      const hard = pct(p, 0.85, 0.95);
      out.push(start(cardioName(c), `${c.reps} sprinturi de 30 de secunde, cu 3,5 minute ușor între ele.`), ...bikeWarm(p));
      for (let k = 0; k < c.reps; k++) {
        out.push({ tag: 'work', sec: 30, title: 'Sprint', sub: `${k + 1} din ${c.reps} · tot ce ai`, cue: `Rezistență mare, din șezut: tot ce ai 30 de secunde, chiar dacă viteza scade spre final. Pulsul ajunge la ${hard[0]}–${hard[1]} spre final sau imediat după.`, bell: true, half: true, hr: hard, ...(k === c.reps - 1 ? { last: true } : {}) });
        if (k < c.reps - 1) out.push(easy(p, 210, `Urmează sprintul ${k + 2}`, `Pedalat foarte ușor 3–4 minute, până pulsul coboară sub ${Math.round(p.max * 0.65)}: sprintul următor cere un corp refăcut.`));
      }
      out.push(cool(p));
      return out;
    }
    case 'alactic':
      out.push(start(cardioName(c), `${c.sets} serii de câte 3 sprinturi de 5 secunde, pe AirBike sau bicicletă.`), ...bikeWarm(p));
      for (let set = 0; set < c.sets; set++) {
        for (let k = 0; k < 3; k++) {
          out.push({ tag: 'work', sec: 5, title: 'Sprint', sub: `Seria ${set + 1}/${c.sets} · ${k + 1} din 3`, cue: 'Exploziv, tot ce ai 5 secunde. Pulsul abia se mișcă la 5 secunde: contează viteza.', bell: true, hr: pct(p, 0.65, 0.8), ...(set === c.sets - 1 && k === 2 ? { last: true } : {}) });
          if (k < 2) out.push(easy(p, 20, `Urmează sprintul ${k + 2} din 3`, 'Pedalat ușor 20 de secunde.'));
        }
        if (set < c.sets - 1) out.push({ ...easy(p, 120, `Urmează seria ${set + 2}`), hr: pct(p, 0.5, 0.65) });
      }
      out.push(cool(p, 180));
      return out;
    case 'hills':
      out.push(start(cardioName(c), 'O pantă moderată, 30–50 m. Urci în sprint 8–10 secunde și cobori mergând.'), ...hillWarm(p));
      for (let k = 0; k < c.reps; k++) {
        out.push({ tag: 'work', sec: 10, title: 'Sprint în pantă', sub: `${k + 1} din ${c.reps} · 8–10 s`, cue: 'Trunchiul aplecat spre pantă, pași scurți și puternici, brațele de la umăr.', bell: true, hr: pct(p, 0.75, 0.88), ...(k === c.reps - 1 ? { last: true } : {}) });
        if (k < c.reps - 1) out.push({ tag: 'walk', sec: 100, title: 'Cobori mergând', sub: `Urmează sprintul ${k + 2}`, cue: 'Cobori încet, mergând: 90–120 s.', say: 'Mers', lang: 'ro', hr: pct(p, 0.55, 0.7) });
      }
      out.push(cool(p));
      return out;
    case 'ladder': {
      const hard = pct(p, 0.85, 0.95);
      out.push(start(cardioName(c), `${c.sets} scări: 30, 60 și 90 de secunde tare, cu 2, 2,5 și 3 minute ușor după ele.`), ...bikeWarm(p));
      for (let set = 0; set < c.sets; set++) {
        [[30, 120], [60, 150], [90, 180]].forEach(([work = 30, rest = 120], k) => {
          const end = set === c.sets - 1 && k === 2;
          out.push({ tag: 'work', sec: work, title: `${work} s tare`, sub: `Scara ${set + 1}/${c.sets} · ${k + 1} din 3`, cue: 'Tare, dar un ritm pe care îl ții până la capăt.', bell: true, hr: hard, ...(work >= 60 ? { half: true } : {}), ...(end ? { last: true } : {}) });
          if (k < 2) out.push(easy(p, rest, `Urmează ${k === 0 ? 60 : 90} s tare`));
          else if (set < c.sets - 1) out.push({ ...easy(p, 300, `Urmează scara ${set + 2}`, 'Cinci minute ușor: scara următoare pornește refăcut.'), hr: pct(p, 0.5, 0.65) });
        });
      }
      out.push(cool(p));
      return out;
    }
    case 'sprints':
      return [start(cardioName(c), 'Pe bicicletă, după 8 minute de încălzire.'), ...bikeWarm(p), ...sprintPhases(c.reps, h), cool(p, 180)];
  }
}

/** The pulse range of the main work of a session, for the plan. */
export function cardioRange(c: CardioSpec, h: Heart): string {
  const p = pulseOf(h), r = (z: Zone): string => `${z[0]}–${z[1]} bpm`;
  switch (c.id) {
    case 'vo2': return r(pct(p, 0.9, 0.95));
    case 'v3015': case 'sit': case 'ladder': return r(pct(p, 0.85, 0.95));
    case 'z2': case 'circuit': return r(zone2(p));
    case 'talk': return r(pct(p, 0.55, 0.87));
    case 'alactic': return r(pct(p, 0.65, 0.8));
    case 'hills': case 'sprints': return r(pct(p, 0.75, 0.88));
  }
}

/** Minutes of a session, from its phases. */
export const cardioMin = (c: CardioSpec): number => Math.round(cardioPhases(c, { z2: null, max: null }).reduce((t, p) => t + p.sec, 0) / 60);

/** The sessions as tools, at the dose of a first week. */
export const CARDIO_TOOLS: CardioSpec[] = [
  { id: 'vo2', machine: 'bike', reps: 4, work: 240, rest: 180, up: false },
  { id: 'vo2', machine: 'row', reps: 4, work: 180, rest: 180, up: false },
  { id: 'v3015', sets: 2, reps: 10 },
  { id: 'z2', machine: 'row', min: 30 },
  { id: 'z2', machine: 'bike', min: 35 },
  { id: 'circuit', rounds: 3 },
  { id: 'talk' },
  { id: 'sprints', reps: 4 },
  { id: 'sit', reps: 4 },
  { id: 'alactic', sets: 3 },
  { id: 'hills', reps: 6 },
  { id: 'ladder', sets: 2 },
];
