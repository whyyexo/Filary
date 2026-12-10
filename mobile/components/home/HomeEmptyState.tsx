import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/tokens';

type HomeEmptyStateProps = {
  icon: ReactNode;
  title: string;
  subtitle: string;
};

export function HomeEmptyState({ icon, title, subtitle }: HomeEmptyStateProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      {icon}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    container: {
      alignItems: 'center',
      paddingVertical: kivoSpacing.xl,
      paddingHorizontal: kivoSpacing.lg,
      gap: kivoSpacing.sm,
    },
    title: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textMuted,
      textAlign: 'center',
    },
    subtitle: {
      fontFamily: 'Sohne-Buch',
      fontSize: 12,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 17,
      maxWidth: 260,
    },
  });
}
