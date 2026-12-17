import { DefaultTheme, ThemeProvider } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { StatusBar } from 'expo-status-bar';
import { Text, View, type ColorValue } from 'react-native';
import { C } from '../ui';

function TabIcon({ glyph, color }: { glyph: string; color: ColorValue }) {
  return <Text style={{ color, fontSize: 18 }}>{glyph}</Text>;
}

// Aplikace je vždy světlá a na širokém monitoru zůstane ve sloupci velikosti telefonu
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: C.bg, card: C.card } };

export default function Layout() {
  return (
    <ThemeProvider value={theme}>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
          <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.accent, tabBarInactiveTintColor: C.muted, tabBarStyle: { backgroundColor: C.card } }}>
            <Tabs.Screen name="index" options={{ title: 'Recepty', tabBarIcon: ({ color }) => <TabIcon glyph="♥" color={color} /> }} />
            <Tabs.Screen name="vyber" options={{ title: 'Výběr', tabBarIcon: ({ color }) => <TabIcon glyph="≡" color={color} /> }} />
            <Tabs.Screen name="jidelnicek" options={{ title: 'Jídelníček', tabBarIcon: ({ color }) => <TabIcon glyph="▦" color={color} /> }} />
            <Tabs.Screen name="nastaveni" options={{ title: 'Nastavení', tabBarIcon: ({ color }) => <TabIcon glyph="⚙" color={color} /> }} />
          </Tabs>
        </View>
      </View>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}
