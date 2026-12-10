"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";

import { PromptInput } from "@/components/ui/ai-chat-input";
import { authPageHref } from "@/lib/auth/public-url";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const SCROLL_SHOW_AT = 280;
const FOOTER_HIDE_PAD = 120;

export function LandingAiPromptDock() {
  const router = useRouter();
  const { lang } = usePanelLocale();
  const fr = lang === "fr";
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    const update = () => {
      const y = window.scrollY || 0;
      const doc = document.documentElement;
      const nearBottom =
        y + window.innerHeight >= doc.scrollHeight - FOOTER_HIDE_PAD;
      setVisible(y >= SCROLL_SHOW_AT && !nearBottom);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ready]);

  if (!ready) return null;

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4 transition-all duration-500 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] sm:bottom-7",
        visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
      )}
      style={
        {
          "--ai-card": "#ffffff",
          "--ai-card-foreground": "#141414",
          "--ai-muted": "#f2f2f2",
          "--ai-muted-foreground": "#6f6c66",
          "--ai-border": "#e6e2d8",
          "--ai-primary": "#000000",
          "--ai-primary-foreground": "#ffffff",
          "--ai-accent": "#f2f2f2",
          "--ai-accent-foreground": "#141414",
          "--ai-ring": "#007aff",
          "--bg-0": "#ffffff",
          "--text-100": "#141414",
        } as CSSProperties
      }
    >
      <div
        className={cn(
          "pointer-events-auto w-full max-w-[520px]",
          !visible && "pointer-events-none",
        )}
      >
        <PromptInput
          className="mx-auto"
          placeholder={
            fr
              ? "Demandez à Filary… clients, cash, factures"
              : "Ask Filary… clients, cash, invoices"
          }
          onSubmit={(message) => {
            try {
              sessionStorage.setItem(
                "filary-ai-draft",
                JSON.stringify({
                  message,
                  at: Date.now(),
                }),
              );
            } catch {
              /* ignore quota */
            }
            router.push(authPageHref("?next=/dashboard/ai"));
          }}
        />
      </div>
    </div>
  );
}

export default LandingAiPromptDock;
