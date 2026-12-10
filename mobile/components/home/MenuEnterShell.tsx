import { useCallback, useEffect, type ReactNode } from 'react';
import { type StyleProp, type ViewStyle, type ViewProps } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import {
  finishTabEnterSkip,
  notifyTabFocused,
  shouldSkipTabEnter,
} from '@/lib/kivo/tab-enter';

const MENU_ENTER_DRIFT = 10;
const SCREEN_ENTER_DRIFT = 22;
const MENU_DELAY = 0;
const SCREEN_BASE_DELAY = 0;

/** Apple-like ease-out — smooth deceleration without feeling stiff. */
const ENTER_EASE = Easing.bezier(0.22, 1, 0.36, 1);

const SPRING = {
  damping: 26,
  stiffness: 210,
  mass: 0.82,
} as const;

type MenuEnterShellProps = {
  opensAbove?: boolean;
  drift?: number;
  delay?: number;
  replayOnFocus?: boolean;
  /** Identifiant de l'onglet pour gérer skip au retour d'une fiche. */
  enterKey?: string;
  scaleOnEnter?: boolean;
  style?: StyleProp<ViewStyle>;
  pointerEvents?: ViewProps['pointerEvents'];
  children: ReactNode;
};

export function MenuEnterShell({
  opensAbove = false,
  drift,
  delay: delayProp,
  replayOnFocus = false,
  enterKey,
  scaleOnEnter = true,
  style,
  pointerEvents,
  children,
}: MenuEnterShellProps) {
  const enterDrift = drift ?? (replayOnFocus ? SCREEN_ENTER_DRIFT : MENU_ENTER_DRIFT);
  const delay = delayProp ?? (replayOnFocus ? SCREEN_BASE_DELAY : MENU_DELAY);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(opensAbove ? -enterDrift : enterDrift);
  const scale = useSharedValue(scaleOnEnter ? 0.98 : 1);

  const run = useCallback(() => {
    const fromY = opensAbove ? -enterDrift : enterDrift;

    opacity.value = 0;
    translateY.value = fromY;
    if (scaleOnEnter) scale.value = 0.98;

    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 460, easing: ENTER_EASE })
    );
    translateY.value = withDelay(delay, withSpring(0, SPRING));
    if (scaleOnEnter) {
      scale.value = withDelay(delay, withSpring(1, SPRING));
    }
  }, [delay, enterDrift, opacity, opensAbove, scale, scaleOnEnter, translateY]);

  const snapVisible = useCallback(() => {
    opacity.value = 1;
    translateY.value = 0;
    if (scaleOnEnter) scale.value = 1;
  }, [opacity, scale, scaleOnEnter, translateY]);

  useEffect(() => {
    if (!replayOnFocus) {
      run();
    }
  }, [replayOnFocus, run]);

  useFocusEffect(
    useCallback(() => {
      if (!replayOnFocus) return;

      if (enterKey) {
        notifyTabFocused(enterKey);
      }

      if (enterKey && shouldSkipTabEnter(enterKey)) {
        snapVisible();
        queueMicrotask(() => finishTabEnterSkip(enterKey));
        return;
      }

      run();
    }, [enterKey, replayOnFocus, run, snapVisible])
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      ...(scaleOnEnter ? [{ scale: scale.value }] : []),
    ],
  }));

  return (
    <Animated.View pointerEvents={pointerEvents} style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
}
