import { useMemo } from 'react';
import { Image, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoUser } from '@/lib/kivo/user';

type ProfileAvatarProps = {
  initials?: string;
  size?: number;
  source?: ImageSourcePropType | null;
};

export function ProfileAvatar({
  initials = kivoUser.initials,
  size = 72,
  source = kivoUser.avatarSource,
}: ProfileAvatarProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const fontSize = size * 0.3;

  if (source) {
    return (
      <Image
        source={source}
        accessibilityLabel={initials}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  }

  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    avatar: {
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    initials: {
      fontFamily: 'Sohne-Kraftig',
      color: colors.text,
      letterSpacing: -0.5,
      includeFontPadding: false,
    },
  });
}
