import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ClientAvatar } from '@/components/clients/ClientAvatar';
import { KivoColorMarker } from '@/components/ui/KivoColorMarker';
import { getClientsCopy } from '@/lib/i18n/clients-labels';
import { useI18n } from '@/lib/i18n';
import { getClientMarker } from '@/lib/kivo/client-markers';
import {
  getClientDisplayName,
  getClientInitials,
  type Client,
} from '@/lib/kivo/clients';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { formatCurrency } from '@/lib/kivo/locale';
import { kivoSpacing } from '@/lib/kivo/tokens';

type ClientListRowProps = {
  client: Client;
  onPress: () => void;
  showDivider?: boolean;
};

export function ClientListRow({ client, onPress, showDivider = true }: ClientListRowProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { locale } = useI18n();
  const copy = getClientsCopy(locale);
  const revenue = formatCurrency(client.monthlyRevenue).formatted;
  const statusLabel = copy.status[client.status];
  const attentionLabel = client.attention?.label;
  const marker = getClientMarker(client);

  const handlePress = () => {
    void Haptics.selectionAsync();
    onPress();
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={handlePress}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
        accessibilityLabel={`${getClientDisplayName(client)}, ${client.company}`}
      >
        <View style={styles.leading}>
          <KivoColorMarker color={marker.color} size="lg" />
          <ClientAvatar initials={getClientInitials(client)} />
        </View>

        <View style={styles.body}>
          <Text style={styles.name} numberOfLines={1}>
            {getClientDisplayName(client)}
          </Text>

          <View style={styles.companyRow}>
            <Text style={styles.company} numberOfLines={1}>
              {client.company}
            </Text>
            <Text style={styles.revenue}>{revenue}</Text>
          </View>

          <View style={styles.metaLine}>
            <Text style={styles.status}>{statusLabel}</Text>
            {attentionLabel ? (
              <Text
                style={[
                  styles.attention,
                  client.attention?.type === 'payment_overdue' && styles.attentionDanger,
                ]}
              >
                {attentionLabel}
              </Text>
            ) : null}
          </View>
        </View>

        <Text style={styles.chevron}>›</Text>
      </Pressable>
      {showDivider ? <View style={styles.divider} /> : null}
    </>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: kivoSpacing.md,
      paddingVertical: kivoSpacing.md,
    },
    rowPressed: {
      opacity: 0.65,
    },
    leading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    body: {
      flex: 1,
      minWidth: 0,
      gap: 3,
    },
    companyRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: kivoSpacing.sm,
    },
    metaLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: kivoSpacing.sm,
      marginTop: 1,
    },
    name: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 16,
      color: colors.text,
      letterSpacing: -0.3,
    },
    company: {
      flex: 1,
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
      letterSpacing: -0.1,
    },
    revenue: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      color: colors.text,
      letterSpacing: -0.2,
      fontVariant: ['tabular-nums'],
    },
    status: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textMuted,
    },
    attention: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.textSecondary,
    },
    attentionDanger: {
      color: colors.danger,
    },
    chevron: {
      fontFamily: 'Sohne-Buch',
      fontSize: 22,
      color: colors.textMuted,
      marginTop: 2,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginLeft: 40 + kivoSpacing.md + 11,
    },
  });
}
