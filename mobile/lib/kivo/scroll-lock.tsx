import { createContext, useCallback, useContext, useMemo, useRef } from 'react';
import type { ScrollView as RNScrollView } from 'react-native';

type ScrollLockContextValue = {
  registerScrollView: (ref: RNScrollView | null) => void;
  lockScroll: () => void;
  unlockScroll: () => void;
};

const ScrollLockContext = createContext<ScrollLockContextValue>({
  registerScrollView: () => {},
  lockScroll: () => {},
  unlockScroll: () => {},
});

export function ScrollLockProvider({ children }: { children: React.ReactNode }) {
  const scrollRef = useRef<RNScrollView | null>(null);
  const lockCount = useRef(0);

  const registerScrollView = useCallback((ref: RNScrollView | null) => {
    scrollRef.current = ref;
  }, []);

  const lockScroll = useCallback(() => {
    lockCount.current += 1;
    scrollRef.current?.setNativeProps({ scrollEnabled: false });
  }, []);

  const unlockScroll = useCallback(() => {
    lockCount.current = Math.max(0, lockCount.current - 1);
    if (lockCount.current === 0) {
      scrollRef.current?.setNativeProps({ scrollEnabled: true });
    }
  }, []);

  const value = useMemo(
    () => ({ registerScrollView, lockScroll, unlockScroll }),
    [registerScrollView, lockScroll, unlockScroll]
  );

  return (
    <ScrollLockContext.Provider value={value}>{children}</ScrollLockContext.Provider>
  );
}

export function useScrollLock() {
  return useContext(ScrollLockContext);
}
