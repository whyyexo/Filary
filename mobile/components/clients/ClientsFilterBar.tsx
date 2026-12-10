import * as Haptics from 'expo-haptics';
import { useCallback, useRef } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

import {
  CLIENTS_OPTIONS_MENU_HEIGHT,
  CLIENTS_OPTIONS_MENU_WIDTH,
  ClientsOptionsMenu,
  type ClientsOptionsMenuLabels,
} from '@/components/clients/ClientsOptionsMenu';
import { useHomeDropdownPortal } from '@/components/home/HomeDropdownPortal';
import { FilterIcon } from '@/components/icons/FilterIcon';
import { KivoPillButton } from '@/components/ui/KivoPillButton';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import type { ClientFilter, ClientSort } from '@/lib/kivo/clients';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/tokens';

const FILTERS: ClientFilter[] = ['all', 'active', 'leads', 'inactive'];

type ClientsFilterBarProps = {
  filter: ClientFilter;
  sort: ClientSort;
  filterLabels: Record<ClientFilter, string>;
  menuLabels: ClientsOptionsMenuLabels;
  onFilterChange: (filter: ClientFilter) => void;
  onSortChange: (sort: ClientSort) => void;
  onMarkersPress?: () => void;
  onGroupsPress?: () => void;
  onCustomizePress?: () => void;
};

export function ClientsFilterBar({
  filter,
  sort,
  filterLabels,
  menuLabels,
  onFilterChange,
  onSortChange,
  onMarkersPress,
  onGroupsPress,
  onCustomizePress,
}: ClientsFilterBarProps) {
  const colors = useKivoColors();
  const triggerRef = useRef<View>(null);
  const portal = useHomeDropdownPortal();

  const tabOptions = FILTERS.map((id) => ({ id, label: filterLabels[id] }));

  const closeMenu = useCallback(() => {
    portal.dismiss('clients-options');
  }, [portal]);

  const openMenu = useCallback(() => {
    void Haptics.selectionAsync();

    triggerRef.current?.measureInWindow((x, y, width, height) => {
      const { width: windowWidth } = Dimensions.get('window');
      const menuWidth = CLIENTS_OPTIONS_MENU_WIDTH;
      const menuHeight = CLIENTS_OPTIONS_MENU_HEIGHT;
      const left = Math.min(
        Math.max(8, x + width - menuWidth),
        windowWidth - menuWidth - 8
      );
      const top = Math.max(8, y - menuHeight - 8);

      portal.present({
        id: 'clients-options',
        placement: { top, left, width: menuWidth },
        onDismiss: closeMenu,
        node: (
          <ClientsOptionsMenu
            sort={sort}
            labels={menuLabels}
            onSortChange={onSortChange}
            onMarkersPress={onMarkersPress ?? (() => {})}
            onGroupsPress={onGroupsPress ?? (() => {})}
            onCustomizePress={onCustomizePress ?? (() => {})}
            onClose={closeMenu}
          />
        ),
      });
    });
  }, [
    closeMenu,
    menuLabels,
    onCustomizePress,
    onGroupsPress,
    onMarkersPress,
    onSortChange,
    portal,
    sort,
  ]);

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.tabs}>
          <SegmentedTabs options={tabOptions} value={filter} onChange={onFilterChange} />
        </View>

        <View ref={triggerRef} collapsable={false}>
          <KivoPillButton
            compact
            variant="secondary"
            accessibilityLabel="Client options"
            icon={<FilterIcon size={18} color={colors.icon} />}
            onPress={openMenu}
            style={styles.optionsBtn}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: kivoSpacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: kivoSpacing.sm,
  },
  tabs: {
    flex: 1,
    minWidth: 0,
  },
  optionsBtn: {
    width: 36,
    height: 36,
    paddingHorizontal: 0,
  },
});
