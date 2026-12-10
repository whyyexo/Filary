import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Dimensions, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassPressableShell } from '@/components/home/GlassPressable';
import { useHomeDropdownPortal } from '@/components/home/HomeDropdownPortal';
import { FilterIcon } from '@/components/icons/FilterIcon';
import {
  computeFilterMenuPlacement,
  estimateFilterMenuHeight,
} from '@/lib/kivo/filter-menu-layout';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { useHomeGlass } from '@/lib/kivo/use-home-glass';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/tokens';
import {
  FLOATING_TAB_BAR_HEIGHT,
  FLOATING_TAB_BAR_MARGIN,
} from '@/navbar-kit/components/FloatingTabBar';

const TRIGGER_SIZE = 32;
const ITEM_H = 40;

export type FilterOption = {
  id: string;
  label: string;
};

export type FilterSection = {
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (id: string) => void;
};

type SectionFilterDropdownProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sections: FilterSection[];
  onViewAll: () => void;
  viewAllLabel?: string;
};

function AnimatedFilterMenuShell({
  opensAbove,
  children,
}: {
  opensAbove: boolean;
  children: React.ReactNode;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withSpring(1, {
      damping: 13,
      stiffness: 190,
      mass: 0.62,
    });
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(progress.value, [0, 1], [0.74, 1]);
    const translateY = interpolate(progress.value, [0, 1], [opensAbove ? 36 : -36, 0]);
    const opacity = interpolate(progress.value, [0, 1], [0.35, 1]);

    return {
      opacity,
      transform: [{ translateY }, { scale }],
    };
  });

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

