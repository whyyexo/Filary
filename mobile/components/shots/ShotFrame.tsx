import { type ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  ShotTabBar,
  SHOT_TAB_BAR_HEIGHT,
  SHOT_TAB_BAR_MARGIN,
  type ShotTab,
} from "@/components/shots/ShotTabBar";

type ShotFrameProps = {
  active: ShotTab;
  children: ReactNode;
};

export function ShotFrame({ active, children }: ShotFrameProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = SHOT_TAB_BAR_HEIGHT + SHOT_TAB_BAR_MARGIN + insets.bottom + 28;

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 10,
          paddingBottom: bottomPad,
          paddingHorizontal: 24,
        }}
      >
        {children}
      </ScrollView>
      <ShotTabBar active={active} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
});
