import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Dimensions, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { GlassPressableShell } from '@/components/home/GlassPressable';
import { useHomeDropdownPortal } from '@/components/home/HomeDropdownPortal';
import { IconlyArrowDown } from '@/components/icons/IconlyArrows';
import { FilterIcon } from '@/components/icons/FilterIcon';
import { useKivoColors, useKivoTheme } from '@/lib/kivo/kivo-theme';
import {
  computeSimpleMenuPlacementBelow,
  estimateSimpleMenuHeight,
} from '@/lib/kivo/simple-menu-layout';
import { useHomeGlass } from '@/lib/kivo/use-home-glass';
import { kivoRadii } from '@/lib/kivo/tokens';

const TRIGGER_H = 32;
const ITEM_H = 40;

export type StatsMenuOption = { id: string; label: string };

type StatsMenuProps = {
  value: string;
  options: StatsMenuOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (id: string) => void;
  menuWidth?: number;
  variant?: 'label' | 'icon';
  align?: 'start' | 'end';
};

function MenuPanel({
  value,
  options,
  width,
  onPick,
}: {
  value: string;
  options: StatsMenuOption[];
  width: number;
  onPick: (id: string) => void;
}) {
  const colors = useKivoColors();
  const { isDark } = useKivoTheme();
  const glass = useHomeGlass();
  const styles = useMemo(() => createMenuStyles(colors, isDark, width), [colors, isDark, width]);
  const progress = useSharedValue(0);
  const activeIndex = Math.max(0, options.findIndex((o) => o.id === value));

  useEffect(() => {
    progress.value = withSpring(1, { damping: 13, stiffness: 190, mass: 0.62 });
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0.35, 1]),
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [-28, 0]) },
      { scale: interpolate(progress.value, [0, 1], [0.82, 1]) },
    ],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <View style={styles.menuCard}>
        <View style={[styles.menuSurface, glass.homeMenuSurface]}>
          <View style={styles.menu}>
            <View pointerEvents="none" style={[styles.indicator, { top: 4 + activeIndex * ITEM_H }]} />
            {options.map((option) => {
              const selected = option.id === value;
              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="button"
                  onPress={() => onPick(option.id)}
                  style={({ pressed }) => [styles.item, pressed && glass.homeMenuRowHighlight]}
                >
                  <Text style={[styles.itemLabel, selected && styles.itemLabelActive]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

export function StatsMenu({
  value,
  options,
  open,
  onOpenChange,
  onChange,
  menuWidth = 148,
  variant = 'label',
  align = 'end',
}: StatsMenuProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createTriggerStyles(colors), [colors]);
  const triggerRef = useRef<View>(null);
  const portal = useHomeDropdownPortal();
  const valueRef = useRef(value);
  valueRef.current = value;
  const label = options.find((o) => o.id === value)?.label ?? value;

  const menuId = useRef(`stats-${Math.random().toString(36).slice(2, 8)}`).current;

  const close = useCallback(() => {
    portal.dismiss(menuId);
    onOpenChange(false);
  }, [menuId, onOpenChange, portal]);

  const pick = useCallback(
    (id: string) => {
      if (id !== valueRef.current) {
        onChange(id);
        void Haptics.selectionAsync();
      }
      close();
    },
    [close, onChange]
  );

  const openMenu = useCallback(() => {
    triggerRef.current?.measureInWindow((x, y, width, height) => {
      const menuHeight = estimateSimpleMenuHeight(options.length);
      const { width: windowWidth } = Dimensions.get('window');
      const placement = computeSimpleMenuPlacementBelow({
        anchor: { x, y, width, height },
        menuHeight,
        menuWidth,
        windowWidth,
        align,
      });
      portal.present({
        id: menuId,
        placement,
        onDismiss: close,
        node: (
          <MenuPanel
            value={valueRef.current}
            options={options}
            width={menuWidth}
            onPick={pick}
          />
        ),
      });
    });
  }, [align, close, menuWidth, options, pick, portal]);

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
    <View ref={triggerRef} collapsable={false}>
      <GlassPressableShell
        shadowStyle={variant === 'icon' ? styles.iconShadow : styles.triggerShadow}
        glassStyle={variant === 'icon' ? styles.iconGlass : styles.trigger}
        innerStyle={variant === 'icon' ? styles.iconInner : styles.triggerInner}
        accessibilityLabel={label}
        onPress={toggle}
      >
        {variant === 'icon' ? (
          <FilterIcon size={16} color={colors.icon} />
        ) : (
          <>
            <Text style={styles.triggerLabel}>{label}</Text>
            <IconlyArrowDown size={14} color={colors.textMuted} strokeWidth={1.6} />
          </>
        )}
      </GlassPressableShell>
    </View>
  );
}

function createTriggerStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    triggerShadow: {
      shadowColor: '#000',
      shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0.12,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 },
      elevation: 3,
    },
    trigger: {
      height: TRIGGER_H,
      borderRadius: kivoRadii.pill,
    },
    triggerInner: {
      height: TRIGGER_H,
      paddingLeft: 12,
      paddingRight: 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    triggerLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.text,
      letterSpacing: -0.1,
    },
    iconShadow: {
      width: TRIGGER_H,
      height: TRIGGER_H,
      borderRadius: kivoRadii.pill,
      shadowColor: '#000',
      shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0.12,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 },
      elevation: 3,
    },
    iconGlass: {
      width: TRIGGER_H,
      height: TRIGGER_H,
      borderRadius: kivoRadii.pill,
    },
    iconInner: {
      width: TRIGGER_H,
      height: TRIGGER_H,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}

function createMenuStyles(
  colors: ReturnType<typeof useKivoColors>,
  isDark: boolean,
  width: number
) {
  return StyleSheet.create({
    menuCard: {
      width,
      borderRadius: kivoRadii.md,
      shadowColor: '#000',
      shadowOpacity: Platform.OS === 'ios' ? 0.12 : 0.16,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
      elevation: 12,
    },
    menuSurface: { borderRadius: kivoRadii.md },
    menu: { paddingVertical: 4 },
    indicator: {
      position: 'absolute',
      left: 4,
      right: 4,
      height: ITEM_H,
      borderRadius: kivoRadii.sm,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(28, 28, 30, 0.08)',
    },
    item: {
      height: ITEM_H,
      justifyContent: 'center',
      paddingHorizontal: 14,
      marginHorizontal: 4,
      borderRadius: kivoRadii.sm,
    },
    itemLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.textSecondary,
    },
    itemLabelActive: { color: colors.text },
  });
}
