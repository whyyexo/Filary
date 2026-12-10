export type CompareCell =
  | { kind: "yes"; note?: { en: string; fr: string } }
  | { kind: "no"; note?: { en: string; fr: string } }
  | { kind: "text"; value: { en: string; fr: string } };

export type CompareRow = {
  feature: { en: string; fr: string };
  filary: CompareCell;
  other: CompareCell;
};

export type CompareFaq = {
  q: { en: string; fr: string };
  a: { en: string; fr: string };
};

export type CompetitorCompare = {
  slug: string;
  name: string;
  shortName: string;
  website: string;
  category: { en: string; fr: string };
  seo: {
    title: { en: string; fr: string };
    description: { en: string; fr: string };
  };
  hero: {
    /** Line under “Filary vs X” — punchy product claim */
    claim: { en: string; fr: string };
    lead: { en: string; fr: string };
  };
  /** “Why choose Filary over X?” intro */
  whyOver: { en: string; fr: string };
  /** Aggressive alternative line */
  alternativeLine: { en: string; fr: string };
  pricing: {
    filary: { en: string; fr: string };
    other: { en: string; fr: string };
    jab: { en: string; fr: string };
  };
  rows: CompareRow[];
  whyFilary: { en: string; fr: string }[];
  /** Why people leave the competitor */
  switchFrom: { en: string; fr: string }[];
  faqs: CompareFaq[];
};

const yes = (en?: string, fr?: string): CompareCell =>
  en && fr
    ? { kind: "yes", note: { en, fr } }
    : { kind: "yes" };

const no = (en?: string, fr?: string): CompareCell =>
  en && fr
    ? { kind: "no", note: { en, fr } }
    : { kind: "no" };

const text = (en: string, fr: string): CompareCell => ({
  kind: "text",
  value: { en, fr },
});

