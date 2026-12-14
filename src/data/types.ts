// Datový model aplikace Foodly. Popis a zdůvodnění: docs/datovy-navrh.md

export type Diet = 'none' | 'vegetarian' | 'vegan' | 'pescatarian';

// 14 alergenů povinně značených v EU (nařízení 1169/2011)
export type Allergen =
  | 'gluten' | 'crustaceans' | 'eggs' | 'fish' | 'peanuts' | 'soy' | 'milk'
  | 'nuts' | 'celery' | 'mustard' | 'sesame' | 'sulphites' | 'lupin' | 'molluscs';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Unit = 'g' | 'ml' | 'ks' | 'lžíce' | 'lžička';
export type ShoppingCategory = 'zelenina' | 'ovoce' | 'maso a ryby' | 'mléčné' | 'trvanlivé' | 'ostatní';

/** Surovina z katalogu. Sdílená všemi recepty, aby šlo stejné suroviny sčítat v nákupním seznamu. */
export interface Ingredient {
  id: string;
  name: string;
  category: ShoppingCategory;
  allergens: Allergen[];
}

export interface RecipeIngredient {
  ingredientId: string;
  amount: number; // pro Recipe.baseServings porcí
  unit: Unit;
}

/** Odkaz na krátké video (reels / TikTok), ze kterého recept pochází. Video se jen vkládá přes oficiální embed, nestahuje se. */
export interface VideoSource {
  platform: 'tiktok' | 'instagram' | 'youtube';
  url: string;
  creator: string; // @účet autora, vždy zobrazen u videa
}

export interface Recipe {
  id: string;
  title: string;
  video?: VideoSource;
  mealTypes: MealType[];
  diets: Diet[]; // stravování, kterým recept vyhovuje ('none' = vyhovuje všem)
  prepMinutes: number;
  difficulty: Difficulty;
  baseServings: number;
  kcalPerServing?: number;
  ingredients: RecipeIngredient[];
  steps: string[];
}

/** Výsledek swipu ve feedu. 'like' = recept se uloží a může se použít v jídelníčku. */
export interface SwipeDecision {
  recipeId: string;
  decision: 'like' | 'skip';
  timesPerWeek?: number; // jen u 'like': kolikrát recept zařadit do plánu
  at: string; // ISO datum a čas
}

export interface MealPlanEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  recipeId: string;
  servings: number;
  leftover?: boolean; // oběd ze včerejší večeře, nevaří se znovu
}

/** Výsledek sestavení jídelníčku. */
export interface MealPlan {
  createdAt: string;
  entries: MealPlanEntry[];
  emptySlots: { date: string; mealType: MealType }[]; // jídla, pro která nebyl vhodný recept
  unusedRecipeIds: string[]; // vybrané recepty, které se do plánu nevešly
}

export interface ShoppingItem {
  id: string;
  ingredientId?: string; // chybí u vlastní položky
  name: string;
  amount: number;
  unit: Unit;
  checked: boolean;
}

/** 2.1 Preference a omezení: určují, které recepty se objeví ve feedu. */
export interface Preferences {
  diet: Diet;
  allergens: Allergen[];
  excludedIngredients: string[]; // volný text, např. "houby"
  maxPrepMinutes: number | null; // null = bez limitu
  maxDifficulty: Difficulty;
}

/** 2.2 Parametry pro sestavení jídelníčku. */
export interface PlanSettings {
  servings: number;
  mealTypes: MealType[];
  days: number; // 1–7
  startDay: number; // 0 = pondělí … 6 = neděle
  maxRepeatsPerWeek: number; // kolikrát smí být stejný recept v týdnu
  leftovers: boolean; // večeře navařit dvojnásob a sníst další den k obědu
  dailyKcal: number | null; // null = bez cíle
}

export interface UserSettings {
  preferences: Preferences;
  plan: PlanSettings;
}
