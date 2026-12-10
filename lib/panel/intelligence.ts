import type { PanelClient, WorkProject } from "@/lib/panel/demo";
import { formatMoney } from "@/lib/panel/format";
import { formatLocale, translate, type PanelLang } from "@/lib/panel/i18n";
import type { InvoiceRecord } from "@/lib/panel/money-list";
import type { QuoteRecord } from "@/lib/panel/quotes";

export const AI_USAGE_KEY = "kivo_ai_usage_v1";
export const FREE_AI_LIMIT = 3;

export type AiUsage = { month: string; count: number };

export type WorkspaceSnapshot = {
  clients: PanelClient[];
  invoices: InvoiceRecord[];
  projects: WorkProject[];
  quotes: QuoteRecord[];
};

export function currentUsageMonth(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function readAiUsage(): AiUsage {
  const month = currentUsageMonth();
  if (typeof window === "undefined") return { month, count: 0 };
  try {
    const raw = localStorage.getItem(AI_USAGE_KEY);
    if (!raw) return { month, count: 0 };
    const parsed = JSON.parse(raw) as Partial<AiUsage>;
    if (parsed.month !== month) return { month, count: 0 };
    const count = Number(parsed.count);
    return { month, count: Number.isFinite(count) && count > 0 ? count : 0 };
  } catch {
    return { month, count: 0 };
  }
}

export function writeAiUsage(usage: AiUsage) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(AI_USAGE_KEY, JSON.stringify(usage));
  } catch {
    // ignore quota
  }
}

