import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RECIPES } from '../data/catalog';
import { dailyKcal, MEAL_ORDER } from '../data/planner';
import { loadSettings } from '../data/settings';
import { loadPlan } from '../data/store';
import type { MealPlan, UserSettings } from '../data/types';
import { C, Card, MEAL_LABELS, PrimaryButton, ui } from '../ui';

const formatDay = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' });

/** 1.2 Výsledný jídelníček pro vybrané dny. */
export default function PlanScreen() {
  const [plan, setPlan] = useState<MealPlan | null | undefined>(undefined);
  const [settings, setSettings] = useState<UserSettings | null>(null);

  useFocusEffect(useCallback(() => {
    Promise.all([loadPlan(), loadSettings()]).then(([p, s]) => { setPlan(p); setSettings(s); });
  }, []));

  if (plan === undefined || !settings) return <ActivityIndicator style={{ flex: 1 }} color={C.accent} />;

  if (!plan) {
    return (
      <View style={ui.screen}>
        <View style={ui.content}>
          <Text style={ui.title}>Tvůj jídelníček</Text>
          <Card label="Zatím nemáš jídelníček" hint="Vyber si recepty ve feedu a v záložce Výběr vytvoř plán." />
          <PrimaryButton title="Vybrat recepty" onPress={() => router.navigate('/')} />
        </View>
      </View>
    );
  }

  const days = [...new Set([...plan.entries.map((e) => e.date), ...plan.emptySlots.map((e) => e.date)])].sort();
  const kcal = dailyKcal(plan.entries, RECIPES);
  const target = settings.plan.dailyKcal;

  return (
    <View style={ui.screen}>
      <ScrollView contentContainerStyle={ui.content}>
        <Text style={ui.title}>Tvůj jídelníček</Text>
        <Text style={ui.subtitle}>{days.length > 0 ? `${formatDay(days[0])} – ${formatDay(days[days.length - 1])}` : ''}</Text>

        {plan.emptySlots.length > 0 && (
          <View style={s.warn}>
            <Text style={s.warnText}>
              {plan.emptySlots.length} jídel zůstalo prázdných. Vhodných receptů je málo: přidej recepty ve feedu, zapni automatické doplnění, nebo uvolni nastavení.
            </Text>
          </View>
        )}
        {plan.unusedRecipeIds.length > 0 && (
          <Text style={ui.hint}>
            Nevešlo se: {plan.unusedRecipeIds.map((id) => RECIPES.find((r) => r.id === id)?.title ?? id).join(', ')}
          </Text>
        )}

        <View style={s.days}>
        {days.map((date) => {
          const slots = MEAL_ORDER.filter((m) => plan.entries.some((e) => e.date === date && e.mealType === m) || plan.emptySlots.some((e) => e.date === date && e.mealType === m));
          return (
            <View key={date} style={s.day}>
            <Card label={formatDay(date)}>
              {slots.map((mealType) => {
                const entry = plan.entries.find((e) => e.date === date && e.mealType === mealType);
                const recipe = entry && RECIPES.find((r) => r.id === entry.recipeId);
                return (
                  <View key={mealType} style={s.meal}>
                    <Text style={s.mealType}>{MEAL_LABELS[mealType].toUpperCase()}</Text>
                    {recipe ? (
                      <>
                        <Text style={s.recipe}>{recipe.title}</Text>
                        <Text style={ui.hint}>
                          {entry!.leftover ? 'Zbytek ze včerejší večeře' : `${recipe.prepMinutes} min · ${entry!.servings} ${entry!.servings === 1 ? 'porce' : entry!.servings < 5 ? 'porce' : 'porcí'}`}
                          {recipe.kcalPerServing ? ` · ${recipe.kcalPerServing} kcal/porce` : ''}
                        </Text>
                      </>
                    ) : (
                      <Text style={[ui.hint, { color: C.warn }]}>Bez receptu</Text>
                    )}
                  </View>
                );
              })}
              <Text style={[ui.hint, target && kcal[date] > target ? { color: C.warn } : null]}>
                Celkem {kcal[date] ?? 0} kcal na osobu{target ? ` z ${target}` : ''} (orientačně)
              </Text>
            </Card>
            </View>
          );
        })}
        </View>

        <PrimaryButton title="Upravit výběr a vytvořit znovu" onPress={() => router.navigate('/vyber')} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  // Dny vedle sebe, když je displej dost široký
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  day: { flexGrow: 1, flexBasis: 300 },
  warn: { backgroundColor: '#FBE9E1', borderRadius: 16, padding: 14 },
  warnText: { color: C.text, fontSize: 14 },
  meal: { borderTopWidth: 1, borderTopColor: C.soft, paddingTop: 10, gap: 2 },
  mealType: { fontSize: 12, fontWeight: '700', color: C.warn, letterSpacing: 1 },
  recipe: { fontSize: 16, fontWeight: '600', color: C.text },
});
