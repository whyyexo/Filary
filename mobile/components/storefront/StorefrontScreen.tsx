import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronLeftIcon } from '@/components/icons/ChevronLeftIcon';
import { KivoPillButton } from '@/components/ui/KivoPillButton';
import { getStorefrontCopy } from '@/lib/i18n/storefront-labels';
import { useI18n } from '@/lib/i18n';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { formatCurrency } from '@/lib/kivo/locale';
import { kivoStorefront, type StorefrontLink, type StorefrontService } from '@/lib/kivo/storefront';
import { kivoBusiness } from '@/lib/kivo/user';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/tokens';

const COVER_H = 148;
const AVATAR_SIZE = 88;

export function StorefrontScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { locale } = useI18n();
  const copy = getStorefrontCopy(locale);
  const storefront = kivoStorefront;
  const business = kivoBusiness;

  const goBack = () => {
    void Haptics.selectionAsync();
    router.back();
  };

  const stub = (label: string) => {
    Alert.alert(label, locale === 'fr' ? 'Bientôt disponible.' : 'Coming soon.');
  };

  const initials = business.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + kivoSpacing.xxl }}
      >
        <View style={styles.cover}>
          <View style={[styles.coverFill, { backgroundColor: colors.surface }]} />
          <View style={[styles.coverAccent, { backgroundColor: colors.accent, opacity: 0.12 }]} />

          <View style={[styles.topBar, { paddingTop: insets.top + kivoSpacing.xs }]}>
            <KivoPillButton
              variant="secondary"
              compact
              accessibilityLabel={copy.back}
              label={copy.back}
              icon={<ChevronLeftIcon size={18} color={colors.icon} />}
              onPress={goBack}
              style={styles.topBtn}
            />
            <View style={styles.topActions}>
              <KivoPillButton
                variant="secondary"
                compact
                accessibilityLabel={copy.share}
                label={copy.share}
                onPress={() => stub(copy.share)}
                style={styles.topBtnCompact}
              />
              <KivoPillButton
                variant="primary"
                compact
                accessibilityLabel={copy.edit}
                label={copy.edit}
                onPress={() => stub(copy.edit)}
                style={styles.topBtnCompact}
              />
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.identityBlock}>
            <View style={[styles.avatar, { backgroundColor: colors.buttonSecondary, borderColor: colors.background }]}>
              <Text style={[styles.avatarText, { color: colors.text }]}>{initials}</Text>
            </View>

            <Text style={styles.name}>{business.name}</Text>
            <Text style={styles.handle}>@{storefront.handle}</Text>

            <View style={styles.liveRow}>
              <View style={[styles.liveDot, { backgroundColor: colors.growth }]} />
              <Text style={styles.liveLabel}>{copy.live}</Text>
              <Text style={styles.dotSep}>·</Text>
              <Text style={styles.location}>{storefront.location}</Text>
            </View>

            <Text style={styles.bio}>{storefront.bio}</Text>

            <View style={styles.tagRow}>
              {business.tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.statsRow}>
            <StatItem label={copy.stats.clients} value={String(storefront.stats.clients)} styles={styles} />
            <View style={styles.statDivider} />
            <StatItem label={copy.stats.projects} value={String(storefront.stats.projects)} styles={styles} />
            <View style={styles.statDivider} />
            <StatItem
              label={copy.stats.rating}
              value={storefront.stats.rating.toFixed(1)}
              styles={styles}
            />
          </View>

          <View style={styles.socialRow}>
            {storefront.socials.map((social) => (
              <Pressable
                key={social.id}
                accessibilityRole="button"
                onPress={() => stub(social.label)}
                style={({ pressed }) => [styles.socialChip, pressed && styles.pressed]}
              >
                <Text style={styles.socialLabel}>{social.label}</Text>
                <Text style={styles.socialHandle} numberOfLines={1}>
                  {social.handle}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.ctaRow}>
            <KivoPillButton
              variant="primary"
              accessibilityLabel={copy.cta.primary}
              label={copy.cta.primary}
              onPress={() => stub(copy.cta.primary)}
              style={styles.ctaPrimary}
            />
            <KivoPillButton
              variant="secondary"
              accessibilityLabel={copy.cta.secondary}
              label={copy.cta.secondary}
              onPress={() => stub(copy.cta.secondary)}
              style={styles.ctaSecondary}
            />
          </View>

          <Text style={styles.sectionTitle}>{copy.sections.services}</Text>
          <View style={styles.serviceList}>
            {storefront.services.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onPress={() => stub(service.title)}
                styles={styles}
              />
            ))}
          </View>

          <Text style={styles.sectionTitle}>{copy.sections.links}</Text>
          <View style={styles.linkList}>
            {storefront.links.map((link) => (
              <LinkRow key={link.id} link={link} onPress={() => stub(link.label)} styles={styles} />
            ))}
          </View>

          <Text style={styles.footerUrl}>{business.storefrontUrl}</Text>
          <Text style={styles.footerPowered}>{copy.poweredBy}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function StatItem({
  label,
  value,
  styles,
}: {
  label: string;
  value: string;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ServiceCard({
  service,
  onPress,
  styles,
}: {
  service: StorefrontService;
  onPress: () => void;
  styles: ReturnType<typeof createStyles>;
}) {
  const price = formatCurrency(service.price);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.serviceCard, pressed && styles.pressed]}
    >
      <View style={styles.serviceTop}>
        <View style={styles.serviceCopy}>
          <Text style={styles.serviceTitle}>{service.title}</Text>
          <Text style={styles.serviceDescription}>{service.description}</Text>
        </View>
        {service.badge ? (
          <View style={styles.serviceBadge}>
            <Text style={styles.serviceBadgeText}>{service.badge}</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.servicePrice}>
        {price.formatted}
        {service.priceSuffix ? (
          <Text style={styles.servicePriceSuffix}>{service.priceSuffix}</Text>
        ) : null}
      </Text>
    </Pressable>
  );
}

