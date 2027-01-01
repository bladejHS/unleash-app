/* The opening as a film (2027-01-01, the user: "o animație de deschidere cu o poză potrivită din calculator"). The
   picture is theirs: a lone traveller on a ledge and, behind him, a wolf of storm as big as the sky. One line goes
   through it: two beats of light find the man in the dark, the camera goes back and the beast rises behind him, the
   record of the log is stamped under him, the wolf's eye catches fire, it strikes the screen with the three claws of
   the app's mark, the name is slammed in, and the wounds open onto the app.
   Every frame is a function of the second alone, so any moment can be drawn and looked at on its own. Lengths are the
   picture's own pixels, 941 across, or the screen's CSS pixels where a Stage is involved. */
import { many } from '../logic/lifting.ts';
import { streak, totals } from '../logic/stats.ts';
import type { DayKey } from '../logic/time.ts';
import type { State } from '../logic/types.ts';

export interface Spot { x: number; y: number }

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const out = (x: number, power = 3) => 1 - (1 - x) ** power;
export const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);

/** CSS's cubic-bezier, for the app's own curves. */
export function bezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  const at = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, s = x;
    for (let i = 0; i < 26; i++) { if (at(x1, x2, s) < x) lo = s; else hi = s; s = (lo + hi) / 2; }
    return at(y1, y2, s);
  };
}
/** The app's "hit" (styles.css): it overshoots a little and lands, as the poster's title does. */
export const hit = bezier(0.12, 1.18, 0.32, 1);

export const PICTURE = { w: 941, h: 1672 };
/** Where the man stands: the far layer turns around this point while the camera pulls back. */
export const FEET: Spot = { x: 334, y: 1156 };
export const MAN: Spot = { x: 334, y: 1072 };
/** The top of the man's head: the claws end above it. */
export const HEAD = 995;
export const EYE: Spot = { x: 406, y: 612 };
export const MOUTH: Spot = { x: 395, y: 815 };
/** Where the man is taken out of the far layer (scripts/opening.mjs). */
export const PATCH = { x: 296, y: 990, w: 80, h: 172 };

/** When each thing happens, in seconds. */
export const AT = {
  beat: 0.16, man: 0.5, back: 1.46, flash: 1.5, record: 1.92, eye: 2.86, claw: 3.3, name: 3.66, under: 3.96,
  leave: 5.5, end: 6.2,
};
/** The moment the still version shows: everything in its place. */
export const REST = 5.3;
/** From here on the picture hardly moves: the app can be drawn under it. */
export const SETTLED = 4.4;
export const OPENS = AT.end - AT.leave;

export interface Stage {
  width: number; height: number;
  /** The column the picture fills: all of a phone, the middle of a wide screen. */
  left: number; wide: number;
  /** Screen pixels to one of the picture's, at rest. */
  unit: number;
  /** The point of the picture in the middle of the column, at rest. */
  rest: Spot;
  /** Where the man's feet are on the screen at rest, and the lowest line the words may use. */
  feet: number; floor: number;
}

/** The man stands a little under the middle, the wolf's ears under the top edge, and the words go below him. */
export function stageFor(width: number, height: number, top = 0, bottom = 0): Stage {
  const wide = Math.min(width, Math.round(height * 0.62)), left = (width - wide) / 2, feet = Math.round(height * 0.62);
  const unit = Math.max(wide / PICTURE.w, Math.min(wide / 780, (feet - top) / (FEET.y - 170)));
  return {
    width, height, left, wide, unit, feet,
    rest: { x: PICTURE.w / 2, y: FEET.y - (feet - height / 2) / unit },
    floor: height - Math.max(bottom + 18, height * 0.045),
  };
}

export interface Camera extends Spot {
  /** To the rest's scale. */
  zoom: number;
  /** The far layer's scale to the near one's: under 1 it lags behind, as far things do. */
  depth: number;
}

type Key = [at: number, x: number, y: number, zoom: number];
/** Close on the man, a slow push in; back past him while the wolf rises; towards the eye; thrown back by the strike. */
const path = (s: Stage): Key[] => [
  [0, MAN.x, MAN.y - 14, 2.55],
  [AT.back, MAN.x, MAN.y - 6, 2.7],
  [AT.eye, s.rest.x, s.rest.y, 1.02],
  [AT.claw - 0.02, mix(s.rest.x, EYE.x, 0.3), mix(s.rest.y, EYE.y, 0.2), 1.08],
  [AT.claw + 0.32, s.rest.x, s.rest.y, 1],
  [AT.end + 1, s.rest.x, s.rest.y - 12, 1.03],
];

