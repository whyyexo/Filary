import { Tabs } from 'expo-router';

import { FloatingTabBar } from '../components/FloatingTabBar';

/**
 * Branche la navbar flottante dans expo-router.
 * Copie/adapte ce fichier dans app/(tabs)/_layout.tsx
 */
export default function TabsLayoutExample() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: '#f7f7f8' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="clients" options={{ title: 'Clients' }} />
      <Tabs.Screen name="work" options={{ title: 'Work' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
