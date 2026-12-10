import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { DemoChargePay } from "@/components/pay/demo-charge-pay";
import { PayOutcome } from "@/components/pay/pay-outcome";
import { formatLocale } from "@/lib/panel/i18n";
import { createChargeCheckout, loadPublicCharge, stripeClient } from "@/lib/stripe/billing";
import { payOriginFromHeaders } from "@/lib/stripe/pay-origin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string; canceled?: string }>;
};

export default async function PayChargePage({ params, searchParams }: Props) {
  const { id } = await params;
  const query = await searchParams;
  const returnedPaid = query.paid === "1";
  const canceled = query.canceled === "1";

  // Demo payment links live in the browser localStorage — handle client-side.
  if (id.startsWith("demo_c_")) {
    return <DemoChargePay id={id} />;
  }

  const charge = await loadPublicCharge(id);
  if (!charge) {
    return <PayOutcome kind="missing-charge" />;
  }

  const amountLabel = new Intl.NumberFormat(formatLocale("en"), {
    style: "currency",
    currency: charge.currency || "CAD",
  }).format(charge.amountCents / 100);
  const showPoweredBy = charge.plan !== "plus";

  if (charge.status === "paid" || returnedPaid) {
    return (
      <PayOutcome
        kind="paid"
        businessName={charge.businessName}
        title={charge.title || undefined}
        amountLabel={amountLabel}
        showPoweredBy={showPoweredBy}
      />
    );
  }

  if (canceled) {
    return (
      <PayOutcome
        kind="canceled"
        businessName={charge.businessName}
        title={charge.title || undefined}
        amountLabel={amountLabel}
        retryHref={`/pay/c/${id}`}
        showPoweredBy={showPoweredBy}
      />
    );
  }

  if (charge.status === "unavailable") {
    return (
      <PayOutcome
        kind="unavailable"
        businessName={charge.businessName}
        title={charge.title || undefined}
        amountLabel={amountLabel}
        blocker={charge.blocker}
        showPoweredBy={showPoweredBy}
      />
    );
  }

  const stripe = stripeClient();
  if (!stripe) {
    return (
      <PayOutcome
        kind="error"
        businessName={charge.businessName}
        amountLabel={amountLabel}
        showPoweredBy={showPoweredBy}
      />
    );
  }

  let checkoutUrl: string | null = null;
  try {
    const headerStore = await headers();
    checkoutUrl = await createChargeCheckout(stripe, id, payOriginFromHeaders(headerStore));
  } catch (error) {
    console.error("[pay-charge] checkout failed", error instanceof Error ? error.message : "unknown");
  }
  if (!checkoutUrl) {
    return (
      <PayOutcome
        kind="error"
        businessName={charge.businessName}
        amountLabel={amountLabel}
        showPoweredBy={showPoweredBy}
      />
    );
  }
  redirect(checkoutUrl);
}
