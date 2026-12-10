import {
  Contact,
  requestPermissionsAsync,
} from 'expo-contacts';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useI18n } from '@/lib/i18n';
import {
  filaryLogoBlackSource,
  KIVO_LOGO_ASPECT,
} from '@/lib/kivo/logo-assets';
import {
  kivoBusiness,
  kivoPublicContact,
  kivoUser,
} from '@/lib/kivo/user';
import { LiquidGlass, canUseLiquidGlass } from '@/navbar-kit/components/LiquidGlass';
import { useHideTabBarOnFocus } from '@/navbar-kit/lib/chrome';

const CLOSE_SIZE = 40;
/** Free : CTA Join visible. Plus peut le retirer. */
const SHOW_FILARY_JOIN = true;
const APPLE_BLUE = '#007AFF';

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

function InstagramIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="#0A0A0A" strokeWidth={1.6} />
      <Circle cx="12" cy="12" r="4" stroke="#0A0A0A" strokeWidth={1.6} />
      <Circle cx="17.2" cy="6.8" r="1" fill="#0A0A0A" />
    </Svg>
  );
}

function XIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 4h4.2l4.3 6.1L17.8 4H20l-6.2 7.4L20.5 20h-4.2l-4.6-6.5L6.2 20H4l6.5-7.7L4 4z"
        fill="#0A0A0A"
      />
    </Svg>
  );
}

function DiscordIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19.3 5.2A16.4 16.4 0 0 0 15.1 4l-.3.6c1.5.4 2.3 1 3 1.7-1.3-.6-2.6-1-4-1.2a12 12 0 0 0-4.6 0c-1.4.2-2.7.6-4 1.2.7-.7 1.6-1.3 3-1.7L8 4A16.4 16.4 0 0 0 3.7 5.2C1.4 9.1.8 12.9 1.1 16.6A16.6 16.6 0 0 0 6.2 19l.7-1.1a10.8 10.8 0 0 1-1.9-1c.1 0 .3.1.4.1 2.7 1.3 5.7 1.3 8.4 0 .1 0 .3-.1.4-.1-.6.4-1.2.7-1.9 1l.7 1.1a16.6 16.6 0 0 0 5.1-2.4c.4-4 .1-7.7-1.8-11.4ZM9.1 14.4c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8Zm5.8 0c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8Z"
        fill="#0A0A0A"
      />
    </Svg>
  );
}

function discordHref(value: string) {
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('discord.gg/')) return `https://${value}`;
  if (value.startsWith('discord.com/')) return `https://${value}`;
  return `https://discord.gg/${value.replace(/^\/+/, '')}`;
}

function buildVCard() {
  const c = kivoPublicContact;
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${kivoUser.fullName}`,
    `N:${kivoUser.fullName};;;`,
    kivoBusiness.name ? `ORG:${kivoBusiness.name}` : null,
    c.phone ? `TEL;TYPE=CELL:${c.phone}` : null,
    c.email ? `EMAIL;TYPE=INTERNET:${c.email}` : null,
    c.instagram
      ? `URL:https://instagram.com/${c.instagram}`
      : null,
    c.x ? `URL:https://x.com/${c.x}` : null,
    c.discord ? `URL:${discordHref(c.discord)}` : null,
    'END:VCARD',
  ].filter(Boolean);
  return lines.join('\n');
}

/**
 * Aperçu après scan — carte contact publique.
 */
