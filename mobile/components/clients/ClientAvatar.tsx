import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useKivoColors } from '@/lib/kivo/kivo-theme';

type ClientAvatarProps = {
  initials: string;
  size?: number;
};

export function ClientAvatar({ initials, size = 40 }: ClientAvatarProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const fontSize = size * 0.34;

  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size * 0.28 }]}>
      <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    avatar: {
      backgroundColor: 'rgba(10, 10, 10, 0.06)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    initials: {
      fontFamily: 'Sohne-Kraftig',
      color: colors.text,
      letterSpacing: -0.3,
      includeFontPadding: false,
    },
  });
}
