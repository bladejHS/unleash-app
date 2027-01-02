/* The knee, on one scale from 0 to 10 after every session that loads it: green up to 2, yellow at 3–4 (the work goes on
   when the next morning is back to normal), red from 5. Red holds the landings and the kicks for seven days, the
   athlete's own rule, and no landings from 120 kg up. Pure. */
import { addDays, type DayKey } from './time.ts';
import type { Entry, State } from './types.ts';

/** Landings come back under this weight (the athlete's own rule). */
export const LAND_MAX_KG = 120;
/** A knee note this high, in the last 7 days, holds the landings and the kicks. */
export const KNEE_SORE = 5;
/** From this note the knee is yellow: the legs go on, after a wall sit. */
export const KNEE_YELLOW = 3;

/** The newest knee note of the last 7 days. */
export function kneeNote(log: Entry[], day: DayKey): Entry | undefined {
  const from = addDays(day, -6);
  let best: Entry | undefined;
  for (const e of log) if (e.knee !== undefined && e.day >= from && e.day <= day && (!best || e.at > best.at)) best = e;
  return best;
}
export const kneeSore = (log: Entry[], day: DayKey): boolean => (kneeNote(log, day)?.knee ?? 0) >= KNEE_SORE;

export type KneeLight = 'green' | 'yellow' | 'red';
export function kneeLight(log: Entry[], day: DayKey): KneeLight {
  const k = kneeNote(log, day)?.knee ?? 0;
  return k >= KNEE_SORE ? 'red' : k >= KNEE_YELLOW ? 'yellow' : 'green';
}
/** Seven days without a note from 3 up: what the hill sprints wait for. */
export function kneeQuiet(log: Entry[], day: DayKey): boolean {
  const from = addDays(day, -6);
  return !log.some((e) => e.knee !== undefined && e.knee >= KNEE_YELLOW && e.day >= from && e.day <= day);
}

/** Whether today has landings, and why. */
export function jumpsGate(s: State, day: DayKey): { ok: boolean; why: string } {
  if (s.settings.jumps === 'on') return { ok: true, why: 'Ai ales în Setări să ai săriturile din carte.' };
  if (s.settings.jumps === 'off') return { ok: false, why: 'Ai ales în Setări să nu ai sărituri.' };
  const kg = s.profile.weightKg;
  if (kg === null) return { ok: false, why: 'Nu știu încă cât cântărești, iar fără greutate nu risc aterizările. Scrie-o în Setări.' };
  if (kg >= LAND_MAX_KG) return { ok: false, why: `La ${fmtKg(kg)} kg aterizările încarcă genunchii. Săriturile din carte revin sub ${LAND_MAX_KG} kg.` };
  if (kneeSore(s.log, day)) return { ok: false, why: 'Genunchiul a durut în ultimele 7 zile: aterizările așteaptă o notă mai bună.' };
  return { ok: true, why: `Ești sub ${LAND_MAX_KG} kg și genunchiul e liniștit: săriturile din carte.` };
}
const fmtKg = (kg: number) => kg.toLocaleString('ro-RO', { maximumFractionDigits: 1 });
