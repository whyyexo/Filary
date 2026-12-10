import assert from "node:assert/strict";
import { test } from "node:test";

import { applicationFeeCents, feeBpsForPlan } from "../lib/stripe/fees";

test("client payments keep 2% on free and 1% on plus", () => {
  assert.equal(feeBpsForPlan("free"), 200);
  assert.equal(feeBpsForPlan("plus"), 100);
  assert.equal(applicationFeeCents(100_000, 200), 2_000);
  assert.equal(applicationFeeCents(100_000, 100), 1_000);
  assert.equal(applicationFeeCents(1, 200), 0);
});

test("plus checkout rejects a missing session and a foreign origin", async () => {
  const checkout = (await import("../app/api/billing/checkout/route")).POST;
  const missing = await checkout(new Request("http://localhost/api/billing/checkout", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "http://localhost" },
    body: JSON.stringify({ billing: "monthly" }),
  }));
  assert.equal(missing.status, 401);
  assert.equal((await missing.json()).error, "unauthorized");

  const foreign = await checkout(new Request("http://localhost/api/billing/checkout", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://evil.example",
      "sec-fetch-site": "cross-site",
    },
    body: JSON.stringify({ billing: "annual" }),
  }));
  assert.equal(foreign.status, 403);
});

test("stripe webhook rejects a missing or forged signature", async () => {
  process.env.STRIPE_SECRET_KEY = "sk_test_billing_placeholder";
  process.env.STRIPE_WEBHOOK_SECRET = `whsec_${Buffer.from("filary-webhook-secret-32b!!!!").toString("base64")}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-test";
  process.env.NEXT_PUBLIC_SUPABASE_URL ||= "https://supabase.example.test";
  const webhook = (await import("../app/api/stripe/webhook/route")).POST;
  const missing = await webhook(new Request("http://localhost/api/stripe/webhook", { method: "POST", body: "{}" }));
  assert.equal(missing.status, 400);
  const forged = await webhook(new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": "t=1,v1=deadbeef" },
    body: JSON.stringify({ id: "evt_test", type: "account.updated" }),
  }));
  assert.equal(forged.status, 400);
  assert.equal((await forged.json()).error, "invalid_signature");
});
