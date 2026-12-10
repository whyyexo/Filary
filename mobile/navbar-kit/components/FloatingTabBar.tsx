import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullWindowOverlay } from 'react-native-screens';
import {
  isNativeGlassTabBarAvailable,
  NativeGlassTabBar,
  type NativeGlassTabItem,
} from 'blvck-glass-navbar';

import { defaultNavbarLabels, type NavbarLabels } from '../lib/labels';
import { useNavbarTheme } from '../lib/theme';
import { FloatingTabBarFallback } from './FloatingTabBarFallback';

export const FLOATING_TAB_BAR_HEIGHT = 62;
export const FLOATING_TAB_BAR_MARGIN = 20;

export type FloatingTabBarOptions = {
  labels?: NavbarLabels;
};

const TAB_ORDER = ['index', 'clients', 'projects', 'stats', 'more'] as const;

const TAB_SYMBOLS: Record<(typeof TAB_ORDER)[number], string> = {
  index: 'house.fill',
  clients: 'person.2.fill',
  projects: 'briefcase.fill',
  stats: 'chart.bar.fill',
  more: 'ellipsis',
};

function Overlay({ children }: { children: React.ReactNode }) {
  if (Platform.OS === 'ios') {
    return (
      <FullWindowOverlay>
        <View style={styles.overlayRoot} pointerEvents="box-none">
          {children}
        </View>
      </FullWindowOverlay>
    );
  }
  return <>{children}</>;
}

function NativeFloatingTabBar({
  state,
  emitter,
  navigateToTab,
  labels: labelsProp,
}: BottomTabBarProps & FloatingTabBarOptions) {
  const labels = labelsProp ?? defaultNavbarLabels;
  const { isDark } = useNavbarTheme();
  const insets = useSafeAreaInsets();
  const dockPad = Math.max(insets.bottom - 4, 8);

  const tabs: NativeGlassTabItem[] = useMemo(
    () => [
      { id: 'index', label: labels.tabs.home, symbol: TAB_SYMBOLS.index },
      { id: 'clients', label: labels.tabs.clients, symbol: TAB_SYMBOLS.clients },
      { id: 'projects', label: labels.tabs.projects, symbol: TAB_SYMBOLS.projects },
      { id: 'stats', label: labels.tabs.stats, symbol: TAB_SYMBOLS.stats },
      { id: 'more', label: labels.tabs.more, symbol: TAB_SYMBOLS.more },
    ],
    [labels]
  );

  const selectedIndex = Math.max(
    0,
    TAB_ORDER.findIndex((name) => state.routes[state.index]?.name === name)
  );

  return (
    <Overlay>
      <View pointerEvents="box-none" style={[styles.nativeWrap, { paddingBottom: dockPad }]}>
        <NativeGlassTabBar
          style={styles.nativeBar}
          tabs={tabs}
          selectedIndex={selectedIndex}
          isDark={isDark}
          compact={false}
          onSelect={(e) => {
            const routeName = e.nativeEvent.id;
            const route = state.routes.find((r) => r.name === routeName);
            if (!route) return;
            const focused = state.routes[state.index]?.key === route.key;
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          }}
        />
      </View>
    </Overlay>
  );
}

export function FloatingTabBar(
  props: BottomTabBarProps & FloatingTabBarOptions
) {
  if (isNativeGlassTabBarAvailable()) {
    return <NativeFloatingTabBar {...props} />;
  }
  return <FloatingTabBarFallback {...props} />;
}

export { defaultNavbarLabels };

const styles = StyleSheet.create({
  overlayRoot: { flex: 1 },
  nativeWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  nativeBar: {
    width: '100%',
    height: FLOATING_TAB_BAR_HEIGHT,
  },
});
