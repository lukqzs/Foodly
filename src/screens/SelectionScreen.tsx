import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { INGREDIENTS, RECIPES } from '../data/catalog';
import { matchesPreferences } from '../data/filter';
import { buildPlan, planStartDate, selectionFromSwipes, slotsToCook } from '../data/planner';
import { loadSettings } from '../data/settings';
import { loadSwipes, savePlan, saveSwipes } from '../data/store';
import type { SwipeDecision, UserSettings } from '../data/types';
import { C, Card, MEAL_LABELS, PrimaryButton, Stepper, ui } from '../ui';

/** 2.2 Úprava výběru jídel před vytvořením plánu: kolikrát které jídlo, odebrání, pak sestavení plánu. */
export default function SelectionScreen() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [swipes, setSwipes] = useState<SwipeDecision[]>([]);
  const [autoFill, setAutoFill] = useState(true);
  const [error, setError] = useState(false);

  useFocusEffect(useCallback(() => {
    Promise.all([loadSettings(), loadSwipes()]).then(([s, w]) => { setSettings(s); setSwipes(w); });
  }, []));

  if (!settings) return <ActivityIndicator style={{ flex: 1 }} color={C.accent} />;
  const { plan } = settings;

  const update = (next: SwipeDecision[]) => { setSwipes(next); saveSwipes(next); };
  const setTimes = (recipeId: string, timesPerWeek: number) =>
    update(swipes.map((s) => (s.recipeId === recipeId ? { ...s, timesPerWeek } : s)));
  // Odebraný recept se ve feedu znovu neukáže, dokud uživatel neprojde přeskočené
  const remove = (recipeId: string) =>
    update(swipes.map((s) => (s.recipeId === recipeId ? { recipeId, decision: 'skip', at: new Date().toISOString() } : s)));

  const selection = selectionFromSwipes(swipes);
  const selectedMeals = selection.reduce((sum, s) => sum + s.timesPerWeek, 0);
  const needed = slotsToCook(settings);

  const create = async () => {
    const result = buildPlan(RECIPES, INGREDIENTS, settings, selection, planStartDate(new Date(), plan.startDay), autoFill,
      swipes.filter((s) => s.decision === 'skip').map((s) => s.recipeId));
    try {
      await savePlan(result);
      setError(false);
      router.navigate('/jidelnicek');
    } catch {
      setError(true);
    }
  };

  return (
    <View style={ui.screen}>
      <ScrollView contentContainerStyle={ui.content}>
        <Text style={ui.title}>Můj výběr</Text>
        <Text style={ui.subtitle}>Uprav jídla, než z nich vytvoříš jídelníček</Text>

        <View style={s.summary}>
          <Text style={s.summaryNum}>{selectedMeals} z {needed}</Text>
          <Text style={s.summaryText}>
            {selectedMeals >= needed
              ? 'jídel vybráno. Na celý plán to stačí.'
              : `jídel vybráno na ${plan.days} ${plan.days === 1 ? 'den' : plan.days < 5 ? 'dny' : 'dní'}. Přidej recepty ve feedu, nebo nech zbytek doplnit automaticky.`}
          </Text>
        </View>

        {selection.length === 0 && (
          <Card label="Zatím nic vybraného" hint="V záložce Recepty swipni doprava jídla, která chceš." />
        )}

        {selection.map(({ recipeId, timesPerWeek }) => {
          const recipe = RECIPES.find((r) => r.id === recipeId);
          if (!recipe) return null;
          const fitsPrefs = matchesPreferences(recipe, settings.preferences, INGREDIENTS);
          const fitsMeals = recipe.mealTypes.some((m) => plan.mealTypes.includes(m));
          return (
            <Card key={recipeId}>
              <View style={s.row}>
                <View style={{ flex: 1 }}>
                  <Text style={ui.label}>{recipe.title}</Text>
                  <Text style={ui.hint}>{recipe.mealTypes.map((m) => MEAL_LABELS[m]).join(', ')} · {recipe.prepMinutes} min</Text>
                </View>
                <Pressable onPress={() => remove(recipeId)} accessibilityRole="button" accessibilityLabel={`Odebrat ${recipe.title}`} style={s.remove}>
                  <Text style={s.removeText}>Odebrat</Text>
                </Pressable>
              </View>
              {!fitsPrefs && <Text style={ui.error}>Neodpovídá tvému nastavení, do plánu se nezařadí.</Text>}
              {fitsPrefs && !fitsMeals && <Text style={ui.error}>Hodí se jen na jídlo, které neplánuješ.</Text>}
              <Stepper value={Math.min(timesPerWeek, plan.maxRepeatsPerWeek)} min={1} max={plan.maxRepeatsPerWeek} onChange={(v) => setTimes(recipeId, v)} label="× za týden" />
            </Card>
          );
        })}

        <Card>
          <View style={s.row}>
            <Text style={[ui.hint, { flex: 1 }]}>Volná místa doplnit automaticky z receptů, které odpovídají nastavení</Text>
            <Switch value={autoFill} onValueChange={setAutoFill} trackColor={{ true: C.accent, false: C.soft }} accessibilityLabel="Doplnit automaticky" />
          </View>
        </Card>

        <PrimaryButton title="Vytvořit jídelníček" onPress={create} disabled={!autoFill && selection.length === 0} />
        {error && <Text style={[ui.error, { textAlign: 'center' }]}>Jídelníček se nepodařilo uložit. Zkus to znovu.</Text>}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  summary: { backgroundColor: C.accent, borderRadius: 20, padding: 16 },
  summaryNum: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  summaryText: { color: '#E4EBD8', fontSize: 14, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  remove: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  removeText: { color: C.warn, fontWeight: '600' },
});
