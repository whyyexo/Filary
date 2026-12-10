import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { WorkBlankIcon } from '@/components/icons/WorkBlankIcon';
import { KivoPillButton } from '@/components/ui/KivoPillButton';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/tokens';

type WorkEmptyStateProps = {
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction?: () => void;
};

export function WorkEmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
}: WorkEmptyStateProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.wrap}>
      <WorkBlankIcon size={28} color={colors.textMuted} />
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
      paddingVertical: kivoSpacing.xxl,
      paddingHorizontal: kivoSpacing.md,
      alignItems: 'center',
      gap: kivoSpacing.sm,
    },
    title: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 17,
      color: colors.text,
      letterSpacing: -0.3,
      textAlign: 'center',
    },
    subtitle: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      lineHeight: 20,
      color: colors.textMuted,
      textAlign: 'center',
      maxWidth: 280,
    },
    action: {
      marginTop: kivoSpacing.sm,
      paddingHorizontal: 18,
    },
  });
}
