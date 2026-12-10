import { requireNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

declare namespace globalThis {
  // eslint-disable-next-line no-var
  var expo:
    | undefined
    | {
        getViewConfig(
          moduleName: string,
          viewName?: string
        ): {
          validAttributes: Record<string, unknown>;
          directEventTypes: Record<string, { registrationName: string }>;
        } | null;
      };
}

export function isExpoNativeViewAvailable(moduleName: string, viewName?: string) {
  if (Platform.OS !== 'ios') return false;

  try {
    requireNativeModule(moduleName);
  } catch {
    return false;
  }

  try {
    return globalThis.expo?.getViewConfig(moduleName, viewName) != null;
  } catch {
    return false;
  }
}