function along(keys: Key[], t: number): { x: number; y: number; zoom: number } {
  const last = keys.length - 1, i = clamp(keys.findIndex((k) => k[0] > t) - 1, t >= (keys[last]?.[0] ?? 0) ? last : 0, last);
  const a = keys[i], b = keys[i + 1] ?? a;
  if (!a || !b) throw new Error('camera');
  const before = keys[i - 1], after = keys[i + 2], long = b[0] - a[0], k = long > 0 ? clamp((t - a[0]) / long) : 0;
  // one smooth curve through all the keys: the speed at each is that of the way from the one before to the one after
  const at = (of: (key: Key) => number) => {
    const slope = (p: Key | undefined, q: Key | undefined) => (p && q ? (0.9 * (of(q) - of(p))) / (q[0] - p[0]) : 0);
    const from = slope(before, b) * long, to = slope(a, after) * long, k2 = k * k, k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * of(a) + (k3 - 2 * k2 + k) * from + (3 * k2 - 2 * k3) * of(b) + (k3 - k2) * to;
  };
  return { x: at((q) => q[1]), y: at((q) => q[2]), zoom: Math.exp(at((q) => Math.log(q[3]))) };
}

export const depthAt = (t: number) => mix(0.72, 1, inOut(span(t, AT.back, AT.eye)));
export const cameraAt = (s: Stage, t: number): Camera => ({ ...along(path(s), t), depth: depthAt(t) });

/** The far layer's middle, so that the feet stay where the near layer puts them. */
export function farCentre(c: Camera): Spot {
  return { x: FEET.x - (FEET.x - c.x) / c.depth, y: FEET.y - (FEET.y - c.y) / c.depth };
}

/** Each blow shakes the picture, and the shaking dies out quickly. */
const BLOWS: [at: number, power: number][] = [[AT.record, 3], [AT.record + 0.24, 3], [AT.record + 0.48, 3], [AT.claw, 16], [AT.name, 9]];
export function shakeAt(t: number): Spot {
  let x = 0, y = 0;
  for (const [at, power] of BLOWS) {
    const d = t - at;
    if (d < 0 || d > 0.7) continue;
    const k = power * Math.exp(-d / 0.11);
    x += k * Math.sin(d * 2 * Math.PI * 21 + at * 7);
    y += k * Math.sin(d * 2 * Math.PI * 17 + 1.3 + at * 5);
  }
  return { x, y };
}

/** Numbers that look random and are the same every time. */
const dice = (seed: number) => {
  let v = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
  return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
};
/** Lightning: there at once, gone slowly, flickering as it strikes again. */
export function lightning(t: number, at: number, long: number, seed = 1): number {
  const d = t - at;
  if (d < 0 || d > long * 7) return 0;
  const beat = Math.floor(d * 36);
  return Math.min(1, d / 0.012 + 0.35) * Math.exp(-d / long) * (beat < 1 ? 1 : 0.45 + 0.55 * dice(seed * 977 + beat));
}
/** A heartbeat of light: up at once, down slowly. */
const beat = (d: number) => (d < 0 ? Math.exp(-((d / 0.025) ** 2)) : Math.exp(-d / 0.14));

