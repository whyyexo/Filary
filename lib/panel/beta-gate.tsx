"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { BetaGateModal } from "@/components/panel/beta-gate-modal";
import { isBetaGated, type BetaGateId } from "@/lib/panel/beta-gates";

type BetaGateContextValue = {
  openId: BetaGateId | null;
  show: (id: BetaGateId) => void;
  close: () => void;
  isGated: (id: BetaGateId) => boolean;
};

const BetaGateContext = createContext<BetaGateContextValue | null>(null);

export function BetaGateProvider({ children }: { children: ReactNode }) {
  const [openId, setOpenId] = useState<BetaGateId | null>(null);

  const show = useCallback((id: BetaGateId) => {
    if (!isBetaGated(id)) return;
    setOpenId(id);
  }, []);

  const close = useCallback(() => setOpenId(null), []);

  const value = useMemo(
    () => ({
      openId,
      show,
      close,
      isGated: isBetaGated,
    }),
    [openId, show, close]
  );

  return (
    <BetaGateContext.Provider value={value}>
      {children}
      <BetaGateModal gateId={openId} onClose={close} />
    </BetaGateContext.Provider>
  );
}

export function useBetaGate() {
  const ctx = useContext(BetaGateContext);
  if (!ctx) {
    throw new Error("useBetaGate must be used within BetaGateProvider");
  }
  return ctx;
}
