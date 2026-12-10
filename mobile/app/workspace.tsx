import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { ProfileShell } from '@/components/profile/ProfileShell';
import { PaperCard, PaperLink, PlusBadge, paper } from '@/components/workspace/Paper';
import { useDemo } from '@/lib/kivo/demo';
import { getClients } from '@/lib/kivo/clients';
import { getWorkProjects } from '@/lib/kivo/work';
import { formatCurrency } from '@/lib/kivo/locale';
import { useI18n } from '@/lib/i18n';

export default function WorkspaceSurface() {
  const { surface = 'invoices' } = useLocalSearchParams<{ surface?: string }>();
  const router = useRouter();
  const { demoEnabled } = useDemo();
  const { locale } = useI18n();
  const fr = locale === 'fr';
  const clients = getClients(demoEnabled);
  const open = clients.filter(client => client.outstanding > 0);
  const overdue = open.filter(client => client.attention?.type === 'payment_overdue');
  const blocked = getWorkProjects(demoEnabled).filter(project => project.waitingLabel || project.status === 'blocked');
  const titles: Record<string, string> = { invoices: fr ? 'Factures' : 'Invoices', payments: fr ? 'Paiements' : 'Payments', storefront: 'Storefront', intelligence: 'Filary Intelligence', plus: 'Filary Plus' };
  const money = (amount: number) => formatCurrency(amount).formatted;
  return <ProfileShell>
    <PaperLink label={fr ? 'Retour' : 'Back'} onPress={() => router.back()} />
    <Text style={paper.title}>{titles[surface] ?? titles.invoices}</Text>
    {demoEnabled && <Text style={paper.body}>{fr ? 'Espace de démonstration · aucun envoi ni paiement réel' : 'Demo workspace · no real messages or payments'}</Text>}

    {surface === 'invoices' && <>
      <PaperCard>
        <Text style={paper.heading}>{fr ? 'Du travail livré à la facture.' : 'From delivered work to invoice.'}</Text>
        <Text style={paper.body}>{fr ? 'Brouillon, envoyée, payée, en retard. Le client et le projet restent rattachés à la facture.' : 'Draft, sent, paid, overdue. Keep the client and project attached to every invoice.'}</Text>
        <PaperLink label={fr ? 'Voir le work' : 'View work'} onPress={() => router.push('/(tabs)/projects')} />
      </PaperCard>
      <Text style={paper.eyebrow}>{fr ? 'SOLDES CLIENTS OUVERTS' : 'OPEN CLIENT BALANCES'}</Text>
      <Text style={paper.body}>{fr ? 'Soldes issus des fiches clients. Le détail des factures n’est pas encore connecté dans cette app.' : 'Balances from client records. Invoice details are not yet connected in this app.'}</Text>
      {open.map(client => <View key={client.id} style={paper.row}>
        <View style={{ flex: 1 }}><Text style={paper.heading}>{client.firstName} {client.lastName}</Text><Text style={paper.body}>{client.company}</Text><PaperLink label={fr ? 'Voir le client' : 'View client'} onPress={() => router.push(`/client/${client.id}`)} /></View>
        <Text style={[paper.amount, client.attention?.type === 'payment_overdue' && { color: '#C1443A' }]}>{money(client.outstanding)}</Text>
      </View>)}
      {!open.length && <PaperCard><Text style={paper.heading}>{fr ? 'Aucun solde ouvert.' : 'No open balances.'}</Text></PaperCard>}
      <PaperCard><Text style={paper.heading}>{fr ? 'Avant chaque envoi' : 'Before every send'}</Text><Text style={paper.body}>{fr ? 'Lignes, taxes, aperçu client, frais et net à vérifier. Vous validez l’envoi.' : 'Review line items, taxes, client preview, fees and net. You approve the send.'}</Text></PaperCard>
    </>}

    {surface === 'payments' && <>
      <PaperCard><Text style={paper.heading}>Stripe</Text><Text style={paper.body}>{fr ? 'Statut, frais, payout et remboursement, rattachés à la facture et au client. Aucun paiement Stripe n’est encore connecté dans cette app.' : 'Status, fees, payout and refunds, linked to the invoice and client. No Stripe payments are connected in this app yet.'}</Text></PaperCard>
      <PaperCard><Text style={paper.heading}>{fr ? 'Payout standard · inclus' : 'Standard payout · included'}</Text><Text style={paper.body}>{fr ? '2 à 3 jours ouvrés.' : '2–3 business days.'}</Text></PaperCard>
      <PaperCard><Text style={paper.heading}>Instant Payment · +1,5 %</Text><Text style={paper.body}>{fr ? '30 minutes, seulement si vous le choisissez. Jamais activé par défaut.' : '30 minutes, only when you choose it. Never enabled by default.'}</Text></PaperCard>
      <Text style={paper.body}>{fr ? 'Les frais sont montrés avant l’envoi. Jamais une déduction surprise au dépôt. Filary ne voit jamais vos identifiants bancaires.' : 'Fees are shown before sending. No surprise deduction at deposit. Filary never sees your bank credentials.'}</Text>
    </>}

    {surface === 'intelligence' && <>
      <PaperCard><Text style={paper.heading}>{fr ? 'L’IA propose. Vous décidez.' : 'AI proposes. You decide.'}</Text><Text style={paper.body}>{fr ? 'Cette synthèse reprend les lignes présentes dans votre espace. Rien n’est envoyé automatiquement.' : 'This summary uses the records in your workspace. Nothing is sent automatically.'}</Text></PaperCard>
      <Text style={paper.eyebrow}>{fr ? 'RELANCES À EXAMINER' : 'FOLLOW-UPS TO REVIEW'}</Text>
      <Text style={paper.body}>{fr ? 'Pourquoi : ces clients ont un solde ouvert signalé en retard.' : 'Why: these clients have an open balance marked overdue.'}</Text>
      {overdue.map(client => <PaperCard key={client.id}>
        <Text style={paper.heading}>{client.firstName} {client.lastName}</Text>
        <Text style={paper.body}>{client.company} · {client.currentWork?.title}</Text>
        <Text style={[paper.amount, { color: '#C1443A' }]}>{money(client.outstanding)}</Text>
        <PaperLink label={fr ? 'Examiner la fiche' : 'Review record'} onPress={() => router.push(`/client/${client.id}`)} />
      </PaperCard>)}
      {!overdue.length && <Text style={paper.body}>{fr ? 'Aucun retard signalé dans cet espace.' : 'No overdue balances flagged in this workspace.'}</Text>}
      <Text style={paper.eyebrow}>{fr ? 'PROJETS EN ATTENTE' : 'WAITING PROJECTS'}</Text>
      {blocked.map(project => <PaperCard key={project.id}><Text style={paper.heading}>{project.clientName}</Text><Text style={paper.body}>{project.title} · {project.waitingLabel}</Text>{project.amount != null && <Text style={paper.amount}>{money(project.amount)}</Text>}<PaperLink label={fr ? 'Examiner le projet' : 'Review project'} onPress={() => router.push(`/work/${project.id}`)} /></PaperCard>)}
      <PaperCard><Text style={paper.heading}>{fr ? 'Prévision à 30 jours et tarifs' : '30-day forecast and rates'}</Text><Text style={paper.body}>{fr ? 'Les échéances des factures et les données de marché doivent être connectées pour produire une prévision ou une comparaison fiable.' : 'Invoice due dates and market data must be connected before a reliable forecast or rate comparison can be shown.'}</Text></PaperCard>
    </>}

    {(surface === 'plus' || surface === 'storefront') && <>
      <PaperCard><PlusBadge /><Text style={paper.heading}>{surface === 'storefront' ? (fr ? 'Une offre claire, une page publique.' : 'One clear offer. One public page.') : (fr ? 'Plus, quand votre activité grandit.' : 'Plus, as your business grows.')}</Text><Text style={paper.body}>{fr ? 'Service, package ou dépôt. Le storefront est réservé à Plus. L’achat crée le client, le work et le paiement.' : 'Service, package or deposit. Storefront is reserved for Plus. A purchase creates the client, work and payment.'}</Text></PaperCard>
      <PaperCard><Text style={paper.heading}>{fr ? 'Gratuit · sans abonnement' : 'Free · no subscription'}</Text><Text style={paper.amount}>2 %</Text><Text style={paper.body}>{fr ? 'Frais plateforme, plus les frais du processeur. Clients, work, factures, paiements et stats essentielles.' : 'Platform fee, plus processor fees. Clients, work, invoices, payments and essential stats.'}</Text></PaperCard>
      <PaperCard><PlusBadge /><Text style={paper.amount}>{fr ? '19 $/mois + 1 %' : '$19/month + 1%'}</Text><Text style={paper.body}>{fr ? 'Frais plateforme, plus les frais du processeur. Débloque le storefront et les stats avancées : marché et prochaine action. Intéressant au-delà d’environ 1 900 $/mois facturés.' : 'Platform fee, plus processor fees. Unlocks storefront and advanced stats: market and next action. Worth considering above about $1,900/month invoiced.'}</Text></PaperCard>
      <Text style={paper.body}>{fr ? 'L’abonnement et la publication du storefront ne sont pas encore connectés dans cette app.' : 'Subscription and storefront publishing are not connected in this app yet.'}</Text>
    </>}
  </ProfileShell>;
}
