import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

import { MiniSparkline } from "@/components/charts/MiniSparkline";
import { ShotFrame } from "@/components/shots/ShotFrame";
import { filaryLogoBlackSource, KIVO_LOGO_ASPECT } from "@/lib/kivo/logo-assets";

const CHART = [14200, 14800, 15100, 14950, 15600, 16200, 17100, 17800, 18600, 19200, 20800, 22600];

/** Shot Home — même layout fintech que l’accueil (refs Wealthsimple + Filary/Stripe). */
export default function ShotHome() {
  const logoH = 20;
  return (
    <ShotFrame active="home">
      <View style={styles.header}>
        <View style={styles.headerBtn}>
          <Text style={styles.headerGlyph}>⌂</Text>
        </View>
        <Image
          source={filaryLogoBlackSource}
          accessibilityLabel="Filary"
          style={{ height: logoH, width: logoH * KIVO_LOGO_ASPECT }}
          resizeMode="contain"
        />
        <View style={styles.headerBtn}>
          <Text style={styles.headerPlus}>+</Text>
        </View>
      </View>

      <Text style={styles.heroLabel}>Total collected · This month</Text>
      <Text style={styles.heroValue}>$22,600</Text>
      <View style={styles.todayRow}>
        <Text style={styles.todayLabel}>Today</Text>
        <MiniSparkline values={CHART} height={28} />
      </View>

      <View style={styles.metrics}>
        <View style={[styles.metric, styles.metricWide]}>
          <Text style={styles.metricLabel}>Gross volume</Text>
          <Text style={styles.metricValue}>$24,100</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Payments</Text>
          <Text style={styles.metricValue}>18</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Customers</Text>
          <Text style={styles.metricValue}>7</Text>
        </View>
      </View>

      <View style={styles.actions}>
        {["Invoice", "Client", "Project", "Collect"].map((label) => (
          <View key={label} style={styles.action}>
            <View style={styles.actionIcon} />
            <Text style={styles.actionLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.alertCard}>
        <View style={styles.alertIcon} />
        <Text style={styles.alertText}>2 invoices overdue · $8,400 to collect.</Text>
        <View style={styles.alertCta}>
          <Text style={styles.alertCtaText}>Review</Text>
        </View>
      </View>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Reports overview</Text>
        <Text style={styles.sectionEdit}>Edit</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.periods}>
        {["1W", "4W", "1M", "MTD", "QTD", "YTD", "ALL"].map((p, i) => (
          <View key={p} style={[styles.periodPill, i === 2 && styles.periodPillActive]}>
            <Text style={[styles.periodText, i === 2 && styles.periodTextActive]}>{p}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.chartCard}>
        <Text style={styles.chartLabel}>Gross volume</Text>
        <Text style={styles.chartValue}>$22,600</Text>
        <Text style={styles.chartRange}>Oct 1 – Today</Text>
      </View>

      <View style={styles.listHead}>
        <Text style={styles.sectionTitle}>Needs attention</Text>
        <Text style={styles.chevron}>›</Text>
      </View>
      {[
        ["Harbor hotels website", "Marcus Hale", "$4,800"],
        ["Patient app · Phase 2", "Priya Shah", "$3,600"],
      ].map(([title, meta, amount]) => (
        <View key={title} style={styles.listRow}>
          <View style={styles.listAvatar}>
            <Text style={styles.listAvatarText}>{title.slice(0, 1)}</Text>
          </View>
          <View style={styles.listText}>
            <Text style={styles.listTitle}>{title}</Text>
            <Text style={styles.listMeta}>{meta}</Text>
          </View>
          <Text style={styles.listAmount}>{amount}</Text>
          <Text style={styles.chevron}>›</Text>
        </View>
      ))}
    </ShotFrame>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(10,10,10,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerGlyph: { fontSize: 16, color: "#0A0A0A" },
  headerPlus: {
    fontFamily: "Sohne-Leicht",
    fontSize: 26,
    lineHeight: 28,
    color: "#0A0A0A",
  },
  heroLabel: {
    fontFamily: "Sohne-Buch",
    fontSize: 14,
    color: "rgba(10,10,10,0.45)",
  },
  heroValue: {
    marginTop: 4,
    fontFamily: "Sohne-Leicht",
    fontSize: 48,
    letterSpacing: -1.8,
    color: "#0A0A0A",
  },
  todayRow: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  todayLabel: {
    fontFamily: "Sohne-Buch",
    fontSize: 13,
    color: "rgba(10,10,10,0.45)",
  },
  metrics: { marginTop: 28, flexDirection: "row", gap: 10 },
  metric: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: "#F7F7F5",
  },
  metricWide: { flex: 1.45 },
  metricLabel: {
    fontFamily: "Sohne-Buch",
    fontSize: 12,
    color: "rgba(10,10,10,0.42)",
  },
  metricValue: {
    marginTop: 6,
    fontFamily: "Sohne-Kraftig",
    fontSize: 18,
    letterSpacing: -0.4,
    color: "#0A0A0A",
  },
  actions: { marginTop: 18, flexDirection: "row", gap: 10 },
  action: { flex: 1, alignItems: "center", gap: 8 },
  actionIcon: {
    width: "100%",
    aspectRatio: 1,
    maxHeight: 72,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(10,10,10,0.12)",
  },
  actionLabel: {
    fontFamily: "Sohne-Buch",
    fontSize: 12,
    color: "rgba(10,10,10,0.55)",
  },
  alertCard: {
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: "#F7F7F5",
  },
  alertIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
  alertText: {
    flex: 1,
    fontFamily: "Sohne-Buch",
    fontSize: 13,
    lineHeight: 18,
    color: "#0A0A0A",
  },
  alertCta: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: "#0A0A0A",
  },
  alertCtaText: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 13,
    color: "#FFFFFF",
  },
  sectionHead: {
    marginTop: 28,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 17,
    letterSpacing: -0.3,
    color: "#0A0A0A",
  },
  sectionEdit: {
    fontFamily: "Sohne-Buch",
    fontSize: 14,
    color: "rgba(10,10,10,0.4)",
  },
  periods: { gap: 8, paddingBottom: 4 },
  periodPill: {
    minWidth: 44,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F7F7F5",
  },
  periodPillActive: { backgroundColor: "#0A0A0A" },
  periodText: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 13,
    color: "rgba(10,10,10,0.5)",
  },
  periodTextActive: { color: "#FFFFFF" },
  chartCard: {
    marginTop: 14,
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#F7F7F5",
  },
  chartLabel: {
    fontFamily: "Sohne-Buch",
    fontSize: 13,
    color: "rgba(10,10,10,0.45)",
  },
  chartValue: {
    marginTop: 4,
    fontFamily: "Sohne-Kraftig",
    fontSize: 22,
    color: "#0A0A0A",
  },
  chartRange: {
    marginTop: 4,
    fontFamily: "Sohne-Buch",
    fontSize: 12,
    color: "rgba(10,10,10,0.4)",
  },
  listHead: {
    marginTop: 28,
    marginBottom: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  chevron: {
    fontFamily: "Sohne-Leicht",
    fontSize: 22,
    color: "rgba(10,10,10,0.28)",
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(10,10,10,0.08)",
    gap: 10,
  },
  listAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F7F7F5",
    alignItems: "center",
    justifyContent: "center",
  },
  listAvatarText: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 14,
    color: "#0A0A0A",
  },
  listText: { flex: 1 },
  listTitle: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 15,
    color: "#0A0A0A",
  },
  listMeta: {
    marginTop: 2,
    fontFamily: "Sohne-Buch",
    fontSize: 12,
    color: "rgba(10,10,10,0.42)",
  },
  listAmount: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 14,
    color: "#0A0A0A",
  },
});
