import type { PanelLang } from "@/lib/panel/i18n";

export type DocsBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "callout"; title: string; text: string }
  | { type: "table"; headers: string[]; rows: string[][] };

export type DocsPage = {
  title: string;
  description: string;
  blocks: DocsBlock[];
};

const EN: Record<string, DocsPage> = {
  introduction: {
    title: "Introduction",
    description:
      "Filary is the operating layer for independent businesses: clients, work, invoices, payments, and business context in one workspace.",
    blocks: [
      {
        type: "p",
        text: "Most independent work breaks because the business is spread across notes, spreadsheets, payment links, invoice tools, and memory. Filary brings the commercial path into one system so a client, project, invoice, payment, and payout can stay connected.",
      },
      { type: "h2", text: "What Filary is" },
      {
        type: "p",
        text: "Filary is built for freelancers, solo studios, operators, and small service businesses that sell work directly to clients. It is not a generic CRM with invoices attached. It is a workspace shaped around the way money moves through client work.",
      },
      {
        type: "ul",
        items: [
          "Clients keep contact details, notes, activity, invoices, and payments together.",
          "Work tracks active projects from kickoff to delivery.",
          "Invoices turn finished work into a professional payment flow.",
          "Payments show what was charged, what was paid, what fees applied, and what is expected to land.",
          "Stats and Filary Intelligence help explain revenue, overdue work, and changes that need attention.",
        ],
      },
      { type: "h2", text: "Design principles" },
      {
        type: "ul",
        items: [
          "Every important money decision should be visible before it happens.",
          "A client record should become more useful over time, not just store a name and email.",
          "The product should reduce admin, not create a second job to maintain the product.",
          "AI features should explain and draft, while the business owner stays in control.",
        ],
      },
      {
        type: "callout",
        title: "Live",
        text: "Filary is live. Pricing visibility, payment clarity, and control over outgoing actions are permanent product commitments.",
      },
    ],
  },
  quickstart: {
    title: "Quickstart",
    description:
      "Set up the workspace, add your first client, create work, and send an invoice with fees visible before anything is charged.",
    blocks: [
      { type: "h2", text: "Before you start" },
      {
        type: "ul",
        items: [
          "Use the business name and email your clients already recognize.",
          "Have your country, currency, and tax details ready if you plan to invoice live clients.",
          "Connect payment details only when you are ready to receive real payouts.",
        ],
      },
      { type: "h2", text: "Recommended setup" },
      {
        type: "ol",
        items: [
          "Create your account and complete onboarding so Filary can set language, country, and business defaults.",
          "Add a client with the details you need later: email, notes, business context, and billing information.",
          "Create a project in Work. Keep scope, tasks, due dates, and status in the same place as the client.",
          "Create an invoice from the work or from scratch. Review line items, taxes, discounts, fees, and the amount expected after fees.",
          "Send the invoice only after the preview matches what you intend to charge.",
          "Track the payment, payout timing, and any follow-up from the invoice record.",
        ],
      },
      {
        type: "callout",
        title: "Use demo data first",
        text: "If you are evaluating Filary, start with demo records before sending live invoices. A serious billing system should be tested with harmless data before it touches real clients.",
      },
    ],
  },
  transparency: {
    title: "Transparency",
    description:
      "How Filary shows pricing, fees, payment timing, and product limits before they affect your money or your client experience.",
    blocks: [
      {
        type: "p",
        text: "Transparency is not a brand word here. It is a product requirement. If money moves through Filary, the person sending the invoice should understand what the client pays, what fees apply, what payout is expected, and where uncertainty still exists.",
      },
      { type: "h2", text: "What we disclose before an invoice is sent" },
      {
        type: "ul",
        items: [
          "The invoice total your client is expected to pay.",
          "The Filary plan rate used to estimate platform fees.",
          "The expected amount after Filary fees.",
          "Payment method and payout information when it is available from the payment provider.",
          "Whether faster payout options are available for the transaction.",
        ],
      },
      {
        type: "callout",
        title: "No surprise deduction model",
        text: "A fee that only appears after a client pays is not transparent. Filary is designed to show fee impact during the invoice flow, before you commit to sending.",
      },
      { type: "h2", text: "Plans and platform fees" },
      {
        type: "table",
        headers: ["Plan", "Monthly price", "Filary fee", "Best fit"],
        rows: [
          ["Free", "$0", "2%", "Getting started, occasional invoices, simple client tracking"],
          ["Plus", "$19 / month", "1%", "Recurring client work, storefront, deeper stats"],
        ],
      },
      { type: "h2", text: "What can still change" },
      {
        type: "p",
        text: "Payment systems include variables outside Filary, including payment method behavior, bank timing, refunds, disputes, currency conversion, and provider availability. When those details depend on Stripe or a financial institution, Filary should label them clearly instead of pretending they are fixed.",
      },
      {
        type: "ul",
        items: [
          "Estimated fees may differ if payment details change before checkout.",
          "Payout timing depends on provider eligibility, bank processing, region, and risk checks.",
          "Refunds and disputes can change the final amount retained.",
          "Taxes are your responsibility unless a specific tax workflow in Filary says otherwise.",
        ],
      },
      { type: "h2", text: "Data and AI transparency" },
      {
        type: "p",
        text: "Filary Intelligence is meant to make your business context easier to understand, not to replace your judgment. Recommendations should be traceable to records in your workspace: clients, invoices, payments, projects, or activity.",
      },
      {
        type: "ul",
        items: [
          "AI output should be reviewable before it is sent to a client.",
          "Important financial actions should require your approval.",
          "Business explanations should point back to the data that informed them.",
          "Demo activity should remain separated from live workspace data.",
        ],
      },
      { type: "h2", text: "What we will not do" },
      {
        type: "ul",
        items: [
          "We will not hide the plan fee until after payment.",
          "We will not market Instant Payment as guaranteed when eligibility depends on payment infrastructure.",
          "We will not treat generated text as automatically approved by you.",
          "We will not ask for bank login credentials inside Filary.",
        ],
      },
      {
        type: "p",
        text: "For the complete fee breakdown, read Fees. For plan packaging, visit Pricing.",
      },
    ],
  },
  fees: {
    title: "Fees",
    description:
      "A practical breakdown of Filary fees, what they cover, and the situations that can change the final amount.",
    blocks: [
      {
        type: "p",
        text: "Filary fees apply to payments processed through Filary. The rate depends on your plan and is shown before you send an invoice so you can decide whether the economics make sense.",
      },
      {
        type: "table",
        headers: ["Plan", "Filary fee", "Included"],
        rows: [
          ["Free", "2%", "Clients, work, invoices, payments, core stats"],
          ["Plus", "1%", "Lower platform fee, storefront, advanced freelance stats"],
        ],
      },
      { type: "h2", text: "What the fee supports" },
      {
        type: "ul",
        items: [
          "Payment flow and invoice payment tracking.",
          "Connecting payments back to clients, projects, and invoices.",
          "Payout state visibility where provider data is available.",
          "Product infrastructure for records, dashboards, and business context.",
        ],
      },
      { type: "h2", text: "What may be separate" },
      {
        type: "ul",
        items: [
          "Taxes, government filings, and accounting obligations.",
          "Currency conversion or bank-side charges when they apply.",
          "Refunds, disputes, chargebacks, or provider adjustments.",
          "Optional faster payout costs when available.",
        ],
      },
      {
        type: "callout",
        title: "Do the math before sending",
        text: "A fee schedule is only useful if it changes behavior. Review the estimated net amount before sending invoices with tight margins.",
      },
      { type: "h2", text: "Instant Payment" },
      {
        type: "p",
        text: "Standard payouts normally take a few business days. Instant Payment is intended for cases where speed matters more than maximum net amount. Availability, timing, and cost can depend on the payment provider, destination, and account eligibility.",
      },
    ],
  },
  security: {
    title: "Security",
    description:
      "How Filary separates authentication, payment infrastructure, demo data, and workspace access.",
    blocks: [
      {
        type: "p",
        text: "Filary handles sensitive business records, so the product is built around a simple rule: keep high-risk systems specialized and keep user actions explicit.",
      },
      { type: "h2", text: "Payments" },
      {
        type: "ul",
        items: [
          "Card and payout flows run through Stripe infrastructure.",
          "Filary does not ask for or store your bank login credentials.",
          "Sensitive payment details should stay with the payment provider.",
          "Payment state is displayed in Filary so business records remain useful.",
        ],
      },
      { type: "h2", text: "Accounts and sessions" },
      {
        type: "ul",
        items: [
          "Authentication uses secure sessions instead of permanent client-side secrets.",
          "Server-side access checks protect admin and workspace flows.",
          "Demo sessions are kept separate from live data paths.",
          "Unfinished areas stay behind the account so they are not exposed on the public site.",
        ],
      },
      { type: "h2", text: "Operational boundaries" },
      {
        type: "p",
        text: "Security is not only encryption. It is also making sure the product does not encourage sloppy workflows. Filary avoids asking for credentials it does not need and keeps payment authority with dedicated providers.",
      },
      {
        type: "callout",
        title: "Security contact",
        text: "Send security reports to security@getfilary.com with the subject Security. Include the affected route, steps to reproduce, and impact if you can share it safely.",
      },
    ],
  },
  clients: {
    title: "Clients",
    description:
      "Use client records as the source of truth for relationships, history, and money tied to each customer.",
    blocks: [
      {
        type: "p",
        text: "A useful client page is not a digital business card. It should answer what happened, what is open, what is owed, and what context matters before the next conversation.",
      },
      { type: "h2", text: "What belongs on a client" },
      {
        type: "ul",
        items: [
          "Contact details and billing information.",
          "Notes that affect delivery, communication, or scope.",
          "Linked projects, invoices, payments, and outstanding balances.",
          "Activity that helps you understand the relationship over time.",
        ],
      },
      { type: "h2", text: "Working habit" },
      {
        type: "p",
        text: "Create the client before work starts. If the record is created only when invoicing, you lose the context that makes later follow-up easier.",
      },
    ],
  },
  work: {
    title: "Work",
    description:
      "Track projects, delivery status, and scope close enough to invoice without reconstructing the work later.",
    blocks: [
      {
        type: "p",
        text: "Work is where active commitments live. It should be light enough for daily use and structured enough that a finished project can become an invoice without digging through old notes.",
      },
      {
        type: "ul",
        items: [
          "Create projects with or without a linked client.",
          "Track status, tasks, priorities, and deadlines.",
          "Keep delivery context near the invoice that will eventually follow.",
          "Use project state to spot work that is stalled, late, or ready to bill.",
        ],
      },
      {
        type: "callout",
        title: "Keep scope visible",
        text: "The most expensive admin mistake is forgetting what was agreed. Use Work to keep scope visible while the project is still moving.",
      },
    ],
  },
  invoices: {
    title: "Invoices",
    description:
      "Create invoices that are clear for the client and useful for tracking your own business.",
    blocks: [
      {
        type: "p",
        text: "A Filary invoice is both a client-facing payment request and an internal business record. It should explain the work, show the amount due, and preserve the payment trail.",
      },
      { type: "h2", text: "Before sending" },
      {
        type: "ol",
        items: [
          "Confirm the client and billing details.",
          "Review line items, quantities, discounts, and taxes.",
          "Check the estimated fees and net amount.",
          "Preview the client-facing invoice.",
          "Send only when the amount, due date, and terms match the agreement.",
        ],
      },
      { type: "h2", text: "After sending" },
      {
        type: "ul",
        items: [
          "Track whether the invoice is draft, sent, paid, overdue, or needs attention.",
          "Keep payment and payout state attached to the invoice.",
          "Use the invoice record for follow-up instead of chasing context in email threads.",
        ],
      },
    ],
  },
  payments: {
    title: "Payments",
    description:
      "Accept online payment while keeping fee, payout, refund, and client context attached to the right invoice.",
    blocks: [
      {
        type: "p",
        text: "Payments are useful only when they connect back to the business record. Filary keeps payment activity tied to the invoice, client, and project so revenue is easier to understand later.",
      },
      {
        type: "ul",
        items: [
          "Accept online payments through Stripe-powered flows.",
          "Show payment status from the invoice and payment record.",
          "Display fees and expected payout information when available.",
          "Keep refunds, disputes, or adjustments visible instead of burying them in a processor dashboard.",
        ],
      },
      {
        type: "callout",
        title: "Provider dependency",
        text: "Payment availability and payout speed can depend on provider rules, bank processing, account eligibility, and region. Filary should expose those constraints instead of flattening them into false certainty.",
      },
    ],
  },
  storefront: {
    title: "Storefront",
    description:
      "Package repeatable services into a public buying flow without maintaining a separate website.",
    blocks: [
      {
        type: "p",
        text: "Storefront is for offers you can describe clearly enough that a client can start the buying process without a long back-and-forth. It works best for repeatable services, productized work, audits, packages, and deposits.",
      },
      {
        type: "ul",
        items: [
          "Publish a simple page for services or products.",
          "Give prospects one link to review and buy.",
          "Move the customer from storefront purchase into client, work, and payment records.",
          "Use Plus when storefront becomes part of your recurring acquisition flow.",
        ],
      },
      {
        type: "callout",
        title: "Do not productize vague work",
        text: "If scope changes on every deal, use Storefront for deposits or discovery instead of selling a fixed package that will create delivery problems.",
      },
    ],
  },
  stats: {
    title: "Stats",
    description:
      "Understand revenue, clients, payments, and work without maintaining a separate reporting spreadsheet.",
    blocks: [
      {
        type: "p",
        text: "Stats should answer the questions an independent business asks constantly: what came in, what is overdue, which clients matter, what work is moving, and what changed since last period.",
      },
      {
        type: "ul",
        items: [
          "Track revenue and payment state from one dashboard.",
          "Understand which clients, services, and projects drive results.",
          "Separate paid, pending, overdue, and expected money.",
          "Use trends to catch slowdowns before they become cash pressure.",
        ],
      },
      { type: "h2", text: "How to read Stats" },
      {
        type: "p",
        text: "Totals are the starting point, not the answer. Compare them with unpaid invoices, project volume, client concentration, and recent changes before making decisions.",
      },
    ],
  },
  "filary-intelligence": {
    title: "Filary Intelligence",
    description:
      "Business intelligence grounded in the clients, projects, invoices, and payments already inside your workspace.",
    blocks: [
      {
        type: "p",
        text: "Filary Intelligence is designed to reduce admin thinking, not remove accountability. It can explain, summarize, and suggest next steps based on workspace context, while you approve the actions that affect clients or money.",
      },
      {
        type: "ul",
        items: [
          "Surface overdue payments, stalled work, and important changes.",
          "Explain performance using records already in Filary.",
          "Draft follow-ups, summaries, or recommendations for review.",
          "Keep the final decision with the person running the business.",
        ],
      },
      {
        type: "callout",
        title: "You approve client-facing actions",
        text: "AI should not silently send messages, change invoice terms, or make financial commitments. Filary Intelligence is useful only when it stays reviewable.",
      },
    ],
  },
};

