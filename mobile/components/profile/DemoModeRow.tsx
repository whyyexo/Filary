import * as Haptics from 'expo-haptics';
import { Switch } from 'react-native';

import { ProfileRow } from '@/components/profile/ProfileRow';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { useDemo } from '@/lib/kivo/demo';

type DemoModeRowProps = {
  title: string;
  subtitle: string;
};

export function DemoModeRow({ title, subtitle }: DemoModeRowProps) {
  const colors = useKivoColors();
  const { demoEnabled, setDemoEnabled } = useDemo();

  const onToggle = (value: boolean) => {
    void Haptics.selectionAsync();
    setDemoEnabled(value);
  };

  return (
    <ProfileRow
      title={title}
      subtitle={subtitle}
      showDivider={false}
      trailing={
        <Switch
          value={demoEnabled}
          onValueChange={onToggle}
          trackColor={{
            false: 'rgba(28, 28, 30, 0.12)',
            true: colors.accent,
          }}
          thumbColor="#ffffff"
          ios_backgroundColor="rgba(28, 28, 30, 0.12)"
        />
      }
    />
  );
}
