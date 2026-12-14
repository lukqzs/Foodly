import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserSettings } from './types';

const KEY = 'foodly.settings.v1';

export const DEFAULT_SETTINGS: UserSettings = {
  preferences: { diet: 'none', allergens: [], excludedIngredients: [], maxPrepMinutes: 30, maxDifficulty: 'hard' },
  plan: { servings: 2, mealTypes: ['breakfast', 'lunch', 'dinner'], days: 7, startDay: 0, maxRepeatsPerWeek: 2, leftovers: false, dailyKcal: null },
};

/** Načte nastavení z telefonu. Chybějící klíče (např. po přidání nového nastavení v nové verzi) doplní výchozí hodnotou. */
export async function loadSettings(): Promise<UserSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const stored = JSON.parse(raw) as Partial<UserSettings>;
    return {
      preferences: { ...DEFAULT_SETTINGS.preferences, ...stored.preferences },
      plan: { ...DEFAULT_SETTINGS.plan, ...stored.plan },
    };
  } catch {
    return DEFAULT_SETTINGS; // poškozená data nesmí zablokovat aplikaci
  }
}

export function saveSettings(settings: UserSettings): Promise<void> {
  return AsyncStorage.setItem(KEY, JSON.stringify(settings));
}
