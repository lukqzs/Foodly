import { matchesPreferences } from './filter.ts';
import type { Ingredient, MealPlan, MealPlanEntry, MealType, Recipe, SwipeDecision, UserSettings } from './types';

export const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

/** Datum jako YYYY-MM-DD v místním čase (toISOString by v ČR posunulo den). */
export const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** První den plánu: nejbližší den od dneška (včetně), který odpovídá nastavení „Plán začíná“ (0 = pondělí). */
export function planStartDate(today: Date, startDay: number): Date {
  const mondayBased = (today.getDay() + 6) % 7;
  return addDays(today, (startDay - mondayBased + 7) % 7);
}

/** 1.1 Výběr vhodných jídel: recepty, které se hodí na dané jídlo a projdou preferencemi a omezeními. */
// ===== ÚKOL 1.1: VÝBĚR VHODNÝCH JÍDEL PRO JÍDELNÍČEK =====
// Vhodný recept = hodí se na dané jídlo (snídaně, oběd, ...) + projde nastavením (matchesPreferences v filter.ts).
export function suitableRecipes(recipes: Recipe[], ingredients: Record<string, Ingredient>, settings: UserSettings, mealType: MealType): Recipe[] {
  return recipes.filter((r) => r.mealTypes.includes(mealType) && matchesPreferences(r, settings.preferences, ingredients));
}

/** Recepty, které uživatel swipnul doprava, s počtem zařazení za týden. */
export function selectionFromSwipes(swipes: SwipeDecision[]): { recipeId: string; timesPerWeek: number }[] {
  return swipes.filter((s) => s.decision === 'like').map((s) => ({ recipeId: s.recipeId, timesPerWeek: s.timesPerWeek ?? 1 }));
}

/** Kolik jídel je potřeba uvařit (bez obědů ze zbytků). */
export function slotsToCook(settings: UserSettings): number {
  const { days, mealTypes, leftovers } = settings.plan;
  const leftoverLunches = leftovers && mealTypes.includes('lunch') && mealTypes.includes('dinner') ? days - 1 : 0;
  return days * mealTypes.length - leftoverLunches;
}

/**
 * 1.2 Sestavení jídelníčku pro vybrané dny.
 * Nejdřív použije recepty z výběru uživatele (tolikrát, kolikrát si je zvolil),
 * volná místa případně doplní automaticky z ostatních vhodných receptů (kromě odmítnutých).
 */
export function buildPlan(
  recipes: Recipe[],
  ingredients: Record<string, Ingredient>,
  settings: UserSettings,
  selection: { recipeId: string; timesPerWeek: number }[],
  start: Date,
  autoFill: boolean,
  rejectedIds: string[] = [],
): MealPlan {
  const { plan } = settings;
  const meals = MEAL_ORDER.filter((m) => plan.mealTypes.includes(m));
  const remaining = new Map(selection.map((s) => [s.recipeId, s.timesPerWeek]));
  const used = new Map<string, number>();
  const leftoverLunch = new Map<string, string>(); // datum -> recept ze včerejší večeře
  const entries: MealPlanEntry[] = [];
  const emptySlots: MealPlan['emptySlots'] = [];
  const timesUsed = (id: string) => used.get(id) ?? 0;

  for (let i = 0; i < plan.days; i++) {
    const day = addDays(start, i);
    const date = toISODate(day);
    let previous: string | undefined; // stejný recept dvakrát za den nechceme

    for (const mealType of meals) {
      const fromYesterday = mealType === 'lunch' ? leftoverLunch.get(date) : undefined;
      if (fromYesterday) {
        entries.push({ id: `${date}-${mealType}`, date, mealType, recipeId: fromYesterday, servings: plan.servings, leftover: true });
        previous = fromYesterday;
        continue;
      }

      const candidates = suitableRecipes(recipes, ingredients, settings, mealType)
        .filter((r) => timesUsed(r.id) < plan.maxRepeatsPerWeek && r.id !== previous);
      const selected = candidates
        .filter((r) => (remaining.get(r.id) ?? 0) > 0)
        .sort((a, b) => remaining.get(b.id)! - remaining.get(a.id)!)[0];
      // automatické doplnění: nejméně použitý vhodný recept, aby se jídla střídala
      const pick = selected ?? (autoFill ? candidates.filter((r) => !rejectedIds.includes(r.id)).sort((a, b) => timesUsed(a.id) - timesUsed(b.id))[0] : undefined);

      if (!pick) {
        emptySlots.push({ date, mealType });
        continue;
      }
      if (selected) remaining.set(pick.id, remaining.get(pick.id)! - 1);
      used.set(pick.id, timesUsed(pick.id) + 1);
      previous = pick.id;

      const cookTwice = plan.leftovers && mealType === 'dinner' && i + 1 < plan.days && meals.includes('lunch');
      if (cookTwice) leftoverLunch.set(toISODate(addDays(day, 1)), pick.id);
      entries.push({ id: `${date}-${mealType}`, date, mealType, recipeId: pick.id, servings: plan.servings * (cookTwice ? 2 : 1) });
    }
  }

  const unusedRecipeIds = [...remaining].filter(([, left]) => left > 0).map(([id]) => id);
  return { createdAt: new Date().toISOString(), entries, emptySlots, unusedRecipeIds };
}

/** Kalorie za den na jednu osobu (orientačně, z kcal na porci). */
export function dailyKcal(entries: MealPlanEntry[], recipes: Recipe[]): Record<string, number> {
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const totals: Record<string, number> = {};
  for (const e of entries) totals[e.date] = (totals[e.date] ?? 0) + (byId.get(e.recipeId)?.kcalPerServing ?? 0);
  return totals;
}
