import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LayoutChangeEvent, ScrollView, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoRadii } from '@/lib/kivo/tokens';

const SPRING = { damping: 22, stiffness: 280, mass: 0.7 } as const;

export type SegmentedTabOption<T extends string> = {
  id: T;
  label: string;
};

type SegmentedTabsProps<T extends string> = {
  options: SegmentedTabOption<T>[];
  value: T;
  onChange: (id: T) => void;
};

type SegmentLayout = { x: number; width: number };

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
}: SegmentedTabsProps<T>) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [layouts, setLayouts] = useState<Record<string, SegmentLayout>>({});
  const indicatorX = useSharedValue(0);
  const indicatorW = useSharedValue(0);

  const moveIndicator = useCallback(
    (id: string) => {
      const layout = layouts[id];
      if (!layout) return;
      indicatorX.value = withSpring(layout.x, SPRING);
      indicatorW.value = withSpring(layout.width, SPRING);
    },
    [indicatorW, indicatorX, layouts]
  );

  useEffect(() => {
    if (value) moveIndicator(value);
  }, [value, layouts, moveIndicator]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorW.value,
  }));

  const onSegmentLayout = (id: string) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    setLayouts((prev) => ({ ...prev, [id]: { x, width } }));
  };

  const pick = (id: T) => {
    if (id === value) return;
    void Haptics.selectionAsync();
    onChange(id);
  };

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', minHeight: 44 }}>
    <View style={styles.track}>
      {Object.keys(layouts).length === options.length ? (
        <Animated.View pointerEvents="none" style={[styles.indicator, indicatorStyle]} />
      ) : null}

      {options.map((option) => {
        const selected = option.id === value;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            hitSlop={{ top: 11, bottom: 11 }}
            onPress={() => pick(option.id)}
            onLayout={onSegmentLayout(option.id)}
            style={styles.segment}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
    </ScrollView>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    track: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.buttonSecondary,
      borderRadius: kivoRadii.pill,
      padding: 2,
      height: 22,
      position: 'relative',
    },
    indicator: {
      position: 'absolute',
      top: 2,
      bottom: 2,
      left: 0,
      borderRadius: kivoRadii.pill,
      backgroundColor: '#FFFFFF',
      shadowColor: '#000',
      shadowOpacity: 0.06,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 1 },
      elevation: 2,
    },
    segment: {
      height: 18,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 10,
      zIndex: 1,
    },
    label: {
      fontFamily: 'Sohne-Buch',
      fontSize: 11,
      color: colors.textSecondary,
      letterSpacing: -0.1,
    },
    labelSelected: {
      fontFamily: 'Sohne-Kraftig',
      color: colors.text,
    },
  });
}
