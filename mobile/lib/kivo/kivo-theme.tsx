import {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import {
  kivoLightSemantic,
  type KivoSemanticColors,
} from './semantic-colors';

export type AppearanceMode = 'light' | 'dark';

type KivoThemeContextValue = {
  appearance: AppearanceMode;
  isDark: boolean;
  colors: KivoSemanticColors;
  setAppearance: (mode: AppearanceMode) => void;
  toggleAppearance: () => void;
};

const KivoThemeContext = createContext<KivoThemeContextValue | null>(null);

export function KivoThemeProvider({ children }: PropsWithChildren) {
  // Filary's mobile workspace uses the landing's paper appearance.
  const value: KivoThemeContextValue = {
    appearance: 'light',
    isDark: false,
    colors: kivoLightSemantic,
    setAppearance: () => {},
    toggleAppearance: () => {},
  };

  return <KivoThemeContext.Provider value={value}>{children}</KivoThemeContext.Provider>;
}

export function useKivoTheme() {
  const ctx = useContext(KivoThemeContext);
  if (!ctx) {
    throw new Error('useKivoTheme must be used within KivoThemeProvider');
  }
  return ctx;
}

export function useKivoColors() {
  return useKivoTheme().colors;
}
