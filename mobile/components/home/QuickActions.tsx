import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { GlassPressableShell } from '@/components/home/GlassPressable';
import { ClientIcon } from '@/components/icons/ClientIcon';
import { InvoiceIcon } from '@/components/icons/InvoiceIcon';
import { ProjectIcon } from '@/components/icons/ProjectIcon';
import { ServicesIcon } from '@/components/icons/ServicesIcon';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/tokens';

const ICON_BTN = 52;
const ICON_SIZE = 22;

const ACTIONS = [
  { id: 'invoice', label: 'Invoice', Icon: InvoiceIcon },
  { id: 'services', label: 'Services', Icon: ServicesIcon },
  { id: 'clients', label: 'Clients', Icon: ClientIcon },
  { id: 'project', label: 'Project', Icon: ProjectIcon },
] as const;

export function QuickActions() {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const onPress = (id: string) => {
    void Haptics.selectionAsync();
    void id;
  };

  return (
    <View style={styles.row}>
      {ACTIONS.map(({ id, label, Icon }) => (
        <View key={id} style={styles.action}>
          <GlassPressableShell
            shadowStyle={styles.iconShadow}
            glassStyle={styles.iconGlass}
            innerStyle={styles.iconInner}
            accessibilityLabel={label}
            onPress={() => onPress(id)}
          >
            <Icon size={ICON_SIZE} color={colors.icon} />
          </GlassPressableShell>
          <Text style={styles.label}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: kivoSpacing.sm,
      marginTop: kivoSpacing.lg,
    },
    action: {
      flex: 1,
      alignItems: 'center',
      gap: kivoSpacing.sm,
    },
    iconShadow: {
      width: ICON_BTN,
      height: ICON_BTN,
      borderRadius: ICON_BTN / 2,
      shadowColor: '#000',
      shadowOpacity: Platform.OS === 'ios' ? 0.07 : 0.1,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
    iconGlass: {
      width: ICON_BTN,
      height: ICON_BTN,
      borderRadius: ICON_BTN / 2,
    },
    iconInner: {
      width: ICON_BTN,
      height: ICON_BTN,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 12,
      color: colors.textSecondary,
      letterSpacing: -0.1,
      textAlign: 'center',
    },
  });
}
