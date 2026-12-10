import { StyleSheet, View } from 'react-native';

type KivoColorMarkerProps = {
  color: string;
  size?: 'sm' | 'md' | 'lg';
};

const HEIGHTS = { sm: 12, md: 18, lg: 24 } as const;
const WIDTHS = { sm: 2, md: 3, lg: 3 } as const;

export function KivoColorMarker({ color, size = 'md' }: KivoColorMarkerProps) {
  if (!color || color === 'transparent') return null;

  return (
    <View
      style={[
        styles.marker,
        {
          width: WIDTHS[size],
          height: HEIGHTS[size],
          backgroundColor: color,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  marker: {
    borderRadius: 2,
  },
});
