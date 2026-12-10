"use client";

import { useMemo, useState } from "react";

import {
  ChatGPTCloneDemo,
  type DemoCase,
} from "@/components/ui/chatgpt-clone-demo";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

function buildCases(lang: "en" | "fr"): DemoCase[] {
  if (lang === "fr") {
    return [
      {
        id: "client-search",
        keyword: "Recherche client",
        userPrompt:
          "Quels clients ont des factures en retard de plus de 14 jours ?",
        thinkingLabel: "Réflexion",
        thoughtForLabel: (s) => `Réfléchi pendant ${s} s`,
        searchQueries: [
          "factures en retard",
          "clients outstanding",
          "rappels envoyés",
        ],
        reasoningSteps: [
          "Je parcours les factures ouvertes de l’espace de travail.",
          "Je filtre celles dont l’échéance dépasse 14 jours.",
          "Je croise avec l’historique de relances et le montant dû.",
          "Je priorise les clients à fort impact cash.",
        ],
        sources: [
          {
            id: "s1",
            title: "Facture INV-1042 · Nora Chen",
            domain: "workspace.getfilary.com",
            snippet: "2 400 $ · échue il y a 21 jours · aucune relance cette semaine.",
          },
          {
            id: "s2",
            title: "Facture INV-1038 · Atelier North",
            domain: "workspace.getfilary.com",
            snippet: "1 150 $ · échue il y a 16 jours · vue, non payée.",
          },
          {
            id: "s3",
            title: "Clients · outstanding",
            domain: "workspace.getfilary.com",
            snippet: "3 clients avec un solde ouvert supérieur à 14 jours.",
          },
        ],
        answer:
          "Deux clients ressortent clairement :\n\n• **Nora Chen** — **2 400 $** en retard (21 j)[1]\n• **Atelier North** — **1 150 $** en retard (16 j)[2]\n\nJe recommande une relance courte aujourd’hui pour Nora, puis un rappel demain pour Atelier North.[3]",
        citations: [1, 2, 3],
      },
      {
        id: "invoice-followup",
        keyword: "Relance facture",
        userPrompt:
          "Rédige une relance polie pour la facture de Nora Chen.",
        thinkingLabel: "Réflexion",
        thoughtForLabel: (s) => `Réfléchi pendant ${s} s`,
        searchQueries: ["profil Nora Chen", "INV-1042", "style des e-mails"],
        reasoningSteps: [
          "Je récupère le contexte client et le montant dû.",
          "Je vérifie si une relance a déjà été envoyée récemment.",
          "Je prépare un message court, clair, sans pression inutile.",
        ],
        sources: [
          {
            id: "s1",
            title: "Nora Chen · profil",
            domain: "workspace.getfilary.com",
            snippet: "Cliente active · 3 projets · paiement moyen 11 jours.",
          },
          {
            id: "s2",
            title: "INV-1042",
            domain: "workspace.getfilary.com",
            snippet: "Brand refresh · 2 400 $ · échue le 13 mars.",
          },
        ],
        answer:
          "Voici un brouillon prêt à envoyer :\n\n« Bonjour Nora,\n\nPetit rappel concernant la facture **INV-1042** (**2 400 $**) pour le brand refresh, échue depuis le **13 mars**.[2]\n\nDites-moi si vous avez besoin du lien de paiement ou d’un ajustement.\n\nMerci,\n— »\n\nVous pouvez l’envoyer tel quel ou l’éditer avant envoi.[1]",
        citations: [1, 2],
      },
      {
        id: "revenue-forecast",
        keyword: "Prévision CA",
        userPrompt: "Quelle est ma prévision de revenus sur les 30 prochains jours ?",
        thinkingLabel: "Réflexion",
        thoughtForLabel: (s) => `Réfléchi pendant ${s} s`,
        searchQueries: [
          "pipeline confirmé",
          "factures à venir",
          "taux d’encaissement",
        ],
        reasoningSteps: [
          "Je regroupe les montants confirmés, probables et potentiels.",
          "J’applique votre taux d’encaissement récent.",
          "Je sépare cash certain et cash encore à convertir.",
        ],
        sources: [
          {
            id: "s1",
            title: "Forecast · 30 jours",
            domain: "workspace.getfilary.com",
            snippet: "Confirmé 6 200 $ · Probable 3 100 $ · Potentiel 1 800 $.",
          },
          {
            id: "s2",
            title: "Stats · encaissement",
            domain: "workspace.getfilary.com",
            snippet: "Taux moyen d’encaissement à 30 jours : 78 %.",
          },
        ],
        answer:
          "Sur 30 jours, la fourchette réaliste est d’environ **8 400 $**.\n\n• Confirmé : **6 200 $**[1]\n• Probable (pondéré) : **~2 200 $**\n\nLe potentiel restant (**~1 800 $**) dépend surtout de **2 projets** encore en revue.[2]",
        citations: [1, 2],
      },
      {
        id: "next-action",
        keyword: "Prochaine action",
        userPrompt: "Quelle est la meilleure action à faire maintenant ?",
        thinkingLabel: "Réflexion",
        thoughtForLabel: (s) => `Réfléchi pendant ${s} s`,
        searchQueries: ["cash à collecter", "projets bloqués", "échéances"],
        reasoningSteps: [
          "Je compare l’impact cash et le risque projet.",
          "Je privilégie l’action qui débloque le plus d’argent rapidement.",
          "Je propose une seule prochaine étape claire.",
        ],
        sources: [
          {
            id: "s1",
            title: "Cash to collect",
            domain: "workspace.getfilary.com",
            snippet: "3 550 $ outstanding · dont 2 400 $ > 14 jours.",
          },
          {
            id: "s2",
            title: "Work at risk",
            domain: "workspace.getfilary.com",
            snippet: "1 projet en attente de feedback client.",
          },
        ],
        answer:
          "La meilleure action maintenant : envoyer la relance à **Nora Chen** (**2 400 $**).[1]\n\nC’est le levier cash le plus fort, avant de débloquer le projet en attente de feedback.[2]",
        citations: [1, 2],
      },
      {
        id: "ready-to-bill",
        keyword: "Prêt à facturer",
        userPrompt: "Quels projets sont prêts à facturer ?",
        thinkingLabel: "Réflexion",
        thoughtForLabel: (s) => `Réfléchi pendant ${s} s`,
        searchQueries: ["projets livrés", "sans facture", "work terminé"],
        reasoningSteps: [
          "Je prends les projets marqués livrés.",
          "J’écarte ceux qui ont déjà une facture.",
          "Je classe par montant et ancienneté.",
        ],
        sources: [
          {
            id: "s1",
            title: "Work · Harbor hotels",
            domain: "workspace.getfilary.com",
            snippet: "Livré · 4 800 $ · aucune facture.",
          },
        ],
        answer:
          "Deux projets peuvent partir en facture aujourd’hui.[1]",
        citations: [1],
        board: {
          label: "Work",
          rows: [
            { title: "Harbor hotels", detail: "Livré · site final", value: "4 800 $", tone: "ok" },
            { title: "Atelier North", detail: "Livré · attente facture", value: "1 150 $", tone: "wait" },
          ],
        },
      },
      {
        id: "draft-invoice",
        keyword: "Brouillon facture",
        userPrompt: "Prépare la facture du site Harbor hotels.",
        thinkingLabel: "Réflexion",
        thoughtForLabel: (s) => `Réfléchi pendant ${s} s`,
        searchQueries: ["périmètre Harbor", "tarif jour", "frais Filary"],
        reasoningSteps: [
          "Je reprends le périmètre validé.",
          "Je calcule le net après frais.",
          "Je laisse le brouillon à relire avant envoi.",
        ],
        sources: [
          {
            id: "s1",
            title: "Work · Harbor hotels",
            domain: "workspace.getfilary.com",
            snippet: "Site final · 4 800 $ · client Marcus Hale.",
          },
        ],
        answer:
          "Brouillon prêt. Les frais sont visibles avant l’envoi.[1]",
        citations: [1],
        board: {
          label: "Facture",
          rows: [
            { title: "INV-2148", detail: "Harbor hotels · site", value: "4 800 $", tone: "wait" },
            { title: "Frais Filary", detail: "2 % · affichés avant envoi", value: "96 $", tone: "due" },
            { title: "Net estimé", detail: "Après frais plateforme", value: "4 704 $", tone: "ok" },
          ],
        },
      },
      {
        id: "rate-check",
        keyword: "Tarifs",
        userPrompt: "Est-ce que je facture trop bas sur mes clients récurrents ?",
        thinkingLabel: "Réflexion",
        thoughtForLabel: (s) => `Réfléchi pendant ${s} s`,
        searchQueries: ["taux horaire", "clients récurrents", "marché"],
        reasoningSteps: [
          "Je compare vos taux aux projets récents.",
          "Je repère les clients sous votre médiane.",
          "Je propose un seul ajustement, pas une liste.",
        ],
        sources: [
          {
            id: "s1",
            title: "Stats · taux",
            domain: "workspace.getfilary.com",
            snippet: "Médiane 95 $/h · Atelier North à 70 $/h.",
          },
        ],
        answer:
          "Un client est clairement sous votre médiane.[1]",
        citations: [1],
        board: {
          label: "Clients",
          rows: [
            { title: "Nora Chen", detail: "Récurrent · 3 projets", value: "110 $/h", tone: "ok" },
            { title: "Atelier North", detail: "Sous la médiane", value: "70 $/h", tone: "due" },
            { title: "Marcus Hale", detail: "Dans la fourchette", value: "95 $/h", tone: "wait" },
          ],
        },
      },
    ];
  }

  return [
    {
      id: "client-search",
      keyword: "Find clients",
      userPrompt: "Which clients have invoices overdue by more than 14 days?",
      thinkingLabel: "Thinking",
      thoughtForLabel: (s) => `Thought for ${s}s`,
      searchQueries: ["overdue invoices", "outstanding clients", "reminders sent"],
      reasoningSteps: [
        "Scanning open invoices in the workspace.",
        "Filtering anything past due by more than 14 days.",
        "Cross-checking reminder history and amounts due.",
        "Ranking clients by cash impact.",
      ],
      sources: [
        {
          id: "s1",
          title: "Invoice INV-1042 · Nora Chen",
          domain: "workspace.getfilary.com",
          snippet: "$2,400 · 21 days overdue · no reminder this week.",
        },
        {
          id: "s2",
          title: "Invoice INV-1038 · Atelier North",
          domain: "workspace.getfilary.com",
          snippet: "$1,150 · 16 days overdue · viewed, unpaid.",
        },
        {
          id: "s3",
          title: "Clients · outstanding",
          domain: "workspace.getfilary.com",
          snippet: "3 clients with open balances older than 14 days.",
        },
      ],
      answer:
        "Two clients stand out:\n\n• **Nora Chen** — **$2,400** overdue (21d)[1]\n• **Atelier North** — **$1,150** overdue (16d)[2]\n\nI’d send a short reminder to Nora today, then follow up with Atelier North tomorrow.[3]",
      citations: [1, 2, 3],
    },
    {
      id: "invoice-followup",
      keyword: "Invoice follow-up",
      userPrompt: "Draft a polite follow-up for Nora Chen’s invoice.",
      thinkingLabel: "Thinking",
      thoughtForLabel: (s) => `Thought for ${s}s`,
      searchQueries: ["Nora Chen profile", "INV-1042", "email tone"],
      reasoningSteps: [
        "Pulling client context and the amount due.",
        "Checking whether a reminder was already sent recently.",
        "Drafting a short, clear note without unnecessary pressure.",
      ],
      sources: [
        {
          id: "s1",
          title: "Nora Chen · profile",
          domain: "workspace.getfilary.com",
          snippet: "Active client · 3 projects · avg payment in 11 days.",
        },
        {
          id: "s2",
          title: "INV-1042",
          domain: "workspace.getfilary.com",
          snippet: "Brand refresh · $2,400 · due March 13.",
        },
      ],
      answer:
        "Here’s a ready draft:\n\n“Hi Nora,\n\nQuick reminder about invoice **INV-1042** (**$2,400**) for the brand refresh, due **March 13**.[2]\n\nHappy to resend the payment link or adjust anything if needed.\n\nThanks,\n—”\n\nYou can send it as-is or edit before sending.[1]",
      citations: [1, 2],
    },
    {
      id: "revenue-forecast",
      keyword: "Revenue forecast",
      userPrompt: "What’s my revenue forecast for the next 30 days?",
      thinkingLabel: "Thinking",
      thoughtForLabel: (s) => `Thought for ${s}s`,
      searchQueries: ["confirmed pipeline", "upcoming invoices", "collection rate"],
      reasoningSteps: [
        "Grouping confirmed, likely, and potential amounts.",
        "Applying your recent collection rate.",
        "Separating certain cash from still-converting cash.",
      ],
      sources: [
        {
          id: "s1",
          title: "Forecast · 30 days",
          domain: "workspace.getfilary.com",
          snippet: "Confirmed $6,200 · Likely $3,100 · Potential $1,800.",
        },
        {
          id: "s2",
          title: "Stats · collection",
          domain: "workspace.getfilary.com",
          snippet: "30-day collection rate averaging 78%.",
        },
      ],
      answer:
        "Over the next 30 days, a realistic range is about **$8,400**.\n\n• Confirmed: **$6,200**[1]\n• Likely (weighted): **~$2,200**\n\nThe remaining potential (**~$1,800**) mostly depends on **2 projects** still in review.[2]",
      citations: [1, 2],
    },
    {
      id: "next-action",
      keyword: "Next action",
      userPrompt: "What’s the best action to take right now?",
      thinkingLabel: "Thinking",
      thoughtForLabel: (s) => `Thought for ${s}s`,
      searchQueries: ["cash to collect", "blocked work", "deadlines"],
      reasoningSteps: [
        "Comparing cash impact against project risk.",
        "Prioritizing the action that frees cash fastest.",
        "Returning one clear next step.",
      ],
      sources: [
        {
          id: "s1",
          title: "Cash to collect",
          domain: "workspace.getfilary.com",
          snippet: "$3,550 outstanding · $2,400 of it > 14 days.",
        },
        {
          id: "s2",
          title: "Work at risk",
          domain: "workspace.getfilary.com",
          snippet: "1 project waiting on client feedback.",
        },
      ],
      answer:
        "Best move right now: send **Nora Chen**’s reminder (**$2,400**).[1]\n\nThat’s the strongest cash lever before unblocking the project waiting on feedback.[2]",
      citations: [1, 2],
    },
    {
      id: "ready-to-bill",
      keyword: "Ready to bill",
      userPrompt: "Which projects are ready to invoice?",
      thinkingLabel: "Thinking",
      thoughtForLabel: (s) => `Thought for ${s}s`,
      searchQueries: ["delivered work", "no invoice", "finished projects"],
      reasoningSteps: [
        "Taking projects marked delivered.",
        "Dropping any that already have an invoice.",
        "Sorting by amount and age.",
      ],
      sources: [
        {
          id: "s1",
          title: "Work · Harbor hotels",
          domain: "workspace.getfilary.com",
          snippet: "Delivered · $4,800 · no invoice yet.",
        },
      ],
      answer: "Two projects can go out as invoices today.[1]",
      citations: [1],
      board: {
        label: "Work",
        rows: [
          { title: "Harbor hotels", detail: "Delivered · final site", value: "$4,800", tone: "ok" },
          { title: "Atelier North", detail: "Delivered · waiting on invoice", value: "$1,150", tone: "wait" },
        ],
      },
    },
    {
      id: "draft-invoice",
      keyword: "Draft invoice",
      userPrompt: "Draft the invoice for the Harbor hotels site.",
      thinkingLabel: "Thinking",
      thoughtForLabel: (s) => `Thought for ${s}s`,
      searchQueries: ["Harbor scope", "day rate", "Filary fee"],
      reasoningSteps: [
        "Pulling the agreed scope.",
        "Calculating net after fees.",
        "Leaving the draft for you to review before sending.",
      ],
      sources: [
        {
          id: "s1",
          title: "Work · Harbor hotels",
          domain: "workspace.getfilary.com",
          snippet: "Final site · $4,800 · client Marcus Hale.",
        },
      ],
      answer: "Draft is ready. Fees are visible before you send.[1]",
      citations: [1],
      board: {
        label: "Invoice",
        rows: [
          { title: "INV-2148", detail: "Harbor hotels · site", value: "$4,800", tone: "wait" },
          { title: "Filary fee", detail: "2% · shown before send", value: "$96", tone: "due" },
          { title: "Estimated net", detail: "After the platform fee", value: "$4,704", tone: "ok" },
        ],
      },
    },
    {
      id: "rate-check",
      keyword: "Rates",
      userPrompt: "Am I undercharging my repeat clients?",
      thinkingLabel: "Thinking",
      thoughtForLabel: (s) => `Thought for ${s}s`,
      searchQueries: ["hourly rate", "repeat clients", "market"],
      reasoningSteps: [
        "Comparing your rates to recent projects.",
        "Flagging clients under your median.",
        "Returning one adjustment, not a list of advice.",
      ],
      sources: [
        {
          id: "s1",
          title: "Stats · rates",
          domain: "workspace.getfilary.com",
          snippet: "Median $95/h · Atelier North at $70/h.",
        },
      ],
      answer: "One client is clearly under your median.[1]",
      citations: [1],
      board: {
        label: "Clients",
        rows: [
          { title: "Nora Chen", detail: "Repeat · 3 projects", value: "$110/h", tone: "ok" },
          { title: "Atelier North", detail: "Under the median", value: "$70/h", tone: "due" },
          { title: "Marcus Hale", detail: "In range", value: "$95/h", tone: "wait" },
        ],
      },
    },
  ];
}

