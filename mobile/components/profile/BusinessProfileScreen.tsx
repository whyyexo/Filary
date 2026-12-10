import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronLeftIcon } from '@/components/icons/ChevronLeftIcon';
import { ProfileRow } from '@/components/profile/ProfileRow';
import { KivoPillButton } from '@/components/ui/KivoPillButton';
import { getProfileCopy } from '@/lib/i18n/profile-labels';
import { useI18n } from '@/lib/i18n';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { kivoBusiness } from '@/lib/kivo/user';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/tokens';

export function BusinessProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { locale } = useI18n();
  const copy = getProfileCopy(locale);
  const business = kivoBusiness;

  const goBack = () => {
    void Haptics.selectionAsync();
    router.back();
  };

  const stub = (label: string) => {
    Alert.alert(label, locale === 'fr' ? 'Bientôt disponible.' : 'Coming soon.');
  };

  const tagsLine = business.tags.join(' · ');

  return (
    <View style={[styles.screen, { paddingTop: insets.top + kivoSpacing.xs }]}>
      <View style={styles.content}>
        <KivoPillButton
          variant="secondary"
          compact
          accessibilityLabel={copy.business.back}
          label={copy.business.back}
          icon={<ChevronLeftIcon size={18} color={colors.icon} />}
          onPress={goBack}
          style={styles.backBtn}
        />

        <View style={styles.identity}>
          <Text style={styles.businessName}>{business.name}</Text>
          <View style={styles.liveRow}>
            <View style={styles.liveDot} />
            <Text style={styles.liveLabel}>{copy.business.live}</Text>
          </View>
        </View>

        <View style={styles.previewCard}>
          <Text style={styles.previewName}>{business.name}</Text>
          <Text style={styles.previewTags}>{tagsLine}</Text>
          <Text style={styles.previewUrl}>{business.storefrontUrl}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/profile/storefront')}
            style={({ pressed }) => [styles.previewLink, pressed && styles.pressed]}
          >
            <Text style={styles.previewLinkText}>{copy.business.viewStorefront} →</Text>
          </Pressable>
        </View>

        <View style={styles.links}>
          <ProfileRow
            title={copy.business.businessInfo}
            onPress={() => stub(copy.business.businessInfo)}
          />
          <ProfileRow
            title={copy.rows.services}
            subtitle={copy.rows.servicesCount(business.activeServices)}
            onPress={() => stub(copy.rows.services)}
          />
          <ProfileRow
            title={copy.business.branding}
            onPress={() => stub(copy.business.branding)}
          />
          <ProfileRow
            title={copy.business.domain}
            subtitle={business.website}
            onPress={() => stub(copy.business.domain)}
          />
          <ProfileRow
            title={copy.business.team}
            onPress={() => stub(copy.business.team)}
            showDivider={false}
          />
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flex: 1,
      paddingHorizontal: kivoSpacing.lg,
      paddingBottom: kivoSpacing.xxl,
    },
    backBtn: {
      alignSelf: 'flex-start',
      marginBottom: kivoSpacing.lg,
      paddingLeft: 10,
      paddingRight: 14,
    },
    identity: {
      alignItems: 'center',
      gap: 6,
      marginBottom: kivoSpacing.lg,
    },
    businessName: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 24,
      color: colors.text,
      letterSpacing: -0.4,
      textAlign: 'center',
    },
    liveRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    liveDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
    liveLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
    },
    previewCard: {
      alignItems: 'center',
      gap: 8,
      paddingVertical: kivoSpacing.xl,
      paddingHorizontal: kivoSpacing.lg,
      marginBottom: kivoSpacing.lg,
      borderRadius: kivoRadii.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    previewName: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 20,
      color: colors.text,
      letterSpacing: -0.3,
    },
    previewTags: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
    },
    previewUrl: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textMuted,
      marginTop: 4,
    },
    previewLink: {
      marginTop: kivoSpacing.sm,
      paddingVertical: 4,
    },
    previewLinkText: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 14,
      color: colors.text,
      letterSpacing: -0.1,
    },
    pressed: {
      opacity: 0.65,
    },
    links: {
      marginTop: kivoSpacing.xs,
    },
  });
}
