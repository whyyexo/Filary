import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBarActions } from '@/components/TopBarActions';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/tokens';
import {
  FLOATING_TAB_BAR_HEIGHT,
  FLOATING_TAB_BAR_MARGIN,
} from '@/navbar-kit/components/FloatingTabBar';

const HEADER_ROW_H = 48;

type ScreenShellProps = {
  children: React.ReactNode;
};

export function ScreenShell({ children }: ScreenShellProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const topPad = insets.top + kivoSpacing.xs;
  const bottomPad =
    FLOATING_TAB_BAR_HEIGHT + FLOATING_TAB_BAR_MARGIN + kivoSpacing.lg;

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.inner,
          { paddingTop: topPad, paddingBottom: bottomPad },
        ]}
      >
        <View style={styles.headerRow}>
          <TopBarActions />
        </View>
        <View style={styles.content}>{children}</View>
      </View>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    inner: {
      flex: 1,
      paddingHorizontal: kivoSpacing.lg,
    },
    headerRow: {
      height: HEADER_ROW_H,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'center',
      marginBottom: kivoSpacing.md,
    },
    content: {
      flex: 1,
    },
  });
}
