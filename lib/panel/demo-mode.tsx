"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  inviteForcesDemo,
  type InviteLinkType,
} from "@/lib/admin/invite-links";
import {
  clearPendingInvite,
  readPendingInvite,
} from "@/lib/admin/pending-invite";
import { isDemoGuestToken } from "@/lib/auth/demo-guest";
import { readSession } from "@/lib/auth/session";

const STORAGE_KEY = "kivo_panel_demo_v2";
const SOURCE_KEY = "kivo_panel_demo_source_v2";

export type DemoSource = "settings" | "invite" | null;

type DemoContextValue = {
  demoEnabled: boolean;
  setDemoEnabled: (value: boolean, source?: DemoSource) => void;
  /** How demo was turned on — invite shows "Demo" badge in shell */
  demoSource: DemoSource;
  inviteType: InviteLinkType | null;
  ready: boolean;
};

const DemoContext = createContext<DemoContextValue | null>(null);

export function PanelDemoProvider({ children }: { children: ReactNode }) {
  const [demoEnabled, setDemoState] = useState(false);
  const [demoSource, setDemoSource] = useState<DemoSource>(null);
  const [inviteType, setInviteType] = useState<InviteLinkType | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      setReady(true);
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== "1") {
        setDemoState(false);
        setDemoSource(null);
      } else {
        setDemoState(true);
        if (raw !== "1") localStorage.setItem(STORAGE_KEY, "1");
        const src = localStorage.getItem(SOURCE_KEY);
        if (src === "settings" || src === "invite") setDemoSource(src);
        else {
          setDemoSource("settings");
          localStorage.setItem(SOURCE_KEY, "settings");
        }
      }
      const pending = readPendingInvite();
      const guest = isDemoGuestToken(readSession()?.accessToken);
      if (pending?.forceDemo || guest) {
        setDemoState(true);
        setDemoSource("invite");
        if (pending?.type) setInviteType(pending.type);
        localStorage.setItem(STORAGE_KEY, "1");
        localStorage.setItem(SOURCE_KEY, "invite");
      }
    } catch {
      // ignore
    }
    setReady(true);
  }, []);

  const setDemoEnabled = useCallback((value: boolean, source?: DemoSource) => {
    if (process.env.NODE_ENV === "production") return;
    setDemoState(value);
    const nextSource = value ? source ?? "settings" : null;
    setDemoSource(nextSource);
    if (!value) setInviteType(null);
    try {
      localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
      if (nextSource) localStorage.setItem(SOURCE_KEY, nextSource);
      else localStorage.removeItem(SOURCE_KEY);
      if (!value) clearPendingInvite();
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo(
    () => ({
      demoEnabled,
      setDemoEnabled,
      demoSource,
      inviteType,
      ready,
    }),
    [demoEnabled, setDemoEnabled, demoSource, inviteType, ready]
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function usePanelDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) {
    throw new Error("usePanelDemo must be used within PanelDemoProvider");
  }
  return ctx;
}

/** Apply a redeemed invite to local demo state. */
export function applyInviteDemo(type: InviteLinkType) {
  if (!inviteForcesDemo(type)) return;
  try {
    localStorage.setItem(STORAGE_KEY, "1");
    localStorage.setItem(SOURCE_KEY, "invite");
  } catch {
    // ignore
  }
}
