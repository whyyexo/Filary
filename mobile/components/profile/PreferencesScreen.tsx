import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronLeftIcon } from '@/components/icons/ChevronLeftIcon';
import { ProfileRow } from '@/components/profile/ProfileRow';
import { ProfileSection } from '@/components/profile/ProfileSection';
import { KivoPillButton } from '@/components/ui/KivoPillButton';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { getPreferencesCopy } from '@/lib/i18n/preferences-labels';
import { useI18n } from '@/lib/i18n';
import { type AppearanceMode, useKivoTheme } from '@/lib/kivo/kivo-theme';
import { kivoSpacing } from '@/lib/kivo/tokens';

export function PreferencesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { locale } = useI18n();
  const copy = getPreferencesCopy(locale);
  const { appearance, colors, setAppearance } = useKivoTheme();

  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);

  const styles = useMemo(() => createStyles(colors), [colors]);

  const goBack = () => {
    void Haptics.selectionAsync();
    router.back();
  };

  const onThemeChange = (mode: AppearanceMode) => {
    void Haptics.selectionAsync();
    setAppearance(mode);
  };

  const stub = useCallback(
    (label: string) => {
      Alert.alert(label, locale === 'fr' ? 'Bientôt disponible.' : 'Coming soon.');
    },
    [locale]
  );

  const onHapticsToggle = (value: boolean) => {
    if (value) void Haptics.selectionAsync();
    setHapticsEnabled(value);
  };

  const onReduceMotionToggle = (value: boolean) => {
    void Haptics.selectionAsync();
    setReduceMotion(value);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + kivoSpacing.xs }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + kivoSpacing.xxl },
        ]}
      >
        <KivoPillButton
          variant="secondary"
          compact
          accessibilityLabel={copy.back}
          label={copy.back}
          icon={<ChevronLeftIcon size={18} color={colors.icon} />}
          onPress={goBack}
          style={styles.backBtn}
        />

        <Text style={styles.title}>{copy.title}</Text>

        <ProfileSection title={copy.sections.appearance}>
          <View style={styles.themeBlock}>
            <View style={styles.themeCopy}>
              <Text style={styles.themeTitle}>{copy.rows.theme}</Text>
              <Text style={styles.themeSubtitle}>{locale === 'fr' ? 'Papier clair · Filary' : 'Light paper · Filary'}</Text>
            </View>
            <SegmentedTabs
              options={[
                { id: 'light' as const, label: copy.rows.light },

              ]}
              value={appearance}
              onChange={onThemeChange}
            />
          </View>
        </ProfileSection>

        <ProfileSection title={copy.sections.general}>
          <ProfileRow
            title={copy.rows.language}
            subtitle={copy.rows.languageValue}
            onPress={() => stub(copy.rows.language)}
          />
          <ProfileRow
            title={copy.rows.currency}
            subtitle={copy.rows.currencyValue}
            onPress={() => stub(copy.rows.currency)}
            showDivider={false}
          />
        </ProfileSection>

        <ProfileSection title={copy.sections.privacy}>
          <ProfileRow
            title={copy.rows.haptics}
            subtitle={copy.rows.hapticsSubtitle}
            showDivider
            trailing={
              <Switch
                value={hapticsEnabled}
                onValueChange={onHapticsToggle}
                trackColor={{
                  false: colors.buttonSecondary,
                  true: colors.accent,
                }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.buttonSecondary}
              />
            }
          />
          <ProfileRow
            title={copy.rows.reduceMotion}
            subtitle={copy.rows.reduceMotionSubtitle}
            showDivider={false}
            trailing={
              <Switch
                value={reduceMotion}
                onValueChange={onReduceMotionToggle}
                trackColor={{
                  false: colors.buttonSecondary,
                  true: colors.accent,
                }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.buttonSecondary}
              />
            }
          />
        </ProfileSection>
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoTheme>['colors']) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scroll: {
      paddingHorizontal: kivoSpacing.lg,
    },
    backBtn: {
      alignSelf: 'flex-start',
      marginBottom: kivoSpacing.md,
      paddingLeft: 10,
      paddingRight: 14,
    },
    title: {
      fontFamily: 'Sohne-Leicht',
      fontSize: 28,
      color: colors.text,
      letterSpacing: -0.5,
      marginBottom: kivoSpacing.xl,
    },
    themeBlock: {
      gap: kivoSpacing.md,
      paddingBottom: kivoSpacing.xs,
    },
    themeCopy: {
      gap: 3,
    },
    themeTitle: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 16,
      color: colors.text,
      letterSpacing: -0.25,
    },
    themeSubtitle: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
      letterSpacing: -0.1,
    },
  });
}
