/* The opening, once a day: a film of six seconds (src/opening) whose claw wounds open onto the app. Where it cannot
   play, or is not ready in time, the mark strikes and the cover goes. A tap skips either. */
import { factsFrom } from '../opening/film.ts';
import type { Playing } from '../opening/play.ts';
import { state, today } from './core.ts';
import { still } from './dom.ts';
import { MARK } from './icons.ts';

/** How long the app may stay covered while the film gets ready, and how long its last picture stands when nothing may move. */
const PATIENCE = 2600, STANDS = 1400;

// the day's mark names the film: a day it was late for has one more try at the next launch
const KEY = 'unleash:opened', day = () => `film ${new Date().toDateString()}`;
function seenToday(): boolean {
  try { return localStorage.getItem(KEY) === day(); } catch { return false; }
}
function mark(film: boolean): void {
  try { localStorage.setItem(KEY, film || localStorage.getItem(KEY) === `late ${day()}` ? day() : `late ${day()}`); } catch { /* storage blocked: it plays at every launch */ }
}

let revealed: () => void = () => {}, ended: () => void = () => {};
/** `seen`: the app shows, and pastes its poster; `done`: nothing is left of the opening. */
export function onOpening(seen: () => void, done: () => void): void { revealed = seen; ended = done; }
export const isOpening = (): boolean => document.getElementById('opening') !== null;

/** `asked`: from Setări. Then the film plays also where the system has its animations turned off. */
export function opening(asked = false): void {
  const body = document.body;
  if (isOpening()) return;
  if (!asked && seenToday()) { revealed(); ended(); return; }
  const el = document.createElement('div');
  el.id = 'opening'; el.className = 'wait'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = MARK;
  body.append(el);
  body.classList.add('opening', 'covered');
  const calm = !asked && still();
  let now: 'waiting' | 'film' | 'mark' | 'over' = 'waiting', film: Playing | null = null, tapped = false, told = false;

  /** The app is drawn again, still under the film. */
  const uncover = () => body.classList.remove('covered');
  /** The app is seen: it plays its entrance under what is left of the opening, and takes the taps. */
  const reveal = () => {
    uncover(); el.classList.add('out'); body.classList.remove('opening');
    if (!told) { told = true; revealed(); }
  };
  const end = () => {
    if (now === 'over') return;
    now = 'over';
    window.clearTimeout(late); window.clearTimeout(guard);
    reveal(); film?.stop(); el.remove(); ended();
  };
  const fade = () => { reveal(); el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: 'ease', fill: 'forwards' }).finished.then(end, end); };
  const strike = () => {
    if (now !== 'waiting') return;
    mark(false);
    if (calm) { end(); return; }
    now = 'mark';
    el.className = 'strike';
    window.setTimeout(() => { if (now === 'mark') fade(); }, 650);
  };

  const late = window.setTimeout(strike, PATIENCE);
  // whatever goes wrong, the app is not left under it
  const guard = window.setTimeout(end, 16000);
  el.addEventListener('click', () => {
    if (now === 'waiting') { mark(true); end(); } else if (now === 'mark' || calm) fade(); else { tapped = true; film?.skip(); }
  });

  import('../opening/play.ts').then((m) => m.play(el, {
    facts: factsFrom(state, today()), still: calm, settles: uncover, leaves: reveal, ends: end,
    wanted: () => {
      if (now !== 'waiting') return false;
      now = 'film';
      window.clearTimeout(late);
      return true;
    },
  })).then((playing) => {
    if (!playing) return;
    film = playing;
    if (now === 'over') { playing.stop(); return; }
    mark(true);
    el.className = 'film';
    if (!calm) { if (tapped) playing.skip(); return; }
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease' });
    window.setTimeout(fade, STANDS);
  }).catch(() => { if (now === 'film') now = 'waiting'; strike(); });
}
