import 'react-native-gesture-handler';
import 'react-native-reanimated';

import { Stack, usePathname } from 'expo-router';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';

import { FontProvider } from '@/components/FontProvider';
import { PrivacyOverlay } from '@/components/PrivacyOverlay';
import { DemoProvider } from '@/lib/kivo/demo';
import { KivoThemeProvider, useKivoTheme } from '@/lib/kivo/kivo-theme';
import { I18nProvider } from '@/lib/i18n';
import { ChromeProvider } from '../navbar-kit/lib/chrome';
import { NavbarThemeProvider } from '../navbar-kit/lib/theme';

function ThemedApp() {
  const { isDark, colors } = useKivoTheme();
  const pathname = usePathname();
  const inShots = pathname.startsWith('/shots');

  return (
    <NavbarThemeProvider isDark={isDark}>
      <ChromeProvider>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="workspace" options={{ presentation: 'formSheet', contentStyle: { backgroundColor: colors.background } }} />
            <Stack.Screen name="client/[id]" />
            <Stack.Screen name="work/[id]" />
            <Stack.Screen name="profile/business" />
            <Stack.Screen name="profile/preferences" />
            <Stack.Screen name="profile/storefront" />
            <Stack.Screen name="profile/share" options={{ presentation: 'modal' }} />
            <Stack.Screen
              name="profile/scan-preview"
              options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
            />
            <Stack.Screen name="shots" />
          </Stack>
          {inShots ? null : <PrivacyOverlay />}
        </View>
      </ChromeProvider>
    </NavbarThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <FontProvider>
        <View style={{ flex: 1 }}>
          <I18nProvider>
            <DemoProvider>
              <KivoThemeProvider>
                <ThemedApp />
              </KivoThemeProvider>
            </DemoProvider>
          </I18nProvider>
        </View>
      </FontProvider>
    </GestureHandlerRootView>
  );
}
