import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ClientsBlankIcon } from '@/components/icons/ClientsBlankIcon';
import { KivoPillButton } from '@/components/ui/KivoPillButton';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/tokens';

type ClientsEmptyStateProps = {
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction?: () => void;
};

export function ClientsEmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
}: ClientsEmptyStateProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.wrap}>
      <ClientsBlankIcon size={28} color={colors.textMuted} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {onAction ? (
        <KivoPillButton
          variant="primary"
          compact
          accessibilityLabel={actionLabel}
          label={actionLabel}
          onPress={onAction}
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    wrap: {
      paddingTop: kivoSpacing.xxl * 2,
      alignItems: 'center',
      paddingHorizontal: kivoSpacing.lg,
      gap: kivoSpacing.sm,
    },
    title: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 17,
      color: colors.text,
      letterSpacing: -0.2,
      textAlign: 'center',
    },
    subtitle: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
      maxWidth: 280,
    },
    action: {
      marginTop: kivoSpacing.sm,
      paddingHorizontal: 18,
    },
  });
}
