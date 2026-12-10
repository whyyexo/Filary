import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { ChatIcon } from './icons/ChatIcon';
import { NotificationIcon } from './icons/NotificationIcon';
import { useHomeGlass } from '@/lib/kivo/use-home-glass';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/tokens';

const ICON_SIZE = 26;
const BTN_W = 48;
const PILL_HEIGHT = 48;

type TopBarActionsProps = {
  onMessagesPress?: () => void;
  onNotificationsPress?: () => void;
};

export function TopBarActions({
  onMessagesPress,
  onNotificationsPress,
}: TopBarActionsProps) {
  const router = useRouter();
  const Surface = Platform.OS === 'ios' && isLiquidGlassAvailable() ? GlassView : View;
  const colors = useKivoColors();
  const glass = useHomeGlass();
  const styles = useMemo(() => createStyles(), []);

  const handleMessages = () => {
    void Haptics.selectionAsync();
    if (onMessagesPress) onMessagesPress();
    else router.push({ pathname: '/workspace', params: { surface: 'intelligence' } });
  };

  const handleNotifications = () => {
    void Haptics.selectionAsync();
    if (onNotificationsPress) onNotificationsPress();
    else router.push({ pathname: '/workspace', params: { surface: 'invoices' } });
  };

  return (
    <View style={styles.shadowHost}>
      <Surface style={[styles.pill, Surface === View && glass.homeButtonSurface]} {...(Surface === GlassView ? { glassEffectStyle: 'regular' as const, colorScheme: 'light' as const } : {})}>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filary Intelligence"
            onPress={handleMessages}
            style={styles.actionBtn}
          >
            <ChatIcon size={ICON_SIZE} color={colors.icon} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Invoices"
            onPress={handleNotifications}
            style={styles.actionBtn}
          >
            <NotificationIcon size={ICON_SIZE} color={colors.icon} />
          </Pressable>
        </View>
      </Surface>
    </View>
  );
}

function createStyles() {
  return StyleSheet.create({
    shadowHost: {
      borderRadius: 999,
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
      paddingHorizontal: kivoSpacing.xs,
    },
    actionBtn: {
      width: BTN_W,
      height: PILL_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