export function incrementAiUsage(): AiUsage {
  const current = readAiUsage();
  const next = { month: current.month, count: current.count + 1 };
  writeAiUsage(next);
  return next;
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

type Intent =
  | "overdue"
  | "quotes"
  | "next"
  | "revenue"
  | "cash"
  | "work"
  | "clients"
  | "unknown";

export function detectIntent(question: string): Intent {
  const q = normalize(question);
  if (/overdue|unpaid|late invoice|en retard|retard|impay|relanc|remind/.test(q))
    return "overdue";
  if (/quote|devis|estimate/.test(q)) return "quotes";
  if (
    /next|priorit|to ?do|should i|focus|quoi faire|la suite|action|aujourd|today/.test(
      q
    )
  )
    return "next";
  if (/revenue|revenu|collect|encaiss|earn|gagn|income|paid|paye/.test(q))
    return "revenue";
  if (
    /cash|owed|outstanding|attente|doit|owe|argent|money|balance|solde|a encaisser/.test(
      q
    )
  )
    return "cash";
  if (/project|projet|work|deadline|echeance|travail|livrable|due/.test(q))
    return "work";
  if (/client|customer|lead|prospect/.test(q)) return "clients";
  return "unknown";
}

function daysLate(dueDate: string | null) {
  if (!dueDate) return 0;
  const due = new Date(`${dueDate}T12:00:00`).getTime();
  if (Number.isNaN(due)) return 0;
  return Math.max(0, Math.round((Date.now() - due) / 86_400_000));
}

function clientLabel(c: PanelClient) {
  const name = `${c.firstName} ${c.lastName}`.trim();
  return name || c.company || "Client";
}

export function selectToolsForQuestion(
  question: string,
  tools: Array<{ name: string; description?: string }>,
): Array<{ name: string; description?: string }> {
  const q = normalize(question);
  const scored = tools.map((tool) => {
    const hay = `${tool.name} ${tool.description || ""}`.toLowerCase();
    let score = 0;
    for (const token of q.split(/\s+/).filter((t) => t.length > 3)) {
      if (hay.includes(token)) score += 2;
    }
    if (/invoice|facture|overdue|cash|client|quote|devis/.test(q) && /invoice|client|quote|payment|cash/.test(hay)) {
      score += 3;
    }
    return { tool, score };
  });
  return scored
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((row) => row.tool);
}

/** Compact workspace summary for the product OpenAI call (Auto). */
export function buildWorkspaceContext(snap: WorkspaceSnapshot): string {
  const overdue = snap.invoices.filter((i) => i.status === "overdue");
  const open = snap.invoices.filter(
    (i) => i.status === "sent" || i.status === "overdue",
  );
  const activeClients = snap.clients.filter((c) => c.status === "active").length;
  const projects = snap.projects.filter(
    (p) =>
      p.status === "active" ||
      p.status === "waiting" ||
      p.status === "blocked" ||
      p.status === "upcoming",
  );
  const lines = [
    `clients=${snap.clients.length} (active=${activeClients})`,
    `invoices_open=${open.length} overdue=${overdue.length}`,
    `projects_active=${projects.length}`,
    `quotes=${snap.quotes.length}`,
  ];
  if (overdue[0]) {
    lines.push(
      `top_overdue=${overdue[0].clientName} ${overdue[0].amount}`,
    );
  }
  return lines.join("\n");
}

export function formatToolResult(name: string, content: unknown, lang: PanelLang): string {
  const label = lang === "fr" ? `Résultat LLM · ${name}` : `LLM result · ${name}`;
  let body: string;
  try {
    body =
      typeof content === "string"
        ? content
        : JSON.stringify(content, null, 2);
  } catch {
    body = String(content);
  }
  if (body.length > 4000) body = `${body.slice(0, 4000)}…`;
  return `${label}\n${body}`;
}

export function answerQuestion(
  question: string,
  snap: WorkspaceSnapshot,
  lang: PanelLang
): string {
  const t = (key: string, vars?: Record<string, string | number>) =>
    translate(lang, `intelligence.${key}`, vars);
  const locale = formatLocale(lang);
  const money = (n: number) => formatMoney(n, locale);

  const { clients, invoices, projects, quotes } = snap;
  const hasData =
    clients.length + invoices.length + projects.length + quotes.length > 0;
  if (!hasData) return t("ansEmpty");

  const overdue = invoices
    .filter((i) => i.status === "overdue")
    .sort((a, b) => b.amount - a.amount);
  const open = invoices.filter((i) => i.status === "sent" || i.status === "overdue");
  const outstanding = open.reduce((s, i) => s + i.amount, 0);
  const overdueTotal = overdue.reduce((s, i) => s + i.amount, 0);
  const drafts = invoices.filter((i) => i.status === "draft");
  const paid = invoices.filter((i) => i.status === "paid");
  const paidTotal = paid.reduce((s, i) => s + i.amount, 0);
  const pendingQuotes = quotes.filter((q) => q.status === "sent");
  const pendingQuotesTotal = pendingQuotes.reduce((s, q) => s + q.amount, 0);

  const overdueLines = overdue.slice(0, 3).map((i) =>
    t("ansOverdueLine", {
      client: i.clientName,
      number: i.number,
      amount: money(i.amount),
      days: daysLate(i.dueDate),
    })
  );

  switch (detectIntent(question)) {
    case "overdue": {
      if (!overdue.length) return t("ansOverdueNone");
      return [
        t("ansOverdue", { count: overdue.length, amount: money(overdueTotal) }),
        ...overdueLines,
        t("ansOverdueTip", { client: overdue[0]!.clientName }),
      ].join("\n");
    }
    case "cash": {
      if (!open.length) return t("ansCashNone");
      return [
        t("ansCash", {
          amount: money(outstanding),
          count: open.length,
          overdue: money(overdueTotal),
        }),
        ...(overdue.length ? overdueLines : []),
      ].join("\n");
    }
    case "revenue": {
      if (!paid.length) return t("ansRevenueNone");
      const ranked = [...clients].sort((a, b) => b.totalRevenue - a.totalRevenue);
      const top = ranked[0];
      return [
        t("ansRevenue", { amount: money(paidTotal), count: paid.length }),
        ...(top && top.totalRevenue > 0
          ? [
              t("ansRevenueTop", {
                client: clientLabel(top),
                amount: money(top.totalRevenue),
              }),
            ]
          : []),
      ].join("\n");
    }
    case "clients": {
      const active = clients.filter((c) => c.status === "active").length;
      const leads = clients.filter((c) => c.status === "lead").length;
      const withBalance = clients
        .filter((c) => c.outstanding > 0)
        .sort((a, b) => b.outstanding - a.outstanding)
        .slice(0, 3);
      return [
        t("ansClients", { total: clients.length, active, leads }),
        ...withBalance.map((c) =>
          t("ansClientBalance", {
            client: clientLabel(c),
            amount: money(c.outstanding),
          })
        ),
      ].join("\n");
    }
    case "work": {
      const live = projects
        .filter((p) => p.status !== "completed")
        .sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
      if (!live.length) return t("ansWorkNone");
      const today = new Date().toISOString().slice(0, 10);
      const late = live.filter((p) => p.dueDate && p.dueDate < today);
      return [
        t("ansWork", { count: live.length, late: late.length }),
        ...live.slice(0, 3).map((p) =>
          t("ansWorkLine", {
            title: p.title,
            client: p.clientName,
            due: p.dueDate
              ? new Date(`${p.dueDate}T12:00:00`).toLocaleDateString(locale, {
                  month: "short",
                  day: "numeric",
                })
              : t("noDeadline"),
          })
        ),
      ].join("\n");
    }
    case "quotes": {
      if (!quotes.length) return t("ansQuotesNone");
      if (!pendingQuotes.length) return t("ansQuotesClear", { count: quotes.length });
      return [
        t("ansQuotes", {
          count: pendingQuotes.length,
          amount: money(pendingQuotesTotal),
        }),
        ...pendingQuotes.slice(0, 3).map((q) =>
          t("ansQuoteLine", {
            client: q.clientName,
            number: q.number,
            amount: money(q.amount),
          })
        ),
      ].join("\n");
    }
    case "next": {
      if (overdue.length) {
        return t("ansNextOverdue", {
          client: overdue[0]!.clientName,
          number: overdue[0]!.number,
          amount: money(overdue[0]!.amount),
        });
      }
      if (drafts.length) {
        return t("ansNextDraft", {
          client: drafts[0]!.clientName,
          number: drafts[0]!.number,
          amount: money(drafts[0]!.amount),
        });
      }
      if (pendingQuotes.length) {
        return t("ansNextQuote", {
          client: pendingQuotes[0]!.clientName,
          number: pendingQuotes[0]!.number,
        });
      }
      return t("ansNextClear");
    }
    default:
      return t("ansFallback");
  }
}
