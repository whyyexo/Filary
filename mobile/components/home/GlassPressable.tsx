import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { KivoPressable } from '@/components/KivoPressable';
import { useHomeGlass } from '@/lib/kivo/use-home-glass';

type GlassPressableProps = {
  onPress: () => void;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function GlassPressable({
  onPress,
  accessibilityLabel,
  style,
  innerStyle,
  children,
}: GlassPressableProps) {
  const glass = useHomeGlass();

  return (
    <View style={[styles.shell, glass.homeButtonSurface, style]}>
      <KivoPressable
        lockScroll
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [
          styles.hitTarget,
          innerStyle,
          pressed && glass.homeButtonPressed,
        ]}
      >
        {children}
      </KivoPressable>
    </View>
  );
}

type GlassPressableShellProps = {
  shadowStyle?: StyleProp<ViewStyle>;
  onPress: () => void;
  accessibilityLabel: string;
  glassStyle?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function GlassPressableShell({
  shadowStyle,
  onPress,
  accessibilityLabel,
  glassStyle,
  innerStyle,
  children,
}: GlassPressableShellProps) {
  return (
    <View style={shadowStyle} collapsable={false}>
      <GlassPressable
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        style={glassStyle}
        innerStyle={innerStyle}
      >
        {children}
      </GlassPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    position: 'relative',
  },
  hitTarget: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
