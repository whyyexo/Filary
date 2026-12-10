import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { formatRegionMoney } from '@/lib/kivo/locale';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;
const ROLL_MS = 560;

type RollingMoneyProps = {
  value: number;
  color: string;
  fontSize?: number;
};

function RollingDigit({
  digit,
  height,
  width,
  color,
  fontSize,
}: {
  digit: number;
  height: number;
  width: number;
  color: string;
  fontSize: number;
}) {
  const y = useSharedValue(-digit * height);

  useEffect(() => {
    y.value = withTiming(-digit * height, {
      duration: ROLL_MS,
      easing: Easing.out(Easing.cubic),
    });
  }, [digit, height, y]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
  }));

  return (
    <View style={{ height, width, overflow: 'hidden' }}>
      <Animated.View style={style}>
        {DIGITS.map((glyph) => (
          <Text
            key={glyph}
            style={{
              height,
              lineHeight: height,
              fontSize,
              color,
              fontFamily: 'Sohne-Kraftig',
              textAlign: 'center',
              fontVariant: ['tabular-nums'],
            }}
          >
            {glyph}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

/** Same idea as NumberFlow: each digit column rolls into the new value. */
export function RollingMoney({ value, color, fontSize = 40 }: RollingMoneyProps) {
  const { sign, grouped, mark, region } = formatRegionMoney(value);
  const height = Math.round(fontSize * 1.12);
  const digitWidth = Math.round(fontSize * 0.62);

  return (
    <View style={[styles.row, { height }]}>
      {sign ? (
        <Text style={[styles.sign, { color, fontSize, lineHeight: height }]}>{sign}</Text>
      ) : null}
      {grouped.split('').map((char, index) => {
        const place = grouped.length - index;
        if (char === ' ') {
          return <View key={`gap-${place}`} style={{ width: Math.round(fontSize * 0.28) }} />;
        }
        return (
          <RollingDigit
            key={`d-${place}`}
            digit={Number(char)}
            height={height}
            width={digitWidth}
            color={color}
            fontSize={fontSize}
          />
        );
      })}
      <Text style={[styles.mark, { color, fontSize, lineHeight: height }]}>{mark}</Text>
      <Text style={[styles.region, { color, fontSize, lineHeight: height }]}>{region}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  sign: {
    fontFamily: 'Sohne-Kraftig',
    marginRight: 1,
  },
  mark: {
    fontFamily: 'Sohne-Halbfett',
    marginLeft: 8,
  },
  region: {
    fontFamily: 'Sohne-Halbfett',
    letterSpacing: -0.3,
  },
});
