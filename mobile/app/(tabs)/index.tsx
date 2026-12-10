import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AnimatedLineChart } from '@/components/charts/AnimatedLineChart';
import { MiniSparkline } from '@/components/charts/MiniSparkline';
import { KivoLogo } from '@/components/KivoLogo';
import { HomeShell } from '@/components/home/HomeShell';
import { MenuEnterShell } from '@/components/home/MenuEnterShell';
import { ClientIcon } from '@/components/icons/ClientIcon';
import { InvoiceIcon } from '@/components/icons/InvoiceIcon';
import { NotificationIcon } from '@/components/icons/NotificationIcon';
import { ProjectIcon } from '@/components/icons/ProjectIcon';
import { ServicesIcon } from '@/components/icons/ServicesIcon';
import { useI18n } from '@/lib/i18n';

const PERIODS = ['1W', '4W', '1M', 'MTD', 'QTD', 'YTD', 'ALL'] as const;

const CHART = [14200, 14800, 15100, 14950, 15600, 16200, 17100, 17800, 18600, 19200, 20800, 22600];

/**
 * Accueil type fintech — mélange des deux refs :
 * header centré + hero balance + actions (ex.1),
 * Today metrics + periods + charts (ex.2).
 */
export default function HomeScreen() {
  const router = useRouter();
  const { locale } = useI18n();
  const fr = locale === 'fr';
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('1M');

  const go = (path: string) => {
    void Haptics.selectionAsync();
    router.push(path as never);
  };

  return (
    <HomeShell hideStickyActions contentStyle={styles.home}>
      <MenuEnterShell replayOnFocus delay={30} scaleOnEnter={false}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={fr ? 'Boutique' : 'Storefront'}
            onPress={() => go('/profile/storefront')}
            style={styles.headerBtn}
          >
            <ServicesIcon size={20} color="#0A0A0A" />
          </Pressable>
          <KivoLogo height={20} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={fr ? 'Créer' : 'Create'}
            onPress={() => go('/workspace')}
            style={styles.headerBtn}
          >
            <Text style={styles.headerPlus}>+</Text>
          </Pressable>
        </View>
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus delay={70} scaleOnEnter={false}>
        <Text style={styles.heroLabel}>
          {fr ? 'Total encaissé · Ce mois' : 'Total collected · This month'}
        </Text>
        <Text style={styles.heroValue}>$22,600</Text>
        <View style={styles.todayRow}>
          <Text style={styles.todayLabel}>{fr ? 'Aujourd’hui' : 'Today'}</Text>
          <MiniSparkline values={CHART} height={28} />
        </View>
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus delay={100} scaleOnEnter={false}>
        <View style={styles.metrics}>
          <Metric
            label={fr ? 'Volume brut' : 'Gross volume'}
            value="$24,100"
            wide
          />
          <Metric label={fr ? 'Paiements' : 'Payments'} value="18" />
          <Metric label={fr ? 'Clients' : 'Customers'} value="7" />
        </View>
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus delay={130} scaleOnEnter={false}>
        <View style={styles.actions}>
          <Action
            label={fr ? 'Facture' : 'Invoice'}
            onPress={() => go('/workspace')}
            icon={<InvoiceIcon size={22} color="#0A0A0A" />}
          />
          <Action
            label={fr ? 'Client' : 'Client'}
            onPress={() => go('/clients')}
            icon={<ClientIcon size={22} color="#0A0A0A" />}
          />
          <Action
            label={fr ? 'Projet' : 'Project'}
            onPress={() => go('/projects')}
            icon={<ProjectIcon size={22} color="#0A0A0A" />}
          />
          <Action
            label={fr ? 'Relancer' : 'Collect'}
            onPress={() => go('/stats')}
            icon={<NotificationIcon size={22} color="#0A0A0A" />}
          />
        </View>
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus delay={160} scaleOnEnter={false}>
        <View style={styles.alertCard}>
          <View style={styles.alertIcon}>
            <InvoiceIcon size={18} color="#0A0A0A" />
          </View>
          <Text style={styles.alertText}>
            {fr
              ? '2 factures en retard · $8,400 à relancer.'
              : '2 invoices overdue · $8,400 to collect.'}
          </Text>
          <Pressable
            style={styles.alertCta}
            onPress={() => go('/stats')}
            accessibilityRole="button"
          >
            <Text style={styles.alertCtaText}>{fr ? 'Voir' : 'Review'}</Text>
          </Pressable>
        </View>
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus delay={190} scaleOnEnter={false}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>
            {fr ? 'Aperçu des rapports' : 'Reports overview'}
          </Text>
          <Text style={styles.sectionEdit}>{fr ? 'Modifier' : 'Edit'}</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.periods}
        >
          {PERIODS.map((p) => {
            const active = p === period;
            return (
              <Pressable
                key={p}
                onPress={() => {
                  void Haptics.selectionAsync();
                  setPeriod(p);
                }}
                style={[styles.periodPill, active && styles.periodPillActive]}
              >
                <Text style={[styles.periodText, active && styles.periodTextActive]}>
                  {p}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.chartCard}>
          <View style={styles.chartHead}>
            <View>
              <Text style={styles.chartLabel}>
                {fr ? 'Volume brut' : 'Gross volume'}
              </Text>
              <Text style={styles.chartValue}>$22,600</Text>
              <Text style={styles.chartRange}>
                {fr ? '1 oct. – aujourd’hui' : 'Oct 1 – Today'}
              </Text>
            </View>
            <View style={styles.pctBadge}>
              <Text style={styles.pctText}>↑ 26%</Text>
            </View>
          </View>
          <View style={styles.chartSlot}>
            <AnimatedLineChart key={period} values={CHART} startDelay={80} />
          </View>
        </View>
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus delay={220} scaleOnEnter={false}>
        <Pressable style={styles.listHead} onPress={() => go('/clients')}>
          <Text style={styles.sectionTitle}>
            {fr ? 'À traiter' : 'Needs attention'}
          </Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        <ListRow
          title="Harbor hotels website"
          meta="Marcus Hale"
          amount="$4,800"
          onPress={() => go('/projects')}
        />
        <ListRow
          title={fr ? 'App patient · Phase 2' : 'Patient app · Phase 2'}
          meta="Priya Shah"
          amount="$3,600"
          onPress={() => go('/projects')}
        />
        <ListRow
          title="Léa Fontaine"
          meta="Northwind Labs"
          amount="$1,200"
          onPress={() => go('/clients')}
          last
        />
      </MenuEnterShell>
    </HomeShell>
  );
}

function Metric({
  label,
  value,
  wide,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <View style={[styles.metric, wide && styles.metricWide]}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function Action({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.action} onPress={onPress} accessibilityRole="button">
      <View style={styles.actionIcon}>{icon}</View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function ListRow({
  title,
  meta,
  amount,
  onPress,
  last,
}: {
  title: string;
  meta: string;
  amount: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      style={[styles.listRow, last && styles.listRowLast]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.listAvatar}>
        <Text style={styles.listAvatarText}>{title.slice(0, 1)}</Text>
      </View>
      <View style={styles.listText}>
        <Text style={styles.listTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.listMeta}>{meta}</Text>
      </View>
      <Text style={styles.listAmount}>{amount}</Text>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  home: {
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(10,10,10,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  headerPlus: {
    fontFamily: 'Sohne-Leicht',
    fontSize: 26,
    lineHeight: 28,
    color: '#0A0A0A',
    marginTop: -1,
  },
  heroLabel: {
    fontFamily: 'Sohne-Buch',
    fontSize: 14,
    color: 'rgba(10,10,10,0.45)',
  },
  heroValue: {
    marginTop: 4,
    fontFamily: 'Sohne-Leicht',
    fontSize: 48,
    letterSpacing: -1.8,
    color: '#0A0A0A',
  },
  todayRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  todayLabel: {
    fontFamily: 'Sohne-Buch',
    fontSize: 13,
    color: 'rgba(10,10,10,0.45)',
  },
  metrics: {
    marginTop: 28,
    flexDirection: 'row',
    gap: 10,
  },
  metric: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#F7F7F5',
  },
  metricWide: {
    flex: 1.45,
  },
  metricLabel: {
    fontFamily: 'Sohne-Buch',
    fontSize: 12,
    color: 'rgba(10,10,10,0.42)',
  },
  metricValue: {
    marginTop: 6,
    fontFamily: 'Sohne-Kraftig',
    fontSize: 18,
    letterSpacing: -0.4,
    color: '#0A0A0A',
  },
  actions: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 10,
  },
  action: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  actionIcon: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 72,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(10,10,10,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  actionLabel: {
    fontFamily: 'Sohne-Buch',
    fontSize: 12,
    color: 'rgba(10,10,10,0.55)',
  },
  alertCard: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: '#F7F7F5',
  },
  alertIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertText: {
    flex: 1,
    fontFamily: 'Sohne-Buch',
    fontSize: 13,
    lineHeight: 18,
    color: '#0A0A0A',
  },
  alertCta: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: '#0A0A0A',
  },
  alertCtaText: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 13,
    color: '#FFFFFF',
  },
  sectionHead: {
    marginTop: 28,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 17,
    letterSpacing: -0.3,
    color: '#0A0A0A',
  },
  sectionEdit: {
    fontFamily: 'Sohne-Buch',
    fontSize: 14,
    color: 'rgba(10,10,10,0.4)',
  },
  periods: {
    gap: 8,
    paddingBottom: 4,
  },
  periodPill: {
    minWidth: 44,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F7F5',
  },
  periodPillActive: {
    backgroundColor: '#0A0A0A',
  },
  periodText: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 13,
    color: 'rgba(10,10,10,0.5)',
  },
  periodTextActive: {
    color: '#FFFFFF',
  },
  chartCard: {
    marginTop: 14,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#F7F7F5',
  },
  chartHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  chartLabel: {
    fontFamily: 'Sohne-Buch',
    fontSize: 13,
    color: 'rgba(10,10,10,0.45)',
  },
  chartValue: {
    marginTop: 4,
    fontFamily: 'Sohne-Kraftig',
    fontSize: 22,
    letterSpacing: -0.5,
    color: '#0A0A0A',
  },
  chartRange: {
    marginTop: 4,
    fontFamily: 'Sohne-Buch',
    fontSize: 12,
    color: 'rgba(10,10,10,0.4)',
  },
  pctBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(28,138,92,0.12)',
  },
  pctText: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 12,
    color: '#1C8A5C',
  },
  chartSlot: {
    marginTop: 12,
    height: 112,
  },
  listHead: {
    marginTop: 28,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chevron: {
    fontFamily: 'Sohne-Leicht',
    fontSize: 22,
    color: 'rgba(10,10,10,0.28)',
    marginLeft: 4,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(10,10,10,0.08)',
    gap: 10,
  },
  listRowLast: {
    borderBottomWidth: 0,
  },
  listAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F7F7F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listAvatarText: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 14,
    color: '#0A0A0A',
  },
  listText: {
    flex: 1,
  },
  listTitle: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 15,
    letterSpacing: -0.2,
    color: '#0A0A0A',
  },
  listMeta: {
    marginTop: 2,
    fontFamily: 'Sohne-Buch',
    fontSize: 12,
    color: 'rgba(10,10,10,0.42)',
  },
  listAmount: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 14,
    color: '#0A0A0A',
  },
});
