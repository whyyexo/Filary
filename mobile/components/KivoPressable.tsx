import { Pressable, type PressableProps } from 'react-native';

import { useScrollLock } from '@/lib/kivo/scroll-lock';

type KivoPressableProps = PressableProps & {
  /** Bloque le scroll parent — réservé aux boutons glass (filtre, quick actions, etc.). */
  lockScroll?: boolean;
};

export function KivoPressable({
  lockScroll = false,
  onPressIn,
  onPressOut,
  onTouchStart,
  onTouchEnd,
  onTouchCancel,
  ...props
}: KivoPressableProps) {
  const { lockScroll: lock, unlockScroll: unlock } = useScrollLock();

  const maybeLock = () => {
    if (lockScroll) lock();
  };
  const maybeUnlock = () => {
    if (lockScroll) unlock();
  };

  return (
    <Pressable
      {...props}
      onTouchStart={(event) => {
        maybeLock();
        onTouchStart?.(event);
      }}
      onTouchEnd={(event) => {
        maybeUnlock();
        onTouchEnd?.(event);
      }}
      onTouchCancel={(event) => {
        maybeUnlock();
        onTouchCancel?.(event);
      }}
      onPressIn={(event) => {
        maybeLock();
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        maybeUnlock();
        onPressOut?.(event);
      }}
    />
  );
}
