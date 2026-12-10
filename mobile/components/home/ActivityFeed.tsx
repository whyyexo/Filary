import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HomeEmptyState } from '@/components/home/HomeEmptyState';
import { HomeSection } from '@/components/home/HomeSection';
import { SectionFilterDropdown } from '@/components/home/SectionFilterDropdown';
import { TimeSquareIcon } from '@/components/icons/TimeSquareIcon';
import { useDemo } from '@/lib/kivo/demo';
import {
  ACTIVITY_DATE_OPTIONS,
  ACTIVITY_TYPE_OPTIONS,
} from '@/lib/kivo/home-filters';
import { getHomeActivity, type ActivityItem } from '@/lib/kivo/home-feed';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/tokens';

function ActivityRow({ item }: { item: ActivityItem }) {
  const colors = useKivoColors();
  const styles = useMemo(() => createRowStyles(colors), [colors]);

  return (
    <View style={styles.row}>
      <View style={styles.dot} />
      <View style={styles.copy}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </View>
    </View>
  );
}

type ActivityFeedProps = {
  filterOpen: boolean;
  onFilterOpenChange: (open: boolean) => void;
};

export function ActivityFeed({ filterOpen, onFilterOpenChange }: ActivityFeedProps) {
  const colors = useKivoColors();
  const { demoEnabled } = useDemo();
  const items = getHomeActivity(demoEnabled);
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  const viewAll = () => {
    void Haptics.selectionAsync();
  };

  return (
    <HomeSection
      title="Activity"
      headerAction={
        <SectionFilterDropdown
          open={filterOpen}
          onOpenChange={onFilterOpenChange}
          onViewAll={viewAll}
          sections={[
            {
              label: 'Type',
              options: ACTIVITY_TYPE_OPTIONS,
              value: typeFilter,
              onChange: setTypeFilter,
            },
            {
              label: 'Date',
              options: ACTIVITY_DATE_OPTIONS,
              value: dateFilter,
              onChange: setDateFilter,
            },
          ]}
        />
      }
    >
      {items.length > 0 ? (
        items.map((item) => <ActivityRow key={item.id} item={item} />)
      ) : (
        <HomeEmptyState
          icon={<TimeSquareIcon size={28} color={colors.textMuted} />}
          title="No activity found"
          subtitle="Your activity will be displayed here."
        />
      )}
    </HomeSection>
  );
}

function createRowStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: kivoSpacing.md,
      backgroundColor: colors.surface,
      borderRadius: kivoRadii.md,
      paddingVertical: kivoSpacing.md,
      paddingHorizontal: kivoSpacing.lg,
    },
    dot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.textMuted,
      marginTop: 6,
    },
    copy: {
      flex: 1,
      gap: 2,
    },
    title: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      color: colors.text,
      letterSpacing: -0.2,
    },
    subtitle: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
  });
}
