import type { InvoiceBranding } from "@/lib/panel/invoice-branding";
import { themeColors } from "@/lib/panel/invoice-branding";
import {
  computeInvoiceTotals,
  lineAmount,
  type InvoiceLayoutId,
  type InvoiceLineItem,
} from "@/lib/panel/invoice-model";
import type { InvoiceDocLabels } from "@/components/panel/invoice-document";

export type InvoicePdfDoc = {
  branding: InvoiceBranding;
  layout: InvoiceLayoutId;
  number: string;
  lines: InvoiceLineItem[];
  discountPercent: number;
  taxPercent: number;
  taxLabel: string;
  taxLines?: { label: string; percent: number }[];
  taxExemptNote?: string;
  lateFeeAmount?: number;
  lateFeeLabel?: string;
  currency: string;
  issuedLabel: string;
  dueLabel: string;
  poNumber: string;
  paymentTerms: string;
  clientName: string;
  clientEmail: string;
  clientCompany?: string;
  clientAddress?: string;
  advanceApplied?: number;
  labels: InvoiceDocLabels;
  locale: string;
  /** Free plan only — small Filary mark on the PDF. */
  poweredBy?: string | null;
};

function money(amount: number, currency: string, locale: string) {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildInvoiceHtml(doc: InvoicePdfDoc) {
  const c = themeColors(doc.branding);
  const totals = computeInvoiceTotals(
    doc.lines,
    doc.discountPercent,
    doc.taxPercent,
    {
      taxLines: doc.taxLines,
      lateFeeAmount: doc.lateFeeAmount,
    }
  );
  const advance = doc.advanceApplied || 0;
  const dueNow = Math.max(0, Math.round((totals.total - advance) * 100) / 100);
  const fmt = (n: number) => money(n, doc.currency, doc.locale);
  const initial = (doc.branding.businessName || "K").slice(0, 1).toUpperCase();
  const logo = doc.branding.logoDataUrl
    ? `<img src="${esc(doc.branding.logoDataUrl)}" alt="" style="width:56px;height:56px;object-fit:contain;border-radius:8px;background:${c.soft};" />`
    : `<div style="width:56px;height:56px;border-radius:8px;background:${c.accent};color:${c.bg};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;">${esc(initial)}</div>`;

  const rows = (doc.lines.length
    ? doc.lines
    : [{ id: "x", description: "—", qty: 0, rate: 0 }]
  )
    .map(
      (line) => `<tr>
      <td style="padding:12px 0;border-bottom:1px solid ${c.line};font-weight:600;">${esc(line.description || "—")}</td>
      <td style="padding:12px 0;border-bottom:1px solid ${c.line};text-align:right;color:${c.muted};">${esc(String(line.qty || 0))}</td>
      <td style="padding:12px 0;border-bottom:1px solid ${c.line};text-align:right;color:${c.muted};">${esc(fmt(line.rate || 0))}</td>
      <td style="padding:12px 0;border-bottom:1px solid ${c.line};text-align:right;font-weight:600;">${esc(fmt(lineAmount(line)))}</td>
    </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${esc(doc.number)}</title>
<style>
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    color: ${c.text};
    background: ${c.bg};
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .sheet { width: 100%; max-width: 720px; margin: 0 auto; }
  .muted { color: ${c.muted}; }
  .row { display: flex; justify-content: space-between; gap: 24px; }
  table { width: 100%; border-collapse: collapse; margin-top: 28px; }
  th {
    text-align: left; font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase;
    color: ${c.muted}; font-weight: 500; padding: 0 0 10px; border-bottom: 1px solid ${c.line};
  }
  th.r, td.r { text-align: right; }
  .totals { margin-top: 20px; margin-left: auto; width: 260px; font-size: 13px; }
  .totals .line { display: flex; justify-content: space-between; gap: 20px; margin: 6px 0; }
  .total { display: flex; justify-content: space-between; align-items: baseline;
    border-top: 1px solid ${c.line}; padding-top: 10px; margin-top: 8px; }
  .total strong { font-size: 24px; letter-spacing: -0.03em; color: ${c.accent}; }
</style>
</head>
<body>
  <div class="sheet">
    <div class="row" style="align-items:flex-start;">
      <div style="flex:1;">
        <div style="font-size:22px;font-weight:700;letter-spacing:-0.03em;">${esc(doc.branding.businessName)}</div>
        <div class="muted" style="margin-top:10px;font-size:12px;line-height:1.5;">
          ${doc.branding.address ? `${esc(doc.branding.address)}<br/>` : ""}
          ${doc.branding.fromEmail ? `${esc(doc.branding.fromEmail)}<br/>` : ""}
          ${doc.branding.phone ? `${esc(doc.branding.phone)}<br/>` : ""}
          ${doc.branding.website ? `${esc(doc.branding.website)}<br/>` : ""}
          ${doc.branding.taxId ? `${esc(doc.labels.taxId)}: ${esc(doc.branding.taxId)}` : ""}
        </div>
      </div>
      <div style="text-align:right;">
        <div style="display:flex;justify-content:flex-end;">${logo}</div>
        <div class="muted" style="margin-top:10px;font-size:10px;letter-spacing:0.14em;text-transform:uppercase;">${esc(doc.labels.invoice)}</div>
        <div style="font-size:22px;font-weight:700;letter-spacing:-0.03em;">${esc(doc.number)}</div>
      </div>
    </div>

    <div style="height:1px;background:${c.line};margin:22px 0;"></div>

    <div class="row">
      <div style="flex:1;">
        <div class="muted" style="font-size:10px;letter-spacing:0.08em;text-transform:uppercase;">${esc(doc.labels.billTo)}</div>
        <div style="margin-top:6px;font-weight:700;">${esc(doc.clientCompany || doc.clientName || "—")}</div>
        <div class="muted" style="margin-top:4px;font-size:12px;line-height:1.5;">
          ${doc.clientEmail ? `${esc(doc.clientEmail)}<br/>` : ""}
          ${doc.clientAddress ? esc(doc.clientAddress) : ""}
        </div>
      </div>
      <div style="text-align:right;font-size:12px;line-height:1.7;">
        <div><span class="muted">${esc(doc.labels.date)}:</span> <strong>${esc(doc.issuedLabel || "—")}</strong></div>
        <div><span class="muted">${esc(doc.labels.dueDate)}:</span> <strong>${esc(doc.dueLabel || "—")}</strong></div>
        ${doc.poNumber ? `<div><span class="muted">${esc(doc.labels.poNumber)}:</span> <strong>${esc(doc.poNumber)}</strong></div>` : ""}
        <div><span class="muted">${esc(doc.labels.paymentTerms)}:</span> <strong>${esc(doc.paymentTerms || "—")}</strong></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>${esc(doc.labels.description)}</th>
          <th class="r">${esc(doc.labels.qty)}</th>
          <th class="r">${esc(doc.labels.rate)}</th>
          <th class="r">${esc(doc.labels.amount)}</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="totals">
      <div class="line"><span class="muted">${esc(doc.labels.subtotal)}</span><span>${esc(fmt(totals.subtotal))}</span></div>
      ${
        doc.discountPercent > 0
          ? `<div class="line"><span style="color:${c.danger}">${esc(doc.labels.discount)} (${esc(String(doc.discountPercent))}%)</span><span style="color:${c.danger}">-${esc(fmt(totals.discountAmount))}</span></div>
             <div class="line"><span class="muted">${esc(doc.labels.preTax)}</span><span>${esc(fmt(totals.preTax))}</span></div>`
          : ""
      }
      ${
        (totals.taxLines.length
          ? totals.taxLines
          : doc.taxPercent > 0
            ? [
                {
                  label: doc.taxLabel,
                  percent: doc.taxPercent,
                  amount: totals.taxAmount,
                },
              ]
            : []
        )
          .map(
            (row) =>
              `<div class="line"><span class="muted">${esc(row.label)} (${esc(String(row.percent))}%)</span><span>${esc(fmt(row.amount))}</span></div>`
          )
          .join("")
      }
      ${
        doc.taxExemptNote
          ? `<div class="line"><span class="muted" style="font-size:10px;">${esc(doc.taxExemptNote)}</span><span></span></div>`
          : ""
      }
      ${
        totals.lateFeeAmount > 0
          ? `<div class="line"><span style="color:${c.danger}">${esc(doc.lateFeeLabel || "Late fee")}</span><span style="color:${c.danger}">${esc(fmt(totals.lateFeeAmount))}</span></div>`
          : ""
      }
      ${
        advance > 0
          ? `<div class="line"><span style="color:${c.danger}">${esc(doc.labels.advance)}</span><span style="color:${c.danger}">-${esc(fmt(advance))}</span></div>`
          : ""
      }
      <div class="total"><span style="font-weight:700;">${esc(doc.labels.total)}</span><strong>${esc(fmt(advance > 0 ? dueNow : totals.total))}</strong></div>
    </div>

    <div style="margin-top:48px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;font-size:11px;">
      <div class="muted">${doc.poweredBy ? esc(doc.poweredBy) : ""}</div>
      <div class="muted">${esc(doc.labels.page)}</div>
    </div>
  </div>
</body>
</html>`;
}

function invoiceFileName(doc: InvoicePdfDoc, lang: "en" | "fr" = "en") {
  const safe = (doc.number || "invoice").replace(/[^\w.-]+/g, "-");
  return lang === "fr" ? `Facture-${safe}.pdf` : `Invoice-${safe}.pdf`;
}

/**
 * Open a printable invoice preview. Avoid `noopener` — it returns a
 * disconnected window and leaves about:blank tabs with no content.
 */
export function openInvoicePdfPrint(doc: InvoicePdfDoc) {
  const html = buildInvoiceHtml(doc);
  const win = window.open("", "_blank", "width=860,height=1100");
  if (!win) {
    // Popup blocked — fall back to Blob download of the HTML print sheet.
    return downloadInvoicePrintHtml(doc);
  }
  try {
    win.document.open();
    win.document.write(html);
    win.document.close();
  } catch {
    win.close();
    return downloadInvoicePrintHtml(doc);
  }
  setTimeout(() => {
    try {
      win.focus();
      win.print();
    } catch {
      // ignore
    }
  }, 400);
  return true;
}

/** Download print-ready HTML named like a PDF (user can Save as PDF from print). */
export function downloadInvoicePrintHtml(
  doc: InvoicePdfDoc,
  lang: "en" | "fr" = "en"
) {
  const html = buildInvoiceHtml(doc);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = invoiceFileName(doc, lang).replace(/\.pdf$/i, ".html");
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2_000);
  return true;
}

/**
 * Download a real PDF via `/api/invoices/pdf` (application/pdf attachment).
 * Falls back to print HTML if the API is unreachable.
 */
export async function downloadInvoicePdf(
  doc: InvoicePdfDoc,
  lang: "en" | "fr" = "en"
): Promise<boolean> {
  if (typeof document === "undefined") return false;
  try {
    const res = await fetch("/api/invoices/pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        number: doc.number,
        businessName: doc.branding.businessName,
        fromEmail: doc.branding.fromEmail,
        clientName: doc.clientName,
        clientEmail: doc.clientEmail,
        clientCompany: doc.clientCompany,
        lines: doc.lines,
        discountPercent: doc.discountPercent,
        taxPercent: doc.taxPercent,
        taxLines: doc.taxLines,
        currency: doc.currency,
        locale: doc.locale,
        issuedLabel: doc.issuedLabel,
        dueLabel: doc.dueLabel,
        poNumber: doc.poNumber,
        paymentTerms: doc.paymentTerms,
        advanceApplied: doc.advanceApplied,
        lateFeeAmount: doc.lateFeeAmount,
        lang,
      }),
    });
    if (!res.ok) throw new Error(`pdf_${res.status}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = invoiceFileName(doc, lang);
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2_000);
    return true;
  } catch {
    try {
      return downloadInvoicePrintHtml(doc, lang);
    } catch {
      return false;
    }
  }
}

export function buildInvoiceMailto(opts: {
  to: string;
  fromEmail: string;
  businessName: string;
  invoiceNumber: string;
  title: string;
  amountLabel: string;
  lang: "en" | "fr";
  payUrl?: string;
  dueLabel?: string;
}) {
  const subject =
    opts.lang === "fr"
      ? `Facture ${opts.invoiceNumber} · ${opts.businessName}`
      : `Invoice ${opts.invoiceNumber} · ${opts.businessName}`;

  const body =
    opts.lang === "fr"
      ? [
          `Bonjour,`,
          ``,
          `Voici la facture ${opts.invoiceNumber} (${opts.title}) pour ${opts.amountLabel}.`,
          ...(opts.dueLabel ? [`Échéance : ${opts.dueLabel}.`, ``] : [``]),
          ...(opts.payUrl ? [`Payer en ligne : ${opts.payUrl}`, ``] : []),
          `Le PDF s'est ouvert — choisissez « Enregistrer au format PDF », puis joignez-le à ce message.`,
          ``,
          `${opts.businessName}`,
          opts.fromEmail,
        ].join("\n")
      : [
          `Hi,`,
          ``,
          `Here is invoice ${opts.invoiceNumber} (${opts.title}) for ${opts.amountLabel}.`,
          ...(opts.dueLabel ? [`Due: ${opts.dueLabel}.`, ``] : [``]),
          ...(opts.payUrl ? [`Pay online: ${opts.payUrl}`, ``] : []),
          `The PDF opened — choose Save as PDF, then attach it to this message.`,
          ``,
          `${opts.businessName}`,
          opts.fromEmail,
        ].join("\n");

  // encodeURIComponent on the whole address; URLSearchParams encodes subject/body.
  const params = new URLSearchParams({ subject, body });
  return `mailto:${encodeURIComponent(opts.to.trim())}?${params.toString()}`;
}
