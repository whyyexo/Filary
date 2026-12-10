import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { useKivoColors } from '@/lib/kivo/kivo-theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

const CHART_H = 112;
const PAD_LEFT = 2;
const PAD_BOTTOM = 12;
const BLIP_R = 2.5;
const BLIP_STROKE = 1.25;
const PULSE_R = 5.5;
const BLIP_PAD = PULSE_R + 8;

type ChartPoint = { x: number; y: number };

function getChartPoints(values: number[], width: number, height: number): ChartPoint[] {
  if (values.length < 2 || width <= 0) return [];

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const innerW = width - PAD_LEFT - BLIP_PAD;
  const innerH = height - BLIP_PAD - PAD_BOTTOM;

  return values.map((v, i) => ({
    x: PAD_LEFT + (i / (values.length - 1)) * innerW,
    y: BLIP_PAD + innerH - ((v - min) / range) * innerH,
  }));
}

function buildPath(points: ChartPoint[]): string {
  if (points.length < 2) return '';

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cpx = (prev.x + curr.x) / 2;
    d += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  return d;
}

function estimateLength(pathD: string, width: number) {
  if (!pathD) return 1;
  return Math.max(width * 1.4, 120);
}

const LINE_EASE = Easing.bezier(0.22, 1, 0.36, 1);
const LINE_DURATION = 1320;

type AnimatedLineChartProps = {
  values: number[];
  startDelay?: number;
};

export function AnimatedLineChart({ values, startDelay = 0 }: AnimatedLineChartProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const gradientId = useMemo(
    () => `chart-${Math.random().toString(36).slice(2, 9)}`,
    []
  );
  const [width, setWidth] = useState(0);
  const progress = useSharedValue(0);
  const pulseOpacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const pathLen = useSharedValue(1);
  const chartEndX = useSharedValue(0);

  const valuesKey = values.join(',');

  const geometry = useMemo(() => {
    const points = getChartPoints(values, width, CHART_H);
    const last = points[points.length - 1];
    const pathD = buildPath(points);
    const fillD =
      pathD && last
        ? `${pathD} L ${last.x} ${CHART_H - PAD_BOTTOM} L ${PAD_LEFT} ${CHART_H - PAD_BOTTOM} Z`
        : '';

    return {
      pathD,
      fillD,
      lastX: last?.x ?? 0,
      lastY: last?.y ?? 0,
      hasGeometry: Boolean(pathD && last && fillD),
    };
  }, [valuesKey, width]);

  const onLayout = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
  };

  const startAnimations = useCallback(
    (pathD: string, endX: number) => {
      const len = estimateLength(pathD, width);
      pathLen.value = len;
      chartEndX.value = endX;
      progress.value = 0;
      pulseOpacity.value = 0;
      pulseScale.value = 1;

      progress.value = withDelay(
        startDelay,
        withTiming(
          1,
          { duration: LINE_DURATION, easing: LINE_EASE },
          (finished) => {
            'worklet';
            if (!finished) return;

            pulseOpacity.value = withRepeat(
              withSequence(
                withTiming(0.5, { duration: 320, easing: Easing.out(Easing.quad) }),
                withTiming(0, { duration: 560, easing: Easing.in(Easing.quad) })
              ),
              -1,
              false
            );
            pulseScale.value = withRepeat(
              withSequence(
                withTiming(1.7, { duration: 320, easing: Easing.out(Easing.quad) }),
                withTiming(1, { duration: 560, easing: Easing.in(Easing.quad) })
              ),
              -1,
              false
            );
          }
        )
      );
    },
    [chartEndX, pathLen, progress, pulseOpacity, pulseScale, startDelay, width]
  );

  const lastAnimatedKey = useRef('');
  const focusCount = useRef(0);

  useEffect(() => {
    if (width <= 0 || !geometry.hasGeometry) return;

    const animationKey = `${valuesKey}:${width}`;
    if (lastAnimatedKey.current === animationKey) return;
    lastAnimatedKey.current = animationKey;

    startAnimations(geometry.pathD, geometry.lastX);
  }, [
    geometry.hasGeometry,
    geometry.lastX,
    geometry.pathD,
    startAnimations,
    valuesKey,
    width,
  ]);

  useFocusEffect(
    useCallback(() => {
      focusCount.current += 1;
      if (focusCount.current <= 1) return;
      if (width <= 0 || !geometry.hasGeometry) return;
      startAnimations(geometry.pathD, geometry.lastX);
    }, [geometry.hasGeometry, geometry.lastX, geometry.pathD, startAnimations, width])
  );

  const lineProps = useAnimatedProps(() => ({
    strokeDasharray: pathLen.value,
    strokeDashoffset: pathLen.value * (1 - progress.value),
  }));

  const fillClipProps = useAnimatedProps(() => ({
    width: chartEndX.value * progress.value,
  }));

  const blipStyle = useAnimatedStyle(() => ({
    opacity: progress.value > 0.992 ? 1 : 0,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <View style={styles.wrap} onLayout={onLayout}>
      {width > 0 && geometry.hasGeometry ? (
        <>
          <Svg width={width} height={CHART_H} style={styles.svg}>
            <Defs>
              <ClipPath id={`${gradientId}-clip`}>
                <AnimatedRect
                  x={0}
                  y={0}
                  height={CHART_H}
                  animatedProps={fillClipProps}
                />
              </ClipPath>
              <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.text} stopOpacity="0.12" />
                <Stop offset="1" stopColor={colors.text} stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <G clipPath={`url(#${gradientId}-clip)`}>
              <Path d={geometry.fillD} fill={`url(#${gradientId})`} />
            </G>
            <AnimatedPath
              d={geometry.pathD}
              stroke={colors.text}
              strokeWidth={1.6}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              animatedProps={lineProps}
            />
          </Svg>

          <Animated.View
            pointerEvents="none"
            style={[
              styles.pulseRing,
              {
                left: geometry.lastX - PULSE_R,
                top: geometry.lastY - PULSE_R,
                width: PULSE_R * 2,
                height: PULSE_R * 2,
                borderRadius: PULSE_R,
              },
              pulseStyle,
            ]}
          />
          <Animated.View
            pointerEvents="none"
            style={[
              styles.blip,
              {
                left: geometry.lastX - BLIP_R - BLIP_STROKE,
                top: geometry.lastY - BLIP_R - BLIP_STROKE,
                width: (BLIP_R + BLIP_STROKE) * 2,
                height: (BLIP_R + BLIP_STROKE) * 2,
                borderRadius: BLIP_R + BLIP_STROKE,
              },
              blipStyle,
            ]}
          />
        </>
      ) : null}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    wrap: {
      width: '100%',
      height: CHART_H,
      marginTop: 8,
      marginRight: -BLIP_PAD,
      overflow: 'visible',
      zIndex: 2,
    },
    svg: {
      overflow: 'visible',
    },
    blip: {
      position: 'absolute',
      borderWidth: BLIP_STROKE,
      borderColor: colors.text,
      backgroundColor: 'transparent',
    },
    pulseRing: {
      position: 'absolute',
      borderWidth: 1,
      borderColor: colors.text,
      backgroundColor: 'transparent',
    },
  });
}
