import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ShotGlass } from "@/components/shots/ShotGlass";

const SHOTS = [
  { href: "/shots/home", title: "Home", hint: "Revenue + attention" },
  { href: "/shots/clients", title: "Clients", hint: "Liste + KPIs" },
  { href: "/shots/work", title: "Projects", hint: "Projets actifs" },
  { href: "/shots/invoices", title: "Stats", hint: "KPIs + revenue mix" },
] as const;

export default function ShotsIndex() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 28 }]}>
      <Text style={styles.kicker}>Screenshot studio</Text>
      <Text style={styles.title}>Captures iOS</Text>
      <Text style={styles.sub}>
        Liquid glass natif. Ouvrez un écran, puis capturez. Swipe retour pour changer.
      </Text>

      <View style={styles.list}>
        {SHOTS.map((shot) => (
          <Pressable key={shot.href} onPress={() => router.push(shot.href)}>
            <ShotGlass style={styles.card}>
              <Text style={styles.cardTitle}>{shot.title}</Text>
              <Text style={styles.cardHint}>{shot.hint}</Text>
            </ShotGlass>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F4F5",
    paddingHorizontal: 22,
  },
  kicker: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 12,
    letterSpacing: 0.08,
    textTransform: "uppercase",
    color: "rgba(10,10,10,0.4)",
  },
  title: {
    marginTop: 8,
    fontFamily: "Sohne-Leicht",
    fontSize: 34,
    letterSpacing: -0.8,
    color: "#0A0A0A",
  },
  sub: {
    marginTop: 8,
    fontFamily: "Sohne-Buch",
    fontSize: 15,
    lineHeight: 22,
    color: "rgba(10,10,10,0.5)",
  },
  list: {
    marginTop: 28,
    gap: 12,
  },
  card: {
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  cardTitle: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 18,
    color: "#0A0A0A",
  },
  cardHint: {
    marginTop: 4,
    fontFamily: "Sohne-Buch",
    fontSize: 14,
    color: "rgba(10,10,10,0.45)",
  },
});
