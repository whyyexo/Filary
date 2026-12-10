import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/theme';

type KivoPillButtonVariant = 'primary' | 'secondary';

type KivoPillButtonProps = {
  label?: string;
  variant?: KivoPillButtonVariant;
  onPress?: () => void;
  accessibilityLabel: string;
  icon?: ReactNode;
  iconRight?: ReactNode;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
  disabled?: boolean;
};

export function KivoPillButton({
  label,
  variant = 'secondary',
  onPress,
  accessibilityLabel,
  icon,
  iconRight,
  style,
  compact = false,
  disabled = false,
}: KivoPillButtonProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isPrimary = variant === 'primary';

  const handlePress = () => {
    if (disabled || !onPress) return;
    void Haptics.selectionAsync();
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.regular,
        isPrimary ? styles.primary : styles.secondary,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon ? <View style={styles.iconSlot}>{icon}</View> : null}
      {label ? (
        <Text style={[styles.label, isPrimary ? styles.labelPrimary : styles.labelSecondary]}>
          {label}
        </Text>
      ) : null}
      {iconRight ? <View style={styles.iconSlot}>{iconRight}</View> : null}
    </Pressable>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 9,
      gap: 6,
    },
    regular: {
      height: 44,
      paddingHorizontal: kivoSpacing.lg,
    },
    compact: {
      height: 36,
      paddingHorizontal: kivoSpacing.md,
    },
    primary: {
      backgroundColor: colors.buttonPrimary,
      boxShadow: '0px 4px 0px #3A3A3A',
    },
    secondary: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.border,
      boxShadow: '0px 4px 0px #D9D6D0',
    },
    pressed: {
      transform: [{ translateY: 4 }],
      boxShadow: '0px 0px 0px transparent',
    },
    disabled: {
      opacity: 0.45,
    },
    label: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 14,
      letterSpacing: -0.1,
      includeFontPadding: false,
    },
    labelPrimary: {
      color: colors.buttonPrimaryText,
    },
    labelSecondary: {
      color: colors.text,
    },
    iconSlot: {
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
