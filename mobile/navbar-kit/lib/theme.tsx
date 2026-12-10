import { createContext, useContext, type PropsWithChildren } from 'react';

export type NavbarThemeColors = {
  tabBarIcon: string;
  tabBarIconMuted: string;
  background: string;
  pillBackground: string;
  pillBorder: string;
  actionIcon: string;
  menuBackground: string;
  menuBorder: string;
  menuLabel: string;
  menuTile: string;
  scrim: string;
};

export const navbarLightColors: NavbarThemeColors = {
  tabBarIcon: '#141414',
  tabBarIconMuted: '#6F6C66',
  background: '#F6F5F1',
  pillBackground: 'rgba(255, 255, 255, 0.55)',
  pillBorder: 'rgba(10, 10, 10, 0.06)',
  actionIcon: '#141414',
  menuBackground: 'rgba(255, 255, 255, 0.62)',
  menuBorder: 'rgba(10, 10, 10, 0.06)',
  menuLabel: '#141414',
  menuTile: 'rgba(10, 10, 10, 0.06)',
  scrim: 'rgba(10, 10, 10, 0.28)',
};

export const navbarDarkColors: NavbarThemeColors = {
  tabBarIcon: '#FFFFFF',
  tabBarIconMuted: '#8A94A6',
  background: '#0A0E14',
  pillBackground: 'rgba(22, 27, 34, 0.55)',
  pillBorder: 'rgba(255, 255, 255, 0.08)',
  actionIcon: '#FFFFFF',
  menuBackground: 'rgba(22, 27, 34, 0.62)',
  menuBorder: 'rgba(255, 255, 255, 0.08)',
  menuLabel: '#FFFFFF',
  menuTile: 'rgba(255, 255, 255, 0.08)',
  scrim: 'rgba(0, 0, 0, 0.55)',
};

type NavbarThemeContextValue = {
  colors: NavbarThemeColors;
  isDark: boolean;
};

const NavbarThemeContext = createContext<NavbarThemeContextValue>({
  colors: navbarLightColors,
  isDark: false,
});

export function NavbarThemeProvider({
  isDark = false,
  colors: colorsOverride,
  children,
}: PropsWithChildren<{ isDark?: boolean; colors?: NavbarThemeColors }>) {
  const colors = colorsOverride ?? (isDark ? navbarDarkColors : navbarLightColors);
  return (
    <NavbarThemeContext.Provider value={{ colors, isDark }}>
      {children}
    </NavbarThemeContext.Provider>
  );
}

export function useNavbarColors() {
  return useContext(NavbarThemeContext).colors;
}

export function useNavbarTheme() {
  return useContext(NavbarThemeContext);
}
