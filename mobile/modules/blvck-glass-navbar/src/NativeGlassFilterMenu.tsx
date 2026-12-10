import { requireNativeViewManager } from 'expo-modules-core';
import { type StyleProp, type ViewStyle } from 'react-native';

import { isExpoNativeViewAvailable } from './native-view-availability';

export type NativeFilterSection = {
  label: string;
  options: { id: string; label: string }[];
  selectedId: string;
};

export type NativeGlassFilterMenuProps = {
  style?: StyleProp<ViewStyle>;
  visible?: boolean;
  sections?: NativeFilterSection[];
  viewAllLabel?: string;
  opensAbove?: boolean;
  onViewAll?: () => void;
  onSelect?: (event: { nativeEvent: { sectionIndex: number; optionId: string } }) => void;
};

const MODULE_NAME = 'BlvckGlassNavbar';
const VIEW_NAME = 'GlassFilterMenu';

function loadNativeFilterMenuView() {
  if (!isExpoNativeViewAvailable(MODULE_NAME, VIEW_NAME)) return null;

  try {
    return requireNativeViewManager<NativeGlassFilterMenuProps>(MODULE_NAME, VIEW_NAME);
  } catch {
    return null;
  }
}

const NativeView = loadNativeFilterMenuView();

export function isNativeGlassFilterMenuAvailable() {
  return NativeView != null;
}

export function NativeGlassFilterMenu(props: NativeGlassFilterMenuProps) {
  if (!NativeView) return null;
  return <NativeView {...props} />;
}
