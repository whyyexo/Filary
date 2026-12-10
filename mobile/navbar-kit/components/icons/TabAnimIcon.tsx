import { useEffect, useRef, useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from 'react-native';

import {
  FRAME_MS,
  TAB_ICON_FRAMES,
  type TabIconKey,
} from '../../lib/tabIconFrames';

type TabAnimIconProps = {
  iconKey: TabIconKey;
  idleSource: ImageSourcePropType;
  size?: number;
  color: string;
  muted?: boolean;
  playToken?: number;
};

/** Icône tab Lordicon — séquence PNG frame par frame (~25 ms × 41 frames). */
export function TabAnimIcon({
  iconKey,
  idleSource,
  size = 26,
  color,
  muted = false,
  playToken = 0,
}: TabAnimIconProps) {
  const frames = TAB_ICON_FRAMES[iconKey];
  const [frameIndex, setFrameIndex] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const opacity = muted ? 0.45 : 1;

  useEffect(() => {
    if (playToken <= 0) return;

    if (intervalRef.current) clearInterval(intervalRef.current);

    let i = 0;
    setFrameIndex(0);
    intervalRef.current = setInterval(() => {
      i += 1;
      if (i >= frames.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = null;
        setFrameIndex(null);
        return;
      }
      setFrameIndex(i);
    }, FRAME_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [playToken, iconKey, frames]);

  const source = frameIndex != null ? frames[frameIndex] : idleSource;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Image
        source={source}
        style={{ width: size, height: size, tintColor: color, opacity }}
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
