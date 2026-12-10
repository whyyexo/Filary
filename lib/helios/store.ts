/**
 * Helios local warehouse — proprietary core omitted.
 * Browser collect still uses same-origin routes; durable store logic stays private.
 * See SOURCE_AVAILABLE.md.
 */
import { FUNNEL_STAGES, type HeliosJourney } from "@/lib/helios/funnel";

export type { HeliosJourney };
export { FUNNEL_STAGES };

export type HeliosStoredRecord = {
  id?: string;
  ts?: number;
  type?: string;
  name?: string;
  key?: string;
  sessionId?: string;
  distinctId?: string;
  properties?: Record<string, unknown>;
  receivedAt?: number;
  [key: string]: unknown;
};

export async function ingestHeliosRecord(
  _record: HeliosStoredRecord,
): Promise<"stored" | "memory"> {
  return "memory";
}

export async function readHeliosAdmin() {
  return {
    omitted: true as const,
    journeys: [] as HeliosJourney[],
    records: [] as HeliosStoredRecord[],
  };
}
