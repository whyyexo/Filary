import {
  GlassContainer,
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
  type GlassColorScheme,
} from 'expo-glass-effect';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';

import { useNavbarTheme } from '../lib/theme';

export function canUseLiquidGlass() {
  try {
    return (
      Platform.OS === 'ios' &&
      isLiquidGlassAvailable() &&
      isGlassEffectAPIAvailable()
    );
  } catch {
    return false;
  }
}

type GlassStyleName = 'clear' | 'regular' | 'none';

type LiquidGlassProps = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  glassEffectStyle?:
    | GlassStyleName
    | {
        style: GlassStyleName;
        animate?: boolean;
        animationDuration?: number;
      };
  isInteractive?: boolean;
  tintColor?: string;
};

export function LiquidGlass({
  children,
  style,
  glassEffectStyle = 'regular',
  isInteractive = false,
  tintColor,
}: LiquidGlassProps) {
  const { isDark } = useNavbarTheme();
  const colorScheme: GlassColorScheme = isDark ? 'dark' : 'light';

  if (canUseLiquidGlass()) {
    return (
      <GlassView
        style={style}
        glassEffectStyle={glassEffectStyle}
        isInteractive={isInteractive}
        colorScheme={colorScheme}
        tintColor={tintColor}
      >
        {children}
      </GlassView>
    );
  }

  if (Platform.OS === 'ios') {
    return (
      <View style={style}>
        <BlurView
          intensity={80}
          tint={isDark ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'}
          style={StyleSheet.absoluteFill}
        />
        {tintColor ? (
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: tintColor }]}
          />
        ) : null}
        {children}
      </View>
    );
  }

  return (
    <View style={[style, tintColor ? { backgroundColor: tintColor } : null]}>
      {children}
    </View>
  );
}

type LiquidGlassClusterProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  spacing?: number;
};

export function LiquidGlassCluster({
  children,
  style,
  spacing = 12,
}: LiquidGlassClusterProps) {
  if (canUseLiquidGlass()) {
    return (
      <GlassContainer spacing={spacing} style={style}>
        {children}
      </GlassContainer>
    );
  }
  return <View style={style}>{children}</View>;
}