const COPY = {
  en: {
    titleBefore: "Ask Filary.",
    titleAccent: "Get the answer.",
    description:
      "Intelligence that reads your clients, invoices, and cash — then shows its work.",
    newChat: "New chat",
    placeholder: "Ask anything, @ tools, or / for commands…",
    sources: "Sources",
    searching: "Searching workspace…",
    searched: "Searched {n} sources",
    sourcePanel: "Sources",
    model: "Fable 5.1",
    sidebar: {
      business: "Business",
      personal: "Personal",
      recent: "Recent",
      lastWeek: "Last week",
      filler: [
        "Fix invoice branding",
        "Keep PRs of work tidy",
        "Update my to-do list",
        "Clean up my inbox",
        "Make room for focus time",
        "Organize my Desktop",
        "Catch up after time away",
        "Plan next week",
        "Find a time to meet",
      ],
    },
  },
  fr: {
    titleBefore: "Demandez à Filary.",
    titleAccent: "Obtenez la réponse.",
    description:
      "Une intelligence qui lit vos clients, factures et cash — et montre son raisonnement.",
    newChat: "Nouveau chat",
    placeholder: "Demandez n’importe quoi, @ outils, ou / pour les commandes…",
    sources: "Sources",
    searching: "Recherche dans l’espace…",
    searched: "{n} sources consultées",
    sourcePanel: "Sources",
    model: "Fable 5.1",
    sidebar: {
      business: "Business",
      personal: "Personnel",
      recent: "Récent",
      lastWeek: "Semaine dernière",
      filler: [
        "Corriger le branding facture",
        "Ranger les projets",
        "Mettre à jour ma to-do",
        "Nettoyer ma boîte mail",
        "Bloquer du focus time",
        "Organiser mon Bureau",
        "Rattraper après absence",
        "Planifier la semaine",
        "Trouver un créneau",
      ],
    },
  },
} as const;

