"use client";

import { ArrowUp, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  FilaryOrb,
  type FilaryOrbMood,
} from "@/components/ui/filary-orb";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type Lang = "en" | "fr";

type Snapshot = {
  name: string;
  detail: string;
  amount: string;
  tone: "due" | "ok" | "wait";
};

type ChatMsg = {
  id: string;
  role: "user" | "ai";
  text: string;
  reaction?: string;
};

type TopicId = "cash" | "stats" | "bill";

type Script = {
  id: TopicId;
  label: string;
  turns: Array<
    | { type: "user"; text: string }
    | { type: "ai"; text: string }
    | { type: "react"; to: "last-user"; emoji: string }
    | { type: "snapshots"; items: Snapshot[] }
    | { type: "working"; label: string; doneLabel: string; ms?: number }
    | {
        type: "draft";
        label: string;
        body: string;
        actions: [string, string];
      }
  >;
};

const SCRIPTS: Record<Lang, Script[]> = {
  en: [
    {
      id: "cash",
      label: "Unpaid cash",
      turns: [
        { type: "user", text: "hey what still unpaid this week" },
        {
          type: "ai",
          text: "Nora’s late on INV-1042. $2,400, 21 days. And Harbor’s done but you never billed them, so that’s another $4,800 just sitting there.",
        },
        {
          type: "snapshots",
          items: [
            {
              name: "Nora Chen",
              detail: "INV-1042 · 21 days late",
              amount: "$2,400",
              tone: "due",
            },
            {
              name: "Marcus Hale",
              detail: "Harbor · ready to invoice",
              amount: "$4,800",
              tone: "wait",
            },
          ],
        },
        {
          type: "ai",
          text: "I’d ping Nora first. She’s already overdue. Harbor can go out the same day after.",
        },
        { type: "user", text: "yeah write something short for nora" },
        { type: "react", to: "last-user", emoji: "👍" },
        {
          type: "working",
          label: "Drafting reminder for Nora…",
          doneLabel: "Reminder ready",
          ms: 2200,
        },
        {
          type: "ai",
          text: "Here. Kept it light. She usually pays after one nudge.",
        },
        {
          type: "draft",
          label: "Reminder · Nora Chen",
          body: "Hi Nora, just checking in on INV-1042 ($2,400) for the brand refresh. Happy to resend the payment link if that helps.",
          actions: ["Send reminder", "Edit first"],
        },
        {
          type: "ai",
          text: "Want Harbor queued after this?",
        },
        { type: "user", text: "yep do that too" },
        { type: "react", to: "last-user", emoji: "✅" },
        {
          type: "working",
          label: "Building Harbor invoice…",
          doneLabel: "Invoice drafted",
          ms: 2000,
        },
        {
          type: "ai",
          text: "Harbor’s ready. $4,800. You can send Nora whenever.",
        },
      ],
    },
    {
      id: "stats",
      label: "My stats",
      turns: [
        { type: "user", text: "how am i doing right now" },
        {
          type: "ai",
          text: "Pretty solid month. About $9.4k repeat revenue, up 6%. But 3 clients went quiet for 60+ days, so there’s money you’re leaving on the table.",
        },
        {
          type: "snapshots",
          items: [
            {
              name: "Repeat revenue",
              detail: "+6% vs last period",
              amount: "$9,492",
              tone: "ok",
            },
            {
              name: "Silent clients",
              detail: "60+ days no reply",
              amount: "3",
              tone: "due",
            },
          ],
        },
        {
          type: "ai",
          text: "Your best returning segment is retainers at 58%. Second purchase rate is 40%. That’s good, but you can push it.",
        },
        { type: "user", text: "ok what should i actually improve" },
        { type: "react", to: "last-user", emoji: "👍" },
        {
          type: "working",
          label: "Reading your Advanced stats…",
          doneLabel: "Priorities ready",
          ms: 2100,
        },
        {
          type: "ai",
          text: "Two things. First, reactivate those 3 quiet clients. Even one coming back is easy cash. Second, raise retainer follow-ups; that’s where your retention is strongest.",
        },
        {
          type: "draft",
          label: "Focus this week",
          body: "1) Nudge the 3 silent clients with a short check-in.\n2) Offer a light retainer upsell to anyone who bought twice.\n3) Keep Harbor / Nora cash moving so net doesn’t dip.",
          actions: ["Start with silent clients", "Show retainers"],
        },
        {
          type: "ai",
          text: "Want me to draft the 3 reactivation notes?",
        },
        { type: "user", text: "yeah start with that" },
        { type: "react", to: "last-user", emoji: "✅" },
        {
          type: "working",
          label: "Drafting reactivation notes…",
          doneLabel: "3 drafts ready",
          ms: 1900,
        },
        {
          type: "ai",
          text: "Done. Short, no pressure. You can send them as-is or tweak the tone.",
        },
      ],
    },
    {
      id: "bill",
      label: "Ready to bill",
      turns: [
        { type: "user", text: "who can i bill today" },
        {
          type: "ai",
          text: "Harbor Hotels is the big one. $4,800, site’s done, no invoice yet. Marcus usually pays in about nine days.",
        },
        {
          type: "snapshots",
          items: [
            {
              name: "Harbor Hotels",
              detail: "Delivered · no invoice",
              amount: "$4,800",
              tone: "ok",
            },
            {
              name: "Atelier North",
              detail: "Delivered · waiting",
              amount: "$1,150",
              tone: "wait",
            },
          ],
        },
        {
          type: "ai",
          text: "Atelier North is also ready, smaller one at $1,150.",
        },
        { type: "user", text: "make the harbor one" },
        { type: "react", to: "last-user", emoji: "👍" },
        {
          type: "working",
          label: "Preparing INV-2149…",
          doneLabel: "Draft ready",
          ms: 2100,
        },
        {
          type: "ai",
          text: "Got it. Same scope as last week, fees in.",
        },
        {
          type: "draft",
          label: "Invoice · INV-2149",
          body: "Harbor Hotels, final website delivery. Total $4,800. Filary fee $235. Estimated net $4,565.",
          actions: ["Send invoice", "Draft Atelier too"],
        },
        {
          type: "ai",
          text: "Send this, or I can knock out Atelier while you look.",
        },
      ],
    },
  ],
  fr: [
    {
      id: "cash",
      label: "Cash en retard",
      turns: [
        { type: "user", text: "c’est quoi qui est encore pas payé cette semaine" },
        {
          type: "ai",
          text: "Nora est en retard sur INV-1042. 2 400 $, 21 jours. Et Harbor est livré mais pas facturé, donc encore 4 800 $ qui dorment.",
        },
        {
          type: "snapshots",
          items: [
            {
              name: "Nora Chen",
              detail: "INV-1042 · 21 j de retard",
              amount: "2 400 $",
              tone: "due",
            },
            {
              name: "Marcus Hale",
              detail: "Harbor · prêt à facturer",
              amount: "4 800 $",
              tone: "wait",
            },
          ],
        },
        {
          type: "ai",
          text: "Je commencerais par Nora, elle est déjà en retard. Harbor juste après.",
        },
        { type: "user", text: "ok écris un truc court pour nora" },
        { type: "react", to: "last-user", emoji: "👍" },
        {
          type: "working",
          label: "Rédaction de la relance pour Nora…",
          doneLabel: "Relance prête",
          ms: 2200,
        },
        {
          type: "ai",
          text: "Voilà. Léger. Elle paie souvent après une relance.",
        },
        {
          type: "draft",
          label: "Relance · Nora Chen",
          body: "Bonjour Nora, je reviens vers vous pour INV-1042 (2 400 $) sur le brand refresh. Je peux renvoyer le lien de paiement si ça aide.",
          actions: ["Envoyer la relance", "Modifier d’abord"],
        },
        {
          type: "ai",
          text: "Je prépare Harbor ensuite ?",
        },
        { type: "user", text: "oui, fais ça aussi" },
        { type: "react", to: "last-user", emoji: "✅" },
        {
          type: "working",
          label: "Préparation de la facture Harbor…",
          doneLabel: "Facture prête",
          ms: 2000,
        },
        {
          type: "ai",
          text: "Harbor est prêt. 4 800 $. Vous pouvez envoyer Nora quand vous voulez.",
        },
      ],
    },
    {
      id: "stats",
      label: "Mes stats",
      turns: [
        { type: "user", text: "comment je m’en sors en ce moment" },
        {
          type: "ai",
          text: "Mois plutôt solide. Environ 9,4 k$ de revenus récurrents, +6 %. En revanche, 3 clients sont silencieux depuis 60+ jours — du cash encore à récupérer.",
        },
        {
          type: "snapshots",
          items: [
            {
              name: "Revenus récurrents",
              detail: "+6 % vs période préc.",
              amount: "9 492 $",
              tone: "ok",
            },
            {
              name: "Clients silencieux",
              detail: "60+ j sans réponse",
              amount: "3",
              tone: "due",
            },
          ],
        },
        {
          type: "ai",
          text: "Votre meilleur segment récurrent : les retainers à 58 %. Taux de 2e achat à 40 %. Solide, et encore améliorables.",
        },
        { type: "user", text: "ok, que dois-je améliorer concrètement" },
        { type: "react", to: "last-user", emoji: "👍" },
        {
          type: "working",
          label: "Lecture de vos stats avancées…",
          doneLabel: "Priorités prêtes",
          ms: 2100,
        },
        {
          type: "ai",
          text: "Deux priorités. D’abord réactiver ces 3 clients silencieux. Ensuite pousser les follow-ups retainer — c’est là que votre rétention est la plus forte.",
        },
        {
          type: "draft",
          label: "Focus cette semaine",
          body: "1) Relancer les 3 clients silencieux avec un check-in court.\n2) Proposer un petit retainer à ceux qui ont acheté deux fois.\n3) Faire avancer le cash Harbor / Nora pour protéger le net.",
          actions: ["Partir sur les silencieux", "Voir les retainers"],
        },
        {
          type: "ai",
          text: "Je rédige les 3 messages de réactivation ?",
        },
        { type: "user", text: "oui, commence par ça" },
        { type: "react", to: "last-user", emoji: "✅" },
        {
          type: "working",
          label: "Rédaction des 3 messages…",
          doneLabel: "3 brouillons prêts",
          ms: 1900,
        },
        {
          type: "ai",
          text: "C’est prêt. Courts, sans pression. Vous pouvez envoyer tel quel ou ajuster le ton.",
        },
      ],
    },
    {
      id: "bill",
      label: "À facturer",
      turns: [
        { type: "user", text: "qui je peux facturer aujourd’hui" },
        {
          type: "ai",
          text: "Harbor Hotels surtout. 4 800 $, site livré, toujours pas de facture. Marcus paie en général en neuf jours.",
        },
        {
          type: "snapshots",
          items: [
            {
              name: "Harbor Hotels",
              detail: "Livré · pas de facture",
              amount: "4 800 $",
              tone: "ok",
            },
            {
              name: "Atelier North",
              detail: "Livré · en attente",
              amount: "1 150 $",
              tone: "wait",
            },
          ],
        },
        {
          type: "ai",
          text: "Atelier North aussi, plus petit, 1 150 $.",
        },
        { type: "user", text: "fais celle de harbor" },
        { type: "react", to: "last-user", emoji: "👍" },
        {
          type: "working",
          label: "Préparation d’INV-2149…",
          doneLabel: "Brouillon prêt",
          ms: 2100,
        },
        {
          type: "ai",
          text: "C’est bon. Même scope que la semaine dernière, frais inclus.",
        },
        {
          type: "draft",
          label: "Facture · INV-2149",
          body: "Harbor Hotels, livraison du site final. Total 4 800 $. Frais Filary 235 $. Net estimé 4 565 $.",
          actions: ["Envoyer la facture", "Préparer Atelier aussi"],
        },
        {
          type: "ai",
          text: "Vous envoyez ça, ou je prépare Atelier pendant que vous regardez.",
        },
      ],
    },
  ],
};

