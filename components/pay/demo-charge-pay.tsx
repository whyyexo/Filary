"use client";

import { useEffect, useState } from "react";

import { PayOutcome } from "@/components/pay/pay-outcome";
import { formatLocale } from "@/lib/panel/i18n";
import {
  markDemoPaymentChargePaid,
  readDemoPaymentCharges,
} from "@/lib/panel/mutations/demo-store";

export function DemoChargePay({ id }: { id: string }) {
  const [state, setState] = useState<
    "loading" | "missing" | "ready" | "paid"
  >("loading");
  const [meta, setMeta] = useState<{
    businessName: string;
    title: string;
    amountLabel: string;
  } | null>(null);

  useEffect(() => {
    const charge = readDemoPaymentCharges().find((c) => c.id === id);
    if (!charge) {
      setState("missing");
      return;
    }
    const amountLabel = new Intl.NumberFormat(formatLocale("en"), {
      style: "currency",
      currency: charge.currency || "CAD",
    }).format(charge.amountCents / 100);
    setMeta({
      businessName: charge.businessName,
      title: charge.title,
      amountLabel,
    });
    setState(charge.status === "paid" ? "paid" : "ready");
  }, [id]);

  if (state === "loading") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-neutral-500">
        …
      </div>
    );
  }
  if (state === "missing" || !meta) {
    return <PayOutcome kind="missing-charge" />;
  }
  if (state === "paid") {
    return (
      <PayOutcome
        kind="paid"
        businessName={meta.businessName}
        title={meta.title}
        amountLabel={meta.amountLabel}
        showPoweredBy
      />
    );
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-6 px-6 py-16">
      <div>
        <p className="text-[13px] text-neutral-500">{meta.businessName}</p>
        <h1 className="mt-1 text-[28px] font-semibold tracking-tight">
          {meta.amountLabel}
        </h1>
        <p className="mt-2 text-[15px] text-neutral-600">{meta.title}</p>
      </div>
      <button
        type="button"
        className="rounded-full bg-black px-5 py-3 text-[14px] font-medium text-white"
        onClick={() => {
          markDemoPaymentChargePaid(id);
          setState("paid");
        }}
      >
        Pay now
      </button>
      <p className="text-[12px] text-neutral-400">
        Test checkout — no real card charge.
      </p>
    </div>
  );
}
