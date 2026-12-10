"use client";

import {
  Bell,
  Check,
  Copy,
  Link2,
  Mail,
  Phone,
  Plus,
  Search,
  UserRound,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AnimatedMoney } from "@/components/panel/animated-number";
import { cn } from "@/lib/utils";

type Lang = "en" | "fr";

export type CapabilityPreviewId =
  | "clients"
  | "work"
  | "invoices"
  | "payments"
  | "storefront"
  | "stats"
  | "ai";

/** Global pacing — keep demos calm. */
const T = {
  type: 48,
  pause: 900,
  step: 1600,
  hold: 2400,
  loop: 5200,
};

export function CapabilityLivePreview({
  id,
  lang,
}: {
  id: CapabilityPreviewId;
  lang: Lang;
}) {
  switch (id) {
    case "clients":
      return <ClientsPreview lang={lang} />;
    case "work":
      return <WorkPreview lang={lang} />;
    case "invoices":
      return <InvoicesPreview lang={lang} />;
    case "payments":
      return <PaymentsPreview lang={lang} />;
    case "storefront":
      return <StorefrontPreview lang={lang} />;
    case "stats":
      return <StatsPreview lang={lang} />;
    case "ai":
      return <AiPreview lang={lang} />;
    default:
      return null;
  }
}

/** Feature-only stage — no app chrome, just the action in progress. */
export function ExploreCapabilityStage({
  id,
  lang,
}: {
  id: CapabilityPreviewId;
  lang: Lang;
}) {
  return (
    <div className="relative isolate min-h-[460px] w-full overflow-hidden rounded-[20px] bg-white sm:min-h-[520px] lg:min-h-[560px]">
      <ExploreFeatureBody id={id} lang={lang} />
    </div>
  );
}

function ExploreFeatureBody({ id, lang }: { id: CapabilityPreviewId; lang: Lang }) {
  switch (id) {
    case "clients":
      return <ExploreClients lang={lang} />;
    case "work":
      return <ExploreWork lang={lang} />;
    case "invoices":
      return <ExploreInvoices lang={lang} />;
    case "payments":
      return <ExplorePayments lang={lang} />;
    case "storefront":
      return <ExploreStorefront lang={lang} />;
    case "stats":
      return <ExploreStats lang={lang} />;
    case "ai":
      return <ExploreAi lang={lang} />;
    default:
      return null;
  }
}

function money(n: number, lang: Lang) {
  return new Intl.NumberFormat(lang === "fr" ? "fr-CA" : "en-CA", {
    style: "currency",
    currency: "CAD",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(n);
}

function useTypewriter(full: string, speed = T.type, enabled = true) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (!enabled) {
      setText("");
      return;
    }
    setText("");
    let i = 0;
    let timer: number | undefined;
    const tick = () => {
      i += 1;
      setText(full.slice(0, i));
      if (i < full.length) timer = window.setTimeout(tick, speed + Math.random() * 20);
    };
    timer = window.setTimeout(tick, 200);
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [enabled, full, speed]);
  return text;
}

function Caret({ on }: { on: boolean }) {
  if (!on) return null;
  return (
    <span className="ml-0.5 inline-block h-3 w-[1.5px] animate-pulse bg-[#141414] align-middle" />
  );
}


function Panel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-[12px] bg-[#F2F2F2] px-3 py-2", className)}>{children}</div>
  );
}

