import { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useKivoColors } from '@/lib/kivo/kivo-theme';

type WorkProgressBarProps = {
  progress: number;
  style?: StyleProp<ViewStyle>;
};

export function WorkProgressBar({ progress, style }: WorkProgressBarProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <View style={[styles.track, style]} accessibilityRole="progressbar">
      <View style={[styles.fill, { width: `${clamped}%` }]} />
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    track: {
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      borderRadius: 2,
      backgroundColor: colors.growth,
    },
  });
}
