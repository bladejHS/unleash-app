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

const move = (title: string, sec: number, cue: string, sub = 'Încălzirea'): Phase => ({ tag: 'move', sec, title, sub, cue, say: title, lang: 'en' });
const easy = (sec: number, sub: string, cue = 'Ușor, respirația revine. Apă.'): Phase => ({ tag: 'walk', sec, title: 'Ușor', sub, cue, say: 'Ușor', lang: 'ro' });
const start = (sub: string, cue: string): Phase => ({ tag: 'ready', sec: 10, title: 'Pregătește-te', sub, cue });
const beats = (h: Heart, lo: number, hi: number): string => (h.max ? ` (${Math.round(h.max * lo)}–${Math.round(h.max * hi)} bpm)` : '');
const under = (h: Heart): string => (h.z2 ? `pulsul sub ${h.z2}` : 'poți vorbi în propoziții întregi');

const BIKE_WARM: Phase[] = [
  move('Easy Bike', 300, 'Pedalat ușor, cadență 80–90: pulsul urcă încet, genunchii se încălzesc fără impact.'),
  move('Build-Ups', 180, 'Trei accelerări de 15 secunde, fiecare mai tare decât cea de dinainte, cu pedalat ușor între ele.'),
];
const ROW_WARM: Phase[] = [
  move('Easy Row', 300, 'Ramat ușor, 18–20 de trageri pe minut: picioare, apoi spate, apoi brațe; la întoarcere invers.'),
  move('Build-Ups', 120, 'Trei accelerări de câte 10 trageri, fiecare puțin mai tare, apoi ușor.'),
];
const HILL_WARM: Phase[] = [
  move('Brisk Walk', 300, 'Mers vioi până la pantă: pulsul urcă, gleznele și genunchii se încălzesc.'),
  move('Drills', 180, 'A-march, balansuri de picioare, fandări cu rotație, ridicări pe vârfuri. Fără sărituri.'),
  move('Uphill Strides', 120, 'Două urcări scurte în pantă la 70–80%, cobori mergând.'),
];
const cool = (sec = 300): Phase => ({ tag: 'walk', sec, title: 'Ușor', sub: 'Răcirea', cue: 'Ritm foarte ușor, pulsul coboară.', say: 'Gata. Ușor', lang: 'ro' });

/** The bike sprints that open Lower A: short enough to leave the legs fresh for the trap bar. */
export function sprintPhases(reps: number): Phase[] {
  const out: Phase[] = [];
  for (let k = 0; k < reps; k++) {
    out.push({ tag: 'work', sec: 8, title: 'Bike Sprint', sub: `${k + 1} din ${reps} · 6–8 s`, cue: 'Rezistență mare, din șezut: tot ce ai 6–8 secunde. Te oprești înainte să încetinești.', bell: true, ...(k === reps - 1 ? { last: true } : {}) });
    out.push(easy(100, k < reps - 1 ? `Urmează sprintul ${k + 2}` : 'Apoi sala', 'Pedalat ușor 90–120 s: sprintul următor pornește odihnit.'));
  }
  return out;
}

