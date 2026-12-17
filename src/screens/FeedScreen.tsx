import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Animated, Linking, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { INGREDIENTS, RECIPES } from '../data/catalog';
import { matchesPreferences } from '../data/filter';
import { loadSettings } from '../data/settings';
import { loadSwipes, saveSwipes } from '../data/store';
import type { Recipe, SwipeDecision, UserSettings } from '../data/types';
import { C, DIFFICULTY_LABELS, MEAL_LABELS, ui } from '../ui';

const SWIPE_DISTANCE = 120;

/** 2.1 Procházení a výběr receptů: karty se swipují jako na Tinderu. Doprava = do výběru, doleva = přeskočit. */
export default function FeedScreen() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [swipes, setSwipes] = useState<SwipeDecision[]>([]);
  const [pan] = useState(() => new Animated.ValueXY());

  // Při každém otevření karty načíst aktuální nastavení (mohlo se změnit v Nastavení)
  useFocusEffect(useCallback(() => {
    Promise.all([loadSettings(), loadSwipes()]).then(([s, w]) => { setSettings(s); setSwipes(w); });
  }, []));

  // ÚKOL 1.1: ve feedu se ukazují jen recepty, které odpovídají nastavení
  const queue = useMemo(
    () => (settings ? RECIPES.filter((r) => matchesPreferences(r, settings.preferences, INGREDIENTS) && !swipes.some((s) => s.recipeId === r.id)) : []),
    [settings, swipes],
  );
  const current = queue[0];
  const likedCount = swipes.filter((s) => s.decision === 'like').length;

  // Rozhodnutí se uloží hned (ne až po animaci), aby rychlé swipy za sebou nic neztratily
  const decide = useCallback((decision: SwipeDecision['decision']) => {
    if (!current) return;
    const next = [...swipes, { recipeId: current.id, decision, timesPerWeek: decision === 'like' ? 1 : undefined, at: new Date().toISOString() }];
    setSwipes(next);
    saveSwipes(next);
    pan.setValue({ x: 0, y: 0 });
  }, [current, swipes, pan]);

  const responder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10,
    onPanResponderMove: Animated.event([null, { dx: pan.x }], { useNativeDriver: false }),
    onPanResponderRelease: (_, g) => {
      if (g.dx > SWIPE_DISTANCE) decide('like');
      else if (g.dx < -SWIPE_DISTANCE) decide('skip');
      else Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
    },
  }), [decide, pan]);

  const resetSkipped = () => {
    const next = swipes.filter((s) => s.decision === 'like');
    setSwipes(next);
    saveSwipes(next);
  };

  if (!settings) return <ActivityIndicator style={{ flex: 1 }} color={C.accent} />;

  const rotate = pan.x.interpolate({ inputRange: [-300, 0, 300], outputRange: ['-12deg', '0deg', '12deg'] });
  const likeOpacity = pan.x.interpolate({ inputRange: [0, SWIPE_DISTANCE], outputRange: [0, 1], extrapolate: 'clamp' });
  const skipOpacity = pan.x.interpolate({ inputRange: [-SWIPE_DISTANCE, 0], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <View style={[ui.screen, s.wrap]}>
      <Text style={ui.title}>Recepty</Text>
      <Text style={ui.subtitle}>Doprava = chci, doleva = přeskočit · ve výběru: {likedCount}</Text>

      {current ? (
        <>
          <Animated.View
            {...responder.panHandlers}
            style={[s.card, { transform: [{ translateX: pan.x }, { rotate }] }]}
            accessibilityLabel={`Recept ${current.title}`}
          >
            <RecipeCard recipe={current} />
            <Animated.Text style={[s.stamp, s.stampLike, { opacity: likeOpacity }]}>CHCI</Animated.Text>
            <Animated.Text style={[s.stamp, s.stampSkip, { opacity: skipOpacity }]}>PŘESKOČIT</Animated.Text>
          </Animated.View>
          <View style={s.buttons}>
            <Pressable style={[s.round, s.skip]} onPress={() => decide('skip')} accessibilityRole="button" accessibilityLabel="Přeskočit recept">
              <Text style={[s.roundText, { color: C.warn }]}>✕</Text>
            </Pressable>
            <Pressable style={[s.round, s.like]} onPress={() => decide('like')} accessibilityRole="button" accessibilityLabel="Přidat recept do výběru">
              <Text style={[s.roundText, { color: '#FFFFFF' }]}>♥</Text>
            </Pressable>
          </View>
          <Text style={[ui.hint, { textAlign: 'center' }]}>Zbývá {queue.length} receptů podle tvého nastavení</Text>
        </>
      ) : (
        <View style={[ui.card, { marginTop: 24 }]}>
          <Text style={ui.label}>Prošel jsi všechny recepty</Text>
          <Text style={ui.hint}>Další recepty se ukážou, když uvolníš nastavení nebo projdeš přeskočené znovu.</Text>
          <Pressable onPress={resetSkipped} accessibilityRole="button"><Text style={ui.link}>Projít přeskočené znovu</Text></Pressable>
        </View>
      )}
    </View>
  );
}

function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <>
      <View style={s.video}>
        {recipe.video ? (
          <Pressable onPress={() => Linking.openURL(recipe.video!.url)} accessibilityRole="link">
            <Text style={s.videoText}>▶ Přehrát video · {recipe.video.creator}</Text>
          </Pressable>
        ) : (
          <Text style={s.videoText}>Video doplníme při kurátorství</Text>
        )}
      </View>
      <View style={s.body}>
        <Text style={s.meal}>{recipe.mealTypes.map((m) => MEAL_LABELS[m]).join(' · ').toUpperCase()}</Text>
        <Text style={s.title}>{recipe.title}</Text>
        <Text style={ui.hint}>
          {recipe.prepMinutes} min · {DIFFICULTY_LABELS[recipe.difficulty]}{recipe.kcalPerServing ? ` · ${recipe.kcalPerServing} kcal/porce` : ''}
        </Text>
        <Text style={s.ingredients} numberOfLines={3}>
          {recipe.ingredients.map((i) => INGREDIENTS[i.ingredientId]?.name).filter(Boolean).join(', ')}
        </Text>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingTop: 64, paddingBottom: 12, gap: 8, maxWidth: 520, width: '100%', alignSelf: 'center' },
  card: { flex: 1, maxHeight: 600, backgroundColor: C.card, borderRadius: 28, overflow: 'hidden', marginTop: 8, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, elevation: 3 },
  video: { flex: 1, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', padding: 16 },
  videoText: { color: '#E4EBD8', fontSize: 15, fontWeight: '600' },
  body: { padding: 20, gap: 6 },
  meal: { fontSize: 12, fontWeight: '700', color: C.warn, letterSpacing: 1 },
  title: { fontSize: 24, fontWeight: '700', color: C.text },
  ingredients: { fontSize: 14, color: C.text, marginTop: 4 },
  stamp: { position: 'absolute', top: 24, fontSize: 22, fontWeight: '800', paddingHorizontal: 12, paddingVertical: 4, borderWidth: 3, borderRadius: 10 },
  stampLike: { left: 20, color: '#FFFFFF', borderColor: '#FFFFFF' },
  stampSkip: { right: 20, color: '#FFFFFF', borderColor: '#FFFFFF' },
  buttons: { flexDirection: 'row', justifyContent: 'center', gap: 32, paddingVertical: 12 },
  round: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  skip: { backgroundColor: C.card, borderWidth: 2, borderColor: C.warn },
  like: { backgroundColor: C.accent },
  roundText: { fontSize: 26, fontWeight: '700' },
});
