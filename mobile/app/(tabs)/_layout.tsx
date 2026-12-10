import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useCallback } from 'react';

import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { FloatingTabBar } from '../../navbar-kit/components/FloatingTabBar';

function TabBar(props: BottomTabBarProps) {
  return <FloatingTabBar {...props} />;
}

export default function TabsLayout() {
  const colors = useKivoColors();
  const renderTabBar = useCallback((props: BottomTabBarProps) => {
    return <TabBar {...props} />;
  }, []);

  return (
    <Tabs
      tabBar={renderTabBar}
      safeAreaInsets={{ bottom: 0, top: 0, left: 0, right: 0 }}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 0,
          opacity: 0,
          overflow: 'hidden',
          borderTopWidth: 0,
          elevation: 0,
          backgroundColor: 'transparent',
        },
        tabBarItemStyle: { display: 'none' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="clients" options={{ title: 'Clients' }} />
      <Tabs.Screen name="projects" options={{ title: 'Work' }} />
      <Tabs.Screen name="stats" options={{ title: 'Stats' }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
    </Tabs>
  );
}
