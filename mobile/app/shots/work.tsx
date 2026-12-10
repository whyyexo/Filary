

import { StyleSheet, Text, View } from "react-native";

import { ShotFrame } from "@/components/shots/ShotFrame";
import { ShotGlass } from "@/components/shots/ShotGlass";
import { money, SHOT_PROJECTS } from "@/lib/shots/shot-data";

export default function ShotWork() {
  return (
    <ShotFrame active="projects">
      <Text style={styles.title}>Work</Text>

      <View style={styles.segWrap}>
        <ShotGlass radius={999} style={styles.seg}>
          <View style={styles.segActive}>
            <Text style={styles.segActiveText}>Active</Text>
          </View>
          <Text style={styles.segIdle}>Upcoming</Text>
          <Text style={styles.segIdle}>Completed</Text>
        </ShotGlass>
      </View>

      <ShotGlass radius={999} style={styles.search}>
        <Text style={styles.searchText}>Search projects</Text>
      </ShotGlass>

      {SHOT_PROJECTS.map((project) => (
        <View key={project.id} style={styles.card}>
          <View style={styles.head}>
            <Text style={styles.name}>{project.title}</Text>
            <Text style={styles.amount}>{money(project.amount)}</Text>
          </View>
          <Text style={styles.client}>{project.client}</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(project.progress * 100)}%` }]} />
          </View>
          <Text style={[styles.due, project.overdue && styles.overdue]}>{project.due}</Text>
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
    marginBottom: 16,
  },
  segWrap: {
    marginBottom: 12,
  },
  seg: {
    flexDirection: "row",
    alignItems: "center",
    padding: 4,
    gap: 4,
  },
  segActive: {
    backgroundColor: "#0A0A0A",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  segActiveText: {
    fontFamily: "Sohne-Kraftig",
    fontSize: 12,
    color: "#FFFFFF",
  },
  segIdle: {
    fontFamily: "Sohne-Buch",
    fontSize: 12,
    color: "rgba(10,10,10,0.45)",
    paddingHorizontal: 10,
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
  card: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(10,10,10,0.08)",
  },
  head: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  name: {
    flex: 1,
    fontFamily: "Sohne-Kraftig",
    fontSize: 16,
    color: "#0A0A0A",
  },
  amount: {
    fontFamily: "Sohne-Buch",
    fontSize: 15,
    color: "#0A0A0A",
  },
  client: {
    marginTop: 4,
    fontFamily: "Sohne-Buch",
    fontSize: 13,
    color: "rgba(10,10,10,0.45)",
  },
  track: {
    marginTop: 10,
    height: 3,
    borderRadius: 99,
    backgroundColor: "rgba(10,10,10,0.08)",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: "#0A0A0A",
  },
  due: {
    marginTop: 8,
    fontFamily: "Sohne-Buch",
    fontSize: 12,
    color: "rgba(10,10,10,0.4)",
  },
  overdue: {
    color: "#C1443A",
  },
});
