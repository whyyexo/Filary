import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/tokens';

type HomeSectionProps = {
  title: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
};

export function HomeSection({ title, headerAction, children }: HomeSectionProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{title}</Text>
        {headerAction}
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    wrap: {
      marginTop: kivoSpacing.xl,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: kivoSpacing.md,
      marginBottom: kivoSpacing.md,
    },
    title: {
      flex: 1,
      fontFamily: 'Sohne-Kraftig',
      fontSize: 22,
      color: colors.text,
      letterSpacing: -0.5,
      includeFontPadding: false,
    },
    body: {
      gap: kivoSpacing.sm,
    },
  });
}
