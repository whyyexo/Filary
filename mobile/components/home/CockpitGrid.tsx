import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useDemo } from '@/lib/kivo/demo';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { formatCurrency, formatPercent } from '@/lib/kivo/locale';
import { getRevenueForPeriod } from '@/lib/kivo/revenue-periods';
import { getHomeAttention } from '@/lib/kivo/home-feed';
import { getClients } from '@/lib/kivo/clients';
import { getWorkProjects } from '@/lib/kivo/work';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/tokens';

export function CockpitGrid() {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { demoEnabled } = useDemo();

  const revenue = getRevenueForPeriod(demoEnabled, '1M');
  const change =
    revenue.previousAmount === 0
      ? 0
      : ((revenue.amount - revenue.previousAmount) / revenue.previousAmount) *
        100;
  const clients = getClients(demoEnabled);
  const overdue = clients.reduce((s, c) => s + (c.outstanding || 0), 0);
  const attention = getHomeAttention(demoEnabled);
  const atRisk = getWorkProjects(demoEnabled).filter(
    (p) => p.waitingLabel || p.status === 'waiting'
  ).length;

  const cards = [
    {
      label: 'Cash to collect',
      value: formatCurrency(overdue).formatted,
      meta:
        overdue > 0 || demoEnabled
          ? `${formatCurrency(clients.filter(c => c.attention?.type === 'payment_overdue').reduce((sum, c) => sum + c.outstanding, 0)).formatted} overdue`
          : 'All clear',
      danger: clients.some(c => c.attention?.type === 'payment_overdue'),
    },
    {
      label: 'Revenue this month',
      value: formatCurrency(revenue.amount).formatted,
      meta: `${change >= 0 ? '↑' : '↓'} ${formatPercent(Math.abs(change))} vs last month`,
      danger: false,
      growth: change >= 0,
    },
    {
      label: 'Work at risk',
      value: String(atRisk),
      meta:
        atRisk === 0 && !demoEnabled
          ? 'No blocked projects'
          : `${atRisk} projects waiting`,
      danger: demoEnabled || atRisk > 0,
    },
    {
      label: 'To review',
      value: attention[0]?.label ?? 'Create next invoice',
      meta: attention[0]?.detail ?? 'Keep cash moving',
      danger: false,
      action: true,
    },
  ];

  return (
    <View style={styles.grid}>
      {cards.map((card) => (
        <View key={card.label} style={styles.card}>
          <Text style={styles.label}>{card.label}</Text>
          <Text
            style={[styles.value, card.action && styles.valueAction]}
            numberOfLines={card.action ? 2 : 1}
          >
            {card.value}
          </Text>
          <Text
            style={[
              styles.meta,
              card.danger && { color: colors.danger },
              card.growth && { color: colors.growth },
            ]}
            numberOfLines={2}
          >
            {card.meta}
          </Text>
        </View>
      ))}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: kivoSpacing.sm,
      marginBottom: kivoSpacing.md,
    },
    card: {
      width: '48%',
      flexGrow: 1,
      backgroundColor: colors.surface,
      borderRadius: kivoRadii.md,
      padding: 14,
      gap: 4,
      minHeight: 108,
    },
    label: {
      fontFamily: 'Sohne-Buch',
      fontSize: 12,
      color: colors.textMuted,
    },
    value: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 22,
      letterSpacing: -0.5,
      color: colors.text,
      fontVariant: ['tabular-nums'],
    },
    valueAction: {
      fontSize: 15,
      letterSpacing: -0.3,
      lineHeight: 20,
    },
    meta: {
      fontFamily: 'Sohne-Buch',
      fontSize: 12,
      color: colors.textSecondary,
      lineHeight: 16,
      marginTop: 2,
    },
  });
}
