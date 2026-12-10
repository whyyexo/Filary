import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { kivoPalette, type KivoPaletteColor } from '@/lib/kivo/colors';
import type { KivoSemanticColors } from '@/lib/kivo/semantic-colors';
import { kivoSpacing } from '@/lib/kivo/theme';

type PalettePreviewProps = {
  title: string;
  colors: KivoSemanticColors;
  textColor: string;
  mutedColor: string;
  borderColor: string;
};

const BASE_SWATCHES: { key: KivoPaletteColor; label: string }[] = [
  { key: 'black', label: 'black' },
  { key: 'white', label: 'white' },
  { key: 'offWhite', label: 'offWhite' },
  { key: 'night', label: 'night' },
  { key: 'nightCard', label: 'nightCard' },
  { key: 'grey', label: 'grey' },
  { key: 'accent', label: 'accent' },
  { key: 'growth', label: 'growth' },
  { key: 'danger', label: 'danger' },
];

const SEMANTIC_KEYS: (keyof KivoSemanticColors)[] = [
  'background',
  'surface',
  'elevated',
  'text',
  'textSecondary',
  'textMuted',
  'border',
  'accent',
  'growth',
  'success',
  'danger',
];

export function PalettePreview({
  title,
  colors,
  textColor,
  mutedColor,
  borderColor,
}: PalettePreviewProps) {
  const semanticSwatches = useMemo(
    () =>
      SEMANTIC_KEYS.map((key) => ({
        key,
        value: colors[key],
      })),
    [colors]
  );

  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: mutedColor }]}>{title}</Text>
      <View style={styles.grid}>
        {semanticSwatches.map(({ key, value }) => (
          <View key={key} style={styles.swatchItem}>
            <View
              style={[
                styles.swatch,
                { backgroundColor: value, borderColor },
              ]}
            />
            <Text style={[styles.label, { color: textColor }]} numberOfLines={1}>
              {key}
            </Text>
            <Text style={[styles.hex, { color: mutedColor }]} numberOfLines={1}>
              {value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function BasePalettePreview({
  title,
  textColor,
  mutedColor,
  borderColor,
}: {
  title: string;
  textColor: string;
  mutedColor: string;
  borderColor: string;
}) {
  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: mutedColor }]}>{title}</Text>
      <View style={styles.grid}>
        {BASE_SWATCHES.map(({ key, label }) => (
          <View key={key} style={styles.swatchItem}>
            <View
              style={[
                styles.swatch,
                { backgroundColor: kivoPalette[key], borderColor },
              ]}
            />
            <Text style={[styles.label, { color: textColor }]} numberOfLines={1}>
              {label}
            </Text>
            <Text style={[styles.hex, { color: mutedColor }]} numberOfLines={1}>
              {kivoPalette[key]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: kivoSpacing.sm,
    marginBottom: kivoSpacing.lg,
  },
  title: {
    fontFamily: 'Sohne-Buch',
    fontSize: 13,
    letterSpacing: 0.1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: kivoSpacing.sm,
  },
  swatchItem: {
    width: '30%',
    minWidth: 96,
    gap: 4,
  },
  swatch: {
    height: 36,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  label: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 11,
    letterSpacing: -0.1,
  },
  hex: {
    fontFamily: 'Sohne-Buch',
    fontSize: 10,
    letterSpacing: 0,
  },
});