type Phase =
  | "idle"
  | "typing"
  | "sent"
  | "waiting"
  | "talking"
  | "working"
  | "done";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function TypingDots() {
  return (
    <div className="inline-flex items-center gap-1.5 px-0.5 py-0.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-[#C8C3B6] animate-[codexDot_1.1s_ease-in-out_infinite]"
          style={{ animationDelay: `${i * 0.16}s` }}
        />
      ))}
    </div>
  );
}

function SnapshotRow({ item }: { item: Snapshot }) {
  return (
    <div className="flex items-center gap-3 rounded-[18px] bg-[#F4F4F4] px-3.5 py-3">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-kraftig text-[#141414]">
        {item.name
          .split(" ")
          .map((p) => p[0])
          .join("")
          .slice(0, 2)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-kraftig text-[#141414]">
          {item.name}
        </p>
        <p className="truncate text-[11px] text-[#8A857C]">{item.detail}</p>
      </div>
      <span
        className={cn(
          "shrink-0 text-[13px] font-kraftig tabular-nums",
          item.tone === "due"
            ? "text-[#C1443A]"
            : item.tone === "ok"
              ? "text-[#1C8A5C]"
              : "text-[#141414]",
        )}
      >
        {item.amount}
      </span>
    </div>
  );
}

function AgentWorkCard({
  label,
  done,
  doneLabel,
  lang,
}: {
  label: string;
  done: boolean;
  doneLabel: string;
  lang: Lang;
}) {
  return (
    <div className="w-full max-w-[340px] overflow-hidden rounded-[22px] bg-white px-4 py-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <FilaryOrb mood={done ? "happy" : "working"} size={18} />
          <p className="truncate text-[13px] font-kraftig text-[#141414]">
            {lang === "fr" ? "Filary Agents" : "Filary Agents"}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 text-[12px]",
            done ? "text-[#8A857C]" : "text-[#8A857C]",
          )}
        >
          {done ? (lang === "fr" ? "Terminé" : "Done") : lang === "fr" ? "En cours" : "Working"}
        </span>
      </div>
      <p className="mt-2.5 text-[15px] font-kraftig leading-snug tracking-[-0.02em] text-[#141414]">
        {done ? doneLabel : label}
      </p>
      <div className="mt-1.5 flex items-center gap-2 text-[12px] text-[#8A857C]">
        {done ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#1C8A5C]" strokeWidth={2.5} />
            <span>{lang === "fr" ? "Prêt à envoyer" : "Ready to send"}</span>
          </>
        ) : (
          <>
            <span className="relative flex h-3 w-3">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#8A857C]/30" />
              <span className="relative m-auto h-1.5 w-1.5 rounded-full bg-[#8A857C]" />
            </span>
            <span>{lang === "fr" ? "Travail en arrière-plan" : "Running in background"}</span>
          </>
        )}
      </div>
    </div>
  );
}

