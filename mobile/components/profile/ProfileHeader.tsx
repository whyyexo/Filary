import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/theme';

import { ProfileAvatar } from '@/components/profile/ProfileAvatar';
import { KivoPillButton } from '@/components/ui/KivoPillButton';

type ProfileHeaderProps = {
  name: string;
  username: string;
  initials: string;
  editLabel: string;
  onEditPress?: () => void;
};

export function ProfileHeader({
  name,
  username,
  initials,
  editLabel,
  onEditPress,
}: ProfileHeaderProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.wrap}>
      <ProfileAvatar initials={initials} />
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.username}>@{username}</Text>
      <KivoPillButton
        variant="secondary"
        compact
        accessibilityLabel={editLabel}
        label={editLabel}
        onPress={onEditPress}
        style={styles.editBtn}
      />
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    wrap: {
      alignItems: 'center',
      paddingTop: kivoSpacing.sm,
      paddingBottom: kivoSpacing.xl,
      gap: 4,
    },
    name: {
      marginTop: kivoSpacing.md,
      fontFamily: 'Sohne-Kraftig',
      fontSize: 22,
      color: colors.text,
      letterSpacing: -0.4,
      textAlign: 'center',
    },
    username: {
      fontFamily: 'Sohne-Buch',
      fontSize: 15,
      color: colors.textSecondary,
      letterSpacing: -0.1,
      marginBottom: kivoSpacing.sm,
    },
    editBtn: {
      marginTop: kivoSpacing.xs,
      paddingHorizontal: 18,
    },
  });
}