export const COMPETITORS: CompetitorCompare[] = [
  {
    slug: "honeybook",
    name: "HoneyBook",
    shortName: "HoneyBook",
    website: "https://www.honeybook.com",
    category: {
      en: "Client management for creatives",
      fr: "Gestion client pour créatifs",
    },
    seo: {
      title: {
        en: "Filary vs HoneyBook (2026): The lighter freelance alternative",
        fr: "Filary vs HoneyBook (2026) : l’alternative freelance plus légère",
      },
      description: {
        en: "Why freelancers switch from HoneyBook to Filary — free to start, clear 2%/1% fees, Stripe on your account, no bloated CRM suite.",
        fr: "Pourquoi les freelances passent de HoneyBook à Filary — gratuit pour démarrer, frais 2 %/1 % clairs, Stripe sur votre compte, sans suite CRM lourde.",
      },
    },
    hero: {
      claim: {
        en: "Invoice and get paid — without the CRM bloat.",
        fr: "Facturez et encaissez — sans le CRM surchargé.",
      },
      lead: {
        en: "HoneyBook sells you a whole client-flow suite. Filary runs clients, work, invoices, and Stripe payouts in one calm panel — Free to start, fees shown before you send.",
        fr: "HoneyBook vous vend une suite client entière. Filary gère clients, projets, factures et Stripe dans un panel calme — Free pour démarrer, frais affichés avant l’envoi.",
      },
    },
    whyOver: {
      en: "Why choose Filary over HoneyBook?",
      fr: "Pourquoi choisir Filary plutôt que HoneyBook ?",
    },
    alternativeLine: {
      en: "The HoneyBook alternative built for freelancers who just want to get paid.",
      fr: "L’alternative à HoneyBook pour freelances qui veulent surtout se faire payer.",
    },
    pricing: {
      filary: {
        en: "Free ($0 + 2%) or Plus ($19/mo + 1%) + Stripe card fees on your account.",
        fr: "Free (0 $ + 2 %) ou Plus (19 $/mois + 1 %) + frais carte Stripe sur votre compte.",
      },
      other: {
        en: "Paid Starter / Essentials / Premium plans — monthly software bill before you even send an invoice.",
        fr: "Forfaits Starter / Essentials / Premium — abonnement mensuel avant même d’envoyer une facture.",
      },
      jab: {
        en: "HoneyBook charges rent for the suite. Filary Free charges $0/month — you only pay when money moves.",
        fr: "HoneyBook facture le loyer de la suite. Filary Free : 0 $/mois — vous payez quand l’argent bouge.",
      },
    },
    rows: [
      {
        feature: { en: "Free plan (no monthly fee)", fr: "Offre gratuite (sans abonnement)" },
        filary: yes("Free forever for core ops", "Free pour les ops de base"),
        other: no("Subscription-first", "Abonnement d’abord"),
      },
      {
        feature: { en: "Fees shown before you send", fr: "Frais affichés avant l’envoi" },
        filary: yes("2% Free / 1% Plus", "2 % Free / 1 % Plus"),
        other: no("Buried in plan + processing", "Noyés dans forfait + processing"),
      },
      {
        feature: { en: "Stripe on your own account", fr: "Stripe sur votre compte" },
        filary: yes(),
        other: text("Their payment stack", "Leur stack de paiement"),
      },
      {
        feature: { en: "Clients + work + invoices linked", fr: "Clients + projets + factures liés" },
        filary: yes(),
        other: text("Pipeline-heavy CRM", "CRM orienté pipeline"),
      },
      {
        feature: { en: "Setup in minutes, not weeks", fr: "Setup en minutes, pas en semaines" },
        filary: yes(),
        other: no("Suite to configure", "Suite à configurer"),
      },
      {
        feature: { en: "Contracts & proposal theater", fr: "Théâtre contrats & propositions" },
        filary: no("Not our focus — invoice faster", "Pas notre focus — facturez plus vite"),
        other: yes("Core product", "Cœur du produit"),
      },
      {
        feature: { en: "Storefront to get booked", fr: "Vitrine pour se faire booker" },
        filary: yes("Plus", "Plus"),
        other: text("Booking flows in-suite", "Flux de réservation dans la suite"),
      },
      {
        feature: {
          en: "Built for solo freelancers",
          fr: "Fait pour freelances solo",
        },
        filary: yes(),
        other: text("Creative studios with pipelines", "Studios créatifs avec pipelines"),
      },
    ],
    whyFilary: [
      {
        en: "You invoice clients. You don’t need a second operating system.",
        fr: "Vous facturez des clients. Vous n’avez pas besoin d’un second OS.",
      },
      {
        en: "You want Free to start — not a $30–50/mo habit for features you barely use.",
        fr: "Vous voulez Free pour démarrer — pas un réflexe à 30–50 $/mois pour des features à peine utilisées.",
      },
      {
        en: "Money should hit your Stripe, with Filary’s % printed before send.",
        fr: "L’argent doit arriver sur votre Stripe, avec le % Filary imprimé avant l’envoi.",
      },
    ],
    switchFrom: [
      {
        en: "Paying for HoneyBook’s suite when you only needed invoices and follow-up.",
        fr: "Payer la suite HoneyBook alors qu’il fallait surtout factures et suivi.",
      },
      {
        en: "Drowning in “client experience” features instead of sending the next invoice.",
        fr: "Noyé dans l’« expérience client » au lieu d’envoyer la prochaine facture.",
      },
      {
        en: "Wanting Stripe clarity without migrating a whole CRM religion.",
        fr: "Vouloir la clarté Stripe sans migrer toute une religion CRM.",
      },
    ],
    faqs: [
      {
        q: {
          en: "Is Filary a HoneyBook killer?",
          fr: "Filary tue-t-il HoneyBook ?",
        },
        a: {
          en: "For freelancers who live in invoices and payouts — yes. If your whole business is proposals and booking automation, HoneyBook still does that theater. Most solos don’t need it.",
          fr: "Pour les freelances centrés factures et encaissements — oui. Si votre business est propositions et automatisations de booking, HoneyBook garde ce théâtre. La plupart des solos n’en ont pas besoin.",
        },
      },
      {
        q: {
          en: "Will I miss HoneyBook contracts?",
          fr: "Vais-je regretter les contrats HoneyBook ?",
        },
        a: {
          en: "Use a focused e-sign tool when you need a contract. Don’t rent a whole suite for the 10% of the job that’s paperwork.",
          fr: "Utilisez un outil de signature quand vous avez besoin d’un contrat. Ne louez pas une suite entière pour les 10 % de paperasse.",
        },
      },
    ],
  },
  {
    slug: "bonsai",
    name: "Bonsai",
    shortName: "Bonsai",
    website: "https://www.hellobonsai.com",
    category: {
      en: "Freelance contracts & finance",
      fr: "Contrats & finance freelance",
    },
    seo: {
      title: {
        en: "Filary vs Bonsai (2026): Get paid without the contract suite tax",
        fr: "Filary vs Bonsai (2026) : se faire payer sans la taxe suite contrats",
      },
      description: {
        en: "Filary vs Bonsai — freelancers switch for Free pricing, Stripe payouts, and a workspace that doesn’t bury invoices under contracts and tax upsells.",
        fr: "Filary vs Bonsai — les freelances passent pour Free, Stripe, et un espace qui ne noie pas les factures sous contrats et upsells fiscaux.",
      },
    },
    hero: {
      claim: {
        en: "Get paid first. Contracts can wait.",
        fr: "Encaissez d’abord. Les contrats peuvent attendre.",
      },
      lead: {
        en: "Bonsai wraps invoices in a contracts-and-taxes product. Filary is the opposite: clients, work, invoices, Stripe — Free or $19/mo Plus, fees upfront.",
        fr: "Bonsai enveloppe les factures dans un produit contrats-et-taxes. Filary fait l’inverse : clients, projets, factures, Stripe — Free ou Plus à 19 $/mois, frais devant.",
      },
    },
    whyOver: {
      en: "Why choose Filary over Bonsai?",
      fr: "Pourquoi choisir Filary plutôt que Bonsai ?",
    },
    alternativeLine: {
      en: "The Bonsai alternative when you care about payouts more than paperwork.",
      fr: "L’alternative à Bonsai quand l’encaissement compte plus que la paperasse.",
    },
    pricing: {
      filary: {
        en: "Free + 2%, or Plus $19/mo + 1%, plus Stripe on your account.",
        fr: "Free + 2 %, ou Plus 19 $/mois + 1 %, plus Stripe sur votre compte.",
      },
      other: {
        en: "Subscription plans for the “all-in-one freelance” pitch — pay monthly whether you invoice or not.",
        fr: "Abonnements pour le pitch « tout-en-un freelance » — vous payez chaque mois, facture ou pas.",
      },
      jab: {
        en: "Bonsai monetizes the suite. Filary monetizes when you get paid — and shows the % first.",
        fr: "Bonsai monétise la suite. Filary monétise quand vous êtes payé — et montre le % d’abord.",
      },
    },
    rows: [
      {
        feature: { en: "Start free", fr: "Démarrer gratuit" },
        filary: yes("$0/mo software", "Logiciel 0 $/mois"),
        other: no("Subscription required", "Abonnement requis"),
      },
      {
        feature: { en: "Invoices that turn into Stripe cash", fr: "Factures → cash Stripe" },
        filary: yes(),
        other: text("Invoices inside a bigger pack", "Factures dans un plus gros pack"),
      },
      {
        feature: { en: "Transparent platform fee", fr: "Frais plateforme transparents" },
        filary: yes("2% / 1%", "2 % / 1 %"),
        other: no(),
      },
      {
        feature: { en: "Clients linked to work & money", fr: "Clients liés projets & argent" },
        filary: yes(),
        other: text("Finance toolkit framing", "Framing boîte à outils finance"),
      },
      {
        feature: { en: "Contract templates as the product", fr: "Modèles de contrats comme produit" },
        filary: no("We don’t sell that distraction", "On ne vend pas cette distraction"),
        other: yes(),
      },
      {
        feature: { en: "Tax helper upsells", fr: "Upsells aides fiscales" },
        filary: no("Talk to your accountant", "Parlez à votre comptable"),
        other: yes(),
      },
      {
        feature: { en: "Storefront", fr: "Vitrine" },
        filary: yes("Plus", "Plus"),
        other: no(),
      },
    ],
    whyFilary: [
      {
        en: "Your bottleneck is getting paid — not generating another PDF contract.",
        fr: "Votre goulot, c’est l’encaissement — pas un autre PDF de contrat.",
      },
      {
        en: "You refuse another $20–40/mo tool that “includes everything.”",
        fr: "Vous refusez un autre outil à 20–40 $/mois qui « inclut tout ».",
      },
      {
        en: "You want Stripe on your account with Filary’s fee in plain sight.",
        fr: "Vous voulez Stripe sur votre compte avec le frais Filary au grand jour.",
      },
    ],
    switchFrom: [
      {
        en: "Paying Bonsai for contracts you copy-paste once a quarter.",
        fr: "Payer Bonsai pour des contrats copiés-collés une fois par trimestre.",
      },
      {
        en: "Wanting a clean ops panel instead of a freelance “finance OS” pitch.",
        fr: "Vouloir un panel ops propre plutôt qu’un pitch « OS finance freelance ».",
      },
    ],
    faqs: [
      {
        q: {
          en: "Does Filary do contracts like Bonsai?",
          fr: "Filary fait-il les contrats comme Bonsai ?",
        },
        a: {
          en: "No — on purpose. Contract theater is how suites justify the subscription. Filary ships invoices and payouts. Pair a cheap e-sign tool when you need a signature.",
          fr: "Non — volontairement. Le théâtre des contrats justifie l’abonnement. Filary envoie factures et encaissements. Ajoutez une signature pas chère au besoin.",
        },
      },
      {
        q: {
          en: "Is Filary cheaper than Bonsai?",
          fr: "Filary est-il moins cher que Bonsai ?",
        },
        a: {
          en: "For most solos, yes: Free has no monthly fee. Plus is $19 with a lower 1% take. Run the math on your volume — then compare to Bonsai’s subscription whether you invoice or not.",
          fr: "Pour la plupart des solos, oui : Free sans frais mensuels. Plus à 19 $ avec 1 %. Faites le calcul sur votre volume — puis comparez à l’abonnement Bonsai, facture ou pas.",
        },
      },
    ],
  },
  {
    slug: "freshbooks",
    name: "FreshBooks",
    shortName: "FreshBooks",
    website: "https://www.freshbooks.com",
    category: {
      en: "Invoicing & small-business accounting",
      fr: "Facturation & comptabilité petite entreprise",
    },
    seo: {
      title: {
        en: "Filary vs FreshBooks (2026): Freelance ops beat bookkeeping bloat",
        fr: "Filary vs FreshBooks (2026) : l’ops freelance bat la compta lourde",
      },
      description: {
        en: "Filary vs FreshBooks for freelancers — skip the accounting suite tax. Free plan, clear fees, Stripe payouts, clients and work in one panel.",
        fr: "Filary vs FreshBooks pour freelances — sautez la taxe suite compta. Offre Free, frais clairs, Stripe, clients et projets dans un panel.",
      },
    },
    hero: {
      claim: {
        en: "You’re a freelancer — not a bookkeeper.",
        fr: "Vous êtes freelance — pas comptable.",
      },
      lead: {
        en: "FreshBooks is accounting software that also invoices. Filary is a freelance workspace that gets you paid through Stripe — Free to start, 2% or 1%, no ledger homework.",
        fr: "FreshBooks est un logiciel comptable qui facture aussi. Filary est un espace freelance qui vous fait payer via Stripe — Free pour démarrer, 2 % ou 1 %, sans devoirs de grand livre.",
      },
    },
    whyOver: {
      en: "Why choose Filary over FreshBooks?",
      fr: "Pourquoi choisir Filary plutôt que FreshBooks ?",
    },
    alternativeLine: {
      en: "The FreshBooks alternative for freelancers who invoice clients — not run a ledger.",
      fr: "L’alternative FreshBooks pour freelances qui facturent des clients — pas un grand livre.",
    },
    pricing: {
      filary: {
        en: "Free + 2% or Plus $19/mo + 1% + Stripe card fees.",
        fr: "Free + 2 % ou Plus 19 $/mois + 1 % + frais carte Stripe.",
      },
      other: {
        en: "Tiered FreshBooks subscriptions. You’re paying for accounting depth whether you need it or not.",
        fr: "Abonnements FreshBooks par paliers. Vous payez la profondeur comptable, besoin ou pas.",
      },
      jab: {
        en: "FreshBooks rents you bookkeeping features. Filary Free doesn’t charge rent — only a clear cut when you get paid.",
        fr: "FreshBooks vous loue de la compta. Filary Free ne prend pas de loyer — seulement une coupe claire quand vous êtes payé.",
      },
    },
    rows: [
      {
        feature: { en: "$0/mo to start invoicing", fr: "0 $/mois pour commencer à facturer" },
        filary: yes(),
        other: no("Plan required", "Forfait requis"),
      },
      {
        feature: { en: "Clients + projects beside money", fr: "Clients + projets à côté de l’argent" },
        filary: yes(),
        other: no("Accounting-first UI", "UI compta d’abord"),
      },
      {
        feature: { en: "Stripe Connect on your account", fr: "Stripe Connect sur votre compte" },
        filary: yes(),
        other: text("FreshBooks payments stack", "Stack paiements FreshBooks"),
      },
      {
        feature: { en: "Fee clarity before send", fr: "Clarté des frais avant envoi" },
        filary: yes("2% / 1%", "2 % / 1 %"),
        other: no(),
      },
      {
        feature: { en: "Deep expense & ledger tools", fr: "Dépenses & grand livre poussés" },
        filary: no("Export + your accountant", "Export + votre comptable"),
        other: yes("Their whole pitch", "Tout leur pitch"),
      },
      {
        feature: { en: "Storefront", fr: "Vitrine" },
        filary: yes("Plus", "Plus"),
        other: no(),
      },
      {
        feature: { en: "Feels like a modern freelance app", fr: "Sensation d’app freelance moderne" },
        filary: yes(),
        other: no("Legacy SMB accounting vibe", "Vibe compta PME legacy"),
      },
    ],
    whyFilary: [
      {
        en: "You sell services. You don’t want to live inside chart-of-accounts UI.",
        fr: "Vous vendez des services. Vous ne voulez pas vivre dans une UI de plan comptable.",
      },
      {
        en: "Your accountant can still do the books — Filary should ship invoices today.",
        fr: "Votre comptable peut toujours tenir les livres — Filary doit envoyer des factures aujourd’hui.",
      },
      {
        en: "Free + clear % beats another SaaS subscription for light invoice volume.",
        fr: "Free + % clair bat un autre abonnement SaaS à faible volume de factures.",
      },
    ],
    switchFrom: [
      {
        en: "Outgrowing “just invoice” but refusing to become a FreshBooks power-user.",
        fr: "Dépasser « juste facturer » sans devenir un power-user FreshBooks.",
      },
      {
        en: "Paying for accounting modules while clients and projects live in Notion.",
        fr: "Payer des modules compta pendant que clients et projets vivent dans Notion.",
      },
    ],
    faqs: [
      {
        q: {
          en: "Can Filary replace FreshBooks completely?",
          fr: "Filary peut-il remplacer FreshBooks complètement ?",
        },
        a: {
          en: "For invoicing and client ops — that’s the point. For full bookkeeping, keep your accountant. Stop paying FreshBooks rent for both jobs when you only needed one.",
          fr: "Pour facturation et ops clients — c’est le but. Pour la compta complète, gardez votre comptable. Arrêtez de payer le loyer FreshBooks pour les deux jobs quand vous n’en aviez besoin que d’un.",
        },
      },
      {
        q: {
          en: "Who wins on price?",
          fr: "Qui gagne sur le prix ?",
        },
        a: {
          en: "Filary Free: $0/mo. FreshBooks: subscription from day one. At higher volume, Plus’s 1% often still beats paying for an accounting suite you half-use.",
          fr: "Filary Free : 0 $/mois. FreshBooks : abonnement dès le jour 1. À plus haut volume, le 1 % Plus bat souvent une suite compta à moitié utilisée.",
        },
      },
    ],
  },
  {
    slug: "dubsado",
    name: "Dubsado",
    shortName: "Dubsado",
    website: "https://www.dubsado.com",
    category: {
      en: "Business management for creatives",
      fr: "Gestion d’affaires pour créatifs",
    },
    seo: {
      title: {
        en: "Filary vs Dubsado (2026): Skip the workflow rabbit hole",
        fr: "Filary vs Dubsado (2026) : sautez le terrier des workflows",
      },
      description: {
        en: "Filary vs Dubsado — freelancers leave Dubsado’s endless setup for a Free panel that invoices, tracks work, and pays out on Stripe.",
        fr: "Filary vs Dubsado — les freelances quittent le setup sans fin de Dubsado pour un panel Free qui facture, suit le travail et encaisse sur Stripe.",
      },
    },
    hero: {
      claim: {
        en: "Ship invoices this week — not after a workflow rebuild.",
        fr: "Envoyez des factures cette semaine — pas après une refonte de workflows.",
      },
      lead: {
        en: "Dubsado rewards people who love building systems. Filary rewards people who have clients to bill. Free or Plus, Stripe payouts, no form-builder rabbit hole.",
        fr: "Dubsado récompense ceux qui aiment construire des systèmes. Filary récompense ceux qui ont des clients à facturer. Free ou Plus, Stripe, sans terrier de form builders.",
      },
    },
    whyOver: {
      en: "Why choose Filary over Dubsado?",
      fr: "Pourquoi choisir Filary plutôt que Dubsado ?",
    },
    alternativeLine: {
      en: "The Dubsado alternative when you want revenue — not a second job as a CRM architect.",
      fr: "L’alternative Dubsado quand vous voulez du revenu — pas un second job d’architecte CRM.",
    },
    pricing: {
      filary: {
        en: "Free + 2% or Plus $19/mo + 1% + Stripe fees.",
        fr: "Free + 2 % ou Plus 19 $/mois + 1 % + frais Stripe.",
      },
      other: {
        en: "Dubsado plans that assume you’ll invest hours configuring forms and workflows.",
        fr: "Forfaits Dubsado qui supposent des heures à configurer formulaires et workflows.",
      },
      jab: {
        en: "Dubsado’s real cost is your time. Filary’s cost is a printed % when you get paid.",
        fr: "Le vrai coût de Dubsado, c’est votre temps. Celui de Filary, un % imprimé quand vous êtes payé.",
      },
    },
    rows: [
      {
        feature: { en: "Usable the day you sign up", fr: "Utilisable le jour de l’inscription" },
        filary: yes(),
        other: no("Build workflows first", "Construire les workflows d’abord"),
      },
      {
        feature: { en: "Free plan", fr: "Offre Free" },
        filary: yes(),
        other: no(),
      },
      {
        feature: { en: "Invoices → Stripe", fr: "Factures → Stripe" },
        filary: yes(),
        other: text("Payments inside workflows", "Paiements dans les workflows"),
      },
      {
        feature: { en: "Clear platform fee", fr: "Frais plateforme clairs" },
        filary: yes("2% / 1%", "2 % / 1 %"),
        other: no(),
      },
      {
        feature: { en: "Infinite form / workflow DIY", fr: "DIY formulaires / workflows infini" },
        filary: no("Opinionated on purpose", "Opinionné volontairement"),
        other: yes("That’s the product", "C’est le produit"),
      },
      {
        feature: { en: "Learning curve", fr: "Courbe d’apprentissage" },
        filary: text("Low", "Faible"),
        other: text("High — “powerful”", "Haute — « puissant »"),
      },
      {
        feature: { en: "Storefront", fr: "Vitrine" },
        filary: yes("Plus", "Plus"),
        other: text("Lead capture if you build it", "Capture de leads si vous la construisez"),
      },
    ],
    whyFilary: [
      {
        en: "You’ve already lost weekends to “just one more automation.”",
        fr: "Vous avez déjà perdu des week-ends pour « juste une automatisation de plus ».",
      },
      {
        en: "You want money in, not another branded questionnaire.",
        fr: "Vous voulez de l’argent qui rentre, pas un autre questionnaire brandé.",
      },
      {
        en: "A calm default path beats a DIY CRM empire.",
        fr: "Un chemin par défaut calme bat un empire CRM DIY.",
      },
    ],
    switchFrom: [
      {
        en: "Dubsado setup that never felt finished.",
        fr: "Un setup Dubsado qui ne semblait jamais fini.",
      },
      {
        en: "Paying for flexibility you don’t have time to use.",
        fr: "Payer une flexibilité que vous n’avez pas le temps d’utiliser.",
      },
    ],
    faqs: [
      {
        q: {
          en: "Is Filary less powerful than Dubsado?",
          fr: "Filary est-il moins puissant que Dubsado ?",
        },
        a: {
          en: "It’s less customizable — and that’s the feature. Power you don’t ship doesn’t pay rent. Filary ships invoices and payouts without a workflow PhD.",
          fr: "Moins personnalisable — et c’est la feature. La puissance que vous n’expédiez pas ne paie pas le loyer. Filary envoie factures et encaissements sans doctorat en workflows.",
        },
      },
      {
        q: {
          en: "Can I migrate from Dubsado?",
          fr: "Puis-je migrer depuis Dubsado ?",
        },
        a: {
          en: "Bring clients, start invoicing on Filary. Leave the form spaghetti behind. You won’t miss it after the first paid invoice.",
          fr: "Reprenez les clients, facturez sur Filary. Laissez les spaghettis de formulaires. Vous ne les regretterez pas après la première facture payée.",
        },
      },
    ],
  },
  {
    slug: "wave",
    name: "Wave",
    shortName: "Wave",
    website: "https://www.waveapps.com",
    category: {
      en: "Free invoicing & accounting",
      fr: "Facturation & comptabilité gratuites",
    },
    seo: {
      title: {
        en: "Filary vs Wave (2026): Free software isn’t a freelance workspace",
        fr: "Filary vs Wave (2026) : un logiciel gratuit n’est pas un espace freelance",
      },
      description: {
        en: "Filary vs Wave — both can start free, but Filary links clients, work, and Stripe payouts. Wave is free books. Filary is how freelancers actually operate.",
        fr: "Filary vs Wave — les deux peuvent démarrer gratis, mais Filary lie clients, projets et Stripe. Wave = livres gratuits. Filary = comment les freelances opèrent vraiment.",
      },
    },
    hero: {
      claim: {
        en: "Free books won’t run your freelance business.",
        fr: "Une compta gratuite ne fera pas tourner votre freelance.",
      },
      lead: {
        en: "Wave is free accounting that monetizes payments. Filary is a freelance OS: clients, work, invoices, Stripe — Free with a clear 2%, or Plus at 1% with storefront.",
        fr: "Wave est une compta gratuite qui monétise les paiements. Filary est un OS freelance : clients, projets, factures, Stripe — Free à 2 % clair, ou Plus à 1 % avec vitrine.",
      },
    },
    whyOver: {
      en: "Why choose Filary over Wave?",
      fr: "Pourquoi choisir Filary plutôt que Wave ?",
    },
    alternativeLine: {
      en: "The Wave alternative when “free accounting” still leaves your ops in chaos.",
      fr: "L’alternative à Wave quand la « compta gratuite » laisse encore vos ops en chaos.",
    },
    pricing: {
      filary: {
        en: "Software Free or Plus $19/mo. Platform 2% or 1% + Stripe card fees.",
        fr: "Logiciel Free ou Plus 19 $/mois. Plateforme 2 % ou 1 % + frais carte Stripe.",
      },
      other: {
        en: "Software “free” — until Wave Payments and add-ons. Your ops still live elsewhere.",
        fr: "Logiciel « gratuit » — jusqu’à Wave Payments et extras. Vos ops vivent encore ailleurs.",
      },
      jab: {
        en: "Wave’s free ledger doesn’t give you a client workspace. Filary does — and still starts at $0/mo.",
        fr: "Le registre gratuit de Wave ne vous donne pas un espace client. Filary oui — et démarre aussi à 0 $/mois.",
      },
    },
    rows: [
      {
        feature: { en: "$0/mo software", fr: "Logiciel 0 $/mois" },
        filary: yes("Free plan", "Offre Free"),
        other: yes("Core Wave", "Wave de base"),
      },
      {
        feature: { en: "Clients + work + invoices together", fr: "Clients + projets + factures ensemble" },
        filary: yes(),
        other: no("Accounting silo", "Silo compta"),
      },
      {
        feature: { en: "Stripe on your account + printed %", fr: "Stripe sur votre compte + % imprimé" },
        filary: yes("2% / 1%", "2 % / 1 %"),
        other: text("Wave Payments (their cut)", "Wave Payments (leur coupe)"),
      },
      {
        feature: { en: "Full double-entry books", fr: "Compta en partie double" },
        filary: no("Not trying to be QuickBooks", "On ne veut pas être QuickBooks"),
        other: yes("That’s the bait", "C’est l’appât"),
      },
      {
        feature: { en: "Storefront", fr: "Vitrine" },
        filary: yes("Plus", "Plus"),
        other: no(),
      },
      {
        feature: { en: "Built as a freelance panel", fr: "Conçu comme panel freelance" },
        filary: yes(),
        other: no("Books product with invoices", "Produit livres + factures"),
      },
    ],
    whyFilary: [
      {
        en: "You need somewhere to run the business — not only somewhere to record it.",
        fr: "Vous avez besoin d’un endroit pour faire tourner le business — pas seulement pour l’enregistrer.",
      },
      {
        en: "Fees should be honest either way — Filary prints them; Wave hides the game in payments.",
        fr: "Les frais doivent être honnêtes — Filary les imprime ; Wave cache le jeu dans les paiements.",
      },
      {
        en: "Plus unlocks storefront without bolting on three more tools.",
        fr: "Plus débloque la vitrine sans greffer trois autres outils.",
      },
    ],
    switchFrom: [
      {
        en: "Wave for invoices, Notion for clients, Sheets for projects — still no system.",
        fr: "Wave pour factures, Notion pour clients, Sheets pour projets — toujours pas de système.",
      },
      {
        en: "“Free” software that still doesn’t feel like a place to work.",
        fr: "Un logiciel « gratuit » qui ne ressemble toujours pas à un lieu de travail.",
      },
    ],
    faqs: [
      {
        q: {
          en: "Isn’t Wave free and Filary takes 2%?",
          fr: "Wave n’est-il pas gratuit et Filary prend 2 % ?",
        },
        a: {
          en: "Wave’s software is free; payments are how they get paid. Filary Free is $0/mo with a published 2% on money that moves (Plus 1%). Compare total cost and what you actually get: a ledger vs a freelance workspace.",
          fr: "Le logiciel Wave est gratuit ; les paiements les rémunèrent. Filary Free : 0 $/mois avec 2 % publié sur l’argent qui bouge (Plus 1 %). Comparez le coût total et ce que vous avez vraiment : un registre vs un espace freelance.",
        },
      },
      {
        q: {
          en: "Should I keep Wave for accounting?",
          fr: "Dois-je garder Wave pour la compta ?",
        },
        a: {
          en: "If you love Wave’s books, fine — but run the business in Filary. Most freelancers don’t need two half-tools; they need one panel that invoices and tracks clients.",
          fr: "Si vous aimez les livres Wave, ok — mais faites tourner le business dans Filary. La plupart n’ont pas besoin de deux demi-outils ; ils ont besoin d’un panel qui facture et suit les clients.",
        },
      },
    ],
  },
];

export type CompetitorSlug = (typeof COMPETITORS)[number]["slug"];

export function allCompetitorSlugs(): CompetitorSlug[] {
  return COMPETITORS.map((c) => c.slug);
}

export function findCompetitor(slug: string): CompetitorCompare | null {
  return COMPETITORS.find((c) => c.slug === slug) ?? null;
}
