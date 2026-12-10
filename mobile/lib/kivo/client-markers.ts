import type { Client } from '@/lib/kivo/clients';
import { kivoPalette } from '@/lib/kivo/colors';

/** Couleurs marqueurs — alignées sémantique panel. */
export const CLIENT_MARKER_COLORS = {
  vip: kivoPalette.growth,
  active: '#8A94A6',
  lead: kivoPalette.accent,
  inactive: '#C7C7CC',
  overdue: kivoPalette.danger,
  awaiting: '#F2896B',
  retainer: '#3D3A8C',
} as const;

export type ClientMarkerInfo = {
  color: string;
  /** Libellé accessibilité optionnel */
  hint?: string;
};

export function getClientMarker(client: Client): ClientMarkerInfo {
  if (client.marker) return client.marker;

  if (client.attention?.type === 'payment_overdue') {
    return { color: CLIENT_MARKER_COLORS.overdue, hint: 'Payment overdue' };
  }
  if (client.attention?.type === 'awaiting_payment') {
    return { color: CLIENT_MARKER_COLORS.awaiting, hint: 'Awaiting payment' };
  }
  if (client.status === 'lead') {
    return { color: CLIENT_MARKER_COLORS.lead, hint: 'Lead' };
  }
  if (client.status === 'inactive') {
    return { color: CLIENT_MARKER_COLORS.inactive, hint: 'Inactive' };
  }
  if (client.monthlyRevenue >= 4000) {
    return { color: CLIENT_MARKER_COLORS.vip, hint: 'Top client' };
  }
  if (client.monthlyRevenue >= 1500) {
    return { color: CLIENT_MARKER_COLORS.retainer, hint: 'Active retainer' };
  }
  return { color: CLIENT_MARKER_COLORS.active, hint: 'Active' };
}

/** Marqueur devise Home — teinte selon la devise. */
export function getCurrencyMarkerColor(currencyCode: string): string {
  const code = currencyCode.toUpperCase();
  const map: Record<string, string> = {
    CAD: kivoPalette.danger,
    USD: kivoPalette.growth,
    EUR: kivoPalette.accent,
    GBP: '#3D3A8C',
    CHF: '#F2896B',
    JPY: '#C1443A',
    AUD: '#1C8A5C',
  };
  return map[code] ?? 'rgba(10, 10, 10, 0.38)';
}
