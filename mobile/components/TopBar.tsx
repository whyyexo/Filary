import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatIcon } from './icons/ChatIcon';
import { KivoLogo } from '@/components/KivoLogo';
import { NotificationIcon } from './icons/NotificationIcon';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { useHomeGlass } from '@/lib/kivo/use-home-glass';
import { kivoSpacing } from '@/lib/kivo/tokens';

const ICON_SIZE = 22;
const BTN_SIZE = 40;
const PILL_HEIGHT = 44;

type TopBarProps = {
  onMessagesPress?: () => void;
  onNotificationsPress?: () => void;
};

export function TopBar({ onMessagesPress, onNotificationsPress }: TopBarProps) {
  const insets = useSafeAreaInsets();
  const colors = useKivoColors();
  const glass = useHomeGlass();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleMessages = () => {
    void Haptics.selectionAsync();
    onMessagesPress?.();
  };

  const handleNotifications = () => {
    void Haptics.selectionAsync();
    onNotificationsPress?.();
  };

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + kivoSpacing.sm }]}>
      <View style={styles.row}>
        <KivoLogo height={22} />

        <View style={styles.actionsShadow}>
          <View style={[styles.pill, glass.homeButtonSurface]}>
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Messages"
                onPress={handleMessages}
                style={styles.actionBtn}
              >
                <ChatIcon size={ICON_SIZE} color={colors.icon} />
              </Pressable>
              <View style={styles.divider} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Notifications"
                onPress={handleNotifications}
                style={styles.actionBtn}
              >
                <NotificationIcon size={ICON_SIZE} color={colors.icon} />
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    wrap: {
      paddingHorizontal: kivoSpacing.lg,
      paddingBottom: kivoSpacing.sm,
      backgroundColor: colors.background,
    },
    row: {
      height: PILL_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    actionsShadow: {
      shadowColor: '#000',
      shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0.12,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 4 },
      elevation: 4,
    },
    pill: {
      height: PILL_HEIGHT,
      borderRadius: 999,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      height: PILL_HEIGHT,
      paddingHorizontal: 2,
    },
    actionBtn: {
      width: BTN_SIZE + 4,
      height: BTN_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    divider: {
      width: StyleSheet.hairlineWidth,
      height: 20,
      backgroundColor: colors.border,
    },
  });
}
