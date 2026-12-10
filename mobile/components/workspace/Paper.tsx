import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export function PlusBadge() {
  return <LinearGradient colors={['#3D3A8C', '#F2896B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={paper.badge}><Text style={paper.badgeText}>Plus</Text></LinearGradient>;
}

export function PaperCard({ children }: PropsWithChildren) {
  return <View style={paper.card}>{children}</View>;
}

export function PaperLink({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 }]}>
    <Text style={paper.link}>{label} ↗</Text>
  </Pressable>;
}

export const paper = StyleSheet.create({
  title: { fontFamily: 'Sohne-Leicht', fontSize: 36, letterSpacing: -1.08, color: '#141414', marginTop: 24, marginBottom: 12 },
  heading: { fontFamily: 'Sohne-Kraftig', fontSize: 17, color: '#141414', marginBottom: 8 },
  body: { fontFamily: 'Sohne-Buch', fontSize: 14, lineHeight: 21, color: '#6F6C66' },
  eyebrow: { fontFamily: 'Sohne-Kraftig', fontSize: 11, letterSpacing: 1, color: '#6F6C66', marginTop: 24, marginBottom: 12 },
  card: { backgroundColor: '#F7F7F5', borderRadius: 14, padding: 20, marginVertical: 8, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E6E2D8' },
  amount: { fontFamily: 'Sohne-Kraftig', fontSize: 17, color: '#141414', fontVariant: ['tabular-nums'] },
  link: { fontFamily: 'Sohne-Kraftig', fontSize: 14, color: '#141414', textDecorationLine: 'underline', textDecorationColor: '#C8C3B6' },
  badge: { alignSelf: 'flex-start', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontFamily: 'Sohne-Kraftig', fontSize: 11, color: '#FFFFFF' },
});
