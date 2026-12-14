import { Tabs } from 'expo-router/tabs';
import { StatusBar } from 'expo-status-bar';
import { Text, type ColorValue } from 'react-native';
import { C } from '../ui';

function TabIcon({ glyph, color }: { glyph: string; color: ColorValue }) {
  return <Text style={{ color, fontSize: 18 }}>{glyph}</Text>;
}

export default function Layout() {
  return (
    <>
      <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.accent, tabBarInactiveTintColor: C.muted, tabBarStyle: { backgroundColor: C.card } }}>
        <Tabs.Screen name="index" options={{ title: 'Recepty', tabBarIcon: ({ color }) => <TabIcon glyph="♥" color={color} /> }} />
        <Tabs.Screen name="vyber" options={{ title: 'Výběr', tabBarIcon: ({ color }) => <TabIcon glyph="≡" color={color} /> }} />
        <Tabs.Screen name="jidelnicek" options={{ title: 'Jídelníček', tabBarIcon: ({ color }) => <TabIcon glyph="▦" color={color} /> }} />
        <Tabs.Screen name="nastaveni" options={{ title: 'Nastavení', tabBarIcon: ({ color }) => <TabIcon glyph="⚙" color={color} /> }} />
      </Tabs>
      <StatusBar style="dark" />
    </>
  );
}
