import type { Difficulty, Ingredient, Preferences, Recipe } from './types';

const DIFFICULTY_ORDER: Difficulty[] = ['easy', 'medium', 'hard'];

// "Arašídy" i "arasidy" musí najít totéž
const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

// ===== ÚKOL 1.1: VÝBĚR JÍDEL PODLE NASTAVENÍ (pravidla) =====
// Recept projde, jen když sedí strava, čas přípravy, obtížnost, alergeny a vyloučené suroviny.
/** Projde recept přes preference a omezení uživatele. Používá feed i plánovač jídelníčku. */
export function matchesPreferences(recipe: Recipe, prefs: Preferences, ingredients: Record<string, Ingredient>): boolean {
  if (prefs.diet !== 'none' && !recipe.diets.includes(prefs.diet)) return false;
  if (prefs.maxPrepMinutes !== null && recipe.prepMinutes > prefs.maxPrepMinutes) return false;
  if (DIFFICULTY_ORDER.indexOf(recipe.difficulty) > DIFFICULTY_ORDER.indexOf(prefs.maxDifficulty)) return false;

  const excluded = prefs.excludedIngredients.map(normalize).filter(Boolean);
  return recipe.ingredients.every(({ ingredientId }) => {
    const ing = ingredients[ingredientId];
    if (!ing) return true;
    if (ing.allergens.some((a) => prefs.allergens.includes(a))) return false;
    const name = normalize(ing.name);
    return !excluded.some((x) => name.includes(x));
  });
}
