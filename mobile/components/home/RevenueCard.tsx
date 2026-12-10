import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AnimatedLineChart } from '@/components/charts/AnimatedLineChart';
import { PeriodDropdown } from '@/components/home/PeriodDropdown';
import { RevenueAmount } from '@/components/home/RevenueAmount';
import { getPeriodCopy } from '@/lib/i18n/period-labels';
import { useI18n } from '@/lib/i18n';
import { useDemo } from '@/lib/kivo/demo';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { formatPercent } from '@/lib/kivo/locale';
import {
  getRevenueForPeriod,
  type RevenuePeriod,
} from '@/lib/kivo/revenue-periods';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/tokens';

function computeChange(current: number, previous: number) {
  if (previous === 0 && current === 0) return 0;
  if (previous === 0) return 100;
  return ((current - previous) / previous) * 100;
}

export function RevenueCard({
  periodMenuOpen,
  onPeriodMenuOpenChange,
}: {
  periodMenuOpen: boolean;
  onPeriodMenuOpenChange: (open: boolean) => void;
}) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { locale } = useI18n();
  const { demoEnabled } = useDemo();
  const [period, setPeriod] = useState<RevenuePeriod>('1M');

  const { amount, previousAmount, series } = getRevenueForPeriod(demoEnabled, period);
  const { label, vs } = getPeriodCopy(period, locale);
  const change = computeChange(amount, previousAmount);
  const isUp = change > 0;
  const isDown = change < 0;
  const isFlat = change === 0;

  const chartValues =
    series.length >= 2 ? series : Array.from({ length: 8 }, () => amount);

  return (
    <View style={styles.card}>
      <View style={styles.amountRow}>
        <View style={styles.amountBlock}>
          <RevenueAmount amount={amount} />
          <Text style={styles.period}>{label}</Text>
        </View>
        <PeriodDropdown
          value={period}
          onChange={setPeriod}
          open={periodMenuOpen}
          onOpenChange={onPeriodMenuOpenChange}
        />
      </View>

      <View style={styles.chartSlot}>
        <AnimatedLineChart key={period} values={chartValues} startDelay={120} />
      </View>

      <View style={styles.trendRow}>
        {!isFlat ? (
          <>
            <Text
              style={[
                styles.trendArrow,
                isUp ? styles.trendUp : styles.trendDown,
              ]}
            >
              {isUp ? '↑' : '↓'}
            </Text>
            <Text
              style={[
                styles.trendValue,
                isUp ? styles.trendUp : styles.trendDown,
              ]}
            >
              {formatPercent(Math.abs(change))}
            </Text>
            <Text style={styles.trendLabel}>{vs}</Text>
          </>
        ) : (
          <Text style={styles.trendLabel}>{vs}</Text>
        )}
      </View>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: kivoRadii.md,
      padding: kivoSpacing.lg,
      overflow: 'visible',
    },
    amountRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: kivoSpacing.md,
      zIndex: 20,
    },
    amountBlock: {
      flex: 1,
      minWidth: 0,
    },
    period: {
      marginTop: 4,
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.textSecondary,
      letterSpacing: 0.1,
    },
    chartSlot: {
      overflow: 'visible',
      zIndex: 2,
    },
    trendRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: kivoSpacing.md,
    },
    trendArrow: {
      fontSize: 13,
      fontFamily: 'Sohne-Kraftig',
    },
    trendValue: {
      fontSize: 13,
      fontFamily: 'Sohne-Kraftig',
    },
    trendUp: {
      color: colors.growth,
    },
    trendDown: {
      color: colors.danger,
    },
    trendLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.textMuted,
    },
  });
}
