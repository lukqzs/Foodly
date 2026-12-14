/// <reference types="node" />
// Spuštění: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPlan, dailyKcal, planStartDate, slotsToCook, suitableRecipes, toISODate } from './planner.ts';
import { INGREDIENTS, RECIPES } from './catalog.ts';
import type { UserSettings } from './types';

const settings = (patch: Partial<UserSettings['plan']> = {}, prefs: Partial<UserSettings['preferences']> = {}): UserSettings => ({
  preferences: { diet: 'none', allergens: [], excludedIngredients: [], maxPrepMinutes: null, maxDifficulty: 'hard', ...prefs },
  plan: { servings: 2, mealTypes: ['breakfast', 'lunch', 'dinner'], days: 7, startDay: 0, maxRepeatsPerWeek: 2, leftovers: false, dailyKcal: null, ...patch },
});
const monday = new Date(2026, 11, 14);

test('začátek plánu: nejbližší zvolený den', () => {
  assert.equal(toISODate(planStartDate(monday, 0)), '2026-12-14');
  assert.equal(toISODate(planStartDate(new Date(2026, 11, 16), 0)), '2026-12-21'); // středa -> další pondělí
  assert.equal(toISODate(planStartDate(monday, 5)), '2026-12-19'); // sobota
});

test('1.1 vhodná jídla respektují typ jídla i preference', () => {
  const breakfasts = suitableRecipes(RECIPES, INGREDIENTS, settings({}, { diet: 'vegan' }), 'breakfast');
  assert.deepEqual(breakfasts, []); // veganská snídaně v katalogu není
  assert.ok(suitableRecipes(RECIPES, INGREDIENTS, settings(), 'breakfast').every((r) => r.mealTypes.includes('breakfast')));
});

test('1.2 plán má zvolený počet dní a jídel, recepty z výběru jdou první', () => {
  const plan = buildPlan(RECIPES, INGREDIENTS, settings({ days: 3 }), [{ recipeId: 'shakshuka', timesPerWeek: 2 }], monday, true);
  assert.equal(plan.entries.length, 9);
  assert.deepEqual([...new Set(plan.entries.map((e) => e.date))], ['2026-12-14', '2026-12-15', '2026-12-16']);
  assert.equal(plan.entries.filter((e) => e.recipeId === 'shakshuka').length, 2);
  assert.equal(plan.emptySlots.length, 0);
  assert.deepEqual(plan.unusedRecipeIds, []);
});

test('bez automatického doplnění zůstanou volná místa', () => {
  const plan = buildPlan(RECIPES, INGREDIENTS, settings({ days: 2 }), [{ recipeId: 'ovesna-kase', timesPerWeek: 1 }], monday, false);
  assert.equal(plan.entries.length, 1);
  assert.equal(plan.emptySlots.length, 5);
});

test('limit opakování a žádný recept dvakrát za den', () => {
  const plan = buildPlan(RECIPES, INGREDIENTS, settings({ maxRepeatsPerWeek: 1 }), [], monday, true);
  const counts = new Map<string, number>();
  for (const e of plan.entries) counts.set(e.recipeId, (counts.get(e.recipeId) ?? 0) + 1);
  assert.ok([...counts.values()].every((c) => c <= 1));
  for (const date of new Set(plan.entries.map((e) => e.date))) {
    const ids = plan.entries.filter((e) => e.date === date).map((e) => e.recipeId);
    assert.equal(new Set(ids).size, ids.length);
  }
  assert.ok(plan.emptySlots.length > 0); // 10 receptů nestačí na 21 jídel bez opakování
});

test('vaření na dva dny: večeře dvojnásob, další den oběd ze zbytku', () => {
  const s = settings({ days: 2, mealTypes: ['lunch', 'dinner'], leftovers: true });
  const plan = buildPlan(RECIPES, INGREDIENTS, s, [], monday, true);
  const dinner = plan.entries.find((e) => e.date === '2026-12-14' && e.mealType === 'dinner')!;
  const lunch = plan.entries.find((e) => e.date === '2026-12-15' && e.mealType === 'lunch')!;
  assert.equal(dinner.servings, 4);
  assert.equal(lunch.recipeId, dinner.recipeId);
  assert.equal(lunch.leftover, true);
  assert.equal(slotsToCook(s), 3);
});

test('vybraný recept, který se nehodí na žádné plánované jídlo, se nahlásí', () => {
  const plan = buildPlan(RECIPES, INGREDIENTS, settings({ mealTypes: ['dinner'] }), [{ recipeId: 'palacinky', timesPerWeek: 1 }], monday, true);
  assert.deepEqual(plan.unusedRecipeIds, ['palacinky']);
});

test('denní kalorie na osobu', () => {
  const plan = buildPlan(RECIPES, INGREDIENTS, settings({ days: 1, mealTypes: ['breakfast'] }), [{ recipeId: 'ovesna-kase', timesPerWeek: 1 }], monday, false);
  assert.deepEqual(dailyKcal(plan.entries, RECIPES), { '2026-12-14': 380 });
});

test('automatické doplnění nepoužije odmítnuté recepty', () => {
  const plan = buildPlan(RECIPES, INGREDIENTS, settings({ days: 7, mealTypes: ['breakfast'] }), [], monday, true, ['ovesna-kase']);
  assert.ok(plan.entries.every((e) => e.recipeId !== 'ovesna-kase'));
  assert.ok(plan.entries.length > 0);
});
