import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MealPlan, SwipeDecision } from './types';

const SWIPES = 'foodly.swipes.v1';
const PLAN = 'foodly.plan.v1';

async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback; // poškozená data nesmí zablokovat aplikaci
  }
}

export const loadSwipes = () => load<SwipeDecision[]>(SWIPES, []);
export const saveSwipes = (swipes: SwipeDecision[]) => AsyncStorage.setItem(SWIPES, JSON.stringify(swipes));
export const loadPlan = () => load<MealPlan | null>(PLAN, null);
export const savePlan = (plan: MealPlan) => AsyncStorage.setItem(PLAN, JSON.stringify(plan));
