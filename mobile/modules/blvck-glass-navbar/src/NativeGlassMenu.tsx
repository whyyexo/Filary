import { requireNativeModule, requireNativeViewManager } from 'expo-modules-core';
import { Platform, type StyleProp, type ViewStyle } from 'react-native';

export type NativeGlassMenuProps = {
  style?: StyleProp<ViewStyle>;
  visible?: boolean;
  items?: string[];
  onItemPress?: (event: { nativeEvent: { index: number } }) => void;
};

const MODULE_NAME = 'BlvckGlassNavbar';

function loadNativeMenuView() {
  if (Platform.OS !== 'ios') return null;
  try {
    requireNativeModule(MODULE_NAME);
    return requireNativeViewManager<NativeGlassMenuProps>(MODULE_NAME);
  } catch {
    return null;
  }
}

const NativeView = loadNativeMenuView();

export function isNativeGlassMenuAvailable() {
  return NativeView != null;
}

export function NativeGlassMenu(props: NativeGlassMenuProps) {
  if (!NativeView) return null;
  return <NativeView {...props} />;
}
