import { useMemo } from 'react';
import { type ViewStyle } from 'react-native';

import { useKivoColors, useKivoTheme } from './kivo-theme';

export type HomeGlassSurfaces = {
  homeButtonSurface: ViewStyle;
  homeMenuSurface: ViewStyle;
  homeButtonPressed: ViewStyle;
  homeMenuRowHighlight: ViewStyle;
};

export function useHomeGlass(): HomeGlassSurfaces {
  const colors = useKivoColors();
  const { isDark } = useKivoTheme();

  return useMemo(
    () => ({
      homeButtonSurface: {
        backgroundColor: colors.surface,
        overflow: 'hidden' as const,
      },
      homeMenuSurface: {
        backgroundColor: colors.surface,
        overflow: 'hidden' as const,
      },
      homeButtonPressed: {
        opacity: 0.62,
      },
      homeMenuRowHighlight: {
        backgroundColor: isDark ? colors.hover : colors.pill,
      },
    }),
    [colors.hover, colors.pill, colors.surface, isDark]
  );
}

/** Press feedback sans hook — safe à importer partout. */
export const homeButtonPressed = { opacity: 0.62 } as const;
