import { requireNativeViewManager } from 'expo-modules-core';
import { type StyleProp, type ViewStyle } from 'react-native';

import { isExpoNativeViewAvailable } from './native-view-availability';

export type NativeSimpleOption = {
  id: string;
  label: string;
};

export type NativeGlassSimpleMenuProps = {
  style?: StyleProp<ViewStyle>;
  visible?: boolean;
  options?: NativeSimpleOption[];
  selectedId?: string;
  opensAbove?: boolean;
  onSelect?: (event: { nativeEvent: { optionId: string } }) => void;
};

const MODULE_NAME = 'BlvckGlassNavbar';
const VIEW_NAME = 'GlassSimpleMenu';

function loadNativeSimpleMenuView() {
  if (!isExpoNativeViewAvailable(MODULE_NAME, VIEW_NAME)) return null;

  try {
    return requireNativeViewManager<NativeGlassSimpleMenuProps>(MODULE_NAME, VIEW_NAME);
  } catch {
    return null;
  }
}

const NativeView = loadNativeSimpleMenuView();

export function isNativeGlassSimpleMenuAvailable() {
  return NativeView != null;
}

export function NativeGlassSimpleMenu(props: NativeGlassSimpleMenuProps) {
  if (!NativeView) return null;
  return <NativeView {...props} />;
}
