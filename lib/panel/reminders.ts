import { formatMoney } from "@/lib/panel/format";
import { formatLocale, translate, type PanelLang } from "@/lib/panel/i18n";
import type { InvoiceRecord } from "@/lib/panel/money-list";
import { patchDemoInvoice } from "@/lib/panel/mutations/demo-store";

export function buildReminderMailto(opts: {
  invoice: InvoiceRecord;
  lang: PanelLang;
  to?: string;
}) {
  const { invoice, lang } = opts;
  const locale = formatLocale(lang);
  const vars = {
    number: invoice.number,
    title: invoice.title,
    name: invoice.clientName,
    amount: formatMoney(invoice.amount, locale, invoice.currency || "CAD"),
    due: invoice.dueDate
      ? new Date(`${invoice.dueDate}T12:00:00`).toLocaleDateString(locale, {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      : "—",
    business: invoice.branding?.businessName || "Filary",
  };
  const subject = translate(lang, "home.remindSubject", vars);
  const body = translate(lang, "home.remindBody", vars);
  const to = (opts.to ?? invoice.clientEmail ?? "").trim();
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Demo only: records a "reminder" event on the invoice history. */
export function logDemoReminder(invoice: InvoiceRecord, lang: PanelLang) {
  const now = new Date().toISOString();
  patchDemoInvoice(invoice.id, {
    history: [
      {
        id: `h_rem_${Date.now().toString(36)}`,
        at: now,
        kind: "reminder",
        title: translate(lang, "home.remindLogged"),
        detail: invoice.clientEmail,
      },
      ...(invoice.history || []),
    ],
  });
}
