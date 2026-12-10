import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_INVOICE_BRANDING, readInvoiceBranding } from "../lib/panel/invoice-branding";

test("new invoices contain no fictitious business or tax identity", () => {
  for (const field of ["businessName", "fromEmail", "phone", "address", "website", "taxId"] as const) {
    assert.equal(DEFAULT_INVOICE_BRANDING[field], "", field);
  }
  assert.equal(readInvoiceBranding({businessName: "Real business"}).businessName, "Real business");
});

test("legacy sample branding is removed while actual business details survive", () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "window", {configurable: true, value: {}});
  Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {
    getItem: () => JSON.stringify({businessName:"Actual business", phone:"+1 (514) 555-0142", taxId:"GST 123456789RT0001", address:"Real address"}),
  }});
  try {
    const actual = readInvoiceBranding();
    assert.equal(actual.businessName, "Actual business");
    assert.equal(actual.address, "Real address");
    assert.equal(actual.phone, "");
    assert.equal(actual.taxId, "");
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow);
    else Reflect.deleteProperty(globalThis, "window");
    if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
