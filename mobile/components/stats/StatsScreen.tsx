import { useDemo } from '@/lib/kivo/demo';
import { useRouter } from 'expo-router';
import { PaperCard, PaperLink, PlusBadge, paper } from '@/components/workspace/Paper';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { RollingMoney } from '@/components/money/RollingMoney';
import { MenuEnterShell } from '@/components/home/MenuEnterShell';
import { StackedAreaChart, type ChartFocus } from '@/components/stats/StackedAreaChart';
import { StatsMenu } from '@/components/stats/StatsMenu';
import { StatsShell } from '@/components/stats/StatsShell';
import { kivoPalette } from '@/lib/kivo/colors';
import { formatPercent, formatRegionMoney, getDeviceLocaleTag } from '@/lib/kivo/locale';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { getStatsPage, STATS_RANGES, type StatsRangeId } from '@/lib/kivo/stats-demo';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/tokens';

function formatPointDate(date: Date) {
  const parts = new Intl.DateTimeFormat(getDeviceLocaleTag(), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('day')} ${pick('month')} ${pick('year')}`;
}

function datesForRange(range: StatsRangeId, count: number) {
  const end = new Date();
  end.setHours(12, 0, 0, 0);
  const span = range === '7d' ? 6 : range === '30d' ? 29 : range === '90d' ? 89 : 0;
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(end);
    if (range === '12m') {
      date.setMonth(date.getMonth() - (count - 1 - index));
    } else {
      const daysBack = Math.round(span * (1 - index / Math.max(count - 1, 1)));
      date.setDate(date.getDate() - daysBack);
    }
    return formatPointDate(date);
  });
}

const CARD_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'revenue', label: 'Revenue' },
  { id: 'due', label: 'To collect' },
  { id: 'clients', label: 'Clients' },
] as const;

type CardFilterId = (typeof CARD_FILTERS)[number]['id'];
type MetricKind = 'net' | 'collected' | 'due' | 'gross' | 'client';

function MetricIcon({ kind, color }: { kind: MetricKind; color: string }) {
  const stroke = {
    stroke: color,
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  };
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      {kind === 'net' ? <Path d="M12 3v18M7 8.5h7.5a3.5 3.5 0 0 1 0 7H7" {...stroke} /> : null}
      {kind === 'collected' ? <Path d="M5 12.5 9.2 17 19 7" {...stroke} /> : null}
      {kind === 'due' ? (
        <Path d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" {...stroke} />
      ) : null}
      {kind === 'gross' ? <Path d="M4 16l5-5 4 3 7-8M14 6h6v6" {...stroke} /> : null}
      {kind === 'client' ? (
        <Path d="M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5 20.5c1.2-3 3.6-4.5 7-4.5s5.8 1.5 7 4.5" {...stroke} />
      ) : null}
    </Svg>
  );
}

function RegionAmount({
  value,
  style,
  signed = false,
}: {
  value: number;
  style: StyleProp<TextStyle>;
  signed?: boolean;
}) {
  const { sign, grouped, mark, region } = formatRegionMoney(value);
  const lead = sign || (signed && value > 0 ? '+' : '');
  return (
    <Text style={style}>
      {lead}
      {grouped} <Text style={styles.dollar}>{mark}</Text>
      {region}
    </Text>
  );
}

export function StatsScreen() {
  const { demoEnabled } = useDemo();
  const router = useRouter();
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [range, setRange] = useState<StatsRangeId>('30d');
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState<CardFilterId>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [focus, setFocus] = useState<ChartFocus | null>(null);

  const data = useMemo(() => getStatsPage('revenue', range), [range]);
  const netKpi = data.kpis.find(kpi => kpi.id === 'net');
  const netDelta = netKpi?.deltaPct ?? 0;
  const netAmount = netKpi?.value ?? 0;
  const change = netAmount - netAmount / (1 + netDelta / 100);
  const area = useMemo(
    () => [
      {
        key: 'revenue',
        label: 'Revenue',
        color: kivoPalette.growth,
        values: data.labels.map((_, index) =>
          data.stacks.reduce((sum, series) => sum + (series.values[index] ?? 0), 0)
        ),
      },
    ],
    [data.labels, data.stacks]
  );
  const pointDates = useMemo(
    () => datesForRange(range, data.labels.length),
    [data.labels.length, range]
  );
  const shown = demoEnabled ? netAmount : 0;
  const topClient = data.concentration[0];
  const good = netDelta >= 0;
  const cards = useMemo(() => {
    const byId = Object.fromEntries(data.kpis.map((kpi) => [kpi.id, kpi]));
    const money = [
      { id: 'net', kind: 'net' as const, group: 'revenue' as const, kpi: byId.net },
      { id: 'collected', kind: 'collected' as const, group: 'revenue' as const, kpi: byId.collected },
      { id: 'out', kind: 'due' as const, group: 'due' as const, kpi: byId.out },
      { id: 'gross', kind: 'gross' as const, group: 'revenue' as const, kpi: byId.gross },
    ].flatMap((card) => (card.kpi ? [{ ...card, kpi: card.kpi }] : []));
    if (filter === 'clients') {
      return data.concentration.map((row) => ({
        id: row.name,
        kind: 'client' as const,
        label: row.name,
        value: row.amount,
        deltaPct: Math.round(row.share * 1000) / 10,
        lowerIsBetter: false,
        hint: `${Math.round(row.share * 100)}%`,
      }));
    }
    return money
      .filter((card) => filter === 'all' || card.group === filter)
      .map((card) => ({
        id: card.id,
        kind: card.kind,
        label:
          card.id === 'net'
            ? 'Net revenue'
            : card.id === 'collected'
              ? 'Collected'
              : card.id === 'out'
                ? 'To collect'
                : 'Gross revenue',
        value: card.kpi.value,
        deltaPct: card.kpi.deltaPct,
        lowerIsBetter: card.kpi.lowerIsBetter ?? false,
        hint: card.kpi.hint,
      }));
  }, [data.concentration, data.kpis, filter]);

  return (
    <StatsShell>
      {!demoEnabled ? <PaperCard><Text style={paper.heading}>No payment data yet</Text><Text style={paper.body}>Net revenue appears once payments and fees are connected.</Text></PaperCard> : <>
      <Text style={styles.eyebrow}>Overview</Text>
      <MenuEnterShell replayOnFocus delay={40} scaleOnEnter={false}>
        <Text style={styles.metricLabel}>Net revenue</Text>
        <RollingMoney value={shown} color={colors.text} fontSize={42} />
        <View style={styles.meta}>
          <Text style={styles.metaCopy}>After platform and processor fees</Text>
          <RegionAmount
            value={change}
            signed
            style={[styles.metaAmount, { color: good ? colors.growth : colors.danger }]}
          />
          <View style={[styles.percentPill, { backgroundColor: good ? 'rgba(28, 138, 92, 0.12)' : 'rgba(193, 68, 58, 0.12)' }]}>
            <Text style={[styles.percentText, { color: good ? colors.growth : colors.danger }]}>
              {good ? '↑' : '↓'} {formatPercent(Math.abs(netDelta))}
            </Text>
          </View>
          {focus ? <Text style={styles.metaDate}>{pointDates[focus.index]}</Text> : null}
        </View>
        <View style={styles.chartCard}>
          <View style={styles.chartHeading}>
            <View>
              <Text style={styles.chartLabel}>Gross revenue</Text>
              <Text style={styles.chartCaption}>Selected period</Text>
            </View>
          </View>
          <StackedAreaChart
            labels={pointDates}
            stacks={area}
            height={210}
            showLegend={false}
            onScrub={setFocus}
          />
        </View>
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus delay={140} scaleOnEnter={false}>
        <View style={styles.tools}>
          <StatsMenu
            variant="icon"
            align="start"
            value={filter}
            options={[...CARD_FILTERS]}
            open={filterOpen}
            onOpenChange={(open) => {
              setFilterOpen(open);
              if (open) setMenuOpen(false);
            }}
            onChange={(id) => setFilter(id as CardFilterId)}
            menuWidth={160}
          />
          <StatsMenu
            value={range}
            options={STATS_RANGES}
            open={menuOpen}
            onOpenChange={(open) => {
              setMenuOpen(open);
              if (open) setFilterOpen(false);
            }}
            onChange={(id) => {
              setFocus(null);
              setRange(id as StatsRangeId);
            }}
            menuWidth={148}
          />
        </View>
        <View style={styles.grid}>
          {cards.map((card) => {
            const up = card.lowerIsBetter ? card.deltaPct <= 0 : card.deltaPct >= 0;
            return (
              <View key={card.id} style={styles.card}>
                <View style={styles.cardTopRow}>
                  <View style={styles.cardIcon}>
                    <MetricIcon kind={card.kind} color={colors.icon} />
                  </View>
                  {card.kind === 'client' ? (
                    <Text style={styles.cardHint}>{card.hint}</Text>
                  ) : (
                    <View style={[styles.trendPill, { backgroundColor: up ? 'rgba(28, 138, 92, 0.10)' : 'rgba(193, 68, 58, 0.10)' }]}>
                      <Text style={[styles.trendText, { color: up ? colors.growth : colors.danger }]}>
                        {card.deltaPct >= 0 ? '↑' : '↓'} {formatPercent(Math.abs(card.deltaPct))}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.cardLabel}>{card.label}</Text>
                <RegionAmount value={card.value} style={styles.cardAmount} />
              </View>
            );
          })}
        </View>
      </MenuEnterShell>
      </>}
      {demoEnabled ? (
        <View style={styles.plusCard}>
          <Text style={styles.plusEyebrow}>Plus</Text>
          <Text style={styles.plusTitle}>Revenue signals</Text>
          <Text style={styles.plusBody}>A clearer view of what is driving this period.</Text>
          <View style={styles.plusGrid}>
            <View style={styles.plusMetric}>
              <Text style={styles.plusMetricLabel}>Top client</Text>
              <Text style={styles.plusMetricValue} numberOfLines={1}>{topClient?.name ?? '—'}</Text>
              <Text style={styles.plusMetricMeta}>{topClient ? formatPercent(topClient.share * 100) : '0%'} of revenue</Text>
            </View>
            <View style={styles.plusMetric}>
              <Text style={styles.plusMetricLabel}>Collected</Text>
              <RegionAmount value={data.kpis.find((kpi) => kpi.id === 'collected')?.value ?? 0} style={styles.plusAmount} />
              <Text style={styles.plusMetricMeta}>This period</Text>
            </View>
          </View>
        </View>
      ) : (
        <PaperCard><PlusBadge /><Text style={paper.heading}>Market & next action</Text><Text style={paper.body}>Advanced insights, grounded in your workspace.</Text><PaperLink label="Explore Plus" onPress={() => router.push({ pathname: '/workspace', params: { surface: 'plus' } })} /></PaperCard>
      )}
    </StatsShell>
  );
}

const styles = StyleSheet.create({
  dollar: {
    fontFamily: 'Sohne-Halbfett',
  },
});

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    meta: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 8,
    },
    eyebrow: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 12,
      letterSpacing: 0.7,
      textTransform: 'uppercase',
      color: colors.textMuted,
      marginBottom: 6,
    },
    metricLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 15,
      letterSpacing: -0.15,
      color: colors.textSecondary,
      marginBottom: 2,
    },
    metaCopy: {
      flexShrink: 1,
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textSecondary,
    },
    metaAmount: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
    },
    percentPill: {
      borderRadius: kivoRadii.pill,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    percentText: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 12,
    },
    metaDate: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textSecondary,
    },
    chartCard: {
      marginTop: kivoSpacing.xl,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: kivoRadii.md,
      paddingHorizontal: kivoSpacing.md,
      paddingTop: kivoSpacing.md,
      paddingBottom: kivoSpacing.sm,
      overflow: 'visible',
      boxShadow: '0px 4px 0px #D9D6D0',
    },
    chartHeading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: kivoSpacing.xs,
    },
    chartLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      letterSpacing: -0.2,
      color: colors.text,
    },
    chartCaption: {
      fontFamily: 'Sohne-Buch',
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },
    livePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.elevated,
      borderRadius: kivoRadii.pill,
      paddingHorizontal: 8,
      paddingVertical: 5,
    },
    liveDot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.growth,
    },
    liveLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 11,
      color: colors.textSecondary,
    },
    plusCard: {
      marginTop: kivoSpacing.xl,
      backgroundColor: colors.surface,
      borderRadius: kivoRadii.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: kivoSpacing.lg,
      boxShadow: '0px 4px 0px #D9D6D0',
    },
    plusEyebrow: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 11,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: colors.accent,
    },
    plusTitle: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 20,
      letterSpacing: -0.35,
      color: colors.text,
      marginTop: 4,
    },
    plusBody: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      lineHeight: 18,
      color: colors.textSecondary,
      marginTop: 4,
    },
    plusGrid: {
      flexDirection: 'row',
      gap: kivoSpacing.sm,
      marginTop: kivoSpacing.lg,
    },
    plusMetric: {
      flex: 1,
      minWidth: 0,
      backgroundColor: colors.elevated,
      borderRadius: kivoRadii.sm,
      padding: kivoSpacing.md,
      gap: 3,
    },
    plusMetricLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 12,
      color: colors.textMuted,
    },
    plusMetricValue: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 16,
      letterSpacing: -0.3,
      color: colors.text,
    },
    plusAmount: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 16,
      letterSpacing: -0.3,
      color: colors.text,
      fontVariant: ['tabular-nums'],
    },
    plusMetricMeta: {
      fontFamily: 'Sohne-Buch',
      fontSize: 11,
      color: colors.textMuted,
    },
    tools: {
      marginTop: kivoSpacing.lg,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    grid: {
      marginTop: kivoSpacing.lg,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: kivoSpacing.sm,
    },
    card: {
      flexBasis: '48%',
      flexGrow: 1,
      backgroundColor: colors.surface,
      borderRadius: kivoRadii.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 14,
      gap: 5,
      minHeight: 126,
      overflow: 'visible',
      boxShadow: '0px 4px 0px #D9D6D0',
    },
    cardTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 5,
    },
    cardIcon: {
      width: 32,
      height: 32,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.elevated,
    },
    trendPill: {
      borderRadius: kivoRadii.pill,
      paddingHorizontal: 7,
      paddingVertical: 4,
    },
    trendText: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 11,
      fontVariant: ['tabular-nums'],
    },
    cardHint: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 12,
      color: colors.textSecondary,
    },
    cardLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textSecondary,
    },
    cardAmount: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 16,
      letterSpacing: -0.3,
      color: colors.text,
      fontVariant: ['tabular-nums'],
    },
    cardDelta: {
      fontFamily: 'Sohne-Buch',
      fontSize: 12,
    },
  });
}
