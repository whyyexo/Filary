import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClientAvatar } from '@/components/clients/ClientAvatar';
import { ChevronLeftIcon } from '@/components/icons/ChevronLeftIcon';
import { KivoColorMarker } from '@/components/ui/KivoColorMarker';
import { KivoPillButton } from '@/components/ui/KivoPillButton';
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

type ClientHubProps = {
  client: Client;
};

export function ClientHub({ client }: ClientHubProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { locale } = useI18n();
  const copy = getClientsCopy(locale);
  const statusLabel = copy.status[client.status];
  const marker = getClientMarker(client);

  const totalRevenue = formatCurrency(client.totalRevenue).formatted;
  const outstanding = formatCurrency(client.outstanding).formatted;

  const goBack = () => {
    void Haptics.selectionAsync();
    router.back();
  };

  const stubAction = () => {
    void Haptics.selectionAsync();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + kivoSpacing.xs }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + kivoSpacing.xxl },
        ]}
      >
        <KivoPillButton
          variant="secondary"
          compact
          accessibilityLabel={copy.back}
          label={copy.back}
          icon={<ChevronLeftIcon size={18} color={colors.icon} />}
          onPress={goBack}
          style={styles.backBtn}
        />

        <View style={styles.identity}>
          <View style={styles.identityMarker}>
            <KivoColorMarker color={marker.color} size="lg" />
            <ClientAvatar initials={getClientInitials(client)} size={56} />
          </View>
          <Text style={styles.name}>{getClientDisplayName(client)}</Text>
          <Text style={styles.company}>{client.company}</Text>
          <View style={styles.statusRow}>
            <View style={styles.statusDot} />
            <Text style={styles.status}>{statusLabel}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <KivoPillButton
            variant="secondary"
            accessibilityLabel={copy.message}
            label={copy.message}
            onPress={stubAction}
            style={styles.actionBtn}
          />
          <KivoPillButton
            variant="primary"
            accessibilityLabel={copy.invoice}
            label={copy.invoice}
            onPress={stubAction}
            style={styles.actionBtn}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.metrics}>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{totalRevenue}</Text>
            <Text style={styles.metricLabel}>{copy.totalRevenue}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{outstanding}</Text>
            <Text style={styles.metricLabel}>{copy.outstanding}</Text>
          </View>
        </View>

        {client.currentWork ? (
          <>
            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>{copy.currentWork}</Text>
            <View style={styles.workCard}>
              <View style={styles.workHeader}>
                <Text style={styles.workTitle}>{client.currentWork.title}</Text>
                <Text style={styles.workAmount}>
                  {formatCurrency(client.currentWork.amount).formatted}
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${Math.round(client.currentWork.progress * 100)}%` },
                  ]}
                />
              </View>
            </View>
          </>
        ) : null}

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>{copy.activity}</Text>
        <View style={styles.activityList}>
          {client.activity.map((item, index) => (
            <View key={item.id}>
              <View style={styles.activityRow}>
                <Text style={styles.activityTitle}>{item.title}</Text>
                {item.detail ? (
                  <Text style={styles.activityDetail}>{item.detail}</Text>
                ) : null}
              </View>
              {index < client.activity.length - 1 ? (
                <View style={styles.activityDivider} />
              ) : null}
            </View>
          ))}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hubTabs}
        >
          {copy.hubTabs.map((tab) => (
            <Pressable
              key={tab}
              accessibilityRole="button"
              onPress={stubAction}
              style={({ pressed }) => [styles.hubTab, pressed && styles.hubTabPressed]}
            >
              <Text style={styles.hubTabLabel}>{tab}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scroll: {
      paddingHorizontal: kivoSpacing.lg,
    },
    backBtn: {
      alignSelf: 'flex-start',
      marginBottom: kivoSpacing.md,
      paddingLeft: 10,
      paddingRight: 14,
    },
    identityMarker: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    identity: {
      alignItems: 'center',
      gap: 4,
      marginBottom: kivoSpacing.lg,
    },
    name: {
      marginTop: kivoSpacing.sm,
      fontFamily: 'Sohne-Kraftig',
      fontSize: 26,
      color: colors.text,
      letterSpacing: -0.5,
      textAlign: 'center',
    },
    company: {
      fontFamily: 'Sohne-Buch',
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: kivoSpacing.xs,
    },
    statusDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.growth,
    },
    status: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
    },
    actions: {
      flexDirection: 'row',
      gap: kivoSpacing.sm,
      marginBottom: kivoSpacing.lg,
    },
    actionBtn: {
      flex: 1,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: kivoSpacing.lg,
    },
    metrics: {
      flexDirection: 'row',
      gap: kivoSpacing.xl,
    },
    metric: {
      flex: 1,
      gap: 4,
    },
    metricValue: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 24,
      color: colors.text,
      letterSpacing: -0.5,
      fontVariant: ['tabular-nums'],
    },
    metricLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textMuted,
    },
    sectionTitle: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      color: colors.text,
      letterSpacing: -0.1,
      marginBottom: kivoSpacing.md,
    },
    workCard: {
      gap: kivoSpacing.sm,
    },
    workHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: kivoSpacing.md,
    },
    workTitle: {
      flex: 1,
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      color: colors.text,
      letterSpacing: -0.2,
    },
    workAmount: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 14,
      color: colors.textSecondary,
      fontVariant: ['tabular-nums'],
    },
    progressTrack: {
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.pill,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 3,
      backgroundColor: colors.growth,
    },
    activityList: {
      gap: 0,
      marginBottom: kivoSpacing.lg,
    },
    activityRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: kivoSpacing.md,
      paddingVertical: kivoSpacing.sm,
    },
    activityTitle: {
      flex: 1,
      fontFamily: 'Sohne-Buch',
      fontSize: 15,
      color: colors.text,
      letterSpacing: -0.1,
    },
    activityDetail: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 14,
      color: colors.textSecondary,
      fontVariant: ['tabular-nums'],
    },
    activityDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    hubTabs: {
      gap: kivoSpacing.md,
      paddingTop: kivoSpacing.sm,
    },
    hubTab: {
      paddingVertical: 4,
    },
    hubTabPressed: {
      opacity: 0.6,
    },
    hubTabLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textMuted,
    },
  });
}
