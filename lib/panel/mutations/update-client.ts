import type { PanelClient } from "@/lib/panel/demo";
import {
  removeDemoClient,
  upsertDemoClient,
} from "@/lib/panel/mutations/demo-store";
import { validateCreateClientInput } from "@/lib/panel/mutations/create-client";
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

function applyInput(existing: PanelClient, input: CreateClientInput): PanelClient {
  return {
    ...existing,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    company: input.company.trim(),
    status: input.status ?? existing.status,
    markerColor: input.markerColor,
    markerHint: input.markerHint,
    email: input.email?.trim() || undefined,
    phone: input.phone?.trim() || undefined,
    notes: composeNotes(input) || undefined,
    acquisitionSource: input.acquisitionSource ?? existing.acquisitionSource,
  };
}

export function updateClientDemo(
  existing: PanelClient,
  input: CreateClientInput
): MutationResult<PanelClient> {
  const invalid = validateCreateClientInput(input);
  if (invalid) return { ok: false, error: invalid };
  const next = applyInput(existing, input);
  upsertDemoClient(next);
  trackHelios("client_updated", { client_id: next.id, demo: true });
  return { ok: true, data: next };
}

export async function updateClientLive(opts: {
  accessToken: string;
  workspaceId: string;
  clientId: string;
  existing: PanelClient;
  input: CreateClientInput;
}): Promise<MutationResult<PanelClient>> {
  return { ok: false, error: "proprietary_omitted" } as never;
}

export function archiveClientDemo(
  existing: PanelClient
): MutationResult<PanelClient> {
  const next = { ...existing, status: "inactive" as const };
  upsertDemoClient(next);
  trackHelios("client_archived", { client_id: next.id, demo: true });
  return { ok: true, data: next };
}

export async function archiveClientLive(opts: {
  accessToken: string;
  workspaceId: string;
  clientId: string;
  existing: PanelClient;
}): Promise<MutationResult<PanelClient>> {
  return { ok: false, error: "proprietary_omitted" } as never;
}

export function deleteClientDemo(clientId: string): MutationResult<{ id: string }> {
  removeDemoClient(clientId);
  trackHelios("client_deleted", { client_id: clientId, demo: true });
  return { ok: true, data: { id: clientId } };
}

export async function deleteClientLive(opts: {
  accessToken: string;
  workspaceId: string;
  clientId: string;
}): Promise<MutationResult<{ id: string }>> {
  return { ok: false, error: "proprietary_omitted" } as never;
}
