/**
 * Invite / referral / tester links (client store for now).
 * Persist shape matches future `public.invite_links` table.
 */

export type InviteLinkType = "referral" | "beta" | "tester";

export type InviteLink = {
  id: string;
  code: string;
  label: string;
  type: InviteLinkType;
  note?: string;
  enabled: boolean;
  maxUses: number | null;
  uses: number;
  createdAt: string;
  lastUsedAt: string | null;
};

export type InviteRedemption = {
  id: string;
  code: string;
  type: InviteLinkType;
  at: string;
  email?: string;
};

const LINKS_KEY = "kivo_invite_links";
const REDEEMS_KEY = "kivo_invite_redemptions";

function isBrowser() {
  return typeof window !== "undefined";
}

function uid() {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function makeCode(prefix: string) {
  const body = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${body}`;
}

function seedLinks(): InviteLink[] {
  const now = new Date().toISOString();
  return [
    {
      id: uid(),
      code: "REF-KIVO",
      label: "Default referral",
      type: "referral",
      note: "Share on site / socials",
      enabled: true,
      maxUses: null,
      uses: 0,
      createdAt: now,
      lastUsedAt: null,
    },
    {
      id: uid(),
      code: "BETA-EARLY",
      label: "Beta early access",
      type: "beta",
      note: "Closed beta cohort",
      enabled: true,
      maxUses: 50,
      uses: 0,
      createdAt: now,
      lastUsedAt: null,
    },
    {
      id: uid(),
      code: "TEST-DEMO",
      label: "Tester demo",
      type: "tester",
      note: "Opens dashboard in Demo mode",
      enabled: true,
      maxUses: null,
      uses: 0,
      createdAt: now,
      lastUsedAt: null,
    },
  ];
}

export function readInviteLinks(): InviteLink[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(LINKS_KEY);
    if (!raw) {
      const seeded = seedLinks();
      localStorage.setItem(LINKS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as InviteLink[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeInviteLinks(links: InviteLink[]) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(LINKS_KEY, JSON.stringify(links));
    window.dispatchEvent(new Event("kivo:invites"));
  } catch {
    // ignore
  }
}

export function findInviteByCode(code: string): InviteLink | null {
  const normalized = code.trim().toUpperCase();
  return (
    readInviteLinks().find((l) => l.code.toUpperCase() === normalized) || null
  );
}

export function createInviteLink(input: {
  label: string;
  type: InviteLinkType;
  note?: string;
  maxUses?: number | null;
  code?: string;
}): InviteLink {
  const prefix =
    input.type === "referral" ? "REF" : input.type === "beta" ? "BETA" : "TEST";
  const link: InviteLink = {
    id: uid(),
    code: (input.code?.trim() || makeCode(prefix)).toUpperCase(),
    label: input.label.trim() || "Untitled link",
    type: input.type,
    note: input.note?.trim() || undefined,
    enabled: true,
    maxUses: input.maxUses ?? null,
    uses: 0,
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
  };
  const links = readInviteLinks();
  if (links.some((l) => l.code === link.code)) {
    link.code = makeCode(prefix);
  }
  writeInviteLinks([link, ...links]);
  return link;
}

export function updateInviteLink(
  id: string,
  patch: Partial<Pick<InviteLink, "label" | "note" | "enabled" | "maxUses">>
) {
  const links = readInviteLinks().map((l) =>
    l.id === id ? { ...l, ...patch } : l
  );
  writeInviteLinks(links);
}

export function deleteInviteLink(id: string) {
  writeInviteLinks(readInviteLinks().filter((l) => l.id !== id));
}

export function invitePublicPath(code: string) {
  return `/r/${encodeURIComponent(code)}`;
}

export function inviteAbsoluteUrl(code: string) {
  if (!isBrowser()) return invitePublicPath(code);
  return `${window.location.origin}${invitePublicPath(code)}`;
}

export function inviteForcesDemo(type: InviteLinkType) {
  return type === "tester" || type === "beta";
}

export type RedeemResult =
  | { ok: true; link: InviteLink }
  | { ok: false; error: string };

/** Validate + increment use count. Does not apply demo — caller does. */
export function redeemInviteCode(code: string): RedeemResult {
  const link = findInviteByCode(code);
  if (!link) return { ok: false, error: "This link is invalid or expired." };
  if (!link.enabled) return { ok: false, error: "This link has been disabled." };
  if (link.maxUses != null && link.uses >= link.maxUses) {
    return { ok: false, error: "This link has reached its use limit." };
  }
  const now = new Date().toISOString();
  const next = readInviteLinks().map((l) =>
    l.id === link.id
      ? { ...l, uses: l.uses + 1, lastUsedAt: now }
      : l
  );
  writeInviteLinks(next);
  return { ok: true, link: { ...link, uses: link.uses + 1, lastUsedAt: now } };
}

export function readRedemptions(): InviteRedemption[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(REDEEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as InviteRedemption[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordRedemption(input: {
  code: string;
  type: InviteLinkType;
  email?: string;
}) {
  if (!isBrowser()) return;
  const row: InviteRedemption = {
    id: uid(),
    code: input.code,
    type: input.type,
    at: new Date().toISOString(),
    email: input.email,
  };
  try {
    const prev = readRedemptions();
    localStorage.setItem(
      REDEEMS_KEY,
      JSON.stringify([row, ...prev].slice(0, 200))
    );
  } catch {
    // ignore
  }
}

export function referralStats() {
  const links = readInviteLinks().filter((l) => l.type === "referral");
  const redemptions = readRedemptions();
  const referralRedeems = redemptions.filter((r) => r.type === "referral");
  return {
    linkCount: links.length,
    totalClicks: links.reduce((s, l) => s + l.uses, 0),
    signups: referralRedeems.length,
    recent: referralRedeems.slice(0, 20),
  };
}

export const INVITE_TYPE_LABEL: Record<InviteLinkType, string> = {
  referral: "Referral",
  beta: "Beta",
  tester: "Tester",
};
