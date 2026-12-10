export const kivoFontAssets = {
  'Sohne-Extraleicht': require('../../assets/Font/TestSohne-Extraleicht-BF663d89cd3f5c5.otf'),
  'Sohne-Leicht': require('../../assets/Font/TestSohne-Leicht-BF663d89cd4952e.otf'),
  'Sohne-Buch': require('../../assets/Font/TestSohne-Buch-BF663d89cd32e6a.otf'),
  'Sohne-Kraftig': require('../../assets/Font/TestSohne-Kraftig-BF663d89cd37e26.otf'),
  'Sohne-Halbfett': require('../../assets/Font/TestSohne-Halbfett-BF663d89cd2d67b.otf'),
} as const;

export type KivoFontFamily = keyof typeof kivoFontAssets;
