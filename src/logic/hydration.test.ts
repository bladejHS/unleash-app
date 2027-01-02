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

test('sesiunile zilei: plimbarea, dușul și întinderile nu cer băutură', () => {
  const s = fresh('2027-01-04');
  const tue = sessionsOf(planFor(s, '2027-01-05'));
  assert.equal(tue.length, 2); assert.equal(tue[1]?.name, 'Alergare (Zona 2)');
  // Thursday: the rowing alone first, the fight in the second
  const thu = sessionsOf(planFor(s, '2027-01-07'));
  assert.deepEqual(thu.map((x) => x.name), ['Prima sesiune', 'A doua sesiune']);
  assert.equal(thu[0]?.min, 55);
  const wed = sessionsOf(planFor(s, '2027-01-06'));
  assert.deepEqual(wed.map((x) => x.name), ['Anaerobic Conditioning']);
  assert.equal(parse(written({ ...s, settings: { ...s.settings, hot: true } }))?.settings.hot, true);
  assert.equal(parse(written(s))?.settings.hot, false);
});
