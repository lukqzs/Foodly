import { DefaultTheme, ThemeProvider } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { StatusBar } from 'expo-status-bar';
import { Platform, Text, useWindowDimensions, type ColorValue } from 'react-native';
import { C } from '../ui';

function TabIcon({ glyph, color }: { glyph: string; color: ColorValue }) {
  return <Text style={{ color, fontSize: 18 }}>{glyph}</Text>;
}

// Aplikace je vždy světlá
// Rozšíření Dark Reader by jinak aplikaci přebarvilo na tmavo
if (Platform.OS === 'web' && !document.querySelector('meta[name="darkreader-lock"]')) {
  document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'darkreader-lock' }));
}

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: C.accent, background: C.bg, card: C.card } };

export default function Layout() {
  // Na širokém displeji (tablet, web) je navigace vlevo místo dole
  const wide = useWindowDimensions().width >= 768;
  return (
    <ThemeProvider value={theme}>
      <Tabs screenOptions={{ headerShown: false, tabBarPosition: wide ? 'left' : 'bottom', tabBarActiveTintColor: C.accent, tabBarActiveBackgroundColor: C.soft, tabBarInactiveTintColor: C.muted, tabBarStyle: { backgroundColor: C.card } }}>
        <Tabs.Screen name="index" options={{ title: 'Recepty', tabBarIcon: ({ color }) => <TabIcon glyph="♥" color={color} /> }} />
        <Tabs.Screen name="vyber" options={{ title: 'Výběr', tabBarIcon: ({ color }) => <TabIcon glyph="≡" color={color} /> }} />
        <Tabs.Screen name="jidelnicek" options={{ title: 'Jídelníček', tabBarIcon: ({ color }) => <TabIcon glyph="▦" color={color} /> }} />
        <Tabs.Screen name="nastaveni" options={{ title: 'Nastavení', tabBarIcon: ({ color }) => <TabIcon glyph="⚙" color={color} /> }} />
      </Tabs>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}
