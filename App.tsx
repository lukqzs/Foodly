import { StatusBar } from 'expo-status-bar';
import SettingsScreen from './src/screens/SettingsScreen';

// Zatím jediná obrazovka: nastavení (cíl 2). Feed, jídelníček a nákup přijdou v dalších krocích.
export default function App() {
  return (
    <>
      <SettingsScreen />
      <StatusBar style="dark" />
    </>
  );
}
