import { type ReactNode } from "react";
import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";

import { LiquidGlass } from "@/navbar-kit/components/LiquidGlass";

type ShotGlassProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
};

export function ShotGlass({ children, style, radius = 18 }: ShotGlassProps) {
  return (
    <LiquidGlass
      glassEffectStyle="regular"
      isInteractive
      style={[styles.base, { borderRadius: radius }, style]}
    >
      {children}
    </LiquidGlass>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: "hidden",
  },
});
