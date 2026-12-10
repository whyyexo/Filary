"use client";

import type { InvoiceBranding } from "@/lib/panel/invoice-branding";
import { themeColors } from "@/lib/panel/invoice-branding";
import {
  computeInvoiceTotals,
  lineAmount,
  type InvoiceLayoutId,
  type InvoiceLineItem,
} from "@/lib/panel/invoice-model";
import { cn } from "@/lib/utils";

export type InvoiceDocLabels = {
  invoice: string;
  billTo: string;
  date: string;
  dueDate: string;
  poNumber: string;
  paymentTerms: string;
  description: string;
  qty: string;
  rate: string;
  amount: string;
  subtotal: string;
  discount: string;
  preTax: string;
  tax: string;
  total: string;
  taxId: string;
  page: string;
  advance: string;
};

export type InvoiceDocumentProps = {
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
  formatMoney: (n: number) => string;
  /** Free plan only — small Filary mark under the page line. */
  poweredBy?: string | null;
  className?: string;
};

export function InvoiceDocumentPreview(props: InvoiceDocumentProps) {
  const c = themeColors(props.branding);
  const totals = computeInvoiceTotals(
    props.lines,
    props.discountPercent,
    props.taxPercent,
    {
      taxLines: props.taxLines,
      lateFeeAmount: props.lateFeeAmount,
    }
  );
  const advance = props.advanceApplied || 0;
  const dueNow = Math.max(0, Math.round((totals.total - advance) * 100) / 100);
  const initial = (props.branding.businessName || "K").slice(0, 1).toUpperCase();
  const isBold = props.layout === "bold";
  const isModern = props.layout === "modern";
  const isMinimal = props.layout === "minimal";

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[12px] border shadow-[0_12px_40px_rgba(0,0,0,0.08)]",
        props.className
      )}
      style={{
        background: c.bg,
        color: c.text,
        borderColor: c.line,
      }}
    >
      <div
        className={cn(
          "aspect-[210/297] overflow-hidden p-5 sm:p-6",
          isMinimal && "p-6 sm:p-7"
        )}
      >
        {/* Header */}
        <div
          className={cn(
            "flex items-start justify-between gap-4",
            isModern && "rounded-[10px] p-3",
            isBold && "border-b-2 pb-4"
          )}
          style={
            isModern
              ? { background: c.soft }
              : isBold
                ? { borderColor: c.accent }
                : undefined
          }
        >
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "font-kraftig tracking-[-0.03em]",
                isBold ? "text-[20px]" : "text-[17px]"
              )}
              style={{ color: isBold ? c.accent : c.text }}
            >
              {props.branding.businessName}
            </p>
            <p className="mt-1.5 text-[10px] leading-[1.45]" style={{ color: c.muted }}>
              {props.branding.address ? (
                <>
                  {props.branding.address}
                  <br />
                </>
              ) : null}
              {props.branding.fromEmail ? (
                <>
                  {props.branding.fromEmail}
                  <br />
                </>
              ) : null}
              {props.branding.phone ? (
                <>
                  {props.branding.phone}
                  <br />
                </>
              ) : null}
              {props.branding.website ? (
                <>
                  {props.branding.website}
                  <br />
                </>
              ) : null}
              {props.branding.taxId
                ? `${props.labels.taxId}: ${props.branding.taxId}`
                : null}
            </p>
          </div>
          <div className="shrink-0 text-right">
            {props.branding.logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={props.branding.logoDataUrl}
                alt=""
                className="ml-auto mb-2 h-12 w-12 rounded-[8px] object-contain"
                style={{ background: c.soft }}
              />
            ) : (
              <div
                className="ml-auto mb-2 flex h-12 w-12 items-center justify-center rounded-[8px] text-[14px] font-kraftig"
                style={{ background: c.accent, color: c.bg }}
              >
                {initial}
              </div>
            )}
            <p
              className="text-[9px] tracking-[0.14em] uppercase"
              style={{ color: c.muted }}
            >
              {props.labels.invoice}
            </p>
            <p className="mt-0.5 font-kraftig text-[18px] tracking-[-0.03em]">
              {props.number}
            </p>
          </div>
        </div>

        <div className="my-4 h-px w-full" style={{ background: c.line }} />

        {/* Bill to + meta */}
        <div className="grid grid-cols-2 gap-4">
          <div className="min-w-0">
            <p
              className="text-[9px] tracking-[0.08em] uppercase"
              style={{ color: c.muted }}
            >
              {props.labels.billTo}
            </p>
            <p className="mt-1 truncate text-[12px] font-kraftig">
              {props.clientCompany || props.clientName || "—"}
            </p>
            <p className="mt-0.5 text-[10px] leading-[1.45]" style={{ color: c.muted }}>
              {props.clientCompany && props.clientName !== props.clientCompany ? (
                <>
                  {props.clientName}
                  <br />
                </>
              ) : null}
              {props.clientEmail ? (
                <>
                  {props.clientEmail}
                  <br />
                </>
              ) : null}
              {props.clientAddress || null}
            </p>
          </div>
          <div className="space-y-1 text-right text-[10px]">
            <MetaRow label={props.labels.date} value={props.issuedLabel || "—"} muted={c.muted} />
            <MetaRow label={props.labels.dueDate} value={props.dueLabel || "—"} muted={c.muted} />
            {props.poNumber ? (
              <MetaRow label={props.labels.poNumber} value={props.poNumber} muted={c.muted} />
            ) : null}
            <MetaRow
              label={props.labels.paymentTerms}
              value={props.paymentTerms || "—"}
              muted={c.muted}
            />
          </div>
        </div>

        {/* Lines */}
        <div className="mt-5">
          <div
            className="grid grid-cols-[1fr_36px_56px_64px] gap-2 border-b pb-2 text-[9px] tracking-[0.06em] uppercase"
            style={{ borderColor: c.line, color: c.muted }}
          >
            <span>{props.labels.description}</span>
            <span className="text-right">{props.labels.qty}</span>
            <span className="text-right">{props.labels.rate}</span>
            <span className="text-right">{props.labels.amount}</span>
          </div>
          {(props.lines.length ? props.lines : [{ id: "empty", description: "—", qty: 0, rate: 0 }]).map(
            (line) => (
              <div
                key={line.id}
                className="grid grid-cols-[1fr_36px_56px_64px] gap-2 border-b py-2.5 text-[11px]"
                style={{ borderColor: c.line }}
              >
                <span className="truncate font-kraftig">
                  {line.description || "—"}
                </span>
                <span className="text-right tabular-nums" style={{ color: c.muted }}>
                  {line.qty || 0}
                </span>
                <span className="text-right tabular-nums" style={{ color: c.muted }}>
                  {props.formatMoney(line.rate || 0)}
                </span>
                <span className="text-right font-kraftig tabular-nums">
                  {props.formatMoney(lineAmount(line))}
                </span>
              </div>
            )
          )}
        </div>

        {/* Totals */}
        <div className="mt-4 ml-auto w-[200px] space-y-1.5 text-[11px]">
          <TotalRow
            label={props.labels.subtotal}
            value={props.formatMoney(totals.subtotal)}
            muted={c.muted}
          />
          {props.discountPercent > 0 ? (
            <TotalRow
              label={`${props.labels.discount} (${props.discountPercent}%)`}
              value={`-${props.formatMoney(totals.discountAmount)}`}
              muted={c.danger}
              danger
            />
          ) : null}
          {props.discountPercent > 0 ? (
            <TotalRow
              label={props.labels.preTax}
              value={props.formatMoney(totals.preTax)}
              muted={c.muted}
            />
          ) : null}
          {(totals.taxLines.length
            ? totals.taxLines
            : props.taxPercent > 0
              ? [
                  {
                    label: props.taxLabel || props.labels.tax,
                    percent: props.taxPercent,
                    amount: totals.taxAmount,
                  },
                ]
              : []
          ).map((row) => (
            <TotalRow
              key={`${row.label}-${row.percent}`}
              label={`${row.label} (${row.percent}%)`}
              value={props.formatMoney(row.amount)}
              muted={c.muted}
            />
          ))}
          {props.taxExemptNote ? (
            <p className="text-[10px] leading-4" style={{ color: c.muted }}>
              {props.taxExemptNote}
            </p>
          ) : null}
          {totals.lateFeeAmount > 0 ? (
            <TotalRow
              label={props.lateFeeLabel || "Late fee"}
              value={props.formatMoney(totals.lateFeeAmount)}
              muted={c.danger}
              danger
            />
          ) : null}
          {advance > 0 ? (
            <TotalRow
              label={props.labels.advance}
              value={`-${props.formatMoney(advance)}`}
              muted={c.danger}
              danger
            />
          ) : null}
          <div
            className="flex items-baseline justify-between border-t pt-2"
            style={{ borderColor: c.line }}
          >
            <span className="font-kraftig text-[12px]">{props.labels.total}</span>
            <span
              className="font-kraftig text-[18px] tracking-[-0.03em] tabular-nums"
              style={{ color: c.accent }}
            >
              {props.formatMoney(advance > 0 ? dueNow : totals.total)}
            </span>
          </div>
        </div>

        <div className="mt-6 flex items-end justify-between gap-3">
          {props.poweredBy ? (
            <p className="text-[9px] tracking-[0.02em]" style={{ color: c.muted }}>
              {props.poweredBy}
            </p>
          ) : (
            <span />
          )}
          <p className="text-right text-[9px]" style={{ color: c.muted }}>
            {props.labels.page}
          </p>
        </div>
      </div>
    </div>
  );
}

function MetaRow({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted: string;
}) {
  return (
    <div className="flex justify-end gap-3">
      <span style={{ color: muted }}>{label}:</span>
      <span className="min-w-[88px] font-kraftig">{value}</span>
    </div>
  );
}

function TotalRow({
  label,
  value,
  muted,
  danger,
}: {
  label: string;
  value: string;
  muted: string;
  danger?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <span style={{ color: muted }}>{label}</span>
      <span
        className="tabular-nums"
        style={{ color: danger ? muted : undefined }}
      >
        {value}
      </span>
    </div>
  );
}
