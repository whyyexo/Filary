import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CurrencyFlagIcon } from '@/components/icons/CurrencyFlagIcon';
import { KivoColorMarker } from '@/components/ui/KivoColorMarker';
import { getCurrencyMarkerColor } from '@/lib/kivo/client-markers';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoRadii } from '@/lib/kivo/tokens';

type CurrencyBadgeProps = {
  code: string;
};

export function CurrencyBadge({ code }: CurrencyBadgeProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const markerColor = getCurrencyMarkerColor(code);

  return (
    <View style={styles.badge} accessibilityLabel={`Currency ${code}`}>
      <KivoColorMarker color={markerColor} size="sm" />
      <CurrencyFlagIcon currencyCode={code} width={16} height={11} />
      <Text style={styles.label}>{code}</Text>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    badge: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: kivoRadii.pill,
      backgroundColor: colors.pill,
    },
    label: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 11,
      letterSpacing: 0.35,
      color: colors.textSecondary,
      includeFontPadding: false,
    },
  });
}
