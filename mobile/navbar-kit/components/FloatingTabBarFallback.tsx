import type { BottomTabBarProps } from 'expo-router/js-tabs';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullWindowOverlay } from 'react-native-screens';

import { useChrome } from '../lib/chrome';
import { defaultNavbarLabels } from '../lib/labels';
import { useNavbarColors, useNavbarTheme } from '../lib/theme';
import { ClientsIcon } from './icons/ClientsIcon';
import { ProfileIcon } from './icons/ProfileIcon';
import { TabStaticIcon } from './icons/TabStaticIcon';
import { LiquidGlass } from './LiquidGlass';
import type { FloatingTabBarOptions } from './FloatingTabBar';

/** Fallback JS — utilisé seulement si le module Swift n’est pas linké (Expo Go). */
export const FLOATING_TAB_BAR_HEIGHT = 58;
export const FLOATING_TAB_BAR_MARGIN = 16;
const BAR_PAD = 6;
const ICON_SIZE = 24;
const BUBBLE_H = 44;
const BUBBLE_V_PAD = (FLOATING_TAB_BAR_HEIGHT - BUBBLE_H) / 2;

const HIDE_TIMING = {
  duration: 280,
  easing: Easing.out(Easing.cubic),
} as const;

const BUBBLE_SPRING = { damping: 22, stiffness: 280, mass: 0.65 } as const;

const TAB_NAMES = ['index', 'clients', 'projects', 'stats', 'more'] as const;

const TAB_ICONS: Record<string, number> = {
  index: require('../assets/icons/tab/home.png'),
  projects: require('../assets/icons/tab/briefcase.png'),
  stats: require('../assets/icons/tab/inbox.png'),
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

export function FloatingTabBarFallback({
  state,
  descriptors,
  emitter,
  navigateToTab,
  labels: labelsProp,
}: BottomTabBarProps & FloatingTabBarOptions) {
  const labels = labelsProp ?? defaultNavbarLabels;
  const colors = useNavbarColors();
  const { isDark } = useNavbarTheme();
  const { tabBarHidden } = useChrome();
  const safeInsets = useSafeAreaInsets();

  const hideProgress = useSharedValue(0);
  const bubbleX = useSharedValue(0);
  const bubbleW = useSharedValue(0);
  const [rowWidth, setRowWidth] = useState(0);

  const LABELS: Record<string, string> = {
    index: labels.tabs.home,
    clients: labels.tabs.clients,
    projects: labels.tabs.projects,
    stats: labels.tabs.stats,
    more: labels.tabs.more,
  };

  const barShouldHide = tabBarHidden;
  const dockPad = Math.max(safeInsets.bottom - 4, 8);

  const activeIndex = Math.max(
    0,
    TAB_NAMES.findIndex((name) => state.routes[state.index]?.name === name)
  );
  const tabCount = TAB_NAMES.length;

  useEffect(() => {
    hideProgress.value = withTiming(barShouldHide ? 1 : 0, HIDE_TIMING);
  }, [barShouldHide, hideProgress]);

  useEffect(() => {
    if (rowWidth <= 0) return;
    const innerW = Math.max(rowWidth - BAR_PAD * 2, 0);
    const slot = innerW / tabCount;
    const width = Math.min(Math.max(slot - 4, 52), 70);
    const x = BAR_PAD + activeIndex * slot + (slot - width) / 2;
    bubbleX.value = withSpring(x, BUBBLE_SPRING);
    bubbleW.value = withSpring(width, BUBBLE_SPRING);
  }, [activeIndex, rowWidth, tabCount, bubbleX, bubbleW]);

  const hideStyle = useAnimatedStyle(() => ({
    opacity: interpolate(hideProgress.value, [0, 1], [1, 0]),
    transform: [
      { translateY: interpolate(hideProgress.value, [0, 1], [0, 160]) },
    ],
  }));

  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: bubbleX.value }],
    width: Math.max(bubbleW.value, 1),
  }));

  const navigateToRoute = (
    route: (typeof state.routes)[number],
    focused: boolean
  ) => {
    const event = emitter.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });
    if (!focused && !event.defaultPrevented) {
      void Haptics.selectionAsync();
      navigateToTab(route.key);
    }
  };

  const renderTab = (routeName: string) => {
    const route = state.routes.find((r) => r.name === routeName);
    if (!route) return null;

    const focused = state.routes[state.index]?.key === route.key;
    const { options } = descriptors[route.key];
    const label = LABELS[route.name] ?? options.title ?? route.name;
    const color = focused ? colors.tabBarIcon : colors.tabBarIconMuted;
    const iconSource = TAB_ICONS[route.name];

    return (
      <Pressable
        key={route.key}
        accessibilityRole="button"
        accessibilityState={focused ? { selected: true } : {}}
        onPress={() => navigateToRoute(route, focused)}
        style={styles.tab}
      >
        <View style={[styles.tabIconBox, { opacity: focused ? 1 : 0.45 }]}>
          {route.name === 'clients' ? (
            <ClientsIcon size={ICON_SIZE} color={color} />
          ) : route.name === 'more' ? (
            <ProfileIcon size={ICON_SIZE} color={color} />
          ) : iconSource != null ? (
            <TabStaticIcon
              source={iconSource}
              size={ICON_SIZE}
              color={color}
              muted={!focused}
            />
          ) : null}
        </View>
        <Text style={[styles.label, { color }, focused && styles.labelActive]} numberOfLines={1}>
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <Overlay>
      <Animated.View
        pointerEvents={barShouldHide ? 'none' : 'box-none'}
        style={[styles.wrap, { paddingBottom: dockPad }, hideStyle]}
      >
        <View style={styles.pillShell}>
          <LiquidGlass glassEffectStyle="regular" isInteractive style={styles.navPill}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.bubbleWrap,
                { top: BUBBLE_V_PAD },
                bubbleStyle,
                { backgroundColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(10,10,10,0.08)' },
              ]}
            />
            <View
              style={styles.tabsRow}
              onLayout={(e: LayoutChangeEvent) => setRowWidth(e.nativeEvent.layout.width)}
            >
              {TAB_NAMES.map((name) => renderTab(name))}
            </View>
          </LiquidGlass>
        </View>
      </Animated.View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  overlayRoot: { flex: 1 },
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    paddingHorizontal: FLOATING_TAB_BAR_MARGIN,
  },
  pillShell: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    borderRadius: 999,
    overflow: 'hidden',
  },
  navPill: {
    width: '100%',
    height: FLOATING_TAB_BAR_HEIGHT,
    borderRadius: 999,
    overflow: 'hidden',
  },
  tabsRow: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: BAR_PAD,
    zIndex: 2,
  },
  bubbleWrap: {
    position: 'absolute',
    left: 0,
    height: BUBBLE_H,
    borderRadius: BUBBLE_H / 2,
    zIndex: 1,
  },
  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabIconBox: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: 'Sohne-Buch',
    fontSize: 9,
    fontWeight: '500',
  },
  labelActive: {
    fontFamily: 'Sohne-Kraftig',
    fontWeight: '700',
  },
});
