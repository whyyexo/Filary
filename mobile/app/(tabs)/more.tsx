import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { KivoLogo } from '@/components/KivoLogo';
import { DemoModeRow } from '@/components/profile/DemoModeRow';
import { ProfileRow } from '@/components/profile/ProfileRow';
import { ProfileShell } from '@/components/profile/ProfileShell';
import { PaperCard, PlusBadge, paper } from '@/components/workspace/Paper';
import { useI18n } from '@/lib/i18n';
export default function MoreScreen() {
  const router = useRouter();
  const { locale } = useI18n();
  const fr = locale === 'fr';
  const open = (surface: string) => router.push({ pathname: '/workspace', params: { surface } });
  return <ProfileShell>
    <View style={{ height: 52, justifyContent: 'center' }}><KivoLogo height={24} /></View>
    <Text style={paper.title}>More</Text>
    <Text style={paper.body}>{fr ? 'Tout votre espace, au même endroit.' : 'Your whole workspace, in one place.'}</Text>
    <Text style={paper.eyebrow}>MONEY</Text>
    <ProfileRow title={fr ? 'Factures' : 'Invoices'} subtitle={fr ? 'Brouillons, envois et échéances' : 'Drafts, sent invoices and due dates'} onPress={() => open('invoices')} />
    <ProfileRow title={fr ? 'Paiements' : 'Payments'} subtitle="Stripe · payouts" onPress={() => open('payments')} />
    <Text style={paper.eyebrow}>SELL</Text>
    <ProfileRow title="Storefront" subtitle={fr ? 'Votre offre publique · réservé à Plus' : 'Your public offer · Plus only'} trailing={<PlusBadge />} onPress={() => open('storefront')} />
    <Text style={paper.eyebrow}>INTELLIGENCE</Text>
    <ProfileRow title="Filary Intelligence" subtitle={fr ? 'Des propositions ancrées dans votre espace' : 'Proposals grounded in your workspace'} onPress={() => open('intelligence')} />
    <Text style={paper.eyebrow}>{fr ? 'PARTAGER' : 'SHARE'}</Text>
    <ProfileRow
      title={fr ? 'Mon QR profil' : 'My profile QR'}
      subtitle={fr ? 'Montrer votre code pour connecter' : 'Show your code to connect'}
      onPress={() => router.push('/profile/share')}
    />
    <ProfileRow
      title={fr ? 'Aperçu après scan' : 'After-scan preview'}
      subtitle={fr ? 'Ce que voit la personne qui scanne' : 'What someone sees when they scan'}
      onPress={() => router.push('/profile/scan-preview')}
    />
    <Text style={paper.eyebrow}>{fr ? 'VOTRE COMPTE' : 'YOUR ACCOUNT'}</Text>
    <ProfileRow title={fr ? 'Entreprise' : 'Business'} onPress={() => router.push('/profile/business')} />
    <ProfileRow title={fr ? 'Réglages' : 'Settings'} onPress={() => router.push('/profile/preferences')} />
    <ProfileRow title="Filary Plus" subtitle={fr ? '19 $/mois + 1 % de frais plateforme' : '$19/month + 1% platform fee'} trailing={<PlusBadge />} onPress={() => open('plus')} />
    <PaperCard>
      <Text style={paper.heading}>{fr ? 'Vos paiements passent par Stripe.' : 'Your payments run on Stripe.'}</Text>
      <Text style={paper.body}>{fr ? 'Filary ne voit jamais vos identifiants bancaires. Vous validez chaque envoi client et chaque action qui engage de l’argent.' : 'Filary never sees your bank credentials. You approve every client message and every action involving money.'}</Text>
    </PaperCard>
    <DemoModeRow title={fr ? 'Données de démonstration' : 'Demo data'} subtitle={fr ? 'Explorer l’interface avec des exemples.' : 'Explore the interface with sample records.'} />
  </ProfileShell>;
}
