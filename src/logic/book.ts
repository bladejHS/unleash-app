/* The book, for its owner: the three Push/Pull/Legs programs of "The Muscle Ladder" (Jeff Nippard, chapter 15) and the
   chapter 4 checklists of their exercises. The site is public, so the pack is published encrypted (AES-GCM, the key from
   PBKDF2 over a long random code, the same as in RUNG); the code typed once opens it and the content stays on the phone.
   Pure, apart from the platform's WebCrypto. */

/** An exercise of chapter 4: the muscles, the steps, the notes, and the library exercises it serves. */
export interface BookChecklist { k: 'x'; t: string; en: string; page: string; m: string; steps: string[]; notes: string[]; ids: string[] }

/** One row of a program table, as printed. `ss` is the superset's number or empty; `printed` is a misprint kept for the record. */
export interface BookRow {
  ss: string; en: string; id: string; tech: string; wu: string; ws: number; reps: string; early: string; last: string; rest: string;
  s1: string; s1id: string; s2: string; s2id: string; time: string; printed?: string;
}
/** `rest` is the number of rest days the book suggests after this day ("0", "1"). */
export interface BookDay { name: string; time: string; rest: string; rows: BookRow[] }
export interface BookProgram { n: number; split: string; level: string; goal: string; time: string; days: BookDay[] }
export interface BookPack { v: 1; built: string; checklists: BookChecklist[]; programs: BookProgram[] }

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const records = (v: unknown) => (Array.isArray(v) ? v.filter(isRecord) : []);

function parseRow(x: Record<string, unknown>): BookRow {
  const row: BookRow = {
    ss: str(x['ss']), en: str(x['en']), id: str(x['id']), tech: str(x['tech']), wu: str(x['wu']), ws: num(x['ws']), reps: str(x['reps']),
    early: str(x['early']), last: str(x['last']), rest: str(x['rest']), s1: str(x['s1']), s1id: str(x['s1id']), s2: str(x['s2']), s2id: str(x['s2id']), time: str(x['time']),
  };
  return typeof x['printed'] === 'string' ? { ...row, printed: x['printed'] } : row;
}

/** The pack as RUNG's builder writes it (chapters → sections → items), flattened to the checklists this app shows. */
export function parsePack(raw: unknown): BookPack {
  if (!isRecord(raw) || raw['v'] !== 1 || !Array.isArray(raw['programs'])) throw new Error('Pachetul cărții nu poate fi citit.');
  const checklists: BookChecklist[] = [];
  for (const c of records(raw['chapters'])) for (const s of records(c['sections'])) for (const i of records(s['items'])) {
    if (i['k'] === 'x') checklists.push({ k: 'x', t: str(i['t']), en: str(i['en']), page: str(i['page']), m: str(i['m']), steps: strs(i['steps']), notes: strs(i['notes']), ids: strs(i['ids']) });
  }
  for (const i of records(raw['checklists'])) checklists.push({ k: 'x', t: str(i['t']), en: str(i['en']), page: str(i['page']), m: str(i['m']), steps: strs(i['steps']), notes: strs(i['notes']), ids: strs(i['ids']) });
  return {
    v: 1, built: str(raw['built']), checklists,
    programs: records(raw['programs']).map((p) => ({
      n: num(p['n']), split: str(p['split']), level: str(p['level']), goal: str(p['goal']), time: str(p['time']),
      days: records(p['days']).map((d) => ({ name: str(d['name']), time: str(d['time']), rest: str(d['rest']), rows: records(d['rows']).map(parseRow) })),
    })),
  };
}

/** The code as typed, without case, spaces or dashes. */
export const cleanCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

const MAGIC = 'RBK1';
const HEAD = 36;

/** Decrypts a pack: 4 bytes of magic, 4 of iterations, 16 of salt, 12 of nonce, then the ciphertext. */
export async function openPack(file: ArrayBuffer, code: string): Promise<BookPack> {
  if (file.byteLength <= HEAD || new TextDecoder().decode(file.slice(0, 4)) !== MAGIC) throw new Error('Pachetul cărții lipsește sau e stricat.');
  const iterations = new DataView(file).getUint32(4);
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(cleanCode(code)), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: file.slice(8, 24), iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: file.slice(24, HEAD) }, key, file.slice(HEAD));
  } catch {
    throw new Error('Codul nu se potrivește. Verifică fiecare literă și cifră.');
  }
  const raw: unknown = JSON.parse(new TextDecoder().decode(plain));
  return parsePack(raw);
}

/** The checklist of chapter 4 for a library exercise. */
export const checklistFor = (pack: BookPack | null, id: string): BookChecklist | null => pack?.checklists.find((c) => c.ids.includes(id)) ?? null;
export const programByNumber = (pack: BookPack, n: number): BookProgram | null => pack.programs.find((b) => b.n === n) ?? null;
