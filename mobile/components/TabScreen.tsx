import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenShell } from '@/components/ScreenShell';
import { useKivoColors } from '@/lib/kivo/kivo-theme';

type TabScreenProps = {
  title: string;
  subtitle?: string;
};

export function TabScreen({ title, subtitle }: TabScreenProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <ScreenShell>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </ScreenShell>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    content: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    title: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 24,
      color: colors.text,
      marginBottom: 8,
      letterSpacing: -0.3,
    },
    subtitle: {
      fontFamily: 'Sohne-Buch',
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
  });
}
