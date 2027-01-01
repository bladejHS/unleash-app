/* Days are 'YYYY-MM-DD' in local time; a week starts on Monday, like the plan in the book. */
export type DayKey = string;

const pad = (n: number) => String(n).padStart(2, '0');
export const keyOf = (d: Date): DayKey => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayKey = (now = Date.now()): DayKey => keyOf(new Date(now));
export const isKey = (x: unknown): x is DayKey => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

/** Noon of that day: a change of summer time can never push it into the day before. */
export function dateOf(k: DayKey): Date {
  const [y = 1970, m = 1, d = 1] = k.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
export function addDays(k: DayKey, n: number): DayKey {
  const d = dateOf(k);
  d.setDate(d.getDate() + n);
  return keyOf(d);
}
/** 0 = Monday … 6 = Sunday. */
export const weekday = (k: DayKey): number => (dateOf(k).getDay() + 6) % 7;
export const monday = (k: DayKey): DayKey => addDays(k, -weekday(k));
export const daysBetween = (a: DayKey, b: DayKey): number => Math.round((dateOf(b).getTime() - dateOf(a).getTime()) / 864e5);

export const DAY_RO = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică'];
export const DAY_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];

/** "30 decembrie". */
export const dayMonth = (k: DayKey): string => { const d = dateOf(k); return `${d.getDate()} ${MONTHS[d.getMonth()] ?? ''}`; };
export const longDay = (k: DayKey): string => `${DAY_RO[weekday(k)] ?? ''}, ${dayMonth(k)}`;
export const shortDay = (k: DayKey): string => { const d = dateOf(k); return `${d.getDate()} ${(MONTHS[d.getMonth()] ?? '').slice(0, 3)}.`; };

/** 75 → "1:15". */
export const clock = (sec: number): string => { const s = Math.max(0, Math.round(sec)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
/** 75 → "1 min 15 s", 180 → "3 min". */
export function spoken(sec: number): string {
  const m = Math.floor(sec / 60), s = Math.round(sec % 60);
  if (!m) return `${s} s`;
  return s ? `${m} min ${s} s` : `${m} min`;
}
