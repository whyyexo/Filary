import { StyleSheet, Text, View } from "react-native";

import { ShotFrame } from "@/components/shots/ShotFrame";
import { ShotGlass } from "@/components/shots/ShotGlass";
import { money, SHOT_CLIENTS } from "@/lib/shots/shot-data";

export default function ShotClients() {
  return (
    <ShotFrame active="clients">
      <Text style={styles.title}>Clients</Text>
      <Text style={styles.sub}>15 total · $22,600 this month</Text>

      <View style={styles.kpis}>
        <ShotGlass style={styles.kpi}>
          <Text style={styles.kpiValue}>10</Text>
          <Text style={styles.kpiLabel}>Active</Text>
        </ShotGlass>
        <ShotGlass style={styles.kpi}>
          <Text style={[styles.kpiValue, styles.danger]}>$13,400</Text>
          <Text style={styles.kpiLabel}>Outstanding</Text>
        </ShotGlass>
      </View>

      <ShotGlass radius={999} style={styles.search}>
        <Text style={styles.searchText}>Search by name or company</Text>
      </ShotGlass>

      {SHOT_CLIENTS.map((client) => (
        <View key={client.id} style={styles.row}>
          <View style={styles.avatar}>
            <Text style={styles.initials}>{client.initials}</Text>
          </View>
          <View style={styles.meta}>
            <Text style={styles.name}>{client.name}</Text>
            <Text style={styles.company}>{client.company}</Text>
          </View>
          <View style={styles.right}>
            <Text style={styles.total}>{money(client.total)}</Text>
            <Text style={[styles.out, client.outstanding > 0 && styles.danger]}>
              {client.outstanding > 0 ? money(client.outstanding) : "—"}
            </Text>
          </View>
        </View>
      ))}
    </ShotFrame>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: "Sohne-Leicht",
    fontSize: 32,
    letterSpacing: -0.7,
    color: "#0A0A0A",
  },
  sub: {
    marginTop: 4,
    marginBottom: 18,
    fontFamily: "Sohne-Buch",
    fontSize: 14,
    color: "rgba(10,10,10,0.45)",
  },
  kpis: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  kpi: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  kpiValue: {
    fontFamily: "Sohne-Leicht",
    fontSize: 22,
    color: "#0A0A0A",
  },
  kpiLabel: {
    marginTop: 4,
    fontFamily: "Sohne-Buch",
    fontSize: 12,
    color: "rgba(10,10,10,0.45)",
  },
  search: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 18,
  },
  searchText: {
    fontFamily: "Sohne-Buch",
    fontSize: 14,
    color: "rgba(10,10,10,0.38)",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(10,10,10,0.08)",
    gap: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E4E4E7",
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 11,
    color: "#0A0A0A",
  },
  meta: { flex: 1 },
  name: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 15,
    color: "#0A0A0A",
  },
  company: {
    marginTop: 2,
    fontFamily: "Sohne-Buch",
    fontSize: 12,
    color: "rgba(10,10,10,0.42)",
  },
  right: { alignItems: "flex-end" },
  total: {
    fontFamily: "Sohne-Buch",
    fontSize: 14,
    color: "#0A0A0A",
  },
  out: {
    marginTop: 2,
    fontFamily: "Sohne-Buch",
    fontSize: 12,
    color: "rgba(10,10,10,0.38)",
  },
  danger: {
    color: "#C1443A",
  },
});
