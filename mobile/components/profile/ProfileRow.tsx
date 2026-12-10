import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/theme';

export type ProfileRowStatus = {
  label: string;
  color?: string;
};

type ProfileRowProps = {
  title: string;
  subtitle?: string;
  status?: ProfileRowStatus;
  onPress?: () => void;
  showDivider?: boolean;
  trailing?: ReactNode;
  destructive?: boolean;
};

export function ProfileRow({
  title,
  subtitle,
  status,
  onPress,
  showDivider = true,
  trailing,
  destructive = false,
}: ProfileRowProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const content = (
    <>
      <View style={styles.copy}>
        <Text style={[styles.title, destructive && styles.destructive]}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {status ? (
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: status.color ?? colors.accent }]} />
            <Text style={styles.statusLabel}>{status.label}</Text>
          </View>
        ) : null}
      </View>
      {trailing ?? (onPress ? <Text style={styles.chevron}>›</Text> : null)}
    </>
  );

  const row = onPress ? (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={styles.row}>{content}</View>
  );

  return (
    <>
      {row}
      {showDivider ? <View style={styles.divider} /> : null}
    </>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: kivoSpacing.md,
      paddingVertical: kivoSpacing.md,
      minHeight: 52,
    },
    rowPressed: {
      opacity: 0.65,
    },
    copy: {
      flex: 1,
      minWidth: 0,
      gap: 3,
    },
    title: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 16,
      color: colors.text,
      letterSpacing: -0.25,
    },
    subtitle: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
      letterSpacing: -0.1,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 2,
    },
    statusDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
    },
    statusLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textMuted,
    },
    chevron: {
      fontFamily: 'Sohne-Buch',
      fontSize: 22,
      color: colors.textMuted,
      marginTop: -1,
    },
    destructive: {
      color: colors.danger,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
  });
}