function LinkRow({
  link,
  onPress,
  styles,
}: {
  link: StorefrontLink;
  onPress: () => void;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
    >
      <View style={styles.linkCopy}>
        <Text style={styles.linkTitle}>{link.label}</Text>
        {link.subtitle ? <Text style={styles.linkSubtitle}>{link.subtitle}</Text> : null}
      </View>
      <Text style={styles.linkChevron}>›</Text>
    </Pressable>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    cover: {
      height: COVER_H,
      position: 'relative',
      overflow: 'hidden',
    },
    coverFill: {
      position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    },
    coverAccent: {
      position: 'absolute',
      width: 220,
      height: 220,
      borderRadius: 110,
      right: -40,
      top: -60,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: kivoSpacing.lg,
    },
    topBtn: {
      paddingLeft: 10,
      paddingRight: 14,
    },
    topActions: {
      flexDirection: 'row',
      gap: kivoSpacing.sm,
    },
    topBtnCompact: {
      paddingHorizontal: 14,
    },
    body: {
      paddingHorizontal: kivoSpacing.lg,
      marginTop: -AVATAR_SIZE / 2,
    },
    identityBlock: {
      alignItems: 'center',
    },
    avatar: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: AVATAR_SIZE / 2,
      borderWidth: 3,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: kivoSpacing.md,
    },
    avatarText: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 28,
      letterSpacing: -0.5,
    },
    name: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 26,
      color: colors.text,
      letterSpacing: -0.5,
      textAlign: 'center',
    },
    handle: {
      marginTop: 2,
      fontFamily: 'Sohne-Buch',
      fontSize: 15,
      color: colors.textSecondary,
    },
    liveRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: kivoSpacing.sm,
    },
    liveDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
    },
    liveLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.textSecondary,
    },
    dotSep: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textMuted,
    },
    location: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textMuted,
    },
    bio: {
      marginTop: kivoSpacing.md,
      fontFamily: 'Sohne-Buch',
      fontSize: 15,
      lineHeight: 22,
      color: colors.text,
      textAlign: 'center',
      maxWidth: 340,
    },
    tagRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: kivoSpacing.sm,
      marginTop: kivoSpacing.md,
    },
    tag: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: kivoRadii.pill,
      backgroundColor: colors.buttonSecondary,
    },
    tagText: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 12,
      color: colors.textSecondary,
      letterSpacing: -0.1,
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: kivoSpacing.xl,
      paddingVertical: kivoSpacing.md,
      paddingHorizontal: kivoSpacing.sm,
      borderRadius: kivoRadii.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
      gap: 2,
    },
    statValue: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 18,
      color: colors.text,
      letterSpacing: -0.3,
      fontVariant: ['tabular-nums'],
    },
    statLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 12,
      color: colors.textMuted,
    },
    statDivider: {
      width: StyleSheet.hairlineWidth,
      height: 28,
      backgroundColor: colors.border,
    },
    socialRow: {
      flexDirection: 'row',
      gap: kivoSpacing.sm,
      marginTop: kivoSpacing.lg,
    },
    socialChip: {
      flex: 1,
      paddingVertical: kivoSpacing.sm,
      paddingHorizontal: kivoSpacing.sm,
      borderRadius: kivoRadii.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      gap: 2,
    },
    socialLabel: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 12,
      color: colors.textMuted,
      letterSpacing: 0.1,
    },
    socialHandle: {
      fontFamily: 'Sohne-Buch',
      fontSize: 12,
      color: colors.text,
    },
    ctaRow: {
      marginTop: kivoSpacing.lg,
      gap: kivoSpacing.sm,
    },
    ctaPrimary: {
      width: '100%',
    },
    ctaSecondary: {
      width: '100%',
    },
    sectionTitle: {
      marginTop: kivoSpacing.xl,
      marginBottom: kivoSpacing.md,
      fontFamily: 'Sohne-Kraftig',
      fontSize: 18,
      color: colors.text,
      letterSpacing: -0.3,
    },
    serviceList: {
      gap: kivoSpacing.sm,
    },
    serviceCard: {
      padding: kivoSpacing.lg,
      borderRadius: kivoRadii.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      gap: kivoSpacing.md,
    },
    serviceTop: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: kivoSpacing.md,
    },
    serviceCopy: {
      flex: 1,
      gap: 4,
    },
    serviceTitle: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 17,
      color: colors.text,
      letterSpacing: -0.3,
    },
    serviceDescription: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    serviceBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: kivoRadii.pill,
      backgroundColor: colors.buttonSecondary,
    },
    serviceBadgeText: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 11,
      color: colors.textSecondary,
      letterSpacing: 0.1,
    },
    servicePrice: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 20,
      color: colors.text,
      letterSpacing: -0.4,
      fontVariant: ['tabular-nums'],
    },
    servicePriceSuffix: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textMuted,
    },
    linkList: {
      gap: kivoSpacing.sm,
    },
    linkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: kivoSpacing.md,
      paddingHorizontal: kivoSpacing.lg,
      borderRadius: kivoRadii.pill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    linkCopy: {
      flex: 1,
      gap: 2,
    },
    linkTitle: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      color: colors.text,
      letterSpacing: -0.2,
    },
    linkSubtitle: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textMuted,
    },
    linkChevron: {
      fontFamily: 'Sohne-Buch',
      fontSize: 22,
      color: colors.textMuted,
      marginLeft: kivoSpacing.sm,
    },
    footerUrl: {
      marginTop: kivoSpacing.xl,
      textAlign: 'center',
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.textSecondary,
      letterSpacing: -0.1,
    },
    footerPowered: {
      marginTop: 4,
      textAlign: 'center',
      fontFamily: 'Sohne-Buch',
      fontSize: 12,
      color: colors.textMuted,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
