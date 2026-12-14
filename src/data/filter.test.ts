/// <reference types="node" />
// Spuštění: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesPreferences } from './filter.ts';
import { INGREDIENTS, RECIPES } from './catalog.ts';
import type { Preferences } from './types';

const base: Preferences = { diet: 'none', allergens: [], excludedIngredients: [], maxPrepMinutes: null, maxDifficulty: 'hard' };
const ids = (p: Preferences) => RECIPES.filter((r) => matchesPreferences(r, p, INGREDIENTS)).map((r) => r.id);

test('bez omezení projdou všechny recepty', () => {
  assert.equal(ids(base).length, RECIPES.length);
});

test('vegan vyřadí maso, mléko i vejce', () => {
  assert.deepEqual(ids({ ...base, diet: 'vegan' }), ['kuskus-zelenina', 'cockova-polevka', 'tofu-wok']);
});

test('alergen lepek vyřadí kuskus, těstoviny i sójovou omáčku', () => {
  const r = ids({ ...base, allergens: ['gluten'] });
  assert.ok(!r.includes('kuskus-zelenina') && !r.includes('rajcatove-testoviny') && !r.includes('tofu-wok'));
  assert.ok(r.includes('shakshuka'));
});

test('vyloučená surovina ignoruje velikost písmen a diakritiku', () => {
  const r = ids({ ...base, excludedIngredients: ['ZAMPIONY', 'arasid'] });
  assert.ok(!r.includes('tofu-wok') && !r.includes('ovesna-kase'));
});

test('limit času a obtížnosti', () => {
  assert.ok(ids({ ...base, maxPrepMinutes: 20 }).every((id) => RECIPES.find((r) => r.id === id)!.prepMinutes <= 20));
  assert.ok(!ids({ ...base, maxDifficulty: 'easy' }).includes('kureci-kari'));
});