const FR: Record<string, DocsPage> = {
  introduction: {
    title: "Introduction",
    description:
      "Filary est la couche opérationnelle des indépendants: clients, projets, factures, paiements et contexte business dans un seul espace.",
    blocks: [
      {
        type: "p",
        text: "Le travail indépendant se fragilise souvent parce que l’activité est dispersée entre notes, tableurs, liens de paiement, outils de facture et mémoire personnelle. Filary rassemble le parcours commercial pour qu’un client, un projet, une facture, un paiement et un versement restent reliés.",
      },
      { type: "h2", text: "Ce qu’est Filary" },
      {
        type: "p",
        text: "Filary est conçu pour les freelances, studios solo, opérateurs et petites entreprises de services qui vendent directement à des clients. Ce n’est pas un CRM générique avec des factures ajoutées à côté. C’est un espace construit autour de la manière dont l’argent circule dans le travail client.",
      },
      {
        type: "ul",
        items: [
          "Clients regroupe coordonnées, notes, activité, factures et paiements.",
          "Work suit les projets actifs, du lancement à la livraison.",
          "Factures transforme le travail terminé en parcours de paiement professionnel.",
          "Paiements montre ce qui a été facturé, payé, prélevé et attendu en versement.",
          "Stats et Filary Intelligence aident à comprendre revenus, retards et changements à traiter.",
        ],
      },
      { type: "h2", text: "Principes produit" },
      {
        type: "ul",
        items: [
          "Toute décision importante liée à l’argent doit être visible avant d’arriver.",
          "Une fiche client doit devenir plus utile avec le temps, pas seulement stocker un nom et un courriel.",
          "Le produit doit réduire l’admin, pas créer un deuxième travail pour entretenir l’outil.",
          "Les fonctions IA doivent expliquer et préparer, pendant que le propriétaire garde le contrôle.",
        ],
      },
      {
        type: "callout",
        title: "En ligne",
        text: "Filary est en ligne. La visibilité des prix, la clarté des paiements et le contrôle des actions sortantes sont des engagements permanents.",
      },
    ],
  },
  quickstart: {
    title: "Démarrage rapide",
    description:
      "Configurez l’espace, ajoutez votre premier client, créez un projet et envoyez une facture avec les frais visibles avant le paiement.",
    blocks: [
      { type: "h2", text: "Avant de commencer" },
      {
        type: "ul",
        items: [
          "Utilisez le nom d’entreprise et le courriel que vos clients reconnaissent déjà.",
          "Préparez pays, devise et informations fiscales si vous comptez facturer de vrais clients.",
          "Connectez les informations de paiement seulement quand vous êtes prêt à recevoir de vrais versements.",
        ],
      },
      { type: "h2", text: "Configuration recommandée" },
      {
        type: "ol",
        items: [
          "Créez votre compte et terminez l’onboarding pour définir langue, pays et paramètres d’activité.",
          "Ajoutez un client avec les informations utiles plus tard: courriel, notes, contexte business et facturation.",
          "Créez un projet dans Work. Gardez périmètre, tâches, échéances et statut au même endroit que le client.",
          "Créez une facture depuis le projet ou à partir de zéro. Vérifiez lignes, taxes, remises, frais et montant attendu après frais.",
          "Envoyez seulement quand l’aperçu correspond exactement à ce que vous voulez facturer.",
          "Suivez paiement, délai de versement et relances depuis la fiche de facture.",
        ],
      },
      {
        type: "callout",
        title: "Commencez avec des données demo",
        text: "Si vous évaluez Filary, testez d’abord avec des données fictives. Un outil de facturation sérieux doit être essayé sans risque avant de toucher de vrais clients.",
      },
    ],
  },
  transparency: {
    title: "Transparence",
    description:
      "Comment Filary affiche prix, frais, délais de paiement et limites produit avant qu’ils affectent votre argent ou l’expérience client.",
    blocks: [
      {
        type: "p",
        text: "La transparence n’est pas un mot de marque ici. C’est une exigence produit. Si de l’argent passe par Filary, la personne qui envoie la facture doit comprendre ce que le client paie, quels frais s’appliquent, quel versement est attendu et où il reste de l’incertitude.",
      },
      { type: "h2", text: "Ce que nous affichons avant l’envoi" },
      {
        type: "ul",
        items: [
          "Le total que votre client est censé payer.",
          "Le taux Filary utilisé pour estimer les frais de plateforme.",
          "Le montant attendu après frais Filary.",
          "Les informations de méthode de paiement et de versement lorsqu’elles sont disponibles via le prestataire.",
          "La disponibilité éventuelle d’options de versement plus rapide.",
        ],
      },
      {
        type: "callout",
        title: "Pas de déduction surprise",
        text: "Un frais qui apparaît seulement après le paiement n’est pas transparent. Filary est conçu pour montrer l’impact des frais pendant le parcours de facture, avant l’envoi.",
      },
      { type: "h2", text: "Plans et frais de plateforme" },
      {
        type: "table",
        headers: ["Plan", "Prix mensuel", "Frais Filary", "Usage adapté"],
        rows: [
          ["Free", "0 $", "2 %", "Démarrage, factures occasionnelles, suivi client simple"],
          ["Plus", "19 $ / mois", "1 %", "Travail client régulier, vitrine, stats plus avancées"],
        ],
      },
      { type: "h2", text: "Ce qui peut encore changer" },
      {
        type: "p",
        text: "Les systèmes de paiement incluent des variables hors de Filary: méthode de paiement, délai bancaire, remboursements, litiges, conversion de devise et disponibilité fournisseur. Quand ces détails dépendent de Stripe ou d’une institution financière, Filary doit les nommer clairement plutôt que faire semblant qu’ils sont fixes.",
      },
      {
        type: "ul",
        items: [
          "Les frais estimés peuvent varier si les détails de paiement changent avant le checkout.",
          "Le délai de versement dépend de l’éligibilité, du traitement bancaire, de la région et des contrôles de risque.",
          "Remboursements et litiges peuvent modifier le montant final conservé.",
          "Les taxes restent sous votre responsabilité sauf lorsqu’un parcours Filary indique explicitement le contraire.",
        ],
      },
      { type: "h2", text: "Transparence des données et de l’IA" },
      {
        type: "p",
        text: "Filary Intelligence doit rendre votre contexte business plus lisible, pas remplacer votre jugement. Les recommandations doivent pouvoir être reliées aux données de l’espace: clients, factures, paiements, projets ou activité.",
      },
      {
        type: "ul",
        items: [
          "Les sorties IA doivent être relues avant d’être envoyées à un client.",
          "Les actions financières importantes doivent demander votre validation.",
          "Les explications business doivent pointer vers les données qui les justifient.",
          "L’activité demo doit rester séparée des données live.",
        ],
      },
      { type: "h2", text: "Ce que nous ne ferons pas" },
      {
        type: "ul",
        items: [
          "Nous ne cacherons pas les frais de plan jusqu’après le paiement.",
          "Nous ne présenterons pas le Paiement Instantané comme garanti quand l’éligibilité dépend de l’infrastructure de paiement.",
          "Nous ne traiterons pas un texte généré comme automatiquement approuvé par vous.",
          "Nous ne demanderons pas vos identifiants bancaires dans Filary.",
        ],
      },
      {
        type: "p",
        text: "Pour le détail complet des frais, lisez Frais. Pour les plans, consultez Tarifs.",
      },
    ],
  },
  fees: {
    title: "Frais",
    description:
      "Une répartition pratique des frais Filary, de ce qu’ils couvrent et des situations qui peuvent changer le montant final.",
    blocks: [
      {
        type: "p",
        text: "Les frais Filary s’appliquent aux paiements traités via Filary. Le taux dépend de votre plan et apparaît avant l’envoi de la facture pour que vous puissiez juger si l’économie de la transaction tient.",
      },
      {
        type: "table",
        headers: ["Plan", "Frais Filary", "Inclus"],
        rows: [
          ["Free", "2 %", "Clients, projets, factures, paiements, stats de base"],
          ["Plus", "1 %", "Frais réduits, vitrine, stats freelance avancées"],
        ],
      },
      { type: "h2", text: "Ce que les frais soutiennent" },
      {
        type: "ul",
        items: [
          "Le parcours de paiement et le suivi des factures payées.",
          "Le lien entre paiements, clients, projets et factures.",
          "La visibilité sur les versements lorsque les données fournisseur sont disponibles.",
          "L’infrastructure produit pour les dossiers, tableaux de bord et contexte business.",
        ],
      },
      { type: "h2", text: "Ce qui peut être séparé" },
      {
        type: "ul",
        items: [
          "Taxes, déclarations et obligations comptables.",
          "Conversion de devise ou frais côté banque lorsqu’ils s’appliquent.",
          "Remboursements, litiges, chargebacks ou ajustements fournisseur.",
          "Coûts optionnels de versement plus rapide lorsqu’ils sont disponibles.",
        ],
      },
      {
        type: "callout",
        title: "Faites le calcul avant d’envoyer",
        text: "Une grille de frais n’est utile que si elle influence les décisions. Vérifiez le montant net estimé avant d’envoyer des factures à marge serrée.",
      },
      { type: "h2", text: "Paiement Instantané" },
      {
        type: "p",
        text: "Les versements standards prennent généralement quelques jours ouvrables. Le Paiement Instantané sert quand la vitesse compte plus que le montant net maximal. Disponibilité, délai et coût peuvent dépendre du prestataire, de la destination et de l’éligibilité du compte.",
      },
    ],
  },
  security: {
    title: "Sécurité",
    description:
      "Comment Filary sépare authentification, infrastructure de paiement, données demo et accès à l’espace.",
    blocks: [
      {
        type: "p",
        text: "Filary manipule des données business sensibles. Le produit suit donc une règle simple: garder les systèmes à risque chez des spécialistes et rendre les actions utilisateur explicites.",
      },
      { type: "h2", text: "Paiements" },
      {
        type: "ul",
        items: [
          "Les flux carte et versement passent par l’infrastructure Stripe.",
          "Filary ne demande pas et ne stocke pas vos identifiants bancaires.",
          "Les données de paiement sensibles restent chez le prestataire de paiement.",
          "L’état de paiement apparaît dans Filary pour garder les dossiers business utiles.",
        ],
      },
      { type: "h2", text: "Comptes et sessions" },
      {
        type: "ul",
        items: [
          "L’authentification utilise des sessions sécurisées plutôt que des secrets permanents côté client.",
          "Des contrôles serveur protègent les parcours admin et workspace.",
          "Les sessions demo restent séparées des chemins de données live.",
          "Les zones encore en construction restent derrière le compte, pour ne pas exposer un parcours inachevé.",
        ],
      },
      { type: "h2", text: "Limites opérationnelles" },
      {
        type: "p",
        text: "La sécurité n’est pas seulement du chiffrement. C’est aussi éviter que le produit encourage de mauvais réflexes. Filary évite de demander des identifiants inutiles et laisse l’autorité de paiement à des prestataires dédiés.",
      },
      {
        type: "callout",
        title: "Contact sécurité",
        text: "Envoyez les rapports à security@getfilary.com avec l’objet Sécurité. Ajoutez la route concernée, les étapes de reproduction et l’impact si vous pouvez le partager sans risque.",
      },
    ],
  },
  clients: {
    title: "Clients",
    description:
      "Utilisez les fiches client comme source de vérité pour les relations, l’historique et l’argent lié à chaque client.",
    blocks: [
      {
        type: "p",
        text: "Une fiche client utile n’est pas une carte de visite numérique. Elle doit répondre à ce qui s’est passé, ce qui reste ouvert, ce qui est dû et quel contexte compte avant la prochaine conversation.",
      },
      { type: "h2", text: "Ce qui appartient à un client" },
      {
        type: "ul",
        items: [
          "Coordonnées et informations de facturation.",
          "Notes qui affectent livraison, communication ou périmètre.",
          "Projets, factures, paiements et soldes liés.",
          "Activité utile pour comprendre la relation dans le temps.",
        ],
      },
      { type: "h2", text: "Bonne habitude" },
      {
        type: "p",
        text: "Créez le client avant le début du travail. Si la fiche naît seulement au moment de facturer, vous perdez le contexte qui rendra les relances plus simples.",
      },
    ],
  },
  work: {
    title: "Work",
    description:
      "Suivez projets, état de livraison et périmètre assez clairement pour facturer sans reconstruire le travail plus tard.",
    blocks: [
      {
        type: "p",
        text: "Work est l’endroit où vivent les engagements actifs. Il doit rester assez léger pour un usage quotidien et assez structuré pour qu’un projet terminé devienne une facture sans fouiller dans d’anciennes notes.",
      },
      {
        type: "ul",
        items: [
          "Créez des projets avec ou sans client lié.",
          "Suivez statut, tâches, priorités et échéances.",
          "Gardez le contexte de livraison près de la facture qui suivra.",
          "Utilisez l’état projet pour repérer ce qui bloque, dérape ou est prêt à facturer.",
        ],
      },
      {
        type: "callout",
        title: "Gardez le périmètre visible",
        text: "L’erreur admin la plus coûteuse est d’oublier ce qui avait été convenu. Utilisez Work pour garder le périmètre visible pendant que le projet avance.",
      },
    ],
  },
  invoices: {
    title: "Factures",
    description:
      "Créez des factures claires pour le client et utiles pour suivre votre activité.",
    blocks: [
      {
        type: "p",
        text: "Une facture Filary est à la fois une demande de paiement côté client et un dossier business interne. Elle doit expliquer le travail, afficher le montant dû et préserver la trace du paiement.",
      },
      { type: "h2", text: "Avant l’envoi" },
      {
        type: "ol",
        items: [
          "Confirmez le client et les informations de facturation.",
          "Vérifiez lignes, quantités, remises et taxes.",
          "Contrôlez les frais estimés et le montant net.",
          "Prévisualisez la facture côté client.",
          "Envoyez seulement quand montant, échéance et conditions correspondent à l’accord.",
        ],
      },
      { type: "h2", text: "Après l’envoi" },
      {
        type: "ul",
        items: [
          "Suivez si la facture est brouillon, envoyée, payée, en retard ou à traiter.",
          "Gardez paiement et versement attachés à la facture.",
          "Utilisez la fiche facture pour relancer au lieu de chercher le contexte dans les courriels.",
        ],
      },
    ],
  },
  payments: {
    title: "Paiements",
    description:
      "Acceptez les paiements en ligne tout en gardant frais, versements, remboursements et contexte client liés à la bonne facture.",
    blocks: [
      {
        type: "p",
        text: "Les paiements ne sont utiles que s’ils restent reliés au dossier business. Filary garde l’activité de paiement attachée à la facture, au client et au projet pour rendre les revenus plus lisibles ensuite.",
      },
      {
        type: "ul",
        items: [
          "Acceptez des paiements en ligne via des parcours propulsés par Stripe.",
          "Affichez l’état du paiement depuis la facture et la fiche paiement.",
          "Montrez frais et versement attendu lorsque l’information est disponible.",
          "Gardez remboursements, litiges ou ajustements visibles au lieu de les enterrer dans un tableau de bord de processeur.",
        ],
      },
      {
        type: "callout",
        title: "Dépendance fournisseur",
        text: "Disponibilité de paiement et vitesse de versement peuvent dépendre des règles fournisseur, du traitement bancaire, de l’éligibilité du compte et de la région. Filary doit exposer ces contraintes plutôt que les transformer en fausse certitude.",
      },
    ],
  },
  storefront: {
    title: "Vitrine",
    description:
      "Emballez vos services répétables dans un parcours d’achat public sans maintenir un site séparé.",
    blocks: [
      {
        type: "p",
        text: "La vitrine sert aux offres assez claires pour qu’un client puisse commencer l’achat sans long échange préalable. Elle fonctionne surtout pour services répétables, offres productisées, audits, forfaits et acomptes.",
      },
      {
        type: "ul",
        items: [
          "Publiez une page simple pour services ou produits.",
          "Donnez aux prospects un seul lien pour comprendre et acheter.",
          "Transformez l’achat vitrine en dossiers client, projet et paiement.",
          "Utilisez Plus lorsque la vitrine devient un canal récurrent d’acquisition.",
        ],
      },
      {
        type: "callout",
        title: "Ne productisez pas le flou",
        text: "Si le périmètre change à chaque vente, utilisez la vitrine pour un acompte ou une découverte plutôt que vendre un forfait fixe qui créera des problèmes de livraison.",
      },
    ],
  },
  stats: {
    title: "Stats",
    description:
      "Comprenez revenus, clients, paiements et projets sans maintenir un tableur de reporting séparé.",
    blocks: [
      {
        type: "p",
        text: "Stats doit répondre aux questions que pose constamment une activité indépendante: ce qui est entré, ce qui est en retard, quels clients comptent, quel travail avance et ce qui a changé depuis la période précédente.",
      },
      {
        type: "ul",
        items: [
          "Suivez revenus et état des paiements depuis un tableau de bord.",
          "Comprenez quels clients, services et projets génèrent les résultats.",
          "Séparez argent payé, en attente, en retard et attendu.",
          "Utilisez les tendances pour repérer les ralentissements avant qu’ils deviennent une pression de trésorerie.",
        ],
      },
      { type: "h2", text: "Lire Stats correctement" },
      {
        type: "p",
        text: "Les totaux sont un point de départ, pas la réponse. Comparez-les aux factures impayées, au volume de projets, à la concentration client et aux changements récents avant de décider.",
      },
    ],
  },
  "filary-intelligence": {
    title: "Filary Intelligence",
    description:
      "Une intelligence business ancrée dans les clients, projets, factures et paiements déjà présents dans votre espace.",
    blocks: [
      {
        type: "p",
        text: "Filary Intelligence est conçu pour réduire la charge de réflexion administrative, pas retirer la responsabilité. Il peut expliquer, résumer et proposer des suites à partir du contexte de l’espace, pendant que vous validez les actions qui touchent aux clients ou à l’argent.",
      },
      {
        type: "ul",
        items: [
          "Faire remonter paiements en retard, projets bloqués et changements importants.",
          "Expliquer la performance avec les dossiers déjà dans Filary.",
          "Préparer relances, résumés ou recommandations à relire.",
          "Garder la décision finale chez la personne qui dirige l’activité.",
        ],
      },
      {
        type: "callout",
        title: "Vous validez les actions visibles par le client",
        text: "L’IA ne doit pas envoyer silencieusement des messages, changer des conditions de facture ou prendre des engagements financiers. Filary Intelligence n’est utile que s’il reste relisible.",
      },
    ],
  },
};

export function getDocsPage(slug: string, lang: PanelLang): DocsPage | null {
  const pages = lang === "fr" ? FR : EN;
  return pages[slug] ?? null;
}
