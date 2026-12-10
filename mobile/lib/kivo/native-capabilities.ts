import { Platform } from 'react-native';
import {
  isNativeGlassFilterMenuAvailable,
  isNativeGlassNumericAmountAvailable,
  isNativeGlassSimpleMenuAvailable,
} from 'blvck-glass-navbar';
import {
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';

export type NativeCapabilities = {
  platform: string;
  liquidGlass: boolean;
  glassEffectApi: boolean;
  nativeNumericAmount: boolean;
  nativePeriodMenu: boolean;
  nativeFilterMenu: boolean;
};

export function getNativeCapabilities(): NativeCapabilities {
  const liquidGlass =
    Platform.OS === 'ios' &&
    (() => {
      try {
        return isLiquidGlassAvailable();
      } catch {
        return false;
      }
    })();

  const glassEffectApi =
    Platform.OS === 'ios' &&
    (() => {
      try {
        return isGlassEffectAPIAvailable();
      } catch {
        return false;
      }
    })();

  return {
    platform: Platform.OS,
    liquidGlass,
    glassEffectApi,
    nativeNumericAmount: isNativeGlassNumericAmountAvailable(),
    nativePeriodMenu: isNativeGlassSimpleMenuAvailable(),
    nativeFilterMenu: isNativeGlassFilterMenuAvailable(),
  };
}

export function logNativeCapabilities() {
  const caps = getNativeCapabilities();
  console.log('[Filary native]', caps);
  return caps;
}
