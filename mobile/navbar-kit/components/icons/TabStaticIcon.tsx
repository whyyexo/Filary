import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';

type TabStaticIconProps = {
  source: ImageSourcePropType;
  size?: number;
  color: string;
  muted?: boolean;
};

export function TabStaticIcon({
  source,
  size = 26,
  color,
  muted = false,
}: TabStaticIconProps) {
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Image
        source={source}
        style={{
          width: size,
          height: size,
          tintColor: color,
          opacity: muted ? 0.45 : 1,
        }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
