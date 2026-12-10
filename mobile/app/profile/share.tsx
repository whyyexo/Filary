import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import {
  Image,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import { useI18n } from '@/lib/i18n';
import { filaryMarkBlackSource } from '@/lib/kivo/logo-assets';
import { PROFILE_PUBLIC_URL } from '@/lib/kivo/public-profile';
import { kivoBusiness, kivoUser } from '@/lib/kivo/user';
import { LiquidGlass, canUseLiquidGlass } from '@/navbar-kit/components/LiquidGlass';
import { useHideTabBarOnFocus } from '@/navbar-kit/lib/chrome';

export { PROFILE_PUBLIC_URL };
const CLOSE_SIZE = 40;

function CloseIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 14 14" fill="none">
      <Path
        d="M1.5 1.5l11 11M12.5 1.5l-11 11"
        stroke="#0A0A0A"
        strokeWidth={1.85}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function CopyIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Rect x="8" y="8" width="12" height="12" rx="2.5" stroke="#0A0A0A" strokeWidth={1.7} />
      <Path
        d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4H6.5A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"
        stroke="#0A0A0A"
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function ShareIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3v11M8.5 6.5 12 3l3.5 3.5"
        stroke="#0A0A0A"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M5 13v4.5A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5V13"
        stroke="#0A0A0A"
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function OpenIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10 5H7.5A2.5 2.5 0 0 0 5 7.5v9A2.5 2.5 0 0 0 7.5 19h9a2.5 2.5 0 0 0 2.5-2.5V14"
        stroke="#0A0A0A"
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <Path
        d="M13 5h6v6M19 5l-8 8"
        stroke="#0A0A0A"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Écran partage profil — layout type Whop (QR + actions). */
export default function ProfileShareScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { locale } = useI18n();
  const fr = locale === 'fr';
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const glassOk = canUseLiquidGlass();

  useHideTabBarOnFocus();

  const copyLink = async () => {
    await Clipboard.setStringAsync(PROFILE_PUBLIC_URL);
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1800);
  };

  const shareLink = async () => {
    try {
      await Share.share({
        message: fr
          ? `Mon profil Filary : ${PROFILE_PUBLIC_URL}`
          : `My Filary profile: ${PROFILE_PUBLIC_URL}`,
        url: PROFILE_PUBLIC_URL,
      });
    } catch {
      /* annulé */
    }
  };

  const close = () => {
    void Haptics.selectionAsync();
    router.back();
  };

  /**
   * Modal sheet : la page derrière reste visible.
   * Peu de padding — X + titre collés en haut de la sheet (style Whop).
   */
  const topPad = 8;

  return (
    <View style={[styles.screen, { paddingBottom: Math.max(insets.bottom, 12) + 10 }]}>
      <View style={[styles.topBar, { paddingTop: topPad }]}>
        <Pressable
          onPress={close}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={fr ? 'Fermer' : 'Close'}
        >
          <LiquidGlass
            glassEffectStyle="regular"
            isInteractive
            style={[
              styles.closeGlass,
              !glassOk && Platform.OS !== 'ios' && styles.closeFallback,
            ]}
          >
            <View style={styles.closeInner}>
              <CloseIcon />
            </View>
          </LiquidGlass>
        </Pressable>
        <Text style={styles.topTitle}>{fr ? 'Lien profil' : 'Profile link'}</Text>
        <View style={styles.topSpacer} />
      </View>

      <View style={styles.body}>
        <View style={styles.hero}>
          <Image
            source={kivoUser.avatarSource}
            accessibilityLabel={kivoUser.fullName}
            style={styles.avatar}
          />
          <Text style={styles.name}>{kivoUser.fullName}</Text>
          <Text style={styles.meta}>{kivoBusiness.name}</Text>
        </View>

        <View style={styles.qrCard}>
          <QRCode
            value={PROFILE_PUBLIC_URL}
            size={220}
            color="#0A0A0A"
            backgroundColor="#FFFFFF"
            ecl="H"
            logo={filaryMarkBlackSource}
            logoSize={42}
            logoBackgroundColor="#FFFFFF"
            logoMargin={4}
            logoBorderRadius={10}
          />
        </View>
      </View>

      <View style={styles.actions}>
        <Action
          label={copied ? (fr ? 'Copié' : 'Copied') : fr ? 'Copier le lien' : 'Copy link'}
          onPress={() => void copyLink()}
          icon={<CopyIcon />}
        />
        <Action
          label={fr ? 'Partager' : 'Share link'}
          onPress={() => void shareLink()}
          icon={<ShareIcon />}
        />
        <Action
          label={fr ? 'Aperçu' : 'Preview'}
          onPress={() => router.push('/profile/scan-preview')}
          icon={<OpenIcon />}
        />
      </View>
    </View>
  );
}

function Action({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: ReactNode;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.action} onPress={onPress} accessibilityRole="button">
      <View style={styles.actionCircle}>{icon}</View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F2F2F0',
    paddingHorizontal: 20,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 0,
  },
  closeGlass: {
    width: CLOSE_SIZE,
    height: CLOSE_SIZE,
    borderRadius: CLOSE_SIZE / 2,
    overflow: 'hidden',
  },
  closeFallback: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(10,10,10,0.08)',
  },
  closeInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 16,
    letterSpacing: -0.2,
    color: '#0A0A0A',
  },
  topSpacer: {
    width: CLOSE_SIZE,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 8,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginBottom: 14,
    backgroundColor: '#E8E8E6',
  },
  name: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 28,
    letterSpacing: -0.7,
    color: '#0A0A0A',
    textAlign: 'center',
  },
  meta: {
    marginTop: 4,
    fontFamily: 'Sohne-Buch',
    fontSize: 15,
    color: 'rgba(10,10,10,0.45)',
  },
  qrCard: {
    padding: 26,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 12 },
    elevation: 5,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'flex-start',
    paddingTop: 4,
    paddingBottom: 4,
  },
  action: {
    width: 96,
    alignItems: 'center',
    gap: 10,
  },
  actionCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(10,10,10,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontFamily: 'Sohne-Buch',
    fontSize: 12,
    lineHeight: 15,
    textAlign: 'center',
    color: 'rgba(10,10,10,0.55)',
  },
});
