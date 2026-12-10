import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { filterClients, type PanelClient } from "../lib/panel/demo";
import {
  findClientByEmail,
  validateCreateClientFields,
} from "../lib/panel/mutations/create-client";

const sample: PanelClient = {
  id: "1",
  firstName: "Éloïse",
  lastName: "Bélanger",
  company: "Atelier Nord",
  status: "active",
  monthlyRevenue: 0,
  totalRevenue: 0,
  outstanding: 0,
  email: "eloise@example.com",
  phone: "+1 (514) 555-0100",
};

describe("filterClients accent fold", () => {
  it("matches Eloise to Éloïse", () => {
    const rows = filterClients([sample], "all", "Eloise");
    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.id, "1");
  });
});

describe("validateCreateClientFields", () => {
  it("flags invalid email and phone", () => {
    const errors = validateCreateClientFields({
      firstName: "A",
      lastName: "B",
      company: "C",
      email: "abc@",
      phone: "call-me-maybe",
    });
    assert.equal(errors.email, "invalid");
    assert.equal(errors.phone, "invalid");
  });

  it("accepts formatted phone", () => {
    const errors = validateCreateClientFields({
      firstName: "A",
      lastName: "B",
      company: "C",
      phone: "+1 (514) 555-0100",
    });
    assert.equal(Object.keys(errors).length, 0);
  });
});

describe("findClientByEmail", () => {
  it("finds duplicate ignoring case", () => {
    const hit = findClientByEmail([sample], "Eloise@Example.com");
    assert.equal(hit?.id, "1");
  });
});
