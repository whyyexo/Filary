import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { PayOutcome } from "@/components/pay/pay-outcome";
import { formatLocale } from "@/lib/panel/i18n";
import { createInvoiceCheckout, loadPublicInvoice, stripeClient } from "@/lib/stripe/billing";
import { payOriginFromHeaders } from "@/lib/stripe/pay-origin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string; canceled?: string }>;
};

export default async function PayInvoicePage({ params, searchParams }: Props) {
  const { id } = await params;
  const query = await searchParams;
  const returnedPaid = query.paid === "1";
  const canceled = query.canceled === "1";

  const invoice = await loadPublicInvoice(id);
  if (!invoice) {
    return <PayOutcome kind="missing" />;
  }

  const amountLabel = new Intl.NumberFormat(formatLocale("en"), {
    style: "currency",
    currency: invoice.currency || "CAD",
  }).format(invoice.amountCents / 100);
  const heading = invoice.number || invoice.title || undefined;
  const showPoweredBy = invoice.plan !== "plus";

  if (invoice.status === "paid" || returnedPaid) {
    return (
      <PayOutcome
        kind="paid"
        businessName={invoice.businessName}
        title={heading}
        amountLabel={amountLabel}
        showPoweredBy={showPoweredBy}
      />
    );
  }

  if (canceled) {
    return (
      <PayOutcome
        kind="canceled"
        businessName={invoice.businessName}
        title={heading}
        amountLabel={amountLabel}
        retryHref={`/pay/${id}`}
        showPoweredBy={showPoweredBy}
      />
    );
  }

  if (invoice.status === "unavailable") {
    return (
      <PayOutcome
        kind="unavailable"
        businessName={invoice.businessName}
        title={heading}
        amountLabel={amountLabel}
        showPoweredBy={showPoweredBy}
      />
    );
  }

  const stripe = stripeClient();
  if (!stripe) {
    return (
      <PayOutcome
        kind="error"
        businessName={invoice.businessName}
        amountLabel={amountLabel}
        showPoweredBy={showPoweredBy}
      />
    );
  }

  let checkoutUrl: string | null = null;
  try {
    const headerStore = await headers();
    checkoutUrl = await createInvoiceCheckout(stripe, id, payOriginFromHeaders(headerStore));
  } catch (error) {
    console.error("[pay] checkout failed", error instanceof Error ? error.message : "unknown");
  }
  if (!checkoutUrl) {
    return (
      <PayOutcome
        kind="error"
        businessName={invoice.businessName}
        amountLabel={amountLabel}
        showPoweredBy={showPoweredBy}
      />
    );
  }
  redirect(checkoutUrl);
}
