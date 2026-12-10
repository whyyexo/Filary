import { useCallback, useEffect, useRef, useState } from 'react';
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
import { ScrollLockProvider, useScrollLock } from '@/lib/kivo/scroll-lock';
import { kivoSpacing } from '@/lib/kivo/tokens';
import {
  FLOATING_TAB_BAR_HEIGHT,
  FLOATING_TAB_BAR_MARGIN,
} from '@/navbar-kit/components/FloatingTabBar';
import { useTabBarScrollCollapse } from '@/navbar-kit/lib/chrome';

type StatsShellProps = {
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
};

export function StatsShell({ children, contentStyle }: StatsShellProps) {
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

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 800));
    setRefreshing(false);
  }, []);

  return (
    <ScrollLockProvider>
    <HomeDropdownPortalProvider>
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <LockedScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad, paddingBottom: bottomPad },
          contentStyle,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.text}
            colors={[colors.text]}
            progressViewOffset={Platform.OS === 'ios' ? topPad : 0}
          />
        }
      >
        {children}
      </LockedScrollView>
    </View>
    </HomeDropdownPortalProvider>
    </ScrollLockProvider>
  );
}

function LockedScrollView({
  children,
  ...props
}: React.ComponentProps<typeof ScrollView>) {
  const ref = useRef<ScrollView>(null);
  const { registerScrollView } = useScrollLock();

  useEffect(() => {
    registerScrollView(ref.current);
    return () => registerScrollView(null);
  }, [registerScrollView]);

  return (
    <ScrollView ref={ref} {...props}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: {
    paddingHorizontal: kivoSpacing.lg,
    flexGrow: 1,
  },
});
