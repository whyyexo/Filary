"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";

import {
  BETA_BANNER_GRADIENT,
  BETA_BANNER_SRC,
  type BetaGateId,
} from "@/lib/panel/beta-gates";
import { KivoButton } from "@/components/ui/kivo-button";
import { usePanelLocale } from "@/lib/panel/panel-locale";

const MENU_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 28,
};

export function BetaGateModal({
  gateId,
  onClose,
}: {
  gateId: BetaGateId | null;
  onClose: () => void;
}) {
  const { t } = usePanelLocale();
  const titleId = useId();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!gateId) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [gateId, onClose]);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {gateId ? (
        <div
          key="beta-gate"
          className="fixed inset-0 z-[320] flex items-end justify-center p-0 sm:items-center sm:p-6"
        >
          <motion.button
            type="button"
            aria-label={t("common.close")}
            className="absolute inset-0 bg-black/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={MENU_SPRING}
            className="relative z-10 flex max-h-[min(92dvh,640px)] w-full flex-col overflow-hidden rounded-t-[18px] bg-[var(--panel-card)] shadow-[var(--panel-menu-shadow)] sm:max-w-[520px] sm:rounded-[18px]"
          >
            <div className="relative h-[148px] shrink-0 overflow-hidden sm:h-[168px]">
              <div
                className="absolute inset-0"
                style={{ background: BETA_BANNER_GRADIENT }}
                aria-hidden
              />
              <Image
                src={BETA_BANNER_SRC}
                alt=""
                fill
                priority
                className="object-cover object-center"
                sizes="520px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--panel-card)] via-transparent to-black/10" />
              <button
                type="button"
                onClick={onClose}
                className="absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/50"
                aria-label={t("common.close")}
              >
                <X className="size-3.5" strokeWidth={2} />
              </button>
            </div>

            <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-5">
              <p className="text-[11px] font-kraftig tracking-[0.08em] text-[var(--panel-text-muted)] uppercase">
                {t("betaGate.eyebrow")}
              </p>
              <h2
                id={titleId}
                className="mt-1.5 font-kraftig text-[22px] leading-tight tracking-[-0.03em] text-[var(--panel-text)]"
              >
                {t("betaGate.title")}
              </h2>
              <p className="mt-3 text-[14px] leading-6 text-[var(--panel-text-muted)]">
                {t("betaGate.body")}
              </p>
              <p className="mt-4 text-[12px] leading-5 text-[var(--panel-text-muted)]">
                {t("betaGate.footnote")}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <KivoButton type="button" onClick={onClose} className="flex-1 sm:flex-none">
                  {t("betaGate.gotIt")}
                </KivoButton>
                <a
                  href="mailto:security@getfilary.com?subject=Support"
                  className="btn-secondary flex-1 sm:flex-none"
                  onClick={onClose}
                >
                  {t("betaGate.contactSupport")}
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
