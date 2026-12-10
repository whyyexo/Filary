import { useCallback, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { ClientListRow } from '@/components/clients/ClientListRow';
import { ClientsEmptyState } from '@/components/clients/ClientsEmptyState';
import { ClientsFilterBar } from '@/components/clients/ClientsFilterBar';
import {
  ClientsSearchBar,
} from '@/components/clients/ClientsSearchBar';
import { ClientsShell } from '@/components/clients/ClientsShell';
import { MenuEnterShell } from '@/components/home/MenuEnterShell';
import { getClientsCopy } from '@/lib/i18n/clients-labels';
import { useI18n } from '@/lib/i18n';
import {
  filterClients,
  getClients,
  getClientsSummary,
  sortClients,
  type ClientFilter,
  type ClientSort,
} from '@/lib/kivo/clients';
import { useDemo } from '@/lib/kivo/demo';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { markTabDetailNavigation } from '@/lib/kivo/tab-enter';
import { formatCurrency } from '@/lib/kivo/locale';
import { kivoSpacing } from '@/lib/kivo/tokens';

export default function ClientsScreen() {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const { locale } = useI18n();
  const { demoEnabled } = useDemo();
  const copy = getClientsCopy(locale);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ClientFilter>('all');
  const [sort, setSort] = useState<ClientSort>('revenue');
  const [dataVersion, setDataVersion] = useState(0);

  const clientsSource = useMemo(
    () => getClients(demoEnabled),
    [demoEnabled, dataVersion]
  );

  const summary = getClientsSummary(clientsSource);

  const clients = useMemo(() => {
    const filtered = filterClients(clientsSource, filter, query);
    return sortClients(filtered, sort);
  }, [clientsSource, filter, query, sort]);

  const monthlyFormatted = formatCurrency(summary.monthlyTotal).formatted;

  const openClient = (id: string) => {
    markTabDetailNavigation('clients');
    router.push(`/client/${id}`);
  };

  const handleRefresh = useCallback(async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    setDataVersion((v) => v + 1);
  }, []);

  const showComingSoon = (title: string) => {
    Alert.alert(title, locale === 'fr' ? 'Bientôt disponible.' : 'Coming soon.');
  };

  return (
    <ClientsShell onRefresh={handleRefresh}>
      <MenuEnterShell replayOnFocus enterKey="clients" delay={40} scaleOnEnter={false}>
        <View style={styles.summary}>
          <Text style={styles.subtitle}>{copy.activeClients(summary.activeCount)}</Text>
          <Text style={styles.revenueLine}>{copy.thisMonth(monthlyFormatted)}</Text>
        </View>
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus enterKey="clients" delay={80} scaleOnEnter={false}>
        <ClientsSearchBar
          value={query}
          onChangeText={setQuery}
          placeholder={copy.searchPlaceholder}
        />
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus enterKey="clients" delay={120} scaleOnEnter={false}>
        <View style={styles.filters}>
          <ClientsFilterBar
            filter={filter}
            sort={sort}
            filterLabels={copy.filters}
            menuLabels={{
              sortSection: copy.menu.sortSection,
              sortOptions: copy.sortOptions,
              markersBanners: copy.menu.markersBanners,
              clientGroups: copy.menu.clientGroups,
              customizeFilters: copy.menu.customizeFilters,
            }}
            onFilterChange={setFilter}
            onSortChange={setSort}
            onMarkersPress={() => showComingSoon(copy.menu.markersBanners)}
            onGroupsPress={() => showComingSoon(copy.menu.clientGroups)}
            onCustomizePress={() => showComingSoon(copy.menu.customizeFilters)}
          />
        </View>
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus enterKey="clients" delay={160} scaleOnEnter={false}>
        <View style={styles.list}>
          {clients.length > 0 ? (
            clients.map((client, index) => (
              <ClientListRow
                key={client.id}
                client={client}
                onPress={() => openClient(client.id)}
                showDivider={index < clients.length - 1}
              />
            ))
          ) : (
            <ClientsEmptyState
              title={copy.emptyTitle}
              subtitle={copy.emptySubtitle}
              actionLabel={copy.emptyAction}
              onAction={() => showComingSoon(copy.emptyAction)}
            />
          )}
        </View>
      </MenuEnterShell>
    </ClientsShell>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    summary: {
      gap: 4,
      marginBottom: kivoSpacing.lg,
    },
    subtitle: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textMuted,
      letterSpacing: 0.1,
    },
    revenueLine: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 22,
      color: colors.text,
      letterSpacing: -0.4,
      fontVariant: ['tabular-nums'],
    },
    filters: {
      marginTop: kivoSpacing.lg,
      marginBottom: kivoSpacing.sm,
    },
    list: {
      marginTop: kivoSpacing.xs,
    },
  });
}
