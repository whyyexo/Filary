import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { computeInvoiceTotals } from "../lib/panel/invoice-model";
import {
  getTaxPreset,
  taxPercentFromLines,
} from "../lib/panel/tax-presets";

describe("Québec TPS + TVQ", () => {
  it("splits taxes on two lines for 155 pre-tax", () => {
    const preset = getTaxPreset("ca_qc");
    assert.equal(preset.lines.length, 2);
    assert.equal(taxPercentFromLines(preset.lines), 14.975);
    const totals = computeInvoiceTotals(
      [
        { id: "1", description: "Logo", qty: 2, rate: 50 },
        { id: "2", description: "Guide", qty: 1, rate: 55 },
      ],
      0,
      0,
      { taxLines: preset.lines }
    );
    assert.equal(totals.subtotal, 155);
    assert.equal(totals.taxLines[0]?.label, "TPS");
    assert.equal(totals.taxLines[0]?.amount, 7.75);
    assert.equal(totals.taxLines[1]?.label, "TVQ");
    assert.equal(totals.taxLines[1]?.amount, 15.46);
    assert.equal(totals.taxAmount, 23.21);
    assert.equal(totals.total, 178.21);
  });

  it("QA case: 406.25 → TPS 20.31 + TVQ 40.52 = 467.08 (not combined 467.09)", () => {
    const preset = getTaxPreset("ca_qc");
    const totals = computeInvoiceTotals(
      [
        { id: "1", description: "Design", qty: 2, rate: 150.5 },
        { id: "2", description: "Révision", qty: 1, rate: 75.25 },
        { id: "3", description: "Hébergement", qty: 3, rate: 10 },
      ],
      0,
      0,
      { taxLines: preset.lines }
    );
    assert.equal(totals.subtotal, 406.25);
    assert.equal(totals.taxLines[0]?.amount, 20.31);
    assert.equal(totals.taxLines[1]?.amount, 40.52);
    assert.equal(totals.taxAmount, 60.83);
    assert.equal(totals.total, 467.08);
    // Combined rate must NOT be used — would round to 467.09
    const combined = computeInvoiceTotals(
      [
        { id: "1", description: "Design", qty: 2, rate: 150.5 },
        { id: "2", description: "Révision", qty: 1, rate: 75.25 },
        { id: "3", description: "Hébergement", qty: 3, rate: 10 },
      ],
      0,
      14.975
    );
    assert.equal(combined.total, 467.09);
    assert.notEqual(totals.total, combined.total);
  });
});
