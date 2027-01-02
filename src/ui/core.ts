/* The one state of the app, how it is kept, how it is changed, and the way back from every change. */
import { fresh, parse, written } from '../logic/store.ts';
import { todayKey, type DayKey } from '../logic/time.ts';
import type { State } from '../logic/types.ts';
import type { ToolSetup } from '../logic/session.ts';

export const KEY = 'unleash:v1';
const kept = (key: string): string | null => { try { return localStorage.getItem(key); } catch { return null; } };
const raw = kept(KEY);
export let state: State = parse(raw) ?? fresh();
// a copy that cannot be read is put aside, never written over
if (raw && !parse(raw)) try { localStorage.setItem(`${KEY}:damaged`, raw); } catch { /* no room for it */ }

export const today = (): DayKey => todayKey();

/** What the screens remember while the app is open, and forget with it. */
interface Ui {
  /** The tool being set up in its sheet. */
  tool: ToolSetup;
  /** A button that asks for a second tap, with the time of the first. */
  armed: { id: string; at: number } | null;
  /** The part of each page that is open, by page. */
  sub: Record<string, string>;
  /** The next drawing swaps the part whole: the rows do not glide from the one before. */
  cut: boolean;
}
export const ui: Ui = { tool: { tool: 'shadow', rounds: 3, work: 180, rest: 60, theme: 'mix' }, armed: null, sub: {}, cut: false };

/** True on the second tap within four seconds; the first only arms the button. */
export function twice(id: string): boolean {
  const now = Date.now();
  if (ui.armed && ui.armed.id === id && now - ui.armed.at < 4000) { ui.armed = null; return true; }
  ui.armed = { id, at: now };
  window.setTimeout(() => { if (ui.armed?.id === id && Date.now() - ui.armed.at >= 4000) { ui.armed = null; paint(); } }, 4100);
  return false;
}
export const isArmed = (id: string): boolean => ui.armed?.id === id && Date.now() - ui.armed.at < 4000;

let paint: () => void = () => {}, tell: (text: string, undo: (() => void) | null) => void = () => {}, broken: () => void = () => {};
export function setPainter(p: () => void, t: typeof tell, b: () => void): void { paint = p; tell = t; broken = b; }
export const render = () => paint();
export const toast = (text: string, undo: (() => void) | null = null) => tell(text, undo);

let saved: () => void = () => {};
/** Told after every change kept: the copy for NUTRIX follows it. */
export const onSaved = (f: () => void): void => { saved = f; };

export function save(): boolean {
  try { localStorage.setItem(KEY, written(state)); } catch { broken(); return false; }
  saved();
  return true;
}
/** Takes over a whole other state: a backup, an undone step, an empty start. */
export function adopt(next: State): void { state = next; save(); paint(); }

/** Changes the state, keeps it and shows it. With words, it also offers the way back. */
export function act<T>(change: () => T, said?: string | ((r: T) => string)): T {
  const before = said === undefined ? null : written(state), result = change();
  save(); paint();
  if (before !== null && said !== undefined) {
    const text = typeof said === 'function' ? said(result) : said;
    if (text) toast(text, () => { const old = parse(before); if (old) adopt(old); });
  } else tell('', null);
  return result;
}
export const go = (page: string) => { location.hash = `#/${page}`; };
