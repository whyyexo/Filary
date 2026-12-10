import { useEffect } from "react";
import { Stack } from "expo-router";

import { useDemo } from "@/lib/kivo/demo";
import { useKivoTheme } from "@/lib/kivo/kivo-theme";

export default function ShotsLayout() {
  const { setDemoEnabled } = useDemo();
  const { setAppearance } = useKivoTheme();

  useEffect(() => {
    setDemoEnabled(true);
    setAppearance("light");
  }, [setAppearance, setDemoEnabled]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#FFFFFF" },
        animation: "fade",
      }}
    />
  );
}
