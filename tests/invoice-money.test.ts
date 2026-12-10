import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  amountCentsFromDetails,
  detailsFromCreateInput,
  nextInvoiceNumber,
  parseInvoiceDetails,
} from "../lib/panel/invoice-details";
import { computeInvoiceTotals } from "../lib/panel/invoice-model";
import {
  formatMoney,
  parseMoneyInput,
  parseQtyInput,
} from "../lib/panel/money";
import { validateCreateInvoiceInput } from "../lib/panel/mutations/create-invoice";
import type { CreateInvoiceInput } from "../lib/panel/mutations/types";

describe("parseMoneyInput", () => {
  it("accepts comma and dot decimals", () => {
    assert.equal(parseMoneyInput("50,5").ok && parseMoneyInput("50,5").ok ? (parseMoneyInput("50,5") as { value: number }).value : null, 50.5);
    assert.equal((parseMoneyInput("50.5") as { ok: true; value: number }).value, 50.5);
  });

  it("rounds 0.005 half-up to 0.01", () => {
    const r = parseMoneyInput("0.005");
    assert.equal(r.ok, true);
    if (r.ok) assert.equal(r.value, 0.01);
  });

  it("rejects negatives", () => {
    const r = parseMoneyInput("-10");
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.error, "negative");
  });
});

describe("parseQtyInput", () => {
  it("allows decimals and rejects zero", () => {
    assert.equal((parseQtyInput("1,5") as { ok: true; value: number }).value, 1.5);
    assert.equal(parseQtyInput("0").ok, false);
  });
});

describe("invoice totals + details round-trip", () => {
  const lines = [
    { id: "1", description: "Logo design", qty: 2, rate: 50 },
    { id: "2", description: "Brand guide", qty: 1, rate: 55 },
  ];

  it("matches preview totals (155 + 5% tax = 162.75)", () => {
    const totals = computeInvoiceTotals(lines, 0, 5);
    assert.equal(totals.subtotal, 155);
    assert.equal(totals.taxAmount, 7.75);
    assert.equal(totals.total, 162.75);
  });

  it("persists all lines through details payload", () => {
    const input: CreateInvoiceInput = {
      clientId: "c1",
      title: "Logo design",
      amountCents: 16275,
      lines,
      taxPercent: 5,
      discountPercent: 0,
      issuedAt: "2026-11-13",
      dueDate: "2026-12-13",
    };
    assert.equal(validateCreateInvoiceInput(input), null);
    const details = detailsFromCreateInput(input);
    assert.equal(details.lines.length, 2);
    const { amountCents, totals } = amountCentsFromDetails(details);
    assert.equal(amountCents, 16275);
    assert.equal(totals.total, 162.75);
    const parsed = parseInvoiceDetails(details);
    assert.ok(parsed);
    assert.equal(parsed!.lines.length, 2);
    assert.equal(parsed!.lines[1]!.description, "Brand guide");
  });

  it("rejects negative rates", () => {
    const input: CreateInvoiceInput = {
      clientId: "c1",
      title: "x",
      amountCents: 0,
      lines: [{ id: "1", description: "Bad", qty: 1, rate: -10 }],
    };
    assert.match(validateCreateInvoiceInput(input) || "", /negative/i);
  });

  it("rejects discount over 100", () => {
    const input: CreateInvoiceInput = {
      clientId: "c1",
      title: "x",
      amountCents: 0,
      discountPercent: 150,
      lines: [{ id: "1", description: "A", qty: 1, rate: 10 }],
    };
    assert.match(validateCreateInvoiceInput(input) || "", /Discount/i);
  });
});

describe("nextInvoiceNumber", () => {
  it("uses INV-YYYY-NNNN sequence", () => {
    const n = nextInvoiceNumber(["INV-2026-0003", "INV-2026-0010"], 2026);
    assert.equal(n, "INV-2026-0011");
  });
});

describe("formatMoney", () => {
  it("formats FR and EN from cents", () => {
    const en = formatMoney(16275, "CAD", "en-CA", "cents");
    const fr = formatMoney(16275, "CAD", "fr-CA", "cents");
    assert.match(en, /162\.75/);
    assert.match(fr.replace(/\u00a0/g, " "), /162/);
  });
});