function FilterMenuPanel({
  opensAbove,
  sections,
  viewAllLabel,
  onViewAll,
  onPick,
}: {
  opensAbove: boolean;
  sections: FilterSection[];
  viewAllLabel: string;
  onViewAll: () => void;
  onPick: (section: FilterSection, id: string) => void;
}) {
  const colors = useKivoColors();
  const glass = useHomeGlass();
  const styles = useMemo(() => createMenuStyles(colors), [colors]);

  return (
    <AnimatedFilterMenuShell opensAbove={opensAbove}>
      <View style={styles.menuCard}>
        <View style={[styles.menuSurface, glass.homeMenuSurface]}>
          <View style={styles.menu}>
            <Pressable
              accessibilityRole="button"
              onPress={onViewAll}
              style={({ pressed }) => [styles.viewAllRow, pressed && glass.homeMenuRowHighlight]}
            >
              <Text style={styles.viewAllLabel}>{viewAllLabel}</Text>
            </Pressable>

            {sections.map((section) => (
              <View key={section.label}>
                <View style={styles.sectionDivider} />
                <Text style={styles.sectionLabel}>{section.label}</Text>
                {section.options.map((option) => {
                  const selected = option.id === section.value;
                  return (
                    <Pressable
                      key={option.id}
                      accessibilityRole="button"
                      onPress={() => onPick(section, option.id)}
                      style={({ pressed }) => [
                        styles.item,
                        (pressed || selected) && glass.homeMenuRowHighlight,
                      ]}
                    >
                      <View style={styles.checkSlot}>
                        {selected ? <Text style={styles.check}>✓</Text> : null}
                      </View>
                      <Text
                        style={[styles.itemLabel, selected && styles.itemLabelActive]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </View>
    </AnimatedFilterMenuShell>
  );
}

export function SectionFilterDropdown({
  open,
  onOpenChange,
  sections,
  onViewAll,
  viewAllLabel = 'View all',
}: SectionFilterDropdownProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createTriggerStyles(colors), [colors]);
  const triggerRef = useRef<View>(null);
  const portal = useHomeDropdownPortal();
  const insets = useSafeAreaInsets();
  const sectionsRef = useRef(sections);
  sectionsRef.current = sections;

  const menuId = 'section-filter';

  const close = useCallback(() => {
    portal.dismiss(menuId);
    onOpenChange(false);
  }, [onOpenChange, portal]);

  const pick = useCallback(
    (section: FilterSection, id: string) => {
      if (id !== section.value) {
        section.onChange(id);
        void Haptics.selectionAsync();
      }
      close();
    },
    [close]
  );

  const handleViewAll = useCallback(() => {
    void Haptics.selectionAsync();
    onViewAll();
    close();
  }, [close, onViewAll]);

  const openMenu = useCallback(() => {
    triggerRef.current?.measureInWindow((x, y, width, height) => {
      const currentSections = sectionsRef.current;
      const menuHeight = estimateFilterMenuHeight(currentSections);
      const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
      const placement = computeFilterMenuPlacement({
        anchor: { x, y, width, height },
        menuHeight,
        windowWidth,
        windowHeight,
        safeTop: insets.top,
        safeBottom:
          insets.bottom + FLOATING_TAB_BAR_HEIGHT + FLOATING_TAB_BAR_MARGIN + 8,
      });

      portal.present({
        id: menuId,
        placement: {
          top: placement.top,
          left: placement.left,
          width: placement.width,
        },
        onDismiss: close,
        node: (
          <FilterMenuPanel
            opensAbove={placement.opensAbove}
            sections={currentSections}
            viewAllLabel={viewAllLabel}
            onViewAll={handleViewAll}
            onPick={pick}
          />
        ),
      });
    });
  }, [close, handleViewAll, insets.bottom, insets.top, pick, portal, viewAllLabel]);

  const toggle = () => {
    void Haptics.selectionAsync();
    if (open) {
      close();
      return;
    }
    onOpenChange(true);
    requestAnimationFrame(() => openMenu());
  };

  return (
    <View ref={triggerRef} style={styles.root} collapsable={false}>
      <GlassPressableShell
        shadowStyle={styles.triggerShadow}
        glassStyle={styles.trigger}
        innerStyle={styles.triggerInner}
        accessibilityLabel="Filter"
        onPress={toggle}
      >
        <FilterIcon size={18} color={colors.icon} />
      </GlassPressableShell>
    </View>
  );
}

function createTriggerStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    root: {
      zIndex: 30,
      width: TRIGGER_SIZE,
      height: TRIGGER_SIZE,
    },
    triggerShadow: {
      shadowColor: '#000',
      shadowOpacity: Platform.OS === 'ios' ? 0.07 : 0.1,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
    trigger: {
      width: TRIGGER_SIZE,
      height: TRIGGER_SIZE,
      borderRadius: kivoRadii.pill,
    },
    triggerInner: {
      width: TRIGGER_SIZE,
      height: TRIGGER_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}

function createMenuStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    menuCard: {
      borderRadius: kivoRadii.md,
      shadowColor: '#000',
      shadowOpacity: Platform.OS === 'ios' ? 0.14 : 0.18,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: -8 },
      elevation: 16,
    },
    menuSurface: {
      borderRadius: kivoRadii.md,
    },
    menu: {
      paddingVertical: 4,
    },
    viewAllRow: {
      height: ITEM_H,
      marginHorizontal: 4,
      paddingHorizontal: kivoSpacing.lg - 4,
      justifyContent: 'center',
      borderRadius: kivoRadii.sm,
    },
    viewAllLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      color: colors.text,
      letterSpacing: -0.2,
    },
    sectionDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginHorizontal: kivoSpacing.md,
      marginVertical: 4,
    },
    sectionLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 12,
      color: colors.textMuted,
      paddingHorizontal: kivoSpacing.lg,
      paddingTop: kivoSpacing.sm,
      paddingBottom: 2,
      letterSpacing: 0.1,
    },
    item: {
      height: ITEM_H,
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 4,
      paddingRight: kivoSpacing.lg - 4,
      borderRadius: kivoRadii.sm,
    },
    checkSlot: {
      width: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    check: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.text,
    },
    itemLabel: {
      flex: 1,
      fontFamily: 'Sohne-Buch',
      fontSize: 15,
      color: colors.textSecondary,
      letterSpacing: -0.2,
    },
    itemLabelActive: {
      fontFamily: 'Sohne-Kraftig',
      color: colors.text,
    },
  });
}
