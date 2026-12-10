import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { useKivoTheme } from '@/lib/kivo/kivo-theme';
import {
  KIVO_LOGO_ASPECT,
  kivoLogoDarkSource,
  kivoLogoLightSource,
} from '@/lib/kivo/logo-assets';

type KivoLogoProps = {
  height?: number;
  style?: StyleProp<ImageStyle>;
  /** Force un asset précis (ex. overlay toujours sur fond clair). */
  variant?: 'light' | 'dark';
};

export function KivoLogo({ height = 22, style, variant }: KivoLogoProps) {
  const { isDark } = useKivoTheme();
  const useDarkAsset = variant === 'dark' || (variant !== 'light' && isDark);
  const source = useDarkAsset ? kivoLogoDarkSource : kivoLogoLightSource;

  return (
    <Image
      source={source}
      accessibilityLabel="Filary"
      style={[{ height, width: height * KIVO_LOGO_ASPECT }, style]}
      resizeMode="contain"
    />
  );
}
