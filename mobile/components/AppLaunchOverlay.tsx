import { useEffect } from 'react';
import { Dimensions, Image, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { kivoPalette } from '@/lib/kivo/colors';
import {
  KIVO_LOGO_ASPECT,
  kivoLogoDarkSource,
} from '@/lib/kivo/logo-assets';

const LOGO_HEIGHT = 40;
const MIN_VISIBLE_MS = 1100;
const SWIPE_MS = 520;
const EXIT_EASE = Easing.bezier(0.22, 1, 0.36, 1);
const SCREEN_HEIGHT = Dimensions.get('window').height;

type AppLaunchOverlayProps = {
  onFinish: () => void;
};

export function AppLaunchOverlay({ onFinish }: AppLaunchOverlayProps) {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(
      MIN_VISIBLE_MS,
      withTiming(-SCREEN_HEIGHT, { duration: SWIPE_MS, easing: EXIT_EASE }, (finished) => {
        if (finished) {
          runOnJS(onFinish)();
        }
      })
    );
  }, [onFinish, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.screen, animatedStyle]} pointerEvents="auto">
      <Image
        source={kivoLogoDarkSource}
        accessibilityLabel="Filary"
        style={styles.logo}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    zIndex: 100000,
    elevation: 100000,
    backgroundColor: kivoPalette.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    height: LOGO_HEIGHT,
    width: LOGO_HEIGHT * KIVO_LOGO_ASPECT,
  },
});
