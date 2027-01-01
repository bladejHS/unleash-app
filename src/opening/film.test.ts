import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fresh } from '../logic/store.ts';
import type { Entry } from '../logic/types.ts';
import { AT, cameraAt, clawsFor, drawnAt, factsFrom, farCentre, FEET, HEAD, hit, isOpen, layout, lightAt, openAt, OPENS, REST, stageFor, type Measures } from './film.ts';

/** Phones with their bars, a small old one, a tablet and a computer window: width, height, top bar, home bar. */
const SCREENS: Array<[number, number, number, number]> = [[440, 956, 62, 34], [430, 932, 59, 34], [402, 874, 62, 34], [393, 852, 59, 34], [390, 844, 47, 34], [375, 812, 44, 34], [375, 667, 20, 0], [320, 568, 20, 0], [820, 1180, 24, 20], [1280, 800, 0, 0]];
/** Close to what Archivo draws, extra-condensed, for these words. */
const WORDS: Measures = { name: 4.3, under: 9.6, stamps: [7.2, 6.4, 7.6] };

test('the app\'s "hit" lands where it aims, after a small overshoot', () => {
  assert.equal(hit(0), 0); assert.equal(hit(1), 1);
  const steps = Array.from({ length: 101 }, (_, i) => hit(i / 100));
  assert.ok(Math.max(...steps) > 1.005);
  assert.ok(steps.every((v) => v >= 0 && v < 1.1));
});

test('the picture fills the column, with the wolf\'s ears under the top on a phone', () => {
  for (const [w, h, top, bottom] of SCREENS) {
    const s = stageFor(w, h, top, bottom);
    assert.ok(s.wide <= w && s.left >= 0, `${w}×${h}`);
    assert.ok(s.unit * 941 >= s.wide - 0.5, `${w}×${h}: the picture is narrower than its column`);
    if (h / w > 1.6) assert.ok(s.feet - (FEET.y - 170) * s.unit >= top - 5, `${w}×${h}: the ears are under the bar`);
    assert.ok(s.floor < h - bottom);
  }
});

test('the camera moves without a jump, from the man to the rest, and keeps the feet in place', () => {
  for (const [w, h, top, bottom] of SCREENS) {
    const s = stageFor(w, h, top, bottom);
    let was = cameraAt(s, 0);
    assert.ok(was.zoom > 2 && Math.abs(was.x - 334) < 1);
    for (let t = 1 / 120; t < AT.end + 0.5; t += 1 / 120) {
      const c = cameraAt(s, t);
      assert.ok(Number.isFinite(c.x + c.y + c.zoom + c.depth));
      const moved = Math.hypot(c.x - was.x, c.y - was.y) * s.unit * c.zoom;
      assert.ok(moved < 14 && Math.abs(Math.log(c.zoom / was.zoom)) < 0.03, `${w}×${h} at ${t.toFixed(3)} s`);
      const f = farCentre(c), near = (FEET.y - c.y) * c.zoom, far = (FEET.y - f.y) * c.zoom * c.depth;
      assert.ok(Math.abs(near - far) < 1e-6);
      was = c;
    }
    const rest = cameraAt(s, REST);
    assert.ok(Math.abs(rest.zoom - 1) < 0.03 && Math.hypot(rest.x - s.rest.x, rest.y - s.rest.y) < 14 && rest.depth === 1);
  }
});

test('the words stand under the man, inside the column, above the home bar, none on another', () => {
  for (const [w, h, top, bottom] of SCREENS) for (const stamps of [WORDS.stamps, [5.2], []]) {
    const s = stageFor(w, h, top, bottom), l = layout(s, { ...WORDS, stamps }), at = `${w}×${h} with ${stamps.length} stamps`;
    const inside = (b: { x: number; w: number }) => b.x >= s.left - 0.5 && b.x + b.w <= s.left + s.wide + 0.5;
    assert.ok([l.name, l.under, ...l.plates].every(inside), at);
    assert.ok(l.name.y >= s.feet - 2, `${at}: the name covers the man`);
    assert.ok(l.name.y + l.name.h < l.under.y, at);
    for (const p of l.plates) assert.ok(p.y > l.under.y + l.under.h && p.y + p.h <= s.floor + 0.5, at);
    assert.equal(l.stamps.length, stamps.length);
    assert.ok(l.name.w > s.wide * 0.6, `${at}: the name is small`);
  }
});

test('the wounds open onto all of the screen, and are shut before', () => {
  for (const [w, h, top, bottom] of SCREENS) {
    const s = stageFor(w, h, top, bottom), claws = clawsFor(s), diag = Math.hypot(w, h);
    for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) assert.ok(isOpen({ x: (w * i) / 24, y: (h * j) / 24 }, claws, openAt(OPENS), diag, 12), `${w}×${h} at ${i},${j}`);
    assert.ok(!isOpen({ x: s.left + s.wide / 2, y: s.feet }, claws, 0, diag));
    assert.ok(claws.every((c) => c.a.y < s.feet - (FEET.y - HEAD) * s.unit && c.b.y >= 0 && c.a.x >= s.left - 1 && c.b.x <= s.left + s.wide + 1), `${w}×${h}: the claws reach the man`);
  }
  assert.equal(openAt(0), 0);
});

test('the beats of the film: the eye shut until its moment, the claws there after the strike', () => {
  assert.equal(lightAt(1).base, 0);
  assert.equal(lightAt(AT.eye - 0.01).eye, 0);
  assert.ok(lightAt(AT.claw + 0.1).eye > 1);
  assert.ok(lightAt(REST).eye > 0.75 && lightAt(REST).dark === 1);
  for (let t = 0; t < AT.end; t += 0.01) { const l = lightAt(t); assert.ok(Number.isFinite(l.base + l.man + l.flash + l.eye + l.mouth + l.dark + l.fog)); }
  for (let i = 0; i < 3; i++) { assert.equal(drawnAt(AT.claw - 0.01, i), 0); assert.equal(drawnAt(AT.claw + 0.3, i), 1); }
});

test('the record under the man, in Romanian counts; a first day is round one', () => {
  const s = fresh('2027-01-04');
  assert.deepEqual(factsFrom(s, '2027-01-04').stamps, ['RUNDA 1']);
  const entry = (i: number, rounds: number): Entry => ({ id: `e${i}`, day: '2027-01-04', at: i, block: `tool-${i}`, kind: 'rounds', title: 'Shadow', min: 12, rounds, mode: 'shadow' });
  s.log = [entry(1, 3), entry(2, 0)];
  assert.deepEqual(factsFrom(s, '2027-01-04').stamps, ['2 SESIUNI', '3 RUNDE']);
  s.log = Array.from({ length: 20 }, (_, i) => entry(i, 1));
  assert.deepEqual(factsFrom(s, '2027-01-04').stamps, ['20 DE SESIUNI', '20 DE RUNDE']);
});