/** A session of the system, warm-up and cool-down included. */
export function cardioPhases(c: CardioSpec, h: Heart): Phase[] {
  const out: Phase[] = [];
  switch (c.id) {
    case 'vo2': {
      const row = c.machine === 'row', where = row ? 'aparatul de ramat' : 'bicicletă';
      out.push(start(cardioName(c), `Încălzirea, apoi ${c.reps} intervale de ${mins(c.work)} cu ${mins(c.rest)} ușor între ele.`), ...(row ? ROW_WARM : BIKE_WARM));
      for (let k = 0; k < c.reps; k++) {
        out.push({
          tag: 'work', sec: c.work, title: `Intervalul ${k + 1}/${c.reps}`, sub: `${where} · RPE 8`, bell: true, half: true, ...(k === c.reps - 1 ? { last: true } : {}),
          cue: `Primul minut după senzație: RPE 8, greu dar controlat. Ultimele două minute: pulsul la 90–95% din maxim${beats(h, 0.9, 0.95)}.${c.up ? ' Săptămâna asta cu 3–5% mai multă putere decât săptămâna trecută.' : ''}`,
          splits: c.work > 150 ? [{ at: c.work - 120, say: 'Două minute. Pulsul la nouăzeci la sută din maxim.' }] : [],
        });
        if (k < c.reps - 1) out.push(easy(c.rest, `Urmează intervalul ${k + 2}`));
      }
      out.push(cool());
      return out;
    }
    case 'v3015':
      out.push(start(cardioName(c), `${c.sets} serii: 30 de secunde tare, 15 ușor, de ${c.reps} ori.`), ...BIKE_WARM);
      for (let set = 0; set < c.sets; set++) {
        for (let k = 0; k < c.reps; k++) {
          out.push({ tag: 'work', sec: 30, title: 'Tare', sub: `Seria ${set + 1}/${c.sets} · ${k + 1} din ${c.reps}`, cue: `RPE 8–9: o putere pe care o ții la fiecare repetare.${h.max ? ` Spre final, pulsul peste ${Math.round(h.max * 0.9)}.` : ''}`, bell: true, ...(set === c.sets - 1 && k === c.reps - 1 ? { last: true } : {}) });
          if (k < c.reps - 1) out.push(easy(15, `Urmează ${k + 2} din ${c.reps}`, 'Pedalat ușor 15 secunde.'));
        }
        if (set < c.sets - 1) out.push(easy(180, `Urmează seria ${set + 2}`));
      }
      out.push(cool());
      return out;
    case 'z2': {
      const row = c.machine === 'row', checks = Array.from({ length: Math.max(0, Math.ceil(c.min / 10) - 1) }, (_, i) => (i + 1) * 10);
      out.push(start(cardioName(c), row ? 'Pe aparatul de ramat, 18–22 de trageri pe minut.' : 'Bicicleta de acasă, cadență 80–90, sau un mers lent în pantă.'));
      out.push({
        tag: 'work', sec: c.min * 60, title: 'Zona 2', sub: `${c.min} min · ${row ? 'aparatul de ramat' : 'bicicletă'}`, bell: true, last: true,
        cue: `Efort ușor: ${under(h)}. Respiri pe nas cât se poate. Dacă respirația se întețește, încetinești: contează minutele ușoare, nu viteza.`,
        splits: checks.map((m) => ({ at: m * 60, say: `${m} minute. ${h.z2 ? `Pulsul sub ${h.z2}?` : 'Poți vorbi în propoziții întregi?'}` })),
      });
      out.push({ tag: 'move', sec: 120, title: 'Stretch', sub: 'Răcirea', cue: row ? 'Femurali, fesieri și spatele de sus: câte 30 de secunde.' : 'Cvadricepși, flexorii șoldului și gambe: câte 30 de secunde.', sides: true });
      return out;
    }
    case 'circuit':
      out.push(start(cardioName(c), `Bicicletă, shadow, bicicletă, câte 2 minute, de ${c.rounds} ori, tot timpul în zona 2: ${under(h)}.`));
      for (let k = 0; k < c.rounds; k++) {
        const sub = `Runda ${k + 1}/${c.rounds}`;
        out.push({ tag: 'work', sec: 120, title: 'Bike', sub, cue: `Pedalat ușor, ${under(h)}.`, say: 'Bicicletă', lang: 'ro', bell: true });
        out.push({ tag: 'work', sec: 120, title: 'Shadow', sub, cue: 'Shadow ușor, pe apel: tehnică curată, fără să urci peste zona 2.', calls: 'combo', say: 'Shadow', lang: 'ro' });
        out.push({ tag: 'work', sec: 120, title: 'Bike', sub, cue: `Pedalat ușor, ${under(h)}.`, say: 'Bicicletă', lang: 'ro', ...(k === c.rounds - 1 ? { last: true } : {}) });
        if (k < c.rounds - 1) out.push({ tag: 'walk', sec: 60, title: 'Mers', sub: `Urmează runda ${k + 2}`, cue: 'Mers ușor și apă.', say: 'Mers', lang: 'ro' });
      }
      out.push({ tag: 'move', sec: 120, title: 'Stretch', sub: 'Răcirea', cue: 'Umeri, piept, șolduri: câte 30 de secunde.', sides: true });
      return out;
    case 'talk': {
      const read = 'Citește cu voce tare: „Pedalez ușor și constant. Respir pe nas, umerii sunt relaxați, iar picioarele împing fără grabă. Dacă spun aceste rânduri fără să mă opresc, efortul e încă ușor.” Apoi răspunde-ți: confortabil, nesigur sau inconfortabil?';
      out.push(start(cardioName(c), 'Pe bicicletă. Trepte de 3 minute, fiecare un nivel mai greu (sau 15–20 W în plus). În ultimul minut citești un text cu voce tare și notezi pulsul.'));
      out.push(move('Easy Bike', 300, 'Pedalat ușor, cadență 80–90.'));
      for (let k = 0; k < 6; k++) {
        out.push({
          tag: 'work', sec: 180, title: `Treapta ${k + 1}`, sub: k === 0 ? 'Ușor' : k === 1 ? 'Treapta fixă · aceeași la fiecare test' : 'Un nivel mai greu', bell: true, ...(k === 5 ? { last: true } : {}),
          cue: `${k === 1 ? 'Treapta fixă: aceeași putere la fiecare test. Pulsul ei mediu din ultimul minut e reperul tău: dacă scade de la un bloc la altul, motorul a crescut. ' : ''}${read}`,
          splits: [{ at: 120, say: 'Citește textul cu voce tare.' }, { at: 170, say: 'Notează pulsul.' }],
        });
      }
      out.push({ ...cool(), cue: 'Pulsul ultimei trepte la care ai răspuns „confortabil” e plafonul zonei 2. Scrie-l în Setări: de acum îl auzi în fiecare sesiune ușoară.' });
      return out;
    }
    case 'sit':
      out.push(start(cardioName(c), `${c.reps} sprinturi de 30 de secunde, cu 3,5 minute ușor între ele.`), ...BIKE_WARM);
      for (let k = 0; k < c.reps; k++) {
        out.push({ tag: 'work', sec: 30, title: 'Sprint', sub: `${k + 1} din ${c.reps} · tot ce ai`, cue: 'Rezistență mare, din șezut: tot ce ai 30 de secunde, chiar dacă viteza scade spre final.', bell: true, half: true, ...(k === c.reps - 1 ? { last: true } : {}) });
        if (k < c.reps - 1) out.push(easy(210, `Urmează sprintul ${k + 2}`, 'Pedalat foarte ușor 3–4 minute: sprintul următor cere un corp refăcut.'));
      }
      out.push(cool());
      return out;
    case 'alactic':
      out.push(start(cardioName(c), `${c.sets} serii de câte 3 sprinturi de 5 secunde, pe AirBike sau bicicletă.`), ...BIKE_WARM);
      for (let set = 0; set < c.sets; set++) {
        for (let k = 0; k < 3; k++) {
          out.push({ tag: 'work', sec: 5, title: 'Sprint', sub: `Seria ${set + 1}/${c.sets} · ${k + 1} din 3`, cue: 'Exploziv, tot ce ai 5 secunde.', bell: true, ...(set === c.sets - 1 && k === 2 ? { last: true } : {}) });
          if (k < 2) out.push(easy(20, `Urmează sprintul ${k + 2} din 3`, 'Pedalat ușor 20 de secunde.'));
        }
        if (set < c.sets - 1) out.push(easy(120, `Urmează seria ${set + 2}`));
      }
      out.push(cool(180));
      return out;
    case 'hills':
      out.push(start(cardioName(c), 'O pantă moderată, 30–50 m. Urci în sprint 8–10 secunde și cobori mergând.'), ...HILL_WARM);
      for (let k = 0; k < c.reps; k++) {
        out.push({ tag: 'work', sec: 10, title: 'Sprint în pantă', sub: `${k + 1} din ${c.reps} · 8–10 s`, cue: 'Trunchiul aplecat spre pantă, pași scurți și puternici, brațele de la umăr.', bell: true, ...(k === c.reps - 1 ? { last: true } : {}) });
        if (k < c.reps - 1) out.push({ tag: 'walk', sec: 100, title: 'Cobori mergând', sub: `Urmează sprintul ${k + 2}`, cue: 'Cobori încet, mergând: 90–120 s.', say: 'Mers', lang: 'ro' });
      }
      out.push(cool());
      return out;
    case 'ladder':
      out.push(start(cardioName(c), `${c.sets} scări: 30, 60 și 90 de secunde tare, cu 2, 2,5 și 3 minute ușor după ele.`), ...BIKE_WARM);
      for (let set = 0; set < c.sets; set++) {
        [[30, 120], [60, 150], [90, 180]].forEach(([work = 30, rest = 120], k) => {
          const end = set === c.sets - 1 && k === 2;
          out.push({ tag: 'work', sec: work, title: `${work} s tare`, sub: `Scara ${set + 1}/${c.sets} · ${k + 1} din 3`, cue: 'Tare, dar un ritm pe care îl ții până la capăt.', bell: true, ...(work >= 60 ? { half: true } : {}), ...(end ? { last: true } : {}) });
          if (k < 2) out.push(easy(rest, `Urmează ${k === 0 ? 60 : 90} s tare`));
          else if (set < c.sets - 1) out.push(easy(300, `Urmează scara ${set + 2}`, 'Cinci minute ușor: scara următoare pornește refăcut.'));
        });
      }
      out.push(cool());
      return out;
    case 'sprints':
      return [start(cardioName(c), 'Pe bicicletă, după 8 minute de încălzire.'), ...BIKE_WARM, ...sprintPhases(c.reps), cool(180)];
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
