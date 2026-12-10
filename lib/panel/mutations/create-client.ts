import type { PanelClient } from "@/lib/panel/demo";
import { addDemoCreatedClient } from "@/lib/panel/mutations/demo-store";
import type {
  CreateClientInput,
  MutationResult,
} from "@/lib/panel/mutations/types";
import { trackHelios } from "@/lib/helios/track";
import { createAuthedSupabase } from "@/lib/supabase/browser";

function composeNotes(input: CreateClientInput): string | null {
  const parts: string[] = [];
  if (input.notes?.trim()) parts.push(input.notes.trim());
  const extras: string[] = [];
  if (input.website?.trim()) extras.push(`Website: ${input.website.trim()}`);
  const loc = [input.city?.trim(), input.country?.trim()].filter(Boolean);
  if (loc.length) extras.push(`Location: ${loc.join(", ")}`);
  if (input.preferredContact && input.preferredContact !== "either") {
    extras.push(`Preferred contact: ${input.preferredContact}`);
  }
  if (extras.length) {
    if (parts.length) parts.push("");
    parts.push("— Details —", ...extras);
  }
  const joined = parts.join("\n").trim();
  return joined || null;
}

function displayBits(input: CreateClientInput) {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const company = input.company.trim();
  return { firstName, lastName, company };
}

const PHONE_RE = /^[+\d\s().\-]*$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ClientFieldErrors = Partial<
  Record<"firstName" | "lastName" | "company" | "email" | "phone", string>
>;

export function validateCreateClientFields(
  input: CreateClientInput
): ClientFieldErrors {
  const { firstName, lastName, company } = displayBits(input);
  const errors: ClientFieldErrors = {};
  if (!firstName.trim()) errors.firstName = "required";
  if (!lastName.trim()) errors.lastName = "required";
  if (!company.trim()) errors.company = "required";
  const email = input.email?.trim() || "";
  if (email && !EMAIL_RE.test(email)) errors.email = "invalid";
  const phone = input.phone?.trim() || "";
  if (phone) {
    if (!PHONE_RE.test(phone) || !/\d/.test(phone)) {
      errors.phone = "invalid";
    }
  }
  return errors;
}

export function validateCreateClientInput(
  input: CreateClientInput
): string | null {
  const errors = validateCreateClientFields(input);
  if (errors.firstName) return "Add a first name.";
  if (errors.lastName) return "Add a last name.";
  if (errors.company) return "Add a company.";
  if (errors.email) return "Enter a valid email.";
  if (errors.phone) {
    return "Enter a valid phone (digits, spaces, +, -, parentheses).";
  }
  return null;
}

export function findClientByEmail(
  clients: PanelClient[],
  email: string | undefined,
  excludeId?: string
): PanelClient | null {
  const needle = email?.trim().toLowerCase();
  if (!needle) return null;
  return (
    clients.find(
      (c) =>
        c.id !== excludeId &&
        (c.email || "").trim().toLowerCase() === needle
    ) || null
  );
}

function toPanelClient(
  id: string,
  input: CreateClientInput
): PanelClient {
  const { firstName, lastName, company } = displayBits(input);
  const notes = composeNotes(input);
  return {
    id,
    firstName,
    lastName,
    company,
    status: input.status ?? "lead",
    monthlyRevenue: 0,
    totalRevenue: 0,
    outstanding: 0,
    markerColor: input.markerColor,
    markerHint: input.markerHint,
    email: input.email?.trim() || undefined,
    phone: input.phone?.trim() || undefined,
    notes: notes || undefined,
    acquisitionSource: input.acquisitionSource,
  };
}

export async function createClientLive(opts: {
  accessToken: string;
  workspaceId: string;
  userId?: string;
  input: CreateClientInput;
}): Promise<MutationResult<PanelClient>> {
  void 0;
  return { ok: false, error: "proprietary_omitted" } as never;
}

export function createClientDemo(
  input: CreateClientInput
): MutationResult<PanelClient> {
  const invalid = validateCreateClientInput(input);
  if (invalid) return { ok: false, error: invalid };
  const id = `demo_c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const client = toPanelClient(id, input);
  addDemoCreatedClient(client);
  trackHelios("client_created", { client_id: client.id, demo: true });
  return { ok: true, data: client };
}
