import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, PanResponder, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import type { StackSeries } from '@/lib/kivo/stats-demo';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { useScrollLock } from '@/lib/kivo/scroll-lock';
import { kivoSpacing } from '@/lib/kivo/tokens';

const PAD = { top: 12, bottom: 8, left: 0, right: 0 };

export type ChartFocus = {
  index: number;
  total: number;
  label: string;
};

type Props = {
  labels: string[];
  stacks: StackSeries[];
  height?: number;
  showLegend?: boolean;
  onScrub?: (focus: ChartFocus | null) => void;
};

export function StackedAreaChart({
  labels,
  stacks,
  height = 200,
  showLegend = true,
  onScrub,
}: Props) {
  const colors = useKivoColors();
  const { lockScroll, unlockScroll } = useScrollLock();
  const [width, setWidth] = useState(0);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [focus, setFocus] = useState<number | null>(null);

  const visible = useMemo(
    () => stacks.filter((s) => !hidden[s.key]),
    [hidden, stacks]
  );

  const geometry = useMemo(() => {
    if (width <= 0 || labels.length < 2 || visible.length === 0) return null;
    const n = labels.length;
    const innerW = width - PAD.right;
    const innerH = height - PAD.top - PAD.bottom;
    const xs = labels.map((_, i) => (i / (n - 1)) * innerW);

    const totals = labels.map((_, i) =>
      visible.reduce((sum, s) => sum + (s.values[i] ?? 0), 0)
    );
    const max = Math.max(...totals, 1);

    const cum = labels.map(() => 0);
    const built = visible.map((series) => {
      const tops = labels.map((_, i) => {
        const v = series.values[i] ?? 0;
        const bottom = cum[i];
        cum[i] += v;
        const top = cum[i];
        return {
          x: xs[i],
          yTop: PAD.top + innerH - (top / max) * innerH,
          yBot: PAD.top + innerH - (bottom / max) * innerH,
        };
      });
      return { series, pts: tops };
    });

    return built.map(({ series, pts }) => {
      let d = `M ${pts[0].x} ${pts[0].yTop}`;
      for (let i = 1; i < pts.length; i++) {
        d += ` L ${pts[i].x} ${pts[i].yTop}`;
      }
      for (let i = pts.length - 1; i >= 0; i--) {
        d += ` L ${pts[i].x} ${pts[i].yBot}`;
      }
      d += ' Z';
      const strokeD = pts
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.yTop}`)
        .join(' ');
      return { key: series.key, color: series.color, label: series.label, d, strokeD };
    });
  }, [height, labels, visible, width]);

  const totals = useMemo(
    () =>
      labels.map((_, i) => visible.reduce((sum, s) => sum + (s.values[i] ?? 0), 0)),
    [labels, visible]
  );

  const lastIndex = useRef<number | null>(null);

  const report = useCallback(
    (x: number) => {
      if (width <= 0 || labels.length < 2) return;
      const span = Math.max(width - PAD.right, 1);
      const t = Math.max(0, Math.min(1, x / span));
      const index = Math.round(t * (labels.length - 1));
      if (lastIndex.current === index) return;
      lastIndex.current = index;
      void Haptics.selectionAsync();
      setFocus(index);
      onScrub?.({
        index,
        total: totals[index] ?? 0,
        label: labels[index] ?? '',
      });
    },
    [labels, onScrub, totals, width]
  );

  const clear = useCallback(() => {
    lastIndex.current = null;
    setFocus(null);
    onScrub?.(null);
    unlockScroll();
  }, [onScrub, unlockScroll]);

  const reportRef = useRef(report);
  const clearRef = useRef(clear);
  const lockRef = useRef(lockScroll);
  reportRef.current = report;
  clearRef.current = clear;
  lockRef.current = lockScroll;

  const scrub = useRef(
    PanResponder.create({
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: (event) => {
        lockRef.current();
        reportRef.current(event.nativeEvent.locationX);
      },
      onPanResponderMove: (event) => {
        reportRef.current(event.nativeEvent.locationX);
      },
      onPanResponderRelease: () => {
        clearRef.current();
      },
      onPanResponderTerminate: () => {
        clearRef.current();
      },
    })
  ).current;

  const marker = useMemo(() => {
    if (focus == null || width <= 0 || labels.length < 2) return null;
    const innerH = height - PAD.top - PAD.bottom;
    const max = Math.max(...totals, 1);
    const span = Math.max(width - PAD.right, 1);
    const x = (focus / (labels.length - 1)) * span;
    const y = PAD.top + innerH - ((totals[focus] ?? 0) / max) * innerH;
    return { x, y };
  }, [focus, height, labels.length, totals, width]);

  const onLayout = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
  };

  return (
    <View onLayout={onLayout}>
      <View style={{ height }} collapsable={false} {...scrub.panHandlers}>
        {width > 0 && geometry ? (
          <Svg width={width} height={height} pointerEvents="none">
            <Defs>
              {geometry.map((layer) => (
                <LinearGradient
                  key={`g-${layer.key}`}
                  id={`fill-${layer.key}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <Stop offset="0" stopColor={layer.color} stopOpacity="0.28" />
                  <Stop offset="1" stopColor={layer.color} stopOpacity="0" />
                </LinearGradient>
              ))}
            </Defs>
            {geometry.map((layer) => (
              <Path key={layer.key} d={layer.d} fill={`url(#fill-${layer.key})`} />
            ))}
            {geometry.map((layer) => (
              <Path
                key={`line-${layer.key}`}
                d={layer.strokeD}
                fill="none"
                stroke={layer.color}
                strokeWidth={1.5}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            {marker ? (
              <>
                <Line
                  x1={marker.x}
                  x2={marker.x}
                  y1={PAD.top}
                  y2={height - PAD.bottom}
                  stroke={colors.text}
                  strokeOpacity={0.35}
                  strokeWidth={1}
                  strokeDasharray="2 4"
                />
                <Circle
                  cx={marker.x}
                  cy={marker.y}
                  r={5}
                  fill={geometry[geometry.length - 1]?.color ?? colors.text}
                />
              </>
            ) : null}
          </Svg>
        ) : null}
      </View>

      {showLegend ? <View style={styles.legend}>
        {stacks.map((s) => {
          const off = !!hidden[s.key];
          return (
            <Text
              key={s.key}
              onPress={() => setHidden((h) => ({ ...h, [s.key]: !h[s.key] }))}
              style={[
                styles.legendItem,
                { color: off ? colors.textMuted : colors.text },
                off && styles.legendOff,
              ]}
            >
              <Text style={{ color: s.color }}>● </Text>
              {s.label}
            </Text>
          );
        })}
      </View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: kivoSpacing.sm,
    marginTop: kivoSpacing.md,
  },
  legendItem: {
    fontFamily: 'Sohne-Buch',
    fontSize: 12,
  },
  legendOff: {
    textDecorationLine: 'line-through',
    opacity: 0.55,
  },
});
