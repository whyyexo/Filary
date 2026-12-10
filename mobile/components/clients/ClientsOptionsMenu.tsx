import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SlidersIcon } from '@/components/icons/SlidersIcon';
import { KivoColorMarker } from '@/components/ui/KivoColorMarker';
import { CLIENT_MARKER_COLORS } from '@/lib/kivo/client-markers';
import type { ClientSort } from '@/lib/kivo/clients';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { useHomeGlass } from '@/lib/kivo/use-home-glass';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/tokens';

const SORTS: ClientSort[] = ['recent', 'revenue', 'name'];

export const CLIENTS_OPTIONS_MENU_WIDTH = 220;
export const CLIENTS_OPTIONS_MENU_HEIGHT = 268;

export type ClientsOptionsMenuLabels = {
  sortSection: string;
  sortOptions: Record<ClientSort, string>;
  markersBanners: string;
  clientGroups: string;
  customizeFilters: string;
};

type ClientsOptionsMenuProps = {
  sort: ClientSort;
  labels: ClientsOptionsMenuLabels;
  onSortChange: (sort: ClientSort) => void;
  onMarkersPress: () => void;
  onGroupsPress: () => void;
  onCustomizePress: () => void;
  onClose: () => void;
};

export function ClientsOptionsMenu({
  sort,
  labels,
  onSortChange,
  onMarkersPress,
  onGroupsPress,
  onCustomizePress,
  onClose,
}: ClientsOptionsMenuProps) {
  const colors = useKivoColors();
  const glass = useHomeGlass();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const pickSort = (next: ClientSort) => {
    void Haptics.selectionAsync();
    onSortChange(next);
    onClose();
  };

  const runAction = (action: () => void) => {
    void Haptics.selectionAsync();
    action();
    onClose();
  };

  return (
    <View style={styles.card}>
      <Text style={styles.sectionLabel}>{labels.sortSection}</Text>

      {SORTS.map((id) => {
        const selected = sort === id;
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            onPress={() => pickSort(id)}
            style={({ pressed }) => [
              styles.row,
              (pressed || selected) && glass.homeMenuRowHighlight,
            ]}
          >
            <View style={styles.rowInner}>
              {selected ? <View style={styles.dot} /> : <View style={styles.dotSpacer} />}
              <Text style={[styles.rowText, selected && styles.rowTextSelected]}>
                {labels.sortOptions[id]}
              </Text>
            </View>
          </Pressable>
        );
      })}

      <View style={styles.divider} />

      <Pressable
        accessibilityRole="button"
        onPress={() => runAction(onMarkersPress)}
        style={({ pressed }) => [styles.row, pressed && glass.homeMenuRowHighlight]}
      >
        <View style={styles.rowInner}>
          <View style={styles.markerPreview}>
            <KivoColorMarker color={CLIENT_MARKER_COLORS.vip} size="sm" />
            <KivoColorMarker color={CLIENT_MARKER_COLORS.overdue} size="sm" />
            <KivoColorMarker color={CLIENT_MARKER_COLORS.lead} size="sm" />
          </View>
          <Text style={styles.rowText}>{labels.markersBanners}</Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => runAction(onGroupsPress)}
        style={({ pressed }) => [styles.row, pressed && glass.homeMenuRowHighlight]}
      >
        <View style={styles.rowInner}>
          <View style={styles.dotSpacer} />
          <Text style={styles.rowText}>{labels.clientGroups}</Text>
        </View>
      </Pressable>

      <View style={styles.divider} />

      <Pressable
        accessibilityRole="button"
        onPress={() => runAction(onCustomizePress)}
        style={({ pressed }) => [styles.customizeBtn, pressed && styles.customizePressed]}
      >
        <SlidersIcon size={16} color={colors.text} />
        <Text style={styles.customizeLabel}>{labels.customizeFilters}</Text>
      </Pressable>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: kivoRadii.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      paddingVertical: 6,
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 8,
    },
    sectionLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 11,
      color: colors.textMuted,
      letterSpacing: 0.2,
      textTransform: 'uppercase',
      paddingHorizontal: kivoSpacing.md,
      paddingTop: 4,
      paddingBottom: 2,
    },
    row: {
      minHeight: 36,
      justifyContent: 'center',
      marginHorizontal: 4,
      borderRadius: kivoRadii.sm,
      paddingHorizontal: kivoSpacing.sm,
    },
    rowInner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    markerPreview: {
      width: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.text,
    },
    dotSpacer: {
      width: 6,
      height: 6,
    },
    rowText: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
      letterSpacing: -0.1,
    },
    rowTextSelected: {
      fontFamily: 'Sohne-Kraftig',
      color: colors.text,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginHorizontal: kivoSpacing.md,
      marginVertical: 4,
    },
    customizeBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginHorizontal: 8,
      marginTop: 2,
      marginBottom: 4,
      height: 40,
      borderRadius: kivoRadii.pill,
      backgroundColor: colors.buttonSecondary,
    },
    customizePressed: {
      opacity: 0.75,
    },
    customizeLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.text,
      letterSpacing: -0.1,
    },
  });
}
