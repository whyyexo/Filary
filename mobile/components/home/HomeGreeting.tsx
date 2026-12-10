import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { KivoLogo } from '@/components/KivoLogo';
import { useI18n } from '@/lib/i18n';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoUser } from '@/lib/kivo/user';
import { kivoSpacing } from '@/lib/kivo/tokens';

export function HomeGreeting() {
  const { greeting } = useI18n();
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.wrap}>
      <View style={{ height: 52, justifyContent: 'center', marginBottom: 24 }}><KivoLogo height={24} /></View>
      <Text style={styles.greeting}>{greeting}</Text>
      <Text style={styles.name}>{kivoUser.displayName}</Text>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    wrap: {
      marginBottom: kivoSpacing.lg,
    },
    greeting: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      color: colors.textSecondary,
      letterSpacing: -0.1,
    },
    name: {
      marginTop: 2,
      fontFamily: 'Sohne-Leicht',
      fontSize: 36,
      letterSpacing: -1.08,
      color: colors.text,
      includeFontPadding: false,
    },
  });
}
