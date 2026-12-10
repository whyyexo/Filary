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
import { useKivoColors, useKivoTheme } from '@/lib/kivo/kivo-theme';
import {
  computeSimpleMenuPlacementBelow,
  estimateSimpleMenuHeight,
  PERIOD_MENU_WIDTH,
} from '@/lib/kivo/simple-menu-layout';
import {
  REVENUE_PERIODS,
  type RevenuePeriod,
} from '@/lib/kivo/revenue-periods';
import { useHomeGlass } from '@/lib/kivo/use-home-glass';
import { kivoRadii } from '@/lib/kivo/tokens';

const TRIGGER_H = 34;
const ITEM_H = 40;

type PeriodDropdownProps = {
  value: RevenuePeriod;
  onChange: (period: RevenuePeriod) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function AnimatedMenuShell({ children }: { children: React.ReactNode }) {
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
    const translateY = interpolate(progress.value, [0, 1], [-36, 0]);
    const opacity = interpolate(progress.value, [0, 1], [0.35, 1]);

    return {
      opacity,
      transform: [{ translateY }, { scale }],
    };
  });

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

function PeriodMenuPanel({
  value,
  onPick,
}: {
  value: RevenuePeriod;
  onPick: (period: RevenuePeriod) => void;
}) {
  const colors = useKivoColors();
  const { isDark } = useKivoTheme();
  const glass = useHomeGlass();
  const styles = useMemo(() => createMenuStyles(colors, isDark), [colors, isDark]);
  const activeIndex = REVENUE_PERIODS.indexOf(value);

  return (
    <AnimatedMenuShell>
      <View style={styles.menuCard}>
        <View style={[styles.menuSurface, glass.homeMenuSurface]}>
          <View style={styles.menu}>
            <View
              pointerEvents="none"
              style={[styles.indicator, { top: 4 + activeIndex * ITEM_H }]}
            />
            {REVENUE_PERIODS.map((period) => {
              const selected = period === value;
              return (
                <Pressable
                  key={period}
                  accessibilityRole="button"
                  onPress={() => onPick(period)}
                  style={({ pressed }) => [styles.item, pressed && glass.homeMenuRowHighlight]}
                >
                  <Text style={[styles.itemLabel, selected && styles.itemLabelActive]}>
                    {period}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </AnimatedMenuShell>
  );
}

export function PeriodDropdown({
  value,
  onChange,
  open,
  onOpenChange,
}: PeriodDropdownProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createTriggerStyles(colors), [colors]);
  const triggerRef = useRef<View>(null);
  const portal = useHomeDropdownPortal();
  const valueRef = useRef(value);
  valueRef.current = value;

  const close = useCallback(() => {
    portal.dismiss('period');
    onOpenChange(false);
  }, [onOpenChange, portal]);

  const pick = useCallback(
    (period: RevenuePeriod) => {
      if (period !== valueRef.current) {
        onChange(period);
        void Haptics.selectionAsync();
      }
      close();
    },
    [close, onChange]
  );

  const openMenu = useCallback(() => {
    triggerRef.current?.measureInWindow((x, y, width, height) => {
      const menuHeight = estimateSimpleMenuHeight(REVENUE_PERIODS.length);
      const { width: windowWidth } = Dimensions.get('window');
      const placement = computeSimpleMenuPlacementBelow({
        anchor: { x, y, width, height },
        menuHeight,
        windowWidth,
      });

      portal.present({
        id: 'period',
        placement,
        onDismiss: close,
        node: <PeriodMenuPanel value={valueRef.current} onPick={pick} />,
      });
    });
  }, [close, pick, portal]);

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
        accessibilityLabel={`Period ${value}`}
        onPress={toggle}
      >
        <Text style={styles.triggerLabel}>{value}</Text>
      </GlassPressableShell>
    </View>
  );
}

function createTriggerStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    root: {
      zIndex: 30,
      flexShrink: 0,
    },
    triggerShadow: {
      shadowColor: '#000',
      shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0.12,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 4,
    },
    trigger: {
      height: TRIGGER_H,
      minWidth: 48,
      borderRadius: kivoRadii.pill,
    },
    triggerInner: {
      height: TRIGGER_H,
      minWidth: 48,
      paddingHorizontal: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    triggerLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.text,
      letterSpacing: 0.2,
    },
  });
}

function createMenuStyles(colors: ReturnType<typeof useKivoColors>, isDark: boolean) {
  return StyleSheet.create({
    menuCard: {
      width: PERIOD_MENU_WIDTH,
      borderRadius: kivoRadii.md,
      shadowColor: '#000',
      shadowOpacity: Platform.OS === 'ios' ? 0.12 : 0.16,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
      elevation: 12,
    },
    menuSurface: {
      borderRadius: kivoRadii.md,
    },
    menu: {
      paddingVertical: 4,
    },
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
      alignItems: 'center',
      justifyContent: 'center',
      marginHorizontal: 4,
      borderRadius: kivoRadii.sm,
    },
    itemLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.textSecondary,
      letterSpacing: 0.2,
    },
    itemLabelActive: {
      color: colors.text,
    },
  });
}
