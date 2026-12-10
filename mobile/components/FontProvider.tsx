import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState, type PropsWithChildren } from 'react';

import { AppLaunchOverlay } from '@/components/AppLaunchOverlay';
import { kivoFontAssets } from '@/lib/kivo/fonts';

SplashScreen.preventAutoHideAsync().catch(() => {});

export function FontProvider({ children }: PropsWithChildren) {
  const [loaded, error] = useFonts(kivoFontAssets);
  const [launchDone, setLaunchDone] = useState(false);

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <>
      {children}
      {!launchDone ? <AppLaunchOverlay onFinish={() => setLaunchDone(true)} /> : null}
    </>
  );
}
