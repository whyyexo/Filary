import { useCallback, useState } from 'react';
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBarActions } from '@/components/TopBarActions';
import { HomeDropdownPortalProvider } from '@/components/home/HomeDropdownPortal';
import { MenuEnterShell } from '@/components/home/MenuEnterShell';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { ScrollLockProvider, useScrollLock } from '@/lib/kivo/scroll-lock';
import { kivoSpacing } from '@/lib/kivo/tokens';
import {
  FLOATING_TAB_BAR_HEIGHT,
  FLOATING_TAB_BAR_MARGIN,
} from '@/navbar-kit/components/FloatingTabBar';
import { useTabBarScrollCollapse } from '@/navbar-kit/lib/chrome';

type HomeShellProps = {
  children: React.ReactNode | ((refreshKey: number) => React.ReactNode);
  contentStyle?: StyleProp<ViewStyle>;
  overlayOpen?: boolean;
  onCloseOverlay?: () => void;
  /** Header actions intégrées à la page (ex. layout type fintech). */
  hideStickyActions?: boolean;
};

export function HomeShell({
  children,
  contentStyle,
  overlayOpen = false,
  onCloseOverlay,
  hideStickyActions = false,
}: HomeShellProps) {
  return (
    <ScrollLockProvider>
      <HomeDropdownPortalProvider>
        <HomeShellBody
          contentStyle={contentStyle}
          overlayOpen={overlayOpen}
          onCloseOverlay={onCloseOverlay}
          hideStickyActions={hideStickyActions}
        >
          {children}
        </HomeShellBody>
      </HomeDropdownPortalProvider>
    </ScrollLockProvider>
  );
}

function HomeShellBody({
  children,
  contentStyle,
  overlayOpen = false,
  onCloseOverlay,
  hideStickyActions = false,
}: HomeShellProps) {
  const colors = useKivoColors();
  const { registerScrollView } = useScrollLock();
  const { onScroll, scrollEventThrottle } = useTabBarScrollCollapse();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const topPad = insets.top + kivoSpacing.xs;
  const bottomPad =
    FLOATING_TAB_BAR_HEIGHT +
    insets.bottom +
    FLOATING_TAB_BAR_MARGIN +
    kivoSpacing.xl;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1400));
    setRefreshKey((k) => k + 1);
    setRefreshing(false);
  }, []);

  const body = typeof children === 'function' ? children(refreshKey) : children;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        ref={registerScrollView}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        alwaysBounceVertical
        bounces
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
        {body}
      </ScrollView>

      {!hideStickyActions ? (
        <MenuEnterShell
          replayOnFocus
          scaleOnEnter={false}
          style={styles.stickyEnter}
          pointerEvents="box-none"
        >
          <View
            pointerEvents="box-none"
            style={[styles.stickyActions, { top: topPad, right: kivoSpacing.lg }]}
          >
            <TopBarActions />
          </View>
        </MenuEnterShell>
      ) : null}

      {overlayOpen && onCloseOverlay ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          style={styles.dismiss}
          onPress={onCloseOverlay}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: kivoSpacing.lg,
    flexGrow: 1,
  },
  stickyEnter: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    zIndex: 50,
  },
  stickyActions: {
    position: 'absolute',
  },
  dismiss: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    zIndex: 25,
  },
});