export interface Light {
  /** The whole picture's light. */
  base: number;
  /** The mist behind the man. */
  man: number;
  /** Lightning and blows, over everything. */
  flash: number;
  /** The wolf's eye: shut at 0, on fire at 1 and over. */
  eye: number;
  mouth: number;
  /** The ground under the man, darkened for the words. */
  dark: number;
  fog: number;
}
export function lightAt(t: number): Light {
  const heart = 0.5 * beat(t - AT.beat) + 0.38 * beat(t - AT.beat - 0.27);
  const lit = out(span(t, AT.flash, AT.flash + 0.9));
  const tense = span(t, AT.eye, AT.claw) * (1 - span(t, AT.claw, AT.claw + 0.5));
  const catching = span(t, AT.eye, AT.eye + 0.34), flicker = catching < 1 ? 0.55 + 0.45 * Math.sin(catching * 31) ** 2 : 1;
  const burst = t >= AT.claw ? Math.exp(-(t - AT.claw) / 0.18) : 0;
  return {
    base: lit * (1.04 - 0.3 * tense),
    man: 0.9 * out(span(t, AT.man, AT.man + 0.9)) + heart,
    flash: 1.5 * lightning(t, AT.flash, 0.09, 3) + 0.8 * lightning(t, AT.flash + 0.23, 0.06, 7) + 1.1 * lightning(t, AT.claw, 0.05, 11) + 0.35 * lightning(t, AT.name, 0.04, 13),
    eye: catching * flicker * (1 + 0.7 * burst) * (t > AT.claw + 0.5 ? 0.9 + 0.1 * Math.sin((t - AT.claw) * 7.5) : 1),
    mouth: 0.7 * span(t, AT.claw - 0.05, AT.claw + 0.2),
    dark: out(span(t, AT.record - 0.25, AT.record + 0.35)),
    fog: mix(1, 0.6, span(t, AT.flash, AT.name)),
  };
}

// ---- the claws of the app's mark (scripts/icons.mjs), in its 1024 square: lower end, upper end, the two bows
const MARK_CLAWS: Array<[a: [number, number], b: [number, number], o: [number, number], i: [number, number]]> = [
  [[250, 850], [548, 150], [296, 468], [452, 520]],
  [[436, 886], [722, 176], [478, 500], [640, 548]],
  [[628, 834], [842, 318], [656, 560], [796, 592]],
];
/** A slash on the screen: its lower and upper ends, and half its width in the middle (pointed at both ends). */
export interface Claw { a: Spot; b: Spot; half: number }
/** The three slashes across the wolf's head, as wide as the column and ending above the man's head. */
export function clawsFor(s: Stage): Claw[] {
  const top = s.height * 0.045, low = s.feet - (FEET.y - HEAD) * s.unit - s.height * 0.04;
  const kx = (s.wide * 0.9) / 592, ky = Math.min(kx * 1.1, (low - top) / 736), x0 = s.left + s.wide * 0.05 - 250 * kx, y0 = top - 150 * ky;
  // thinner than the mark's: scratches across the beast, not bars over it
  return MARK_CLAWS.map(([a, b, o, i]) => ({ a: { x: x0 + a[0] * kx, y: y0 + a[1] * ky }, b: { x: x0 + b[0] * kx, y: y0 + b[1] * ky }, half: (Math.hypot(o[0] - i[0], o[1] - i[1]) * Math.sqrt(kx * ky) * 0.55) / 4 }));
}
/** How much of each slash is there: from the upper end down, as a paw strikes. */
export const drawnAt = (t: number, i: number) => out(span(t, AT.claw + i * 0.028, AT.claw + i * 0.028 + 0.085), 2);
/** How far the picture is pulled apart along the slashes, in screen pixels, how far the red is printed off, how hot. */
export function cutAt(t: number): { tear: number; split: number; heat: number } {
  const d = t - AT.claw, n = t - AT.name;
  return {
    tear: d < 0 ? 0 : 4 + 20 * Math.exp(-d / 0.16),
    split: (d < 0 ? 0 : 11 * Math.exp(-d / 0.13)) + (n < 0 ? 0 : 6 * Math.exp(-n / 0.1)),
    heat: d < 0 ? 0 : Math.exp(-d / 0.22),
  };
}

/** The slashes open, wider and longer, until no film is left: how open, 0 to 1, some seconds after it began to leave. */
export const openAt = (since: number) => inOut(span(since, 0.04, OPENS));
/** Half the width a slash has opened to at `s` along it (0 to 1 of its longer self), and how far its ends have run. */
export function opened(c: Claw, e: number, diag: number): { grow: number; half: (s: number) => number } {
  const long = Math.hypot(c.b.x - c.a.x, c.b.y - c.a.y);
  return { grow: e * 1.6 * long, half: (s) => { const k = clamp(s); return 4 * c.half * k * (1 - k) * (1 + 7 * e) + e ** 1.6 * diag * 0.78; } };
}
/** Whether a point of the screen is inside an open wound (the same test as the shader's, without its ragged edge). */
export function isOpen(p: Spot, claws: Claw[], e: number, diag: number, margin = 0): boolean {
  return claws.some((c) => {
    const dx = c.b.x - c.a.x, dy = c.b.y - c.a.y, long = Math.hypot(dx, dy), ux = dx / long, uy = dy / long;
    const { grow, half } = opened(c, e, diag), along = (p.x - c.a.x) * ux + (p.y - c.a.y) * uy, side = Math.abs(ux * (p.y - c.a.y) - uy * (p.x - c.a.x));
    const s = (along + grow) / (long + 2 * grow);
    return s >= 0 && s <= 1 && side < half(s) - margin;
  });
}

