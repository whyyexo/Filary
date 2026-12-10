import { StyleSheet, Text, View } from "react-native";

import { ShotFrame } from "@/components/shots/ShotFrame";
import { ShotGlass } from "@/components/shots/ShotGlass";
import { money, SHOT_INVOICES } from "@/lib/shots/shot-data";

const STATUS: Record<(typeof SHOT_INVOICES)[number]["status"], { label: string; color: string }> = {
  overdue: { label: "Overdue", color: "#C1443A" },
  open: { label: "Open", color: "rgba(10,10,10,0.45)" },
  paid: { label: "Paid", color: "#1C8A5C" },
};

export default function ShotInvoices() {
  return (
    <ShotFrame active="home">
      <View style={styles.top}>
        <View>
          <Text style={styles.title}>Invoices</Text>
          <Text style={styles.sub}>15 total · $13,400 open</Text>
        </View>
        <View style={styles.cta}>
          <Text style={styles.ctaText}>New invoice</Text>
        </View>
      </View>

      <View style={styles.kpis}>
        <ShotGlass style={styles.kpi}>
          <Text style={styles.kpiLabel}>Outstanding</Text>
          <Text style={styles.kpiValue}>$13,400</Text>
        </ShotGlass>
        <ShotGlass style={styles.kpi}>
          <Text style={styles.kpiLabel}>Overdue</Text>
          <Text style={[styles.kpiValue, { color: "#C1443A" }]}>$8,400</Text>
        </ShotGlass>
      </View>

      {SHOT_INVOICES.map((invoice, index) => (
        <View key={invoice.id} style={styles.row}>
          <View style={styles.meta}>
            <Text style={styles.number}>{invoice.number}</Text>
            <Text style={styles.invTitle}>{invoice.title}</Text>
            <Text style={styles.client}>{invoice.client}</Text>
          </View>
          <View style={styles.right}>
            <Text style={styles.amount}>{money(invoice.amount)}</Text>
            <Text style={[styles.status, { color: STATUS[invoice.status].color }]}>
              {STATUS[invoice.status].label}
            </Text>
          </View>
          {index === 0 ? (
            <ShotGlass radius={16} style={styles.menu}>
              <Text style={styles.menuItem}>View details</Text>
              <Text style={styles.menuItem}>Mark as paid</Text>
              <Text style={styles.menuItem}>Download PDF</Text>
            </ShotGlass>
          ) : null}
        </View>
      ))}
    </ShotFrame>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  title: {
    fontFamily: "Sohne-Leicht",
    fontSize: 32,
    letterSpacing: -0.7,
    color: "#0A0A0A",
  },
  sub: {
    marginTop: 4,
    fontFamily: "Sohne-Buch",
    fontSize: 14,
    color: "rgba(10,10,10,0.45)",
  },
  cta: {
    backgroundColor: "#0A0A0A",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  ctaText: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 13,
    color: "#FFFFFF",
  },
  kpis: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  kpi: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  kpiLabel: {
    fontFamily: "Sohne-Buch",
    fontSize: 12,
    color: "rgba(10,10,10,0.45)",
  },
  kpiValue: {
    marginTop: 6,
    fontFamily: "Sohne-Leicht",
    fontSize: 22,
    color: "#0A0A0A",
  },
  row: {
    position: "relative",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(10,10,10,0.08)",
    flexDirection: "row",
    gap: 12,
  },
  meta: { flex: 1 },
  number: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 13,
    color: "rgba(10,10,10,0.4)",
  },
  invTitle: {
    marginTop: 3,
    fontFamily: "Sohne-Kraftig",
    fontSize: 15,
    color: "#0A0A0A",
  },
  client: {
    marginTop: 3,
    fontFamily: "Sohne-Buch",
    fontSize: 13,
    color: "rgba(10,10,10,0.45)",
  },
  right: { alignItems: "flex-end" },
  amount: {
    fontFamily: "Sohne-Buch",
    fontSize: 15,
    color: "#0A0A0A",
  },
  status: {
    marginTop: 4,
    fontFamily: "Sohne-Buch",
    fontSize: 12,
  },
  menu: {
    position: "absolute",
    right: 0,
    top: 48,
    zIndex: 8,
    width: 180,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  menuItem: {
    fontFamily: "Sohne-Buch",
    fontSize: 14,
    color: "#0A0A0A",
    paddingVertical: 7,
  },
});
