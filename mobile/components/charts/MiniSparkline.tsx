import { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

type MiniSparklineProps = {
  values: number[];
  height?: number;
  stroke?: string;
  fillFrom?: string;
};

function buildSmoothPath(
  values: number[],
  width: number,
  height: number,
  padY = 2
): { line: string; area: string } {
  if (values.length < 2 || width <= 0) return { line: '', area: '' };

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const innerH = height - padY * 2;

  const points = values.map((v, i) => ({
    x: (i / (values.length - 1)) * width,
    y: padY + innerH - ((v - min) / range) * innerH,
  }));

  let line = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cpx = (prev.x + curr.x) / 2;
    line += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`;
  }

  const last = points[points.length - 1];
  const area = `${line} L ${last.x} ${height} L 0 ${height} Z`;
  return { line, area };
}

/** Mini courbe — même logique de spline que le chart principal, format compact. */
export function MiniSparkline({
  values,
  height = 28,
  stroke = '#0A0A0A',
  fillFrom = 'rgba(10,10,10,0.12)',
}: MiniSparklineProps) {
  const [width, setWidth] = useState(0);
  const gradientId = useMemo(
    () => `spark-${Math.random().toString(36).slice(2, 8)}`,
    []
  );

  const { line, area } = useMemo(
    () => buildSmoothPath(values, width, height),
    [values, width, height]
  );

  return (
    <View
      style={[styles.wrap, { height }]}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 && line ? (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={fillFrom} stopOpacity="1" />
              <Stop offset="1" stopColor={fillFrom} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Path d={area} fill={`url(#${gradientId})`} />
          <Path
            d={line}
            stroke={stroke}
            strokeWidth={1.5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
  },
});