// ---- the words
/** A word thrown at the screen: how big against its place, how visible, how white-hot. */
export function slamAt(t: number, at: number, long: number): { scale: number; seen: number; heat: number } {
  return { scale: mix(1.45, 1, hit(span(t, at, at + long))), seen: clamp((t - at) / 0.05), heat: t < at ? 0 : Math.exp(-(t - at) / 0.08) };
}
export const nameAt = (t: number) => slamAt(t, AT.name, 0.22);
export const recordAt = (t: number, i: number) => slamAt(t, AT.record + i * 0.24, 0.16);
export function underAt(t: number): { seen: number; shift: number } {
  const k = out(span(t, AT.under, AT.under + 0.32), 4);
  return { seen: k, shift: (1 - k) * -18 };
}
/** The red of the name printed off its place, as the poster's title is: thrown far by the slam, then it settles. */
export const offAt = (t: number) => mix(0.14, 0.039, out(span(t, AT.name, AT.name + 0.34)));

/** Each word as drawn: its width to the height of its capitals. */
export interface Measures { name: number; under: number; stamps: number[] }
/** The capitals' box of a word on the screen, or a stamp's red plate. */
export interface Box { x: number; y: number; w: number; h: number }
export interface Layout { name: Box; under: Box; plates: Box[]; stamps: Box[] }

/** Under the man, from the floor up: the red plates of the record, the line under the name, the name across the column. */
export function layout(s: Stage, m: Measures): Layout {
  const room = s.wide * 0.88, left = s.left + s.wide * 0.06;
  let cap = room / m.name;
  for (let tries = 0; ; tries++) {
    const plate = clamp(cap * 0.42, 26, 46), letters = plate * 0.44, pad = plate * 0.34, gap = plate * 0.2;
    const plates: Box[] = [], stamps: Box[] = [];
    let x = left, row = 0;
    m.stamps.forEach((ratio) => {
      const w = letters * ratio + pad * 2;
      if (x > left && x + w > left + room) { x = left; row++; }
      plates.push({ x, y: row * (plate + gap), w, h: plate });
      stamps.push({ x: x + pad, y: row * (plate + gap) + (plate - letters) / 2, w: letters * ratio, h: letters });
      x += w + gap;
    });
    const rows = m.stamps.length ? row + 1 : 0, high = rows ? rows * plate + (rows - 1) * gap : 0;
    const base = s.floor - high, underH = Math.min(cap * 0.27, room / m.under);
    const under: Box = { x: left, y: base - (rows ? plate * 0.6 : 0) - underH, w: underH * m.under, h: underH };
    const name: Box = { x: left, y: under.y - cap * 0.24 - cap, w: cap * m.name, h: cap };
    if (name.y >= s.feet + 10 || tries >= 12) {
      for (const b of [...plates, ...stamps]) b.y += base;
      return { name, under, plates, stamps };
    }
    cap *= 0.93;
  }
}

// ---- what the film says about the person
export interface Facts { stamps: string[] }
/** The record of the log, stamped under the man: sessions, rounds fought, days in a row. A first day is round one. */
export function factsFrom(s: State, today: DayKey): Facts {
  const { sessions, rounds } = totals(s.log), run = streak(s, today);
  const said = [sessions > 0 ? many(sessions, 'sesiune', 'sesiuni') : 'Runda 1', rounds > 0 ? many(rounds, 'rundă', 'runde') : '', run > 1 ? many(run, 'zi la rând', 'zile la rând') : ''];
  return { stamps: said.filter((x) => x !== '').map((x) => x.toLocaleUpperCase('ro-RO')) };
}
