import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { INGREDIENTS, RECIPES } from '../data/catalog';
import { matchesPreferences } from '../data/filter';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../data/settings';
import type { Allergen, Diet, Difficulty, MealType, PlanSettings, Preferences, UserSettings } from '../data/types';
import { C, Card, MEAL_LABELS, Stepper, ui } from '../ui';

const DIETS: [Diet, string][] = [['none', 'Bez omezení'], ['vegetarian', 'Vegetariánské'], ['vegan', 'Veganské'], ['pescatarian', 'Pescetariánské']];
const ALLERGENS: [Allergen, string][] = [
  ['gluten', 'Lepek'], ['crustaceans', 'Korýši'], ['eggs', 'Vejce'], ['fish', 'Ryby'], ['peanuts', 'Arašídy'],
  ['soy', 'Sója'], ['milk', 'Mléko'], ['nuts', 'Ořechy'], ['celery', 'Celer'], ['mustard', 'Hořčice'],
  ['sesame', 'Sezam'], ['sulphites', 'Siřičitany'], ['lupin', 'Vlčí bob'], ['molluscs', 'Měkkýši'],
];
const PREP: [number | null, string][] = [[15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '60 min'], [null, 'Bez limitu']];
const DIFFICULTY: [Difficulty, string][] = [['easy', 'Snadné'], ['medium', 'Střední'], ['hard', 'Náročné']];
const MEALS = Object.entries(MEAL_LABELS) as [MealType, string][];
const WEEKDAYS = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export default function SettingsScreen() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [kcalText, setKcalText] = useState('');
  const [newExcluded, setNewExcluded] = useState('');
  const [status, setStatus] = useState<'clean' | 'dirty' | 'saved' | 'error'>('clean');

  useEffect(() => {
    loadSettings().then((s) => {
      setSettings(s);
      setKcalText(s.plan.dailyKcal?.toString() ?? '');
    });
  }, []);

  const matching = useMemo(
    () => (settings ? RECIPES.filter((r) => matchesPreferences(r, settings.preferences, INGREDIENTS)).length : 0),
    [settings],
  );

  if (!settings) return <ActivityIndicator style={{ flex: 1 }} color={C.accent} />;
  const { preferences: p, plan } = settings;

  const setPref = (patch: Partial<Preferences>) => { setSettings({ ...settings, preferences: { ...p, ...patch } }); setStatus('dirty'); };
  const setPlan = (patch: Partial<PlanSettings>) => { setSettings({ ...settings, plan: { ...plan, ...patch } }); setStatus('dirty'); };

  const addExcluded = () => {
    const v = newExcluded.trim();
    if (v && !p.excludedIngredients.some((x) => x.toLowerCase() === v.toLowerCase())) setPref({ excludedIngredients: [...p.excludedIngredients, v] });
    setNewExcluded('');
  };

  const kcal = kcalText.trim() === '' ? null : Number(kcalText);
  const kcalInvalid = kcal !== null && !(Number.isInteger(kcal) && kcal >= 800 && kcal <= 5000);
  const canSave = !kcalInvalid && plan.mealTypes.length > 0;

  const save = async () => {
    const next = { ...settings, plan: { ...plan, dailyKcal: kcal } };
    try {
      await saveSettings(next);
      setSettings(next);
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };

  return (
    <View style={ui.screen}>
      <ScrollView contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled">
        <Text style={ui.title}>Moje preference</Text>
        <Text style={ui.subtitle}>Jídelníček podle tvého dne</Text>

        <View style={s.match} accessibilityLiveRegion="polite">
          <Text style={s.matchNum}>{matching} z {RECIPES.length}</Text>
          <Text style={s.matchText}>receptů v katalogu odpovídá tvému nastavení{matching === 0 ? '. Zkus omezení uvolnit.' : '.'}</Text>
        </View>

        <Text style={ui.section}>Preference a omezení</Text>
        <Card label="Způsob stravování">
          <Chips options={DIETS} isOn={(d) => p.diet === d} onPress={(d) => setPref({ diet: d })} />
        </Card>
        <Card label="Alergeny" hint="Recepty s těmito alergeny se ti nezobrazí.">
          <Chips options={ALLERGENS} isOn={(a) => p.allergens.includes(a)} onPress={(a) => setPref({ allergens: toggle(p.allergens, a) })} />
        </Card>
        <Card label="Vyloučené suroviny">
          <View style={s.inputRow}>
            <TextInput
              style={[s.input, { flex: 1 }]} value={newExcluded} onChangeText={setNewExcluded} onSubmitEditing={addExcluded}
              placeholder="Např. houby nebo arašídy" placeholderTextColor={C.muted} returnKeyType="done" accessibilityLabel="Vyloučená surovina"
            />
            <Pressable style={s.addBtn} onPress={addExcluded} accessibilityRole="button"><Text style={s.addBtnText}>Přidat</Text></Pressable>
          </View>
          <View style={s.chips}>
            {p.excludedIngredients.map((x) => (
              <Pressable key={x} style={[s.chip, s.chipOn]} accessibilityRole="button" accessibilityLabel={`Odebrat ${x}`}
                onPress={() => setPref({ excludedIngredients: p.excludedIngredients.filter((y) => y !== x) })}>
                <Text style={[s.chipText, s.chipTextOn]}>{x}  ×</Text>
              </Pressable>
            ))}
          </View>
        </Card>
        <Card label="Maximální doba přípravy">
          <Chips options={PREP} isOn={(m) => p.maxPrepMinutes === m} onPress={(m) => setPref({ maxPrepMinutes: m })} />
        </Card>
        <Card label="Maximální obtížnost">
          <Chips options={DIFFICULTY} isOn={(d) => p.maxDifficulty === d} onPress={(d) => setPref({ maxDifficulty: d })} />
        </Card>

        <Text style={ui.section}>Parametry jídelníčku</Text>
        <Card label="Počet porcí" hint="Pro kolik lidí vaříš. Podle toho se přepočítá nákup.">
          <Stepper value={plan.servings} min={1} max={10} onChange={(v) => setPlan({ servings: v })} label="porce" />
        </Card>
        <Card label="Jídla, která plánovat">
          <Chips options={MEALS} isOn={(m) => plan.mealTypes.includes(m)} onPress={(m) => setPlan({ mealTypes: toggle(plan.mealTypes, m) })} />
          {plan.mealTypes.length === 0 && <Text style={ui.error}>Vyber alespoň jedno jídlo.</Text>}
        </Card>
        <Card label="Počet dní">
          <Stepper value={plan.days} min={1} max={7} onChange={(v) => setPlan({ days: v })} label="dní" />
        </Card>
        <Card label="Plán začíná">
          <Chips options={WEEKDAYS.map((d, i) => [i, d] as [number, string])} isOn={(i) => plan.startDay === i} onPress={(i) => setPlan({ startDay: i })} />
        </Card>
        <Card label="Stejný recept nejvýše" hint="Kolikrát za týden se smí jeden recept opakovat.">
          <Stepper value={plan.maxRepeatsPerWeek} min={1} max={3} onChange={(v) => setPlan({ maxRepeatsPerWeek: v })} label="× za týden" />
        </Card>
        <Card label="Vařit na dva dny">
          <View style={s.switchRow}>
            <Text style={s.hint}>Večeři navařit dvojnásob a sníst další den k obědu.</Text>
            <Switch value={plan.leftovers} onValueChange={(v) => setPlan({ leftovers: v })} trackColor={{ true: C.accent, false: C.soft }} accessibilityLabel="Vařit na dva dny" />
          </View>
        </Card>
        <Card label="Denní cíl kalorií" hint="Nech prázdné, pokud kalorie nesleduješ.">
          <TextInput
            style={s.input} value={kcalText} onChangeText={(t) => { setKcalText(t.replace(/\D/g, '')); setStatus('dirty'); }}
            keyboardType="number-pad" placeholder="Bez cíle, např. 2000" placeholderTextColor={C.muted} accessibilityLabel="Denní cíl kalorií"
          />
          {kcalInvalid && <Text style={ui.error}>Zadej číslo mezi 800 a 5000 kcal.</Text>}
        </Card>

        <Pressable
          style={[s.save, !canSave && { opacity: 0.4 }]} disabled={!canSave} onPress={save} accessibilityRole="button"
          accessibilityState={{ disabled: !canSave }}>
          <Text style={s.saveText}>{status === 'saved' ? 'Uloženo ✓' : 'Uložit preference'}</Text>
        </Pressable>
        {status === 'error' && <Text style={[ui.error, { textAlign: 'center' }]}>Uložení se nepovedlo. Zkus to znovu.</Text>}
        <Pressable onPress={() => { setSettings(DEFAULT_SETTINGS); setKcalText(''); setStatus('dirty'); }} accessibilityRole="button">
          <Text style={ui.link}>Obnovit výchozí nastavení</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function Chips<T>({ options, isOn, onPress }: { options: [T, string][]; isOn: (v: T) => boolean; onPress: (v: T) => void }) {
  return (
    <View style={s.chips}>
      {options.map(([value, label]) => {
        const on = isOn(value);
        return (
          <Pressable key={label} onPress={() => onPress(value)} style={[s.chip, on && s.chipOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
            <Text style={[s.chipText, on && s.chipTextOn]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  match: { backgroundColor: C.accent, borderRadius: 20, padding: 16 },
  matchNum: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  matchText: { color: '#E4EBD8', fontSize: 14, marginTop: 2 },
  hint: { fontSize: 13, color: C.muted, flexShrink: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: C.soft, justifyContent: 'center' },
  chipOn: { backgroundColor: C.accent },
  chipText: { color: C.text, fontSize: 14, fontWeight: '500' },
  chipTextOn: { color: '#FFFFFF' },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: { minHeight: 44, borderRadius: 14, backgroundColor: C.bg, paddingHorizontal: 14, fontSize: 15, color: C.text },
  addBtn: { minHeight: 44, paddingHorizontal: 16, borderRadius: 14, backgroundColor: C.accent, justifyContent: 'center' },
  addBtnText: { color: '#FFFFFF', fontWeight: '600' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  save: { marginTop: 12, minHeight: 52, borderRadius: 26, backgroundColor: C.warn, alignItems: 'center', justifyContent: 'center' },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
