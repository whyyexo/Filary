import { useCallback, useState } from 'react';
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HomeDropdownPortalProvider } from '@/components/home/HomeDropdownPortal';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/tokens';
import {
  FLOATING_TAB_BAR_HEIGHT,
  FLOATING_TAB_BAR_MARGIN,
} from '@/navbar-kit/components/FloatingTabBar';
import { useTabBarScrollCollapse } from '@/navbar-kit/lib/chrome';

type ClientsShellProps = {
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  onRefresh?: () => void | Promise<void>;
};

export function ClientsShell({
  children,
  contentStyle,
  onRefresh,
}: ClientsShellProps) {
  const colors = useKivoColors();
  const insets = useSafeAreaInsets();
  const { onScroll, scrollEventThrottle } = useTabBarScrollCollapse();
  const [refreshing, setRefreshing] = useState(false);

  const topPad = insets.top + kivoSpacing.xs;
  const bottomPad =
    FLOATING_TAB_BAR_HEIGHT +
    insets.bottom +
    FLOATING_TAB_BAR_MARGIN +
    kivoSpacing.xl;

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await onRefresh?.();
      await new Promise((resolve) => setTimeout(resolve, 600));
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh]);

  return (
    <HomeDropdownPortalProvider>
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          alwaysBounceVertical
          bounces
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: bottomPad },
            contentStyle,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.text}
              colors={[colors.text]}
              progressViewOffset={Platform.OS === 'ios' ? 0 : 0}
            />
          }
        >
          <View style={[styles.topSpacer, { height: topPad }]} />
          <View style={styles.content}>{children}</View>
        </ScrollView>
      </View>
    </HomeDropdownPortalProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
  },
  topSpacer: {
    width: '100%',
  },
  content: {
    paddingHorizontal: kivoSpacing.lg,
  },
});