/* ——— Clients ——— */
export function ClientsPreview({ lang }: { lang: Lang }) {
  const [cycle, setCycle] = useState(0);
  const [step, setStep] = useState(0);
  const [tasks, setTasks] = useState([false, false, false]);
  const [listHighlight, setListHighlight] = useState(1);

  const nameFull = "Nora Chen";
  const emailFull = "nora@atelier.north";
  const typing = step === 0;
  const name = useTypewriter(nameFull, T.type + 8, typing);
  const email = useTypewriter(emailFull, T.type, typing && name === nameFull);

  useEffect(() => {
    setStep(0);
    setTasks([false, false, false]);
    setListHighlight(1);
  }, [cycle]);

  useEffect(() => {
    const timers: number[] = [];
    if (step === 0 && name === nameFull && email === emailFull) {
      timers.push(window.setTimeout(() => setStep(1), T.pause + 400));
    }
    if (step === 1) {
      timers.push(window.setTimeout(() => setStep(2), T.step + 400));
    }
    if (step === 2) {
      timers.push(window.setTimeout(() => setTasks([true, false, false]), 900));
      timers.push(window.setTimeout(() => setTasks([true, true, false]), 1800));
      timers.push(window.setTimeout(() => setTasks([true, true, true]), 2700));
      timers.push(window.setTimeout(() => setStep(3), 3600));
    }
    if (step === 3) {
      timers.push(window.setTimeout(() => setListHighlight(0), 800));
      timers.push(window.setTimeout(() => setCycle((n) => n + 1), T.loop));
    }
    return () => timers.forEach(clearTimeout);
  }, [email, name, step]);

  const taskLabels =
    lang === "fr"
      ? ["Brief à envoyer", "Kickoff call", "Facture dépôt"]
      : ["Send brief", "Kickoff call", "Deposit invoice"];

  const roster = [
    { name: "Nora Chen", company: "Atelier North", due: 0 },
    { name: "Marcus Hale", company: "Harbor Hotels", due: 4800 },
    { name: "Léa Fontaine", company: "Northwind Labs", due: 1200 },
  ];

  return (
    <div className="absolute inset-0 flex flex-col p-4 pb-14 sm:p-5 sm:pb-16">
      {step === 0 ? (
        <div className="flex flex-1 flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F2F2]">
              <UserRound className="h-3.5 w-3.5" strokeWidth={1.75} />
            </span>
            <p className="text-[12px] font-kraftig text-[#141414]">
              {lang === "fr" ? "Nouveau client" : "New client"}
            </p>
          </div>
          <Panel>
            <p className="text-[10px] font-kraftig tracking-[0.04em] text-[#8A857C] uppercase">
              {lang === "fr" ? "Nom" : "Name"}
            </p>
            <p className="mt-0.5 min-h-[16px] text-[12px] text-[#141414]">
              {name}
              <Caret on={name.length < nameFull.length} />
            </p>
          </Panel>
          <Panel>
            <p className="text-[10px] font-kraftig tracking-[0.04em] text-[#8A857C] uppercase">
              Email
            </p>
            <p className="mt-0.5 min-h-[16px] text-[12px] text-[#141414]">
              {email}
              <Caret on={name === nameFull && email.length < emailFull.length} />
            </p>
          </Panel>
          <div
            className={cn(
              "mt-auto inline-flex h-8 items-center justify-center gap-1 rounded-full text-[12px] font-kraftig transition-colors duration-500",
              name === nameFull && email === emailFull
                ? "bg-[#141414] text-white"
                : "bg-[#E8E8E8] text-[#8A857C]",
            )}
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            {lang === "fr" ? "Créer" : "Create"}
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="flex flex-1 flex-col gap-2.5">
          <p className="text-[14px] font-kraftig text-[#141414]">{nameFull}</p>
          <p className="text-[11px] text-[#8A857C]">Atelier North · Active</p>
          <Panel className="flex items-center gap-2 text-[12px] text-[#141414]">
            <Mail className="h-3.5 w-3.5 text-[#8A857C]" strokeWidth={1.75} />
            {emailFull}
          </Panel>
          <Panel className="flex items-center gap-2 text-[12px] text-[#141414]">
            <Phone className="h-3.5 w-3.5 text-[#8A857C]" strokeWidth={1.75} />
            +1 (514) 555-0192
          </Panel>
          <div className="grid grid-cols-2 gap-2">
            <Panel>
              <p className="text-[10px] text-[#8A857C]">{lang === "fr" ? "Ouvert" : "Open"}</p>
              <p className="text-[13px] font-kraftig text-[#C1443A]">{money(0, lang)}</p>
            </Panel>
            <Panel>
              <p className="text-[10px] text-[#8A857C]">{lang === "fr" ? "Projets" : "Projects"}</p>
              <p className="text-[13px] font-kraftig text-[#141414]">1</p>
            </Panel>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="flex flex-1 flex-col gap-2">
          <p className="text-[12px] font-kraftig text-[#141414]">
            {lang === "fr" ? "Tâches assignées" : "Assigned tasks"}
          </p>
          {taskLabels.map((label, i) => (
            <div key={label} className="flex items-center gap-2 rounded-[12px] bg-[#F2F2F2] px-2.5 py-2">
              <span
                className={cn(
                  "inline-flex h-4 w-4 items-center justify-center rounded-[5px] transition-colors duration-500",
                  tasks[i] ? "bg-[#1C8A5C] text-white" : "bg-white ring-1 ring-[#D8D4CB]",
                )}
              >
                {tasks[i] ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : null}
              </span>
              <span className={cn("text-[12px]", tasks[i] ? "text-[#8A857C] line-through" : "text-[#141414]")}>
                {label}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {step === 3 ? (
        <div className="flex flex-1 flex-col">
          <div className="mb-2 flex h-8 items-center gap-2 rounded-[10px] bg-[#F2F2F2] px-2.5">
            <Search className="h-3.5 w-3.5 text-[#8A857C]" strokeWidth={1.75} />
            <span className="text-[11px] text-[#8A857C]">
              {lang === "fr" ? "3 clients" : "3 clients"}
            </span>
          </div>
          <div className="divide-y divide-[#EBEBEB] overflow-hidden rounded-[12px] bg-white ring-1 ring-[#EBEBEB]">
            {roster.map((c, i) => (
              <div
                key={c.name}
                className={cn(
                  "flex items-center gap-2 px-3 py-2.5 transition-colors duration-500",
                  listHighlight === i ? "bg-[#F7F6F2]" : "bg-white",
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-kraftig text-[#141414]">{c.name}</p>
                  <p className="truncate text-[11px] text-[#8A857C]">{c.company}</p>
                </div>
                <span
                  className={cn(
                    "text-[11px] font-kraftig tabular-nums",
                    c.due > 0 ? "text-[#C1443A]" : "text-[#1C8A5C]",
                  )}
                >
                  {c.due > 0 ? money(c.due, lang) : lang === "fr" ? "OK" : "Clear"}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ——— Work ——— */
export function WorkPreview({ lang }: { lang: Lang }) {
  const [progress, setProgress] = useState(42);

  useEffect(() => {
    const a = window.setInterval(() => {
      setProgress((p) => (p >= 92 ? 42 : p + 8));
    }, 1200);
    return () => window.clearInterval(a);
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col gap-2.5 p-4 pb-14 sm:p-5 sm:pb-16">
      {[
        {
          title: lang === "fr" ? "Sprint produit Q3" : "Q3 product sprint",
          client: "Léa Fontaine",
          progress,
          meta: lang === "fr" ? "Échéance 3 oct" : "Due Oct 3",
        },
        {
          title: lang === "fr" ? "Site Harbor" : "Harbor website",
          client: "Marcus Hale",
          progress: 92,
          meta: lang === "fr" ? "En attente copy" : "Waiting on copy",
        },
      ].map((p) => (
        <div key={p.title} className="rounded-[14px] bg-[#F2F2F2] p-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[13px] font-kraftig text-[#141414]">{p.title}</p>
              <p className="mt-0.5 text-[11px] text-[#8A857C]">{p.client}</p>
            </div>
            <span className="text-[11px] font-kraftig tabular-nums">{p.progress}%</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-[#141414] transition-[width] duration-1000"
              style={{ width: `${p.progress}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-[#8A857C]">{p.meta}</p>
        </div>
      ))}
    </div>
  );
}

/* ——— Invoices ——— */
export function InvoicesPreview({ lang }: { lang: Lang }) {
  const [phase, setPhase] = useState(0);
  const client = useTypewriter("Marcus Hale", T.type + 6, phase === 0);
  const amountReady = phase === 0 && client === "Marcus Hale";
  const amount = useTypewriter("4800", T.type + 10, amountReady);

  useEffect(() => {
    const timers: number[] = [];
    if (phase === 0 && client === "Marcus Hale" && amount === "4800") {
      timers.push(window.setTimeout(() => setPhase(1), T.pause));
    }
    if (phase === 1) timers.push(window.setTimeout(() => setPhase(2), T.step));
    if (phase === 2) timers.push(window.setTimeout(() => setPhase(3), T.hold));
    if (phase === 3) timers.push(window.setTimeout(() => setPhase(0), T.loop - 800));
    return () => timers.forEach(clearTimeout);
  }, [amount, client, phase]);

  const rows = [
    { id: "INV-2149", who: "Marcus Hale", amt: 4800, status: phase >= 2 ? "sent" : "draft" },
    { id: "INV-2142", who: "Camille Roux", amt: 2200, status: "paid" },
    { id: "INV-2139", who: "Léa Fontaine", amt: 4800, status: "paid" },
  ];

  return (
    <div className="absolute inset-0 flex flex-col p-4 pb-14 sm:p-5 sm:pb-16">
      {phase <= 1 ? (
        <div className="flex flex-1 flex-col gap-2.5">
          <Panel>
            <p className="text-[10px] font-kraftig tracking-[0.04em] text-[#8A857C] uppercase">
              {lang === "fr" ? "Client" : "Client"}
            </p>
            <p className="mt-0.5 min-h-[16px] text-[12px] text-[#141414]">
              {client}
              <Caret on={client.length < "Marcus Hale".length} />
            </p>
          </Panel>
          <Panel>
            <p className="text-[10px] font-kraftig tracking-[0.04em] text-[#8A857C] uppercase">
              {lang === "fr" ? "Montant" : "Amount"}
            </p>
            <p className="mt-0.5 min-h-[16px] text-[12px] text-[#141414]">
              {amount ? money(Number(amount), lang) : ""}
              <Caret on={amountReady && amount.length < 4} />
            </p>
          </Panel>
          <Panel className="text-[11px] text-[#8A857C]">
            INV-2149 · {lang === "fr" ? "Échéance +14 j" : "Net 14"}
          </Panel>
          <div
            className={cn(
              "mt-auto inline-flex h-8 items-center justify-center rounded-full text-[12px] font-kraftig transition-colors duration-500",
              phase >= 1 ? "bg-[#141414] text-white" : "bg-[#E8E8E8] text-[#8A857C]",
            )}
          >
            {lang === "fr" ? "Envoyer" : "Send invoice"}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden rounded-[12px] bg-white ring-1 ring-[#EBEBEB]">
          {rows.map((r) => (
            <div key={r.id} className="flex items-center gap-2 border-b border-[#F0EEE8] px-3 py-2.5 last:border-0">
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-kraftig text-[#141414]">{r.id}</p>
                <p className="truncate text-[11px] text-[#8A857C]">{r.who}</p>
              </div>
              <span className="text-[12px] font-kraftig tabular-nums">{money(r.amt, lang)}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-kraftig",
                  r.status === "paid"
                    ? "bg-[#E8F5EE] text-[#1C8A5C]"
                    : r.status === "sent"
                      ? "bg-[#EEF3FF] text-[#007AFF]"
                      : "bg-[#F2F2F2] text-[#8A857C]",
                )}
              >
                {r.status === "paid"
                  ? lang === "fr"
                    ? "Payée"
                    : "Paid"
                  : r.status === "sent"
                    ? lang === "fr"
                      ? "Envoyée"
                      : "Sent"
                    : "Draft"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ——— Payments ——— */
export function PaymentsPreview({ lang }: { lang: Lang }) {
  const [amount, setAmount] = useState(0);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let timers: number[] = [];
    const run = () => {
      setPhase(0);
      setAmount(0);
      timers.push(window.setTimeout(() => setAmount(2200), 500));
      timers.push(window.setTimeout(() => setPhase(1), 2200));
      timers.push(window.setTimeout(() => setPhase(2), 3800));
      timers.push(window.setTimeout(run, 7000));
    };
    run();
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col p-4 pb-14 sm:p-5 sm:pb-16">
      {phase < 2 ? (
        <div className="flex flex-1 flex-col">
          <p className="text-[11px] text-[#8A857C]">Camille Roux · INV-2142</p>
          <p className="mt-2 font-kraftig text-[28px] leading-none tracking-[-0.04em] text-[#141414]">
            <AnimatedMoney value={amount} locales={lang === "fr" ? "fr-CA" : "en-CA"} />
          </p>
          {phase >= 1 ? (
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-[12px]">
                <span className="text-[#8A857C]">{lang === "fr" ? "Brut" : "Gross"}</span>
                <span className="font-kraftig">{money(2200, lang)}</span>
              </div>
              <div className="flex justify-between text-[12px]">
                <span className="text-[#8A857C]">{lang === "fr" ? "Frais Filary" : "Filary fee"}</span>
                <span className="font-kraftig text-[#C1443A]">−{money(86, lang)}</span>
              </div>
              <div className="flex justify-between border-t border-[#EBEBEB] pt-2 text-[12px]">
                <span className="font-kraftig text-[#141414]">{lang === "fr" ? "Net" : "Net"}</span>
                <span className="font-kraftig text-[#1C8A5C]">{money(2114, lang)}</span>
              </div>
            </div>
          ) : (
            <Panel className="mt-4 text-[11px] text-[#8A857C]">
              Stripe · {lang === "fr" ? "il y a 2 h" : "2h ago"}
            </Panel>
          )}
          <div
            className={cn(
              "mt-auto inline-flex h-8 items-center justify-center rounded-full text-[12px] font-kraftig transition-colors duration-500",
              phase >= 1 ? "bg-[#1C8A5C] text-white" : "bg-[#141414] text-white",
            )}
          >
            {phase >= 1
              ? lang === "fr"
                ? "Encaissé ✓"
                : "Settled ✓"
              : lang === "fr"
                ? "Enregistrer"
                : "Record"}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-2">
          {[
            { who: "Camille Roux", amt: 2200, when: lang === "fr" ? "2 h" : "2h" },
            { who: "Léa Fontaine", amt: 4800, when: lang === "fr" ? "Hier" : "Yesterday" },
            { who: "Priya Shah", amt: 3600, when: "Mon" },
          ].map((p) => (
            <div key={p.who} className="flex items-center justify-between rounded-[12px] bg-[#F2F2F2] px-3 py-2.5">
              <div>
                <p className="text-[12px] font-kraftig text-[#141414]">{p.who}</p>
                <p className="text-[11px] text-[#8A857C]">{p.when}</p>
              </div>
              <span className="text-[12px] font-kraftig text-[#1C8A5C]">+{money(p.amt, lang)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ——— Storefront: sell in chat → send link → payment notif ——— */
type StoreMsg = { role: "them" | "you"; text: string };

const STORE_CHAT: Record<Lang, StoreMsg[]> = {
  en: [
    { role: "them", text: "Hey — do you still offer branding sessions?" },
    {
      role: "you",
      text: "Yes. Here’s my storefront if you want to book:",
    },
    { role: "you", text: "getfilary.com/fx/branding" },
  ],
  fr: [
    { role: "them", text: "Salut — tu proposes encore des sessions branding ?" },
    {
      role: "you",
      text: "Oui. Voici ma vitrine si tu veux réserver :",
    },
    { role: "you", text: "getfilary.com/fx/branding" },
  ],
};

export function StorefrontPreview({ lang }: { lang: Lang }) {
  const script = STORE_CHAT[lang];
  const [cycle, setCycle] = useState(0);
  const [visible, setVisible] = useState<StoreMsg[]>([]);
  const [streaming, setStreaming] = useState("");
  const [streamRole, setStreamRole] = useState<"them" | "you" | null>(null);
  const [paid, setPaid] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    setVisible([]);
    setStreaming("");
    setStreamRole(null);
    setPaid(false);
    setCopied(false);

    const typeMsg = (msg: StoreMsg, then: () => void) => {
      setStreamRole(msg.role);
      setStreaming("");
      let i = 0;
      const tick = () => {
        if (cancelled) return;
        i += 1;
        setStreaming(msg.text.slice(0, i));
        if (i >= msg.text.length) {
          setVisible((v) => [...v, msg]);
          setStreaming("");
          setStreamRole(null);
          if (msg.text.includes("getfilary.com")) {
            timers.push(window.setTimeout(() => setCopied(true), 280));
          }
          timers.push(window.setTimeout(then, T.pause + 200));
          return;
        }
        timers.push(window.setTimeout(tick, msg.role === "them" ? 36 : 30));
      };
      timers.push(window.setTimeout(tick, 320));
    };

    const play = (index: number) => {
      if (cancelled) return;
      if (index >= script.length) {
        timers.push(window.setTimeout(() => setPaid(true), 900));
        timers.push(window.setTimeout(() => setCycle((n) => n + 1), 4200));
        return;
      }
      typeMsg(script[index], () => play(index + 1));
    };

    play(0);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [cycle, script]);

  const bubble = (role: "them" | "you", text: string, caret?: boolean) => {
    const isLink = text.includes("getfilary.com");
    return (
      <div className={cn("flex", role === "you" ? "justify-end" : "justify-start")}>
        <div
          className={cn(
            "max-w-[90%] rounded-2xl px-3 py-2 text-[11px] leading-4",
            role === "you"
              ? "rounded-br-md bg-[#141414] text-white"
              : "rounded-bl-md bg-[#F2F2F2] text-[#141414]",
            isLink && "inline-flex items-center gap-1.5",
          )}
        >
          {isLink ? <Link2 className="h-3 w-3 shrink-0 opacity-80" strokeWidth={2} /> : null}
          <span className={isLink ? "underline decoration-white/40 underline-offset-2" : undefined}>
            {text}
          </span>
          <Caret on={Boolean(caret)} />
        </div>
      </div>
    );
  };

  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden p-4 pb-14 sm:p-5 sm:pb-16">
      <div className="mb-2 flex items-center gap-2">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#E8E8E8] text-[10px] font-kraftig text-[#141414]">
          IC
        </span>
        <div className="min-w-0">
          <p className="truncate text-[12px] font-kraftig text-[#141414]">Iris Chen</p>
          <p className="truncate text-[10px] text-[#8A857C]">iMessage · Lumen Gallery</p>
        </div>
        {copied ? (
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#F2F2F2] px-2 py-0.5 text-[9px] font-kraftig text-[#8A857C]">
            <Copy className="h-2.5 w-2.5" strokeWidth={2} />
            {lang === "fr" ? "Lien envoyé" : "Link sent"}
          </span>
        ) : null}
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-hidden">
        {visible.map((m, i) => (
          <div key={`${m.role}-${i}`}>{bubble(m.role, m.text)}</div>
        ))}
        {streamRole && streaming ? bubble(streamRole, streaming, true) : null}
      </div>

      {paid ? (
        <div className="absolute inset-x-3 top-3 z-10 animate-[fadeSlideIn_0.45s_ease-out] rounded-[14px] bg-white p-3 shadow-[0_12px_40px_rgba(0,0,0,0.12)] sm:inset-x-4 sm:top-4">
          <div className="flex items-start gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8F5EE]">
              <Bell className="h-3.5 w-3.5 text-[#1C8A5C]" strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-kraftig text-[#141414]">
                {lang === "fr" ? "Paiement reçu" : "Payment received"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#8A857C]">
                Iris Chen · {lang === "fr" ? "Session branding 1:1" : "1:1 branding session"}
              </p>
              <p className="mt-1.5 text-[15px] font-kraftig text-[#1C8A5C]">
                +{money(280, lang)}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ——— Stats (more advanced) ——— */
const SPARK = [28, 34, 31, 42, 48, 45, 58, 62, 70, 68, 82, 88, 91, 86, 98];
const COHORT = [
  [100, 72, 58, 44],
  [100, 68, 51, 39],
  [100, 74, 61, null],
  [100, 70, null, null],
];

export function StatsPreview({ lang }: { lang: Lang }) {
  const [scene, setScene] = useState(0);
  const [value, setValue] = useState(22600);

  useEffect(() => {
    const a = window.setInterval(() => setScene((s) => (s + 1) % 3), 4200);
    return () => window.clearInterval(a);
  }, []);

  useEffect(() => {
    setValue(0);
    const t = window.setTimeout(() => setValue(scene === 0 ? 22600 : scene === 1 ? 18400 : 31200), 220);
    return () => window.clearTimeout(t);
  }, [scene]);

  const { line, area } = useMemo(() => {
    const max = Math.max(...SPARK);
    const min = Math.min(...SPARK);
    const pts = SPARK.map((v, i) => {
      const x = (i / (SPARK.length - 1)) * 220;
      const y = 42 - ((v - min) / (max - min)) * 38;
      return { x, y };
    });
    const line = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");
    const area = `${line} L220,42 L0,42 Z`;
    return { line, area };
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col p-4 pb-14 sm:p-5 sm:pb-16">
      <div className="mb-2 flex gap-1">
        {(lang === "fr" ? ["30 j", "Trim.", "Avancé"] : ["30d", "Qtr", "Advanced"]).map(
          (label, i) => (
            <span
              key={label}
              className={cn(
                "rounded-full px-2 py-0.5 text-[9px] font-kraftig transition-colors duration-500",
                scene === i ? "bg-[#141414] text-white" : "bg-[#F2F2F2] text-[#8A857C]",
              )}
            >
              {label}
            </span>
          ),
        )}
      </div>

      {scene === 0 ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Panel className="!py-2">
              <p className="text-[9px] text-[#8A857C]">{lang === "fr" ? "Revenus" : "Revenue"}</p>
              <p className="mt-0.5 text-[15px] font-kraftig tracking-[-0.03em] text-[#141414]">
                <AnimatedMoney value={value} locales={lang === "fr" ? "fr-CA" : "en-CA"} />
              </p>
              <p className="mt-0.5 text-[10px] font-kraftig text-[#1C8A5C]">+32%</p>
            </Panel>
            <Panel className="!py-2">
              <p className="text-[9px] text-[#8A857C]">{lang === "fr" ? "Net" : "Net"}</p>
              <p className="mt-0.5 text-[15px] font-kraftig tracking-[-0.03em] text-[#141414]">
                {money(21140, lang)}
              </p>
              <p className="mt-0.5 text-[10px] text-[#8A857C]">
                {lang === "fr" ? "après frais" : "after fees"}
              </p>
            </Panel>
          </div>
          <svg viewBox="0 0 220 42" className="mt-3 h-12 w-full" aria-hidden>
            <path d={area} fill="rgba(20,20,20,0.06)" />
            <path d={line} fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div className="mt-auto grid grid-cols-3 gap-1.5">
            {[
              { k: lang === "fr" ? "Clients" : "Clients", v: "18" },
              { k: lang === "fr" ? "Payé" : "Paid", v: "94%" },
              { k: "MRR", v: money(8200, lang) },
            ].map((m) => (
              <div key={m.k} className="rounded-[10px] bg-[#F2F2F2] px-2 py-1.5">
                <p className="text-[8px] text-[#8A857C]">{m.k}</p>
                <p className="text-[11px] font-kraftig tabular-nums text-[#141414]">{m.v}</p>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {scene === 1 ? (
        <div className="flex flex-1 flex-col gap-2">
          <p className="text-[11px] font-kraftig text-[#141414]">
            {lang === "fr" ? "Top clients" : "Top clients"}
          </p>
          {[
            { name: "Marcus Hale", amt: 14400, share: 38 },
            { name: "Léa Fontaine", amt: 9600, share: 25 },
            { name: "Camille Roux", amt: 7200, share: 19 },
          ].map((c) => (
            <div key={c.name}>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-kraftig text-[#141414]">{c.name}</span>
                <span className="tabular-nums text-[#8A857C]">{money(c.amt, lang)}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#F2F2F2]">
                <div
                  className="h-full rounded-full bg-[#141414] transition-[width] duration-700"
                  style={{ width: `${c.share * 2.2}%` }}
                />
              </div>
            </div>
          ))}
          <Panel className="mt-auto !py-2 text-[10px] text-[#8A857C]">
            {lang === "fr"
              ? "38 % du revenu vient d’un seul client"
              : "38% of revenue from one client"}
          </Panel>
        </div>
      ) : null}

      {scene === 2 ? (
        <div className="flex flex-1 flex-col">
          <p className="text-[11px] font-kraftig text-[#141414]">
            {lang === "fr" ? "Rétention cohortes" : "Cohort retention"}
          </p>
          <p className="mt-0.5 text-[10px] text-[#8A857C]">
            {lang === "fr" ? "Mois 0 → 3" : "Month 0 → 3"}
          </p>
          <div className="mt-2 grid grid-cols-4 gap-1">
            {COHORT.flatMap((row, ri) =>
              row.map((cell, ci) => (
                <div
                  key={`${ri}-${ci}`}
                  className="flex h-8 items-center justify-center rounded-[6px] text-[9px] font-kraftig tabular-nums"
                  style={{
                    background:
                      cell == null
                        ? "#F2F2F2"
                        : `rgba(28,138,92,${0.12 + (cell / 100) * 0.55})`,
                    color: cell == null ? "#C8C3B6" : "#141414",
                  }}
                >
                  {cell == null ? "—" : `${cell}%`}
                </div>
              )),
            )}
          </div>
          <Panel className="mt-auto !py-2">
            <p className="text-[10px] font-kraftig text-[#141414]">
              {lang === "fr" ? "Prochaine action" : "Next action"}
            </p>
            <p className="mt-0.5 text-[10px] text-[#8A857C]">
              {lang === "fr"
                ? "Relancer 3 clients inactifs depuis 45 j"
                : "Nudge 3 clients idle 45d+"}
            </p>
          </Panel>
        </div>
      ) : null}
    </div>
  );
}

/* ——— Intelligence: short real conversation ——— */
type Msg = { role: "user" | "ai"; text: string };

const CHAT: Record<Lang, Msg[]> = {
  en: [
    { role: "user", text: "Who’s late on payment?" },
    { role: "ai", text: "Marcus Hale — INV-2148, $4,800, 16 days late." },
    { role: "user", text: "Draft a short follow-up." },
    {
      role: "ai",
      text: "Hi Marcus — quick nudge on INV-2148. Want me to resend the link?",
    },
  ],
  fr: [
    { role: "user", text: "Qui est en retard de paiement ?" },
    { role: "ai", text: "Marcus Hale — INV-2148, 4 800 $, 16 j de retard." },
    { role: "user", text: "Écris une relance courte." },
    {
      role: "ai",
      text: "Bonjour Marcus — petit rappel pour INV-2148. Je renvoie le lien ?",
    },
  ],
};

export function AiPreview({ lang }: { lang: Lang }) {
  const script = CHAT[lang];
  const [cycle, setCycle] = useState(0);
  const [visible, setVisible] = useState<Msg[]>([]);
  const [streaming, setStreaming] = useState("");
  const [streamRole, setStreamRole] = useState<"user" | "ai" | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    setVisible([]);
    setStreaming("");
    setStreamRole(null);

    const typeMsg = (msg: Msg, then: () => void) => {
      setStreamRole(msg.role);
      setStreaming("");
      let i = 0;
      const tick = () => {
        if (cancelled) return;
        i += 1;
        setStreaming(msg.text.slice(0, i));
        if (i >= msg.text.length) {
          setVisible((v) => [...v, msg]);
          setStreaming("");
          setStreamRole(null);
          timers.push(window.setTimeout(then, T.pause));
          return;
        }
        timers.push(window.setTimeout(tick, msg.role === "user" ? 42 : 28));
      };
      timers.push(window.setTimeout(tick, 280));
    };

    const play = (index: number) => {
      if (cancelled) return;
      if (index >= script.length) {
        timers.push(window.setTimeout(() => setCycle((n) => n + 1), T.hold));
        return;
      }
      typeMsg(script[index], () => play(index + 1));
    };

    play(0);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [cycle, script]);

  const bubble = (role: "user" | "ai", text: string, caret?: boolean) => (
    <div className={cn("flex", role === "user" ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[88%] rounded-2xl px-3 py-2 text-[11px] leading-4",
          role === "user"
            ? "rounded-br-md bg-[#F2F2F2] text-[#141414]"
            : "rounded-bl-md bg-white text-[#3F3C38] ring-1 ring-[#EBEBEB]",
        )}
      >
        {text}
        <Caret on={Boolean(caret)} />
      </div>
    </div>
  );

  return (
    <div className="absolute inset-0 flex flex-col gap-2 overflow-hidden p-4 pb-14 sm:p-5 sm:pb-16">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-kraftig tracking-[0.04em] text-[#8A857C] uppercase">
          Filary Intelligence
        </p>
        <span className="rounded-md bg-[#F2F2F2] px-1.5 py-0.5 text-[9px] font-kraftig tracking-[0.04em] text-[#737373] uppercase">
          {lang === "fr" ? "Exemple" : "Example"}
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-hidden">
        {visible.map((m, i) => (
          <div key={`${m.role}-${i}`}>{bubble(m.role, m.text)}</div>
        ))}
        {streamRole && streaming
          ? bubble(streamRole, streaming, true)
          : null}
      </div>
    </div>
  );
}

/* ——— Explore: one feature in action (no app chrome) ——— */

function ExploreClients({ lang }: { lang: Lang }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers: number[] = [];
    const run = () => {
      setPhase(0);
      timers.push(window.setTimeout(() => setPhase(1), 1400));
      timers.push(window.setTimeout(() => setPhase(2), 2800));
      timers.push(window.setTimeout(() => setPhase(3), 4200));
      timers.push(window.setTimeout(run, 7000));
    };
    run();
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="absolute inset-0 flex items-center justify-center p-5 sm:p-8">
      <div className="relative w-full max-w-[420px] rounded-[18px] bg-[#F7F7F5] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[13px] font-kraftig text-[#141414]">
            MH
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[18px] font-kraftig tracking-[-0.03em] text-[#141414]">
              Marcus Hale
            </p>
            <p className="mt-0.5 text-[13px] text-[#8A857C]">Harbor Hotels</p>
          </div>
          <span className="rounded-full bg-[#F7E8E6] px-2.5 py-1 text-[11px] font-kraftig text-[#C1443A]">
            {money(4800, lang)}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <div className="rounded-[12px] bg-white px-3 py-2.5">
            <p className="text-[10px] text-[#8A857C]">{lang === "fr" ? "Ouvert" : "Open"}</p>
            <p className="mt-0.5 text-[15px] font-kraftig text-[#C1443A]">{money(4800, lang)}</p>
          </div>
          <div className="rounded-[12px] bg-white px-3 py-2.5">
            <p className="text-[10px] text-[#8A857C]">{lang === "fr" ? "Projets" : "Projects"}</p>
            <p className="mt-0.5 text-[15px] font-kraftig text-[#141414]">2</p>
          </div>
        </div>

        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2.5 rounded-[12px] bg-white px-3 py-2.5 text-[13px] text-[#141414]">
            <Mail className="h-3.5 w-3.5 text-[#8A857C]" strokeWidth={1.75} />
            marcus@harbor.hotels
          </div>
          <div className="flex items-center gap-2.5 rounded-[12px] bg-white px-3 py-2.5 text-[13px] text-[#141414]">
            <Phone className="h-3.5 w-3.5 text-[#8A857C]" strokeWidth={1.75} />
            +1 (514) 555-0192
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <span
            className={cn(
              "inline-flex h-10 flex-1 items-center justify-center rounded-full text-[13px] font-kraftig text-white transition-colors duration-500",
              phase >= 1 ? "bg-[#1C8A5C]" : "bg-[#141414]",
            )}
          >
            {phase >= 3
              ? lang === "fr"
                ? "Relance envoyée ✓"
                : "Follow-up sent ✓"
              : phase >= 1
                ? lang === "fr"
                  ? "Envoi…"
                  : "Sending…"
                : lang === "fr"
                  ? "Relancer"
                  : "Follow up"}
          </span>
          <span className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-white text-[13px] font-kraftig text-[#141414]">
            {lang === "fr" ? "Facturer" : "Invoice"}
          </span>
        </div>

        {phase >= 2 ? (
          <div className="absolute inset-x-5 bottom-[5.5rem] rounded-[12px] bg-[#141414] px-3.5 py-2.5 text-[12px] leading-5 text-white sm:inset-x-6">
            {lang === "fr"
              ? "Hi Marcus — petit rappel pour INV-2148."
              : "Hi Marcus — quick nudge on INV-2148."}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ExploreWork({ lang }: { lang: Lang }) {
  const [progress, setProgress] = useState(38);
  const [doneTask, setDoneTask] = useState(0);

  useEffect(() => {
    const timers: number[] = [];
    const run = () => {
      setProgress(38);
      setDoneTask(0);
      timers.push(window.setTimeout(() => setDoneTask(1), 1100));
      timers.push(window.setTimeout(() => setProgress(55), 1400));
      timers.push(window.setTimeout(() => setDoneTask(2), 2600));
      timers.push(window.setTimeout(() => setProgress(72), 2900));
      timers.push(window.setTimeout(() => setDoneTask(3), 4200));
      timers.push(window.setTimeout(() => setProgress(100), 4500));
      timers.push(window.setTimeout(run, 7200));
    };
    run();
    return () => timers.forEach(clearTimeout);
  }, []);

  const tasks =
    lang === "fr"
      ? ["Envoyer le brief", "Revue mid", "Livraison finale"]
      : ["Send brief", "Mid review", "Final delivery"];

  return (
    <div className="absolute inset-0 flex items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[420px] rounded-[18px] bg-[#F7F7F5] p-5 sm:p-6">
        <p className="text-[11px] font-kraftig tracking-[0.04em] text-[#8A857C] uppercase">
          {lang === "fr" ? "Projet" : "Project"}
        </p>
        <p className="mt-1.5 text-[20px] font-kraftig tracking-[-0.03em] text-[#141414]">
          {lang === "fr" ? "Sprint produit Q3" : "Q3 product sprint"}
        </p>
        <p className="mt-1 text-[13px] text-[#8A857C]">Léa Fontaine · {money(4800, lang)}</p>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-[12px]">
            <span className="text-[#8A857C]">{lang === "fr" ? "Avancement" : "Progress"}</span>
            <span className="font-kraftig tabular-nums text-[#141414]">{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-[#141414] transition-[width] duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <p className="mt-6 text-[11px] font-kraftig tracking-[0.04em] text-[#8A857C] uppercase">
          {lang === "fr" ? "Tâches" : "Tasks"}
        </p>
        <div className="mt-2.5 space-y-2">
          {tasks.map((task, i) => {
            const done = doneTask > i;
            return (
              <div
                key={task}
                className="flex items-center gap-3 rounded-[12px] bg-white px-3.5 py-3"
              >
                <span
                  className={cn(
                    "inline-flex h-5 w-5 items-center justify-center rounded-[6px] transition-colors duration-500",
                    done ? "bg-[#1C8A5C] text-white" : "bg-[#F2F2F2]",
                  )}
                >
                  {done ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                </span>
                <span
                  className={cn(
                    "text-[14px] transition-colors duration-500",
                    done ? "text-[#8A857C] line-through" : "text-[#141414]",
                  )}
                >
                  {task}
                </span>
              </div>
            );
          })}
        </div>

        <span
          className={cn(
            "mt-5 inline-flex h-10 w-full items-center justify-center rounded-full text-[13px] font-kraftig text-white transition-colors duration-500",
            progress >= 100 ? "bg-[#1C8A5C]" : "bg-[#141414]",
          )}
        >
          {progress >= 100
            ? lang === "fr"
              ? "Prêt à facturer"
              : "Ready to invoice"
            : lang === "fr"
              ? "Facturer"
              : "Invoice"}
        </span>
      </div>
    </div>
  );
}

function ExploreInvoices({ lang }: { lang: Lang }) {
  const [phase, setPhase] = useState(0);
  const lineTyped = useTypewriter(
    lang === "fr" ? "Design site Harbor" : "Harbor website design",
    T.type + 4,
    phase === 0,
  );

  useEffect(() => {
    const timers: number[] = [];
    const run = () => {
      setPhase(0);
      timers.push(window.setTimeout(() => setPhase(1), 2200));
      timers.push(window.setTimeout(() => setPhase(2), 3400));
      timers.push(window.setTimeout(() => setPhase(3), 4800));
      timers.push(window.setTimeout(run, 7200));
    };
    run();
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="absolute inset-0 flex items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[400px] rounded-[18px] bg-[#F7F7F5] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <p className="text-[12px] text-[#8A857C]">INV-2149</p>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[10px] font-kraftig transition-colors duration-500",
              phase >= 3
                ? "bg-[#EEF3FF] text-[#007AFF]"
                : "bg-[#EBEBEB] text-[#8A857C]",
            )}
          >
            {phase >= 3 ? (lang === "fr" ? "Envoyée" : "Sent") : "Draft"}
          </span>
        </div>

        <p className="mt-4 text-[13px] text-[#8A857C]">Marcus Hale · Net 14</p>
        <p className="mt-1 font-kraftig text-[32px] leading-none tracking-[-0.04em] text-[#141414]">
          {money(4800, lang)}
        </p>

        <div className="mt-5 space-y-3 rounded-[14px] bg-white p-4 text-[13px]">
          <div className="flex justify-between gap-3">
            <span className="min-w-0 text-[#8A857C]">
              {phase === 0 ? (
                <>
                  {lineTyped}
                  <Caret on={lineTyped.length < (lang === "fr" ? 18 : 23)} />
                </>
              ) : lang === "fr" ? (
                "Design site Harbor"
              ) : (
                "Harbor website design"
              )}
            </span>
            <span className="shrink-0 font-kraftig text-[#141414]">{money(4800, lang)}</span>
          </div>
          <div className="flex justify-between border-t border-[#F0EEE8] pt-3">
            <span className="font-kraftig text-[#141414]">{lang === "fr" ? "Total" : "Total"}</span>
            <span className="font-kraftig text-[#141414]">{money(4800, lang)}</span>
          </div>
        </div>

        <div
          className={cn(
            "mt-5 inline-flex h-11 w-full items-center justify-center rounded-full text-[14px] font-kraftig text-white transition-colors duration-500",
            phase >= 2 ? "bg-[#007AFF]" : "bg-[#141414]",
          )}
        >
          {phase >= 3
            ? lang === "fr"
              ? "Envoyée ✓"
              : "Sent ✓"
            : phase >= 2
              ? lang === "fr"
                ? "Envoi…"
                : "Sending…"
              : phase >= 1
                ? lang === "fr"
                  ? "Envoyer la facture"
                  : "Send invoice"
                : lang === "fr"
                  ? "Rédaction…"
                  : "Drafting…"}
        </div>
      </div>
    </div>
  );
}

function ExplorePayments({ lang }: { lang: Lang }) {
  const [amount, setAmount] = useState(0);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers: number[] = [];
    const run = () => {
      setPhase(0);
      setAmount(0);
      timers.push(window.setTimeout(() => setAmount(2200), 350));
      timers.push(window.setTimeout(() => setPhase(1), 1800));
      timers.push(window.setTimeout(() => setPhase(2), 3400));
      timers.push(window.setTimeout(run, 6800));
    };
    run();
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="absolute inset-0 flex items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[400px] rounded-[18px] bg-[#F7F7F5] p-5 sm:p-6">
        <p className="text-[11px] font-kraftig tracking-[0.04em] text-[#8A857C] uppercase">
          {lang === "fr" ? "Paiement reçu" : "Payment received"}
        </p>
        <p className="mt-2 text-[14px] text-[#8A857C]">Camille Roux · INV-2142</p>
        <p className="mt-3 font-kraftig text-[40px] leading-none tracking-[-0.04em] text-[#141414]">
          <AnimatedMoney value={amount} locales={lang === "fr" ? "fr-CA" : "en-CA"} />
        </p>
        <p className="mt-2 text-[12px] text-[#8A857C]">
          Stripe · {lang === "fr" ? "il y a 2 h" : "2h ago"}
        </p>

        <div
          className={cn(
            "mt-6 space-y-2.5 rounded-[14px] bg-white p-4 text-[13px] transition-opacity duration-500",
            phase >= 1 ? "opacity-100" : "opacity-40",
          )}
        >
          <div className="flex justify-between">
            <span className="text-[#8A857C]">{lang === "fr" ? "Brut" : "Gross"}</span>
            <span className="font-kraftig">{money(2200, lang)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8A857C]">{lang === "fr" ? "Frais Filary" : "Filary fee"}</span>
            <span className="font-kraftig text-[#C1443A]">−{money(86, lang)}</span>
          </div>
          <div className="flex justify-between border-t border-[#F0EEE8] pt-2.5">
            <span className="font-kraftig">{lang === "fr" ? "Net" : "Net"}</span>
            <span className="font-kraftig text-[#1C8A5C]">{money(2114, lang)}</span>
          </div>
        </div>

        <div
          className={cn(
            "mt-5 inline-flex h-11 w-full items-center justify-center rounded-full text-[14px] font-kraftig text-white transition-colors duration-500",
            phase >= 2 ? "bg-[#1C8A5C]" : "bg-[#141414]",
          )}
        >
          {phase >= 2
            ? lang === "fr"
              ? "Encaissé ✓"
              : "Settled ✓"
            : lang === "fr"
              ? "Enregistrer"
              : "Record payment"}
        </div>
      </div>
    </div>
  );
}

function ExploreStorefront({ lang }: { lang: Lang }) {
  const script = STORE_CHAT[lang];
  const [cycle, setCycle] = useState(0);
  const [visible, setVisible] = useState<StoreMsg[]>([]);
  const [streaming, setStreaming] = useState("");
  const [streamRole, setStreamRole] = useState<"them" | "you" | null>(null);
  const [paid, setPaid] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    setVisible([]);
    setStreaming("");
    setStreamRole(null);
    setPaid(false);
    setCopied(false);

    const typeMsg = (msg: StoreMsg, then: () => void) => {
      setStreamRole(msg.role);
      setStreaming("");
      let i = 0;
      const tick = () => {
        if (cancelled) return;
        i += 1;
        setStreaming(msg.text.slice(0, i));
        if (i >= msg.text.length) {
          setVisible((v) => [...v, msg]);
          setStreaming("");
          setStreamRole(null);
          timers.push(window.setTimeout(then, T.pause + 180));
          return;
        }
        timers.push(window.setTimeout(tick, 28));
      };
      timers.push(window.setTimeout(tick, 260));
    };

    const play = (index: number) => {
      if (cancelled) return;
      if (index >= script.length) {
        timers.push(window.setTimeout(() => setCopied(true), 400));
        timers.push(window.setTimeout(() => setPaid(true), 1400));
        timers.push(window.setTimeout(() => setCycle((n) => n + 1), 5200));
        return;
      }
      typeMsg(script[index], () => play(index + 1));
    };
    play(0);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [cycle, script]);

  return (
    <div className="absolute inset-0 flex items-center justify-center p-5 sm:p-8">
      <div className="relative flex h-full max-h-[480px] w-full max-w-[420px] flex-col overflow-hidden rounded-[18px] bg-[#F7F7F5] p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[11px] font-kraftig">
            IC
          </span>
          <div>
            <p className="text-[14px] font-kraftig text-[#141414]">Iris Chen</p>
            <p className="text-[11px] text-[#8A857C]">
              {lang === "fr" ? "Vente storefront" : "Storefront sale"}
            </p>
          </div>
          <span
            className={cn(
              "ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-kraftig transition-colors duration-500",
              copied ? "bg-[#E8F5EE] text-[#1C8A5C]" : "bg-white text-[#8A857C]",
            )}
          >
            {copied ? <Check className="h-3 w-3" strokeWidth={3} /> : <Copy className="h-3 w-3" strokeWidth={2} />}
            getfilary.com/fx
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-end gap-2.5 overflow-hidden">
          {visible.map((m, i) => (
            <div key={`${m.role}-${i}`} className={cn("flex", m.role === "you" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-5",
                  m.role === "you"
                    ? "rounded-br-md bg-[#141414] text-white"
                    : "rounded-bl-md bg-white text-[#141414]",
                  m.text.includes("getfilary.com") && "inline-flex items-center gap-1.5",
                )}
              >
                {m.text.includes("getfilary.com") ? (
                  <Link2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                ) : null}
                {m.text}
              </div>
            </div>
          ))}
          {streamRole && streaming ? (
            <div className={cn("flex", streamRole === "you" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px]",
                  streamRole === "you"
                    ? "rounded-br-md bg-[#141414] text-white"
                    : "rounded-bl-md bg-white text-[#141414]",
                )}
              >
                {streaming}
                <Caret on />
              </div>
            </div>
          ) : null}
        </div>

        {paid ? (
          <div className="absolute inset-x-4 top-16 z-10 animate-[fadeSlideIn_0.4s_ease-out] rounded-[14px] bg-white p-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.12)] sm:inset-x-5">
            <div className="flex items-start gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F5EE]">
                <Bell className="h-3.5 w-3.5 text-[#1C8A5C]" strokeWidth={2} />
              </span>
              <div>
                <p className="text-[13px] font-kraftig text-[#141414]">
                  {lang === "fr" ? "Paiement reçu" : "Payment received"}
                </p>
                <p className="text-[12px] text-[#8A857C]">
                  Iris · {lang === "fr" ? "Session branding" : "Branding session"}
                </p>
                <p className="mt-1 text-[16px] font-kraftig text-[#1C8A5C]">+{money(280, lang)}</p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ExploreStats({ lang }: { lang: Lang }) {
  const [rev, setRev] = useState(0);
  const [highlight, setHighlight] = useState(false);

  useEffect(() => {
    const timers: number[] = [];
    const run = () => {
      setRev(0);
      setHighlight(false);
      timers.push(window.setTimeout(() => setRev(22600), 300));
      timers.push(window.setTimeout(() => setHighlight(true), 2800));
      timers.push(window.setTimeout(() => setHighlight(false), 5200));
      timers.push(window.setTimeout(run, 7000));
    };
    run();
    return () => timers.forEach(clearTimeout);
  }, []);

  const { line, area } = useMemo(() => {
    const max = Math.max(...SPARK);
    const min = Math.min(...SPARK);
    const pts = SPARK.map((v, i) => {
      const x = (i / (SPARK.length - 1)) * 280;
      const y = 72 - ((v - min) / (max - min)) * 58;
      return { x, y };
    });
    const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    return { line, area: `${line} L280,72 L0,72 Z` };
  }, []);

  return (
    <div className="absolute inset-0 flex items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[440px] rounded-[18px] bg-[#F7F7F5] p-5 sm:p-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-kraftig tracking-[0.04em] text-[#8A857C] uppercase">
              {lang === "fr" ? "Revenus · 30 j" : "Revenue · 30d"}
            </p>
            <p className="mt-1.5 font-kraftig text-[34px] leading-none tracking-[-0.04em] text-[#141414]">
              <AnimatedMoney value={rev} locales={lang === "fr" ? "fr-CA" : "en-CA"} />
            </p>
          </div>
          <span className="rounded-full bg-[#E8F5EE] px-2.5 py-1 text-[12px] font-kraftig text-[#1C8A5C]">
            +32%
          </span>
        </div>

        <svg viewBox="0 0 280 72" className="mt-5 h-[88px] w-full sm:h-[104px]" aria-hidden>
          <path d={area} fill="rgba(20,20,20,0.05)" />
          <path d={line} fill="none" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" />
        </svg>

        <div className="mt-4 space-y-2.5">
          {[
            { name: "Marcus Hale", amt: 14400, share: 38 },
            { name: "Léa Fontaine", amt: 9600, share: 25 },
            { name: "Camille Roux", amt: 7200, share: 19 },
          ].map((c, i) => (
            <div
              key={c.name}
              className={cn(
                "rounded-[12px] bg-white px-3.5 py-2.5 transition-colors duration-500",
                highlight && i === 0 ? "ring-1 ring-[#C1443A]/35" : "",
              )}
            >
              <div className="mb-1.5 flex justify-between text-[13px]">
                <span className="font-kraftig text-[#141414]">{c.name}</span>
                <span className="tabular-nums text-[#8A857C]">{money(c.amt, lang)}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#F2F2F2]">
                <div className="h-full rounded-full bg-[#141414]" style={{ width: `${c.share * 2.2}%` }} />
              </div>
            </div>
          ))}
        </div>

        {highlight ? (
          <p className="mt-4 text-[12px] leading-5 text-[#C1443A]">
            {lang === "fr"
              ? "38 % du revenu vient d’un seul client"
              : "38% of revenue from one client"}
          </p>
        ) : (
          <p className="mt-4 text-[12px] leading-5 text-[#8A857C]">
            {lang === "fr" ? "Répartition par client" : "Breakdown by client"}
          </p>
        )}
      </div>
    </div>
  );
}

function ExploreAi({ lang }: { lang: Lang }) {
  const script = CHAT[lang];
  const [cycle, setCycle] = useState(0);
  const [visible, setVisible] = useState<Msg[]>([]);
  const [streaming, setStreaming] = useState("");
  const [streamRole, setStreamRole] = useState<"user" | "ai" | null>(null);
  const [action, setAction] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    setVisible([]);
    setStreaming("");
    setStreamRole(null);
    setAction(false);

    const typeMsg = (msg: Msg, then: () => void) => {
      setStreamRole(msg.role);
      setStreaming("");
      let i = 0;
      const tick = () => {
        if (cancelled) return;
        i += 1;
        setStreaming(msg.text.slice(0, i));
        if (i >= msg.text.length) {
          setVisible((v) => [...v, msg]);
          setStreaming("");
          setStreamRole(null);
          timers.push(window.setTimeout(then, T.pause));
          return;
        }
        timers.push(window.setTimeout(tick, msg.role === "user" ? 40 : 26));
      };
      timers.push(window.setTimeout(tick, 240));
    };

    const play = (index: number) => {
      if (cancelled) return;
      if (index >= script.length) {
        timers.push(window.setTimeout(() => setAction(true), 600));
        timers.push(window.setTimeout(() => setCycle((n) => n + 1), 4200));
        return;
      }
      typeMsg(script[index], () => play(index + 1));
    };
    play(0);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [cycle, script]);

  return (
    <div className="absolute inset-0 flex items-center justify-center p-5 sm:p-8">
      <div className="flex h-full max-h-[480px] w-full max-w-[420px] flex-col overflow-hidden rounded-[18px] bg-[#F7F7F5] p-4 sm:p-5">
        <p className="mb-3 text-[11px] font-kraftig tracking-[0.04em] text-[#8A857C] uppercase">
          Filary Intelligence
        </p>
        <div className="flex min-h-0 flex-1 flex-col justify-end gap-2.5 overflow-hidden">
          {visible.map((m, i) => (
            <div key={`${m.role}-${i}`} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-5",
                  m.role === "user"
                    ? "rounded-br-md bg-[#141414] text-white"
                    : "rounded-bl-md bg-white text-[#3F3C38]",
                )}
              >
                {m.text}
              </div>
            </div>
          ))}
          {streamRole && streaming ? (
            <div className={cn("flex", streamRole === "user" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[13px]",
                  streamRole === "user"
                    ? "rounded-br-md bg-[#141414] text-white"
                    : "rounded-bl-md bg-white text-[#3F3C38]",
                )}
              >
                {streaming}
                <Caret on />
              </div>
            </div>
          ) : null}
        </div>
        {action ? (
          <div className="mt-3 flex gap-2">
            <span className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-[#141414] text-[13px] font-kraftig text-white">
              {lang === "fr" ? "Envoyer" : "Send"}
            </span>
            <span className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-white text-[13px] font-kraftig text-[#141414]">
              {lang === "fr" ? "Éditer" : "Edit"}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
