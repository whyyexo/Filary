import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HomeEmptyState } from '@/components/home/HomeEmptyState';
import { HomeSection } from '@/components/home/HomeSection';
import { SectionFilterDropdown } from '@/components/home/SectionFilterDropdown';
import { DangerIcon } from '@/components/icons/DangerIcon';
import { useDemo } from '@/lib/kivo/demo';
import {
  ATTENTION_DATE_OPTIONS,
  ATTENTION_TYPE_OPTIONS,
} from '@/lib/kivo/home-filters';
import { getHomeAttention, type AttentionItem } from '@/lib/kivo/home-feed';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/tokens';

function AttentionRow({
  item,
  onPress,
}: {
  item: AttentionItem;
  onPress: () => void;
}) {
  const colors = useKivoColors();
  const styles = useMemo(() => createRowStyles(colors), [colors]);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.row}
    >
      <View style={styles.copy}>
        <Text style={styles.label}>{item.label}</Text>
        {item.detail ? <Text style={styles.detail}>{item.detail}</Text> : null}
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

type NeedsAttentionProps = {
  filterOpen: boolean;
  onFilterOpenChange: (open: boolean) => void;
};

export function NeedsAttention({ filterOpen, onFilterOpenChange }: NeedsAttentionProps) {
  const colors = useKivoColors();
  const { demoEnabled } = useDemo();
  const items = getHomeAttention(demoEnabled);
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  const openItem = () => {
    void Haptics.selectionAsync();
  };

  const viewAll = () => {
    void Haptics.selectionAsync();
  };

  return (
    <HomeSection
      title="Needs attention"
      headerAction={
        <SectionFilterDropdown
          open={filterOpen}
          onOpenChange={onFilterOpenChange}
          onViewAll={viewAll}
          sections={[
            {
              label: 'Type',
              options: ATTENTION_TYPE_OPTIONS,
              value: typeFilter,
              onChange: setTypeFilter,
            },
            {
              label: 'Date',
              options: ATTENTION_DATE_OPTIONS,
              value: dateFilter,
              onChange: setDateFilter,
            },
          ]}
        />
      }
    >
      {items.length > 0 ? (
        items.map((item) => (
          <AttentionRow key={item.id} item={item} onPress={openItem} />
        ))
      ) : (
        <HomeEmptyState
          icon={<DangerIcon size={28} color={colors.textMuted} />}
          title="Nothing needs attention"
          subtitle="Important items will be displayed here."
        />
      )}
    </HomeSection>
  );
}

function createRowStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: kivoSpacing.md,
      backgroundColor: colors.surface,
      borderRadius: kivoRadii.md,
      paddingVertical: kivoSpacing.md,
      paddingHorizontal: kivoSpacing.lg,
    },
    copy: {
      flex: 1,
      gap: 2,
    },
    label: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      color: colors.text,
      letterSpacing: -0.2,
    },
    detail: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    chevron: {
      fontFamily: 'Sohne-Buch',
      fontSize: 22,
      color: colors.textMuted,
      marginTop: -2,
    },
  });
}
