import { useEffect, useState } from 'react';
import { AppState, Image, StyleSheet, Text, View } from 'react-native';

import { kivoPalette } from '@/lib/kivo/colors';
import {
  KIVO_LOGO_ASPECT,
  kivoLogoColorbackSource,
} from '@/lib/kivo/logo-assets';

export function PrivacyOverlay() {
  const [visible, setVisible] = useState(AppState.currentState !== 'active');

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setVisible(state !== 'active');
    });

    return () => subscription.remove();
  }, []);

  return (
    <View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[styles.overlay, !visible && styles.hidden]}
    >
      <Image
        source={kivoLogoColorbackSource}
        accessibilityLabel="Filary"
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.secured}>Secured by Filary</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    zIndex: 99999,
    elevation: 99999,
    backgroundColor: kivoPalette.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  hidden: {
    opacity: 0,
    zIndex: -1,
    elevation: -1,
  },
  secured: {
    fontFamily: 'Sohne-Buch',
    fontSize: 14,
    letterSpacing: 0.1,
    color: kivoPalette.grey,
  },
  logo: {
    height: 32,
    width: 32 * KIVO_LOGO_ASPECT,
  },
});
