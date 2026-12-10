import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClientsIcon } from '@/navbar-kit/components/icons/ClientsIcon';
import { ProfileIcon } from '@/navbar-kit/components/icons/ProfileIcon';
import { TabStaticIcon } from '@/navbar-kit/components/icons/TabStaticIcon';
import { LiquidGlass } from '@/navbar-kit/components/LiquidGlass';

export const SHOT_TAB_BAR_HEIGHT = 58;
export const SHOT_TAB_BAR_MARGIN = 16;

export type ShotTab = 'home' | 'clients' | 'projects' | 'stats' | 'more';

const HOME_ICON = require('../../navbar-kit/assets/icons/tab/home.png');
const WORK_ICON = require('../../navbar-kit/assets/icons/tab/briefcase.png');
const STATS_ICON = require('../../navbar-kit/assets/icons/tab/inbox.png');

const TABS: { id: ShotTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'clients', label: 'Clients' },
  { id: 'projects', label: 'Work' },
  { id: 'stats', label: 'Stats' },
  { id: 'more', label: 'More' },
];

type ShotTabBarProps = {
  active: ShotTab;
};

/** Navbar liquid glass visuelle — pour captures uniquement. */
export function ShotTabBar({ active }: ShotTabBarProps) {
  const insets = useSafeAreaInsets();
  const dockPad = Math.max(insets.bottom - 4, 8);

  return (
    <View pointerEvents="none" style={[styles.wrap, { paddingBottom: dockPad }]}>
      <View style={styles.pillShell}>
        <LiquidGlass
          glassEffectStyle="regular"
          isInteractive
          style={styles.navPill}
        >
          <View style={styles.row}>
            {TABS.map((tab) => (
              <Tab key={tab.id} icon={tab.id} label={tab.label} focused={active === tab.id} />
            ))}
          </View>
        </LiquidGlass>
      </View>
    </View>
  );
}

function Tab({
  icon,
  label,
  focused,
}: {
  icon: ShotTab;
  label: string;
  focused: boolean;
}) {
  const color = focused ? '#0A0A0A' : 'rgba(10,10,10,0.38)';
  return (
    <Pressable style={styles.tab}>
      {focused ? <View style={styles.activeBubble} pointerEvents="none" /> : null}
      <View style={[styles.iconBox, { opacity: focused ? 1 : 0.55 }]}>
        {icon === 'clients' ? (
          <ClientsIcon size={24} color={color} />
        ) : icon === 'more' ? (
          <ProfileIcon size={24} color={color} />
        ) : (
          <TabStaticIcon
            source={
              icon === 'projects'
                ? WORK_ICON
                : icon === 'stats'
                  ? STATS_ICON
                  : HOME_ICON
            }
            size={24}
            color={color}
            muted={!focused}
          />
        )}
      </View>
      <Text style={[styles.label, { color }, focused && styles.labelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 40,
    paddingHorizontal: SHOT_TAB_BAR_MARGIN,
  },
  pillShell: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    borderRadius: 999,
    overflow: 'hidden',
  },
  navPill: {
    width: '100%',
    height: SHOT_TAB_BAR_HEIGHT,
    borderRadius: 999,
    overflow: 'hidden',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    position: 'relative',
  },
  activeBubble: {
    position: 'absolute',
    top: 6,
    width: 56,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(10,10,10,0.08)',
  },
  iconBox: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  label: {
    fontFamily: 'Sohne-Buch',
    fontSize: 9,
    letterSpacing: 0.02,
    zIndex: 1,
  },
  labelActive: {
    fontFamily: 'Sohne-Kraftig',
  },
});
