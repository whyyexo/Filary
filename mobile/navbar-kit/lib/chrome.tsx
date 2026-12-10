import { useFocusEffect } from 'expo-router';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

type ChromeContextValue = {
  tabBarHidden: boolean;
  tabBarCompact: boolean;
  setTabBarCompact: (compact: boolean) => void;
  pushTabBarHidden: () => void;
  popTabBarHidden: () => void;
};

const ChromeContext = createContext<ChromeContextValue | null>(null);

export function ChromeProvider({ children }: PropsWithChildren) {
  const [tabBarHidden, setTabBarHidden] = useState(false);
  const [tabBarCompact, setTabBarCompact] = useState(false);
  const hideCount = useRef(0);

  const pushTabBarHidden = useCallback(() => {
    hideCount.current += 1;
    setTabBarHidden(true);
  }, []);

  const popTabBarHidden = useCallback(() => {
    hideCount.current = Math.max(0, hideCount.current - 1);
    setTabBarHidden(hideCount.current > 0);
  }, []);

  const value = useMemo(
    () => ({
      tabBarHidden,
      tabBarCompact,
      setTabBarCompact,
      pushTabBarHidden,
      popTabBarHidden,
    }),
    [tabBarHidden, tabBarCompact, pushTabBarHidden, popTabBarHidden]
  );

  return <ChromeContext.Provider value={value}>{children}</ChromeContext.Provider>;
}

/** Scroll down → compact (hide labels). Scroll up → expand. */
export function useTabBarScrollCollapse() {
  const { setTabBarCompact } = useChrome();
  const lastY = useRef(0);
  const compactRef = useRef(false);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      const dy = y - lastY.current;
      lastY.current = y;

      if (y <= 12) {
        if (compactRef.current) {
          compactRef.current = false;
          setTabBarCompact(false);
        }
        return;
      }

      if (dy > 6 && !compactRef.current) {
        compactRef.current = true;
        setTabBarCompact(true);
      } else if (dy < -6 && compactRef.current) {
        compactRef.current = false;
        setTabBarCompact(false);
      }
    },
    [setTabBarCompact]
  );

  return { onScroll, scrollEventThrottle: 16 as const };
}

export function useChrome() {
  const ctx = useContext(ChromeContext);
  if (!ctx) throw new Error('useChrome must be used within ChromeProvider');
  return ctx;
}

export function useHideTabBarWhile(open: boolean) {
  const { pushTabBarHidden, popTabBarHidden } = useChrome();
  const held = useRef(false);

  useEffect(() => {
    if (open && !held.current) {
      held.current = true;
      pushTabBarHidden();
    } else if (!open && held.current) {
      held.current = false;
      popTabBarHidden();
    }
    return () => {
      if (held.current) {
        held.current = false;
        popTabBarHidden();
      }
    };
  }, [open, pushTabBarHidden, popTabBarHidden]);
}

export function useHideTabBarOnFocus() {
  const { pushTabBarHidden, popTabBarHidden } = useChrome();

  useFocusEffect(
    useCallback(() => {
      pushTabBarHidden();
      return () => {
        popTabBarHidden();
      };
    }, [pushTabBarHidden, popTabBarHidden])
  );
}