export default function ScanPreviewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { locale } = useI18n();
  const fr = locale === 'fr';
  const glassOk = canUseLiquidGlass();
  const contact = kivoPublicContact;
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useHideTabBarOnFocus();

  const addToContacts = async () => {
    if (saving || saved) return;
    setSaving(true);
    try {
      if (Platform.OS === 'web') {
        const blob = new Blob([buildVCard()], { type: 'text/vcard;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${kivoUser.username || 'contact'}.vcf`;
        a.click();
        URL.revokeObjectURL(url);
        setSaved(true);
        return;
      }

      const { status } = await requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          fr ? 'Contacts' : 'Contacts',
          fr
            ? 'Autorise l’accès aux contacts pour enregistrer cette fiche.'
            : 'Allow contacts access to save this card.'
        );
        return;
      }

      const [givenName, ...rest] = kivoUser.fullName.split(' ');
      const familyName = rest.join(' ') || undefined;

      await Contact.create({
        givenName,
        familyName,
        company: kivoBusiness.name,
        phones: contact.phone
          ? [{ label: 'mobile', number: contact.phone }]
          : undefined,
        emails: contact.email
          ? [{ label: 'work', email: contact.email }]
          : undefined,
        urlAddresses: [
          contact.instagram
            ? {
                label: 'instagram',
                url: `https://instagram.com/${contact.instagram}`,
              }
            : null,
          contact.x
            ? { label: 'x', url: `https://x.com/${contact.x}` }
            : null,
          contact.discord
            ? { label: 'discord', url: discordHref(contact.discord) }
            : null,
        ].filter(Boolean) as { label: string; url: string }[],
      });

      setSaved(true);
    } catch {
      Alert.alert(
        fr ? 'Erreur' : 'Error',
        fr ? 'Impossible d’ajouter le contact.' : 'Couldn’t add the contact.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(insets.top, 12),
          paddingBottom: Math.max(insets.bottom, 12) + 8,
        },
      ]}
    >
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={fr ? 'Fermer' : 'Close'}
        >
          <LiquidGlass
            glassEffectStyle="regular"
            isInteractive
            style={[styles.closeGlass, !glassOk && Platform.OS !== 'ios' && styles.closeFallback]}
          >
            <View style={styles.closeInner}>
              <CloseIcon />
            </View>
          </LiquidGlass>
        </Pressable>

        <Image
          source={filaryLogoBlackSource}
          accessibilityLabel="Filary"
          style={styles.logoLockup}
          resizeMode="contain"
        />

        <View style={styles.topSpacer} />
      </View>

      <View style={styles.body}>
        <Text style={styles.eyebrow}>
          {fr
            ? `${kivoUser.displayName} t’a donné son contact`
            : `${kivoUser.displayName} shared their contact`}
        </Text>

        <View style={styles.hero}>
          <Image
            source={kivoUser.avatarSource}
            accessibilityLabel={kivoUser.fullName}
            style={styles.avatar}
          />
          <Text style={styles.name}>{kivoUser.fullName}</Text>
          <Text style={styles.studio}>{kivoBusiness.name}</Text>
        </View>

        <Pressable
          style={[styles.primary, (saved || saving) && styles.primaryDone]}
          onPress={() => void addToContacts()}
          disabled={saving}
          accessibilityRole="button"
        >
          <Text style={[styles.primaryText, saved && styles.primaryTextDone]}>
            {saved
              ? fr
                ? 'Ajouté'
                : 'Added'
              : fr
                ? 'Add to contact'
                : 'Add to contact'}
          </Text>
        </Pressable>

        <View style={styles.socials}>
          {contact.instagram ? (
            <Pressable
              style={styles.socialBtn}
              onPress={() =>
                void Linking.openURL(`https://instagram.com/${contact.instagram}`)
              }
              accessibilityRole="link"
              accessibilityLabel="Instagram"
              hitSlop={8}
            >
              <InstagramIcon />
            </Pressable>
          ) : null}
          {contact.x ? (
            <Pressable
              style={styles.socialBtn}
              onPress={() => void Linking.openURL(`https://x.com/${contact.x}`)}
              accessibilityRole="link"
              accessibilityLabel="X"
              hitSlop={8}
            >
              <XIcon />
            </Pressable>
          ) : null}
          {contact.discord ? (
            <Pressable
              style={styles.socialBtn}
              onPress={() => void Linking.openURL(discordHref(contact.discord!))}
              accessibilityRole="link"
              accessibilityLabel="Discord"
              hitSlop={8}
            >
              <DiscordIcon />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.footer}>
        {SHOW_FILARY_JOIN ? (
          <View style={styles.joinRow}>
            <Text style={styles.joinHint}>
              {fr ? 'Tu vends ?' : 'Sell too?'}
            </Text>
            <Pressable
              style={styles.joinBtn}
              onPress={() =>
                router.push({ pathname: '/workspace', params: { surface: 'plus' } })
              }
              accessibilityRole="button"
            >
              <Text style={styles.joinText}>Join</Text>
            </Pressable>
          </View>
        ) : null}
        <Text style={styles.powered}>Powered by Filary</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  closeGlass: {
    width: CLOSE_SIZE,
    height: CLOSE_SIZE,
    borderRadius: CLOSE_SIZE / 2,
    overflow: 'hidden',
  },
  closeFallback: {
    backgroundColor: 'rgba(10,10,10,0.06)',
  },
  closeInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLockup: {
    height: 18,
    width: 18 * KIVO_LOGO_ASPECT,
  },
  topSpacer: {
    width: CLOSE_SIZE,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 12,
  },
  eyebrow: {
    fontFamily: 'Sohne-Buch',
    fontSize: 14,
    textAlign: 'center',
    color: 'rgba(10,10,10,0.45)',
    marginBottom: 22,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#F2F2F0',
  },
  name: {
    marginTop: 16,
    fontFamily: 'Sohne-Kraftig',
    fontSize: 26,
    letterSpacing: -0.6,
    color: '#0A0A0A',
    textAlign: 'center',
  },
  studio: {
    marginTop: 4,
    fontFamily: 'Sohne-Buch',
    fontSize: 15,
    color: 'rgba(10,10,10,0.45)',
    textAlign: 'center',
  },
  primary: {
    alignSelf: 'stretch',
    height: 52,
    borderRadius: 999,
    backgroundColor: '#0A0A0A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryDone: {
    backgroundColor: '#F2F2F2',
  },
  primaryText: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 15,
    color: '#FFFFFF',
  },
  primaryTextDone: {
    color: '#0A0A0A',
  },
  socials: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  socialBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    alignItems: 'center',
    gap: 12,
    paddingBottom: 4,
  },
  joinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  joinHint: {
    fontFamily: 'Sohne-Buch',
    fontSize: 13,
    color: 'rgba(10,10,10,0.45)',
  },
  joinBtn: {
    paddingHorizontal: 16,
    height: 30,
    borderRadius: 999,
    backgroundColor: APPLE_BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinText: {
    fontFamily: 'Sohne-Kraftig',
    fontSize: 13,
    color: '#FFFFFF',
  },
  powered: {
    fontFamily: 'Sohne-Buch',
    fontSize: 11,
    color: 'rgba(10,10,10,0.32)',
  },
});