export function LandingAiSection() {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const copy = COPY[L];
  const cases = useMemo(() => buildCases(L), [L]);
  const [activeId, setActiveId] = useState(cases[0].id);
  const [replayToken, setReplayToken] = useState(0);

  // Keep activeId valid when language switches
  const safeActiveId = cases.some((c) => c.id === activeId)
    ? activeId
    : cases[0].id;

  const selectCase = (id: string) => {
    if (id === safeActiveId) setReplayToken((n) => n + 1);
    else setActiveId(id);
  };

  const sidebarGroups = useMemo(() => {
    const nav = L === "fr"
      ? { workspace: "Espace", work: "Work", invoices: "Factures", payments: "Paiements", intel: "Intelligence" }
      : { workspace: "Workspace", work: "Work", invoices: "Invoices", payments: "Payments", intel: "Intelligence" };
    return [
      {
        label: nav.workspace,
        icon: "folder" as const,
        items: [
          { id: "nav-clients", label: "Clients", selectable: false },
          { id: "nav-work", label: nav.work, selectable: false },
        ],
      },
      {
        label: "Money",
        icon: "folder" as const,
        items: [
          { id: "nav-invoices", label: nav.invoices, selectable: false },
          { id: "nav-payments", label: nav.payments, selectable: false },
        ],
      },
      {
        label: nav.intel,
        icon: "recent" as const,
        items: cases.map((c) => ({
          id: c.id,
          label: c.keyword,
          selectable: true as const,
        })),
      },
    ];
  }, [cases, L]);

  return (
    <section
      id="ask-filary"
      className="relative isolate scroll-mt-24 overflow-hidden bg-white px-5 py-16 sm:px-6 sm:py-24 md:py-32"
    >
      <div className="relative z-10 mx-auto max-w-[1120px]">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-leicht text-[clamp(1.65rem,6.5vw,3.25rem)] leading-[1.12] tracking-[-0.03em] text-[#141414]">
            {copy.titleBefore}{" "}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)",
              }}
            >
              {copy.titleAccent}
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-[#6F6C66] md:text-[16px]">
            {copy.description}
          </p>
        </div>

        {/* Desktop chat window floating on gradient */}
        <div className="relative mx-auto mt-12 lg:mt-14">
          <div className="relative h-[min(640px,78dvh)] w-full">
            <ChatGPTCloneDemo
              key={`${safeActiveId}-${replayToken}`}
              cases={cases}
              activeId={safeActiveId}
              onActiveChange={setActiveId}
              sidebarGroups={sidebarGroups}
              labels={{
                newChat: copy.newChat,
                placeholder: copy.placeholder,
                sources: copy.sources,
                searching: copy.searching,
                searched: copy.searched,
                sourcePanel: copy.sourcePanel,
                model: copy.model,
              }}
            />
          </div>
        </div>

        {/* Keywords — outside the box */}
        <div className="relative z-10 mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-2 sm:mt-10">
          {cases.map((c) => {
            const active = c.id === safeActiveId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCase(c.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-[13px] tracking-[-0.01em] transition-colors ring-1",
                  active
                    ? "bg-white text-[#0A0A0A] ring-[#141414]"
                    : "bg-white text-[#6F6C66] ring-[#E6E2D8] hover:bg-[#F1EFEB] hover:text-[#3F3C38]"
                )}
              >
                {c.keyword}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
