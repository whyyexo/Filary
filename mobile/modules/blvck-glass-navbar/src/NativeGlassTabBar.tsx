import { requireNativeViewManager } from 'expo-modules-core';
import { type StyleProp, type ViewStyle } from 'react-native';

import { isExpoNativeViewAvailable } from './native-view-availability';

export type NativeGlassTabItem = {
  id: string;
  label: string;
  symbol: string;
};

export type NativeGlassTabBarProps = {
  style?: StyleProp<ViewStyle>;
  tabs: NativeGlassTabItem[];
  selectedIndex: number;
  isDark?: boolean;
  compact?: boolean;
  onSelect?: (event: { nativeEvent: { index: number; id: string } }) => void;
};

const MODULE_NAME = 'BlvckGlassNavbar';
const VIEW_NAME = 'GlassTabBar';

function loadNativeTabBar() {
  if (!isExpoNativeViewAvailable(MODULE_NAME, VIEW_NAME)) return null;

  try {
    return requireNativeViewManager<NativeGlassTabBarProps>(MODULE_NAME, VIEW_NAME);
  } catch {
    return null;
  }
}

const NativeView = loadNativeTabBar();

export function isNativeGlassTabBarAvailable() {
  return NativeView != null;
}

export function NativeGlassTabBar(props: NativeGlassTabBarProps) {
  if (!NativeView) return null;
  return <NativeView {...props} />;
}
