import assert from "node:assert/strict";
import { test } from "node:test";
import { getVerifiedAppRole, setVerifiedAppRole } from "./admin/access";
import { readSession, saveSession } from "./auth/session";
import { buildInvoiceHtml, type InvoicePdfDoc } from "./panel/invoice-pdf";
import { DEFAULT_INVOICE_BRANDING, themeColors } from "./panel/invoice-branding";

test("forged session metadata cannot promote a user to admin", () => {
  const meta = encodeURIComponent(JSON.stringify({ email: "security@getfilary.com", appRole: "admin" }));
  Object.defineProperty(globalThis, "document", { configurable: true, value: { cookie: `kivo_access_token=forged; kivo_session=${meta}` } });
  try {
    assert.equal(readSession()?.appRole, "user");
    setVerifiedAppRole("verified-token", "admin");
    assert.equal(getVerifiedAppRole("verified-token"), "admin");
    assert.equal(readSession()?.appRole, "user");
    setVerifiedAppRole("", "user");
    assert.equal(getVerifiedAppRole("verified-token"), "user");
  } finally {
    Reflect.deleteProperty(globalThis, "document");
  }
});

test("malformed session cookies cannot crash the client", () => {
  for (const cookie of ["kivo_access_token=%E0%A4%A", "kivo_access_token=test; kivo_session=null", "kivo_access_token=test; kivo_session=%E0%A4%A"]) {
    Object.defineProperty(globalThis, "document", { configurable: true, value: { cookie } });
    try { assert.doesNotThrow(() => readSession()); }
    finally { Reflect.deleteProperty(globalThis, "document"); }
  }
});

test("switching session without a refresh token clears the previous account's token", () => {
  const writes: string[] = [];
  Object.defineProperty(globalThis, "document", { configurable: true, value: { set cookie(value: string) { writes.push(value); } } });
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location: { protocol: "https:" }, dispatchEvent() {} } });
  try {
    saveSession({ accessToken: "demo_guest" });
    assert.ok(writes.some(value => value.startsWith("kivo_refresh_token=;") && value.includes("Max-Age=0")));
  } finally { Reflect.deleteProperty(globalThis, "document"); Reflect.deleteProperty(globalThis, "window"); }
});

test("invoice HTML escapes logo attributes, text, numeric fields, and CSS breakout", () => {
  const payload = '\"><script>alert("security-test")</script>';
  const labels = Object.fromEntries(["taxId", "invoice", "billTo", "date", "dueDate", "poNumber", "paymentTerms", "description", "qty", "rate", "amount", "subtotal", "discount", "preTax", "advance", "total", "page"].map((key) => [key, key]));
  const branding = { ...DEFAULT_INVOICE_BRANDING, logoDataUrl: payload, accent: '</style><script>alert(1)</script>', background: 'red; background:url(https://attacker.example)' };
  const doc = {
    branding, layout: "classic", number: payload,
    lines: [{ id: "test", description: payload, qty: payload, rate: 10 }],
    discountPercent: 0, taxPercent: payload, taxLabel: "Tax", currency: "CAD",
    issuedLabel: "", dueLabel: "", poNumber: "", paymentTerms: "", clientName: payload,
    clientEmail: "", labels, locale: "en-CA",
  } as unknown as InvoicePdfDoc;
  const html = buildInvoiceHtml(doc);
  assert.equal(html.includes("<script>"), false);
  assert.equal(html.includes("https://attacker.example"), false);
  assert.ok(html.includes("&lt;script&gt;"));
  assert.equal(themeColors(branding).bg, "#FFFFFF");
  assert.equal(themeColors({ ...DEFAULT_INVOICE_BRANDING, accent: "#abc" }).accent, "#abc");
});
