import { translate, type PanelLang } from "@/lib/panel/i18n";
import {
  formatMoney as formatMoneyShared,
  formatMoneyFromCents,
} from "@/lib/panel/money";

export { formatMoneyFromCents };

function defaultMoneyLocale(): string {
  if (typeof document !== "undefined") {
    const html = document.documentElement.lang?.toLowerCase() || "";
    if (html.startsWith("fr")) return "fr-CA";
  }
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem("kivo_panel_lang");
      if (raw === "fr") return "fr-CA";
      if (raw === "en") return "en-CA";
    } catch {
      /* ignore */
    }
  }
  return "en-CA";
}

/** Legacy signature: major units, CAD. Prefer formatMoneyFromCents for new code. */
export function formatMoney(
  amount: number,
  locale?: string,
  currency = "CAD"
): string {
  return formatMoneyShared(
    amount,
    currency,
    locale || defaultMoneyLocale(),
    "major"
  );
}

export function formatPercent(value: number): string {
  const abs = Math.abs(value);
  const rounded = abs >= 10 ? Math.round(abs) : Math.round(abs * 10) / 10;
  return `${rounded}%`;
}

export function computeChange(current: number, previous: number): number {
  if (previous === 0 && current === 0) return 0;
  if (previous === 0) return 100;
  return ((current - previous) / previous) * 100;
}

export function formatDueDate(
  dueDate: string | null,
  lang?: PanelLang
): string {
  const locale = lang === "fr" ? "fr-CA" : "en-CA";
  if (!dueDate) {
    return lang ? translate(lang, "common.noDeadline") : "No deadline";
  }
  const due = new Date(`${dueDate}T12:00:00`);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const diff = Math.round((due.getTime() - today.getTime()) / 86_400_000);
  if (diff < 0) {
    return lang ? translate(lang, "common.overdue") : "Overdue";
  }
  if (diff === 0) {
    return lang ? translate(lang, "common.today") : "Today";
  }
  if (diff === 1) {
    return lang ? translate(lang, "common.tomorrow") : "Tomorrow";
  }
  const dateStr = due.toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
  });
  return lang
    ? `${translate(lang, "common.due")} ${dateStr}`
    : `Due ${dateStr}`;
}

export function greetingForNow(now = new Date(), lang?: PanelLang): string {
  const hour = now.getHours();
  if (lang) {
    if (hour < 12) return translate(lang, "greeting.morning");
    if (hour < 18) return translate(lang, "greeting.afternoon");
    return translate(lang, "greeting.evening");
  }
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
