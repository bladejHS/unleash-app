/* Plays the film on a canvas inside #opening. ui/opening.ts owns the rest: on which day it plays, what shows when it
   cannot, and how the app takes over under it. */
import { loadArt } from './art.ts';
import { AT, OPENS, REST, SETTLED, stageFor, type Facts } from './film.ts';
import { makeFilm, REHEARSED } from './scene.ts';
import { lettersReady } from './words.ts';

/** Canvas pixels to one of the screen's, and fewer of them once ten frames took longer than this many milliseconds each. */
const FINE = 2, COARSER: { than: number; pixels: number }[] = [{ than: 27, pixels: 1.5 }, { than: 45, pixels: 1 }];

export interface Show {
  facts: Facts;
  /** Only the last picture: under "reduce motion". */
  still: boolean;
  /** Asked once everything is ready: it may be too late, or tapped away. */
  wanted: () => boolean;
  /** The film is opaque and hardly moves: the app can be drawn under it now, without a stumble. */
  settles: () => void;
  /** The wounds open: the app plays its own entrance now. */
  leaves: () => void;
  ends: () => void;
}
/** What the film on the screen can be told: to open onto the app at once, or to give everything back. */
export interface Playing { skip: () => void; stop: () => void }

export async function play(root: HTMLElement, show: Show): Promise<Playing | null> {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('webgl');
  const free = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  let density = Math.min(devicePixelRatio || 1, FINE), at = show.still ? REST : 0, leaving = -1, over = false;
  try {
    const [art] = await Promise.all([loadArt(), lettersReady()]);
    if (!show.wanted()) { free(); return null; }
    const film = makeFilm(gl, art, show.facts);
    const size = () => {
      const style = getComputedStyle(root), w = root.clientWidth, h = root.clientHeight;
      canvas.width = Math.max(1, Math.round(w * density)); canvas.height = Math.max(1, Math.round(h * density));
      film.size(stageFor(w, h, parseFloat(style.paddingTop) || 0, parseFloat(style.paddingBottom) || 0), density);
    };
    size();
    if (!show.still) {
      // everything once before anything is seen: otherwise the card gets ready in the middle of the strike and the film
      // stops for a fifth of a second. Reading a pixel back, only at the end, waits for all of it
      for (const t of REHEARSED) film.draw(t, -1);
      film.draw(AT.leave, 0.3);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    }
    film.draw(at, leaving);
    root.replaceChildren(canvas);

    const again = () => { if (!over) { size(); film.draw(at, leaving); } };
    const stop = () => { if (over) return; over = true; removeEventListener('resize', again); free(); };
    addEventListener('resize', again);
    canvas.addEventListener('webglcontextlost', () => { if (!over) { stop(); show.ends(); } });
    if (show.still) return { skip: show.ends, stop };

    let last = 0, pace = Infinity, slow = 0, settled = false, told = false;
    const settle = () => { if (!settled) { settled = true; show.settles(); } };
    const leave = () => { if (leaving < 0) { leaving = 0; settle(); } };
    const frame = (now: number) => {
      if (over) return;
      const passed = last ? now - last : 0;
      last = now;
      // an iPhone that saves its battery draws 30 frames a second however little there is to draw: that is not slowness,
      // and fewer pixels would only blur the film
      if (passed) pace = Math.min(pace, passed);
      const next = COARSER.find((c) => c.pixels < density);
      slow = next && passed > Math.max(next.than, pace * 1.3) ? slow + 1 : Math.max(0, slow - 1);
      if (next && slow > 10) { slow = 0; density = next.pixels; size(); }
      // a stop of the page does not make the film jump
      const step = Math.min(passed, 200) / 1000;
      if (leaving >= 0) leaving += step;
      // tapped away in the middle, it goes on more slowly behind the wounds
      at += leaving >= 0 ? step * 0.5 : step;
      if (at >= AT.leave) leave();
      if (at >= SETTLED) settle();
      film.draw(at, leaving);
      if (leaving > 0.08 && !told) { told = true; show.leaves(); }
      if (leaving >= OPENS) { stop(); show.ends(); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return { skip: leave, stop };
  } catch (e) {
    free();
    throw e;
  }
}
