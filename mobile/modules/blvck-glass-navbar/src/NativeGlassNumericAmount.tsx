import { requireNativeViewManager } from 'expo-modules-core';
import { type StyleProp, type ViewStyle } from 'react-native';

import { isExpoNativeViewAvailable } from './native-view-availability';

export type NativeGlassNumericAmountProps = {
  style?: StyleProp<ViewStyle>;
  currencyCode: string;
  currencySymbol: string;
  symbolPosition: 'prefix' | 'suffix';
  amount: number;
  localeIdentifier: string;
  replayToken?: number;
};

const MODULE_NAME = 'BlvckGlassNavbar';
const VIEW_NAME = 'GlassNumericAmount';

function loadNativeNumericAmountView() {
  if (!isExpoNativeViewAvailable(MODULE_NAME, VIEW_NAME)) return null;

  try {
    return requireNativeViewManager<NativeGlassNumericAmountProps>(MODULE_NAME, VIEW_NAME);
  } catch {
    return null;
  }
}

const NativeView = loadNativeNumericAmountView();

export function isNativeGlassNumericAmountAvailable() {
  return NativeView != null;
}

export function NativeGlassNumericAmount(props: NativeGlassNumericAmountProps) {
  if (!NativeView) return null;
  return <NativeView {...props} />;
}
