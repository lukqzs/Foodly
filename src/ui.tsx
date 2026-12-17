import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Difficulty, MealType } from './data/types';

// Barvy z návrhu ve Figmě
export const C = { bg: '#F6F7F2', card: '#FFFFFF', text: '#172E26', muted: '#64766C', accent: '#225C46', soft: '#E4EBD8', warn: '#D87550' };

export const MEAL_LABELS: Record<MealType, string> = { breakfast: 'Snídaně', lunch: 'Oběd', dinner: 'Večeře', snack: 'Svačina' };
export const DIFFICULTY_LABELS: Record<Difficulty, string> = { easy: 'Snadné', medium: 'Střední', hard: 'Náročné' };

export function Card({ label, hint, children }: { label?: string; hint?: string; children?: ReactNode }) {
  return (
    <View style={ui.card}>
      {label && <Text style={ui.label}>{label}</Text>}
      {hint && <Text style={ui.hint}>{hint}</Text>}
      {children}
    </View>
  );
}

export function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (v: number) => void; label: string }) {
  return (
    <View style={ui.stepper}>
      <Pressable style={ui.stepBtn} disabled={value <= min} onPress={() => onChange(value - 1)} accessibilityRole="button" accessibilityLabel={`Méně, ${label}`}>
        <Text style={[ui.stepBtnText, value <= min && { opacity: 0.3 }]}>−</Text>
      </Pressable>
      <Text style={ui.stepValue}>{value} <Text style={ui.hint}>{label}</Text></Text>
      <Pressable style={ui.stepBtn} disabled={value >= max} onPress={() => onChange(value + 1)} accessibilityRole="button" accessibilityLabel={`Více, ${label}`}>
        <Text style={[ui.stepBtnText, value >= max && { opacity: 0.3 }]}>+</Text>
      </Pressable>
    </View>
  );
}

export function PrimaryButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable style={[ui.primary, disabled && { opacity: 0.4 }]} disabled={disabled} onPress={onPress} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }}>
      <Text style={ui.primaryText}>{title}</Text>
    </Pressable>
  );
}

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { padding: 20, paddingTop: 64, paddingBottom: 48, gap: 12, maxWidth: 960, width: '100%', alignSelf: 'center' },
  title: { fontSize: 28, fontWeight: '700', color: C.accent },
  subtitle: { fontSize: 15, color: C.muted, marginBottom: 4 },
  section: { fontSize: 13, fontWeight: '700', color: C.muted, letterSpacing: 1, textTransform: 'uppercase', marginTop: 12 },
  card: { backgroundColor: C.card, borderRadius: 20, padding: 16, gap: 10 },
  label: { fontSize: 16, fontWeight: '600', color: C.text },
  hint: { fontSize: 13, color: C.muted, flexShrink: 1 },
  error: { color: C.warn, fontSize: 13 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.bg, borderRadius: 14 },
  stepBtn: { width: 48, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { fontSize: 22, color: C.accent, fontWeight: '600' },
  stepValue: { fontSize: 17, fontWeight: '600', color: C.text },
  primary: { marginTop: 12, minHeight: 52, borderRadius: 26, backgroundColor: C.warn, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  primaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  link: { textAlign: 'center', color: C.muted, fontSize: 14, padding: 8, textDecorationLine: 'underline' },
});
