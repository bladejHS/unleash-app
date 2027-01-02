import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drinkFor, sessionsOf } from './hydration.ts';
import { planFor } from './plan.ts';
import { fresh, parse, written } from './store.ts';

test('băutura izotonică pe trepte, ca la Viada', () => {
  assert.equal(drinkFor(45, false), '~500 ml, chiar înainte și în timpul efortului (100 ml la 10 minute)');
  assert.equal(drinkFor(45, true), '~750 ml, chiar înainte și în timpul efortului (150 ml la 10 minute)');
  assert.match(drinkFor(90, false), /^400 ml cu 30 min înainte, apoi ~900 ml/);
  assert.match(drinkFor(90, true), /^800 ml cu 90 min înainte/);
  assert.match(drinkFor(160, false), /^800 ml cu 90 min înainte/);
});

test('sesiunile zilei: plimbarea, dușul și întinderile nu cer băutură (săptămâna de dinainte de sistem)', () => {
  const s = fresh('2026-06-01');
  const tue = sessionsOf(planFor(s, '2026-06-02'));
  assert.equal(tue.length, 2); assert.equal(tue[1]?.name, 'Alergare (Zona 2)');
  // Thursday: the rowing alone first, the fight in the second
  const thu = sessionsOf(planFor(s, '2026-06-04'));
  assert.deepEqual(thu.map((x) => x.name), ['Prima sesiune', 'A doua sesiune']);
  assert.equal(thu[0]?.min, 55);
  const wed = sessionsOf(planFor(s, '2026-06-03'));
  assert.deepEqual(wed.map((x) => x.name), ['Anaerobic Conditioning']);
  assert.equal(parse(written({ ...s, settings: { ...s.settings, hot: true } }))?.settings.hot, true);
  assert.equal(parse(written(s))?.settings.hot, false);
});

test('sistemul: sala și motorul cer băutură, rutinele nu', () => {
  const s = fresh('2026-12-28');
  const tue = sessionsOf(planFor(s, '2027-01-05'));
  assert.deepEqual(tue.map((x) => x.name), ['Antrenamentul'], 'marți: alergarea cu mers; mobilitatea și respirația nu');
  const wed = sessionsOf(planFor(s, '2027-01-06'));
  assert.equal(wed[0]?.name, 'Prima sesiune');
  assert.match(wed[1]?.name ?? '', /VO2max/);
  const sat = sessionsOf(planFor(s, '2027-01-09'));
  assert.equal(sat.length, 2);
  assert.match(sat[1]?.name ?? '', /Zone 2/);
});
