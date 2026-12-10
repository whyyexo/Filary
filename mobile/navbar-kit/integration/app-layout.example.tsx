import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ChromeProvider } from '../lib/chrome';
import { NavbarThemeProvider } from '../lib/theme';

/**
 * Enveloppe racine — ChromeProvider requis pour masquer la navbar (sheets, scan plein écran).
 */
export default function RootLayoutExample() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavbarThemeProvider isDark={false}>
        <ChromeProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
        </ChromeProvider>
      </NavbarThemeProvider>
    </GestureHandlerRootView>
  );
}