function Bubble({
  role,
  text,
  streaming,
  reaction,
  showIdentity,
  botName,
  orbMood,
}: {
  role: "user" | "ai";
  text: string;
  streaming?: boolean;
  reaction?: string;
  showIdentity?: boolean;
  botName: string;
  orbMood: FilaryOrbMood;
}) {
  const isUser = role === "user";

  if (isUser) {
    return (
      <div className="flex flex-col items-end pl-12">
        <div className="max-w-[min(100%,380px)] rounded-[22px] bg-black px-4 py-2.5 text-[15px] leading-[1.4] tracking-[-0.01em] text-white">
          {text}
          {streaming ? (
            <span className="ml-0.5 inline-block h-3.5 w-[1.5px] animate-pulse bg-white align-middle opacity-70" />
          ) : null}
        </div>
        {reaction ? (
          <div className="-mt-2 mr-1.5 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
            <span>{reaction}</span>
            <span className="text-[10px] font-kraftig text-[#8A857C]">1</span>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2.5 pr-8">
      {showIdentity ? (
        <FilaryOrb mood={orbMood} size={28} className="mb-0.5" />
      ) : (
        <span className="w-7 shrink-0" aria-hidden />
      )}
      <div className="min-w-0">
        {showIdentity ? (
          <p className="mb-1 pl-0.5 text-[12px] font-kraftig text-[#8A857C]">
            {botName}
          </p>
        ) : null}
        <div className="inline-block max-w-[min(100%,400px)] rounded-[22px] bg-white px-4 py-2.5 text-[15px] leading-[1.4] tracking-[-0.01em] text-[#141414]">
          {text}
          {streaming ? (
            <span className="ml-0.5 inline-block h-3.5 w-[1.5px] animate-pulse bg-[#141414] align-middle opacity-70" />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function phaseToMood(phase: Phase): FilaryOrbMood {
  switch (phase) {
    case "typing":
    case "sent":
      return "listening";
    case "waiting":
      return "thinking";
    case "talking":
      return "curious";
    case "working":
      return "working";
    case "done":
      return "happy";
    case "idle":
    default:
      return "idle";
  }
}

/** Filary Intelligence chat — multi-turn bubbles, reactions, background work. */
export function LandingCodexAgent() {
  const { lang } = usePanelLocale();
  const L: Lang = lang === "fr" ? "fr" : "en";
  const reduced = usePrefersReducedMotion();
  const topics = SCRIPTS[L];

  const [topicId, setTopicId] = useState<TopicId>("cash");
  const [replay, setReplay] = useState(0);
  const script =
    topics.find((t) => t.id === topicId) ?? topics[0]!;

  const selectTopic = (id: TopicId) => {
    if (id === topicId) setReplay((n) => n + 1);
    else setTopicId(id);
  };

  const [phase, setPhase] = useState<Phase>("idle");
  const [composer, setComposer] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [streaming, setStreaming] = useState<{
    role: "user" | "ai";
    text: string;
  } | null>(null);
  const [snapshots, setSnapshots] = useState<Snapshot[] | null>(null);
  const [working, setWorking] = useState<{
    label: string;
    doneLabel: string;
    done: boolean;
  } | null>(null);
  const [draft, setDraft] = useState<{
    label: string;
    body: string;
    actions: [string, string];
    streaming: boolean;
  } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const msgId = useRef(0);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [phase, messages, streaming, snapshots, working, draft, reduced]);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(
          () => {
            if (!cancelled) resolve();
          },
          reduced ? Math.min(ms, 30) : ms,
        );
        timers.push(id);
      });

    const streamText = async (
      full: string,
      role: "user" | "ai",
      onDone: (text: string) => void,
    ) => {
      setPhase("talking");
      for (let i = 0; i < full.length; ) {
        if (cancelled) return;
        i = Math.min(full.length, i + 2 + Math.floor(Math.random() * 3));
        setStreaming({ role, text: full.slice(0, i) });
        await wait(role === "user" ? 16 : 12);
      }
      if (cancelled) return;
      setStreaming(null);
      onDone(full);
    };

    const addMsg = (role: "user" | "ai", text: string) => {
      msgId.current += 1;
      const id = `m-${msgId.current}`;
      setMessages((prev) => [...prev, { id, role, text }]);
      return id;
    };

    const reactLastUser = (emoji: string) => {
      setMessages((prev) => {
        for (let i = prev.length - 1; i >= 0; i -= 1) {
          if (prev[i]!.role === "user") {
            const next = [...prev];
            next[i] = { ...next[i]!, reaction: emoji };
            return next;
          }
        }
        return prev;
      });
    };

    const run = async () => {
      setPhase("idle");
      setComposer("");
      setMessages([]);
      setStreaming(null);
      setSnapshots(null);
      setWorking(null);
      setDraft(null);
      msgId.current = 0;

      if (reduced) {
        const msgs: ChatMsg[] = [];
        let snaps: Snapshot[] | null = null;
        let draftCard: Script["turns"][number] | null = null;
        for (const turn of script.turns) {
          if (turn.type === "user" || turn.type === "ai") {
            msgs.push({
              id: `r-${msgs.length}`,
              role: turn.type,
              text: turn.text,
            });
          } else if (turn.type === "react") {
            for (let i = msgs.length - 1; i >= 0; i -= 1) {
              if (msgs[i]!.role === "user") {
                msgs[i] = { ...msgs[i]!, reaction: turn.emoji };
                break;
              }
            }
          } else if (turn.type === "snapshots") {
            snaps = turn.items;
          } else if (turn.type === "draft") {
            draftCard = turn;
          }
        }
        setMessages(msgs);
        setSnapshots(snaps);
        if (draftCard && draftCard.type === "draft") {
          setDraft({
            label: draftCard.label,
            body: draftCard.body,
            actions: draftCard.actions,
            streaming: false,
          });
        }
        setPhase("done");
        return;
      }

      await wait(700);
      if (cancelled) return;

      for (const turn of script.turns) {
        if (cancelled) return;

        if (turn.type === "user") {
          setPhase("typing");
          for (let i = 1; i <= turn.text.length; i += 1) {
            if (cancelled) return;
            setComposer(turn.text.slice(0, i));
            await wait(18 + Math.random() * 14);
          }
          await wait(280);
          if (cancelled) return;
          setComposer("");
          setPhase("sent");
          addMsg("user", turn.text);
          await wait(420);
          continue;
        }

        if (turn.type === "ai") {
          setPhase("waiting");
          await wait(520 + Math.random() * 280);
          if (cancelled) return;
          await streamText(turn.text, "ai", (text) => addMsg("ai", text));
          await wait(360);
          continue;
        }

        if (turn.type === "react") {
          await wait(380);
          if (cancelled) return;
          reactLastUser(turn.emoji);
          await wait(420);
          continue;
        }

        if (turn.type === "snapshots") {
          await wait(280);
          if (cancelled) return;
          setSnapshots(turn.items);
          await wait(500);
          continue;
        }

        if (turn.type === "working") {
          setPhase("working");
          setWorking({
            label: turn.label,
            doneLabel: turn.doneLabel,
            done: false,
          });
          await wait(turn.ms ?? 2000);
          if (cancelled) return;
          setWorking({
            label: turn.label,
            doneLabel: turn.doneLabel,
            done: true,
          });
          await wait(700);
          continue;
        }

        if (turn.type === "draft") {
          setPhase("talking");
          setDraft({
            label: turn.label,
            body: "",
            actions: turn.actions,
            streaming: true,
          });
          for (let i = 0; i < turn.body.length; ) {
            if (cancelled) return;
            i = Math.min(turn.body.length, i + 3 + Math.floor(Math.random() * 3));
            const slice = turn.body.slice(0, i);
            setDraft({
              label: turn.label,
              body: slice,
              actions: turn.actions,
              streaming: true,
            });
            await wait(11);
          }
          if (cancelled) return;
          setDraft({
            label: turn.label,
            body: turn.body,
            actions: turn.actions,
            streaming: false,
          });
          await wait(480);
        }
      }

      if (cancelled) return;
      setPhase("done");
      await wait(7200);
      if (!cancelled) setReplay((n) => n + 1);
    };

    void run();
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [topicId, replay, L, reduced, script]);

  const statusLabel =
    phase === "done"
      ? L === "fr"
        ? "Prêt"
        : "Ready"
      : phase === "working"
        ? L === "fr"
          ? "Travaille…"
          : "Working…"
        : phase === "idle" || phase === "typing"
          ? L === "fr"
            ? "En ligne"
            : "Online"
          : L === "fr"
            ? "Répond…"
            : "Replying…";

  const botName = "Filary Intelligence";
  const orbMood = phaseToMood(phase);

  const lastMsgRole = messages[messages.length - 1]?.role;
  const streamShowsIdentity =
    streaming?.role === "ai" && lastMsgRole !== "ai";

  return (
    <div
      className="mx-auto flex w-full max-w-[680px] flex-col"
      style={{ height: 668 }}
    >
      <div className="mb-4 flex h-9 shrink-0 flex-wrap items-center justify-center gap-2">
        {topics.map((topic) => {
          const active = topic.id === topicId;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => selectTopic(topic.id)}
              className={cn(
                "inline-flex h-9 items-center rounded-full px-4 text-[13px] font-kraftig tracking-[-0.01em] transition-colors",
                active
                  ? "bg-black text-white"
                  : "bg-[#F2F2F2] text-[#141414] hover:bg-[#E8E8E8]",
              )}
            >
              {topic.label}
            </button>
          );
        })}
      </div>

      <div
        className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] bg-[#FAFAF8]"
        style={{ height: 620, maxHeight: 620 }}
      >
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <FilaryOrb mood={orbMood} size={32} />
            <div>
              <p className="text-[14px] font-kraftig tracking-[-0.02em] text-[#141414]">
                Filary Intelligence
              </p>
              <p className="text-[11px] text-[#8A857C]">{statusLabel}</p>
            </div>
          </div>
          <span className="rounded-md bg-[#EFEFEA] px-1.5 py-0.5 text-[9px] font-kraftig tracking-[0.04em] text-[#737373] uppercase">
            {lang === "fr" ? "Exemple" : "Example"}
          </span>
        </header>

        <div
          ref={scrollRef}
          className="scrollbar-none min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div className="flex flex-col gap-0">
            {messages.map((msg, i) => {
              const prev = messages[i - 1];
              const showIdentity = msg.role === "ai" && prev?.role !== "ai";
              const sameAsPrev = prev?.role === msg.role;
              return (
                <div
                  key={msg.id}
                  className={cn(sameAsPrev ? "mt-2" : "mt-5", i === 0 && "mt-0")}
                >
                  <Bubble
                    role={msg.role}
                    text={msg.text}
                    reaction={msg.reaction}
                    showIdentity={showIdentity}
                    botName={botName}
                    orbMood={orbMood}
                  />
                </div>
              );
            })}

            {streaming ? (
              <div
                className={cn(
                  lastMsgRole === streaming.role ? "mt-1.5" : "mt-4",
                )}
              >
                <Bubble
                  role={streaming.role}
                  text={streaming.text}
                  streaming
                  showIdentity={streamShowsIdentity}
                  botName={botName}
                  orbMood={orbMood}
                />
              </div>
            ) : null}

            {phase === "waiting" && !streaming ? (
              <div
                className={cn(
                  "flex items-end gap-2",
                  lastMsgRole === "ai" ? "mt-1.5" : "mt-4",
                )}
              >
                {lastMsgRole !== "ai" ? (
                  <FilaryOrb mood={orbMood} size={28} className="mb-0.5" />
                ) : (
                  <span className="w-7 shrink-0" aria-hidden />
                )}
                <div>
                  {lastMsgRole !== "ai" ? (
                    <p className="mb-1 pl-0.5 text-[12px] font-kraftig text-[#8A857C]">
                      {botName}
                    </p>
                  ) : null}
                  <div className="inline-flex rounded-[22px] bg-white px-4 py-3">
                    <TypingDots />
                  </div>
                </div>
              </div>
            ) : null}

            {working ? (
              <div className="mt-3 flex gap-2">
                <span className="w-7 shrink-0" aria-hidden />
                <AgentWorkCard
                  label={working.label}
                  doneLabel={working.doneLabel}
                  done={working.done}
                  lang={L}
                />
              </div>
            ) : null}

            {snapshots ? (
              <div className="mt-3 flex gap-2">
                <span className="w-7 shrink-0" aria-hidden />
                <div className="max-w-[340px] flex-1 space-y-2">
                  {snapshots.map((item) => (
                    <SnapshotRow key={item.name} item={item} />
                  ))}
                </div>
              </div>
            ) : null}

            {draft ? (
              <div className="mt-3 flex gap-2">
                <span className="w-7 shrink-0" aria-hidden />
                <div className="w-full max-w-[340px] overflow-hidden rounded-[22px] bg-white">
                  <div className="flex items-center justify-between gap-2 px-4 pt-3.5">
                    <p className="text-[13px] font-kraftig text-[#141414]">
                      {draft.label}
                    </p>
                    <span className="text-[12px] text-[#8A857C]">
                      {L === "fr" ? "Brouillon" : "Draft"}
                    </span>
                  </div>
                  <p className="whitespace-pre-line px-4 py-2.5 text-[14px] leading-5 text-[#3F3C38]">
                    {draft.body}
                    {draft.streaming ? (
                      <span className="ml-0.5 inline-block h-3.5 w-[1.5px] animate-pulse bg-[#141414] align-middle" />
                    ) : null}
                  </p>
                  {!draft.streaming ? (
                    <div className="flex gap-2 px-4 pb-3.5">
                      <span className="inline-flex h-9 flex-1 items-center justify-center rounded-full bg-white text-[13px] font-kraftig text-[#141414]">
                        {draft.actions[1]}
                      </span>
                      <span className="inline-flex h-9 flex-1 items-center justify-center rounded-full bg-black text-[13px] font-kraftig text-white">
                        {draft.actions[0]}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="shrink-0 px-4 pb-4 pt-2 sm:px-5 sm:pb-5">
          <div className="flex items-center gap-2 rounded-full bg-[#F2F2F2] px-3.5 py-2.5">
            <div className="min-h-[24px] min-w-0 flex-1 text-[14px] leading-6 text-[#8A857C]">
              {phase === "typing" ? (
                <span className="text-[#141414]">
                  {composer}
                  <span className="ml-0.5 inline-block h-3.5 w-[1.5px] animate-pulse bg-[#141414] align-middle" />
                </span>
              ) : L === "fr" ? (
                "Demandez n’importe quoi…"
              ) : (
                "Ask anything…"
              )}
            </div>
            <span
              className={cn(
                "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors",
                phase === "typing" && composer.length > 4
                  ? "bg-black text-white"
                  : "bg-white text-[#8A857C]",
              )}
            >
              <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
