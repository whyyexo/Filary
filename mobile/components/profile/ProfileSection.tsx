import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/theme';

type ProfileSectionProps = {
  title: string;
  children: React.ReactNode;
};

export function ProfileSection({ title, children }: ProfileSectionProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    wrap: {
      marginBottom: kivoSpacing.xl,
    },
    title: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textMuted,
      letterSpacing: 0.1,
      marginBottom: kivoSpacing.sm,
    },
    body: {
      gap: 0,
      backgroundColor: colors.surface,
      borderRadius: kivoRadii.md,
      paddingHorizontal: kivoSpacing.lg,
      overflow: 'hidden',
    },
  });
}
