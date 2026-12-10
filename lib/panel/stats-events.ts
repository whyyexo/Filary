/**
 * Filary Stats event catalog.
 * Every product action should emit one of these; Stats aggregates from them.
 * Keep names stable — Helios / DB can map 1:1 later.
 */

export const KIVO_STATS_EVENTS = [
  "client.created",
  "client.updated",
  "client.archived",
  "service.created",
  "service.published",
  "service.viewed",
  "service.archived",
  "proposal.created",
  "proposal.sent",
  "proposal.viewed",
  "proposal.accepted",
  "proposal.rejected",
  "proposal.expired",
  "project.created",
  "project.started",
  "project.completed",
  "project.overdue",
  "task.completed",
  "task.overdue",
  "invoice.created",
  "invoice.sent",
  "invoice.viewed",
  "invoice.paid",
  "invoice.overdue",
  "invoice.cancelled",
  "payment.created",
  "payment.succeeded",
  "payment.failed",
  "payment.refunded",
  "payment.disputed",
  "storefront.viewed",
  "checkout.started",
  "checkout.completed",
] as const;

export type KivoStatsEventName = (typeof KIVO_STATS_EVENTS)[number];

export type KivoStatsEvent = {
  name: KivoStatsEventName;
  ts: string;
  workspaceId?: string;
  userId?: string;
  clientId?: string;
  projectId?: string;
  invoiceId?: string;
  paymentId?: string;
  serviceId?: string;
  amount?: number;
  currency?: string;
  properties?: Record<string, unknown>;
};

/** Depth model for Stats UX */
export type StatsDepth = 1 | 2 | 3;
