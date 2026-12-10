"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { PUBLIC_LANGUAGES } from "@/lib/locale/public-locale";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

function Flag({ src, alt, size = 18 }: { src: string; alt: string; size?: number }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      className="shrink-0 rounded-full"
      unoptimized
    />
  );
}

export function LocaleMenu({
  theme = "dark",
  openOnHover = false,
  className,
}: {
  theme?: "dark" | "light";
  openOnHover?: boolean;
  className?: string;
}) {
  const { lang, setLang } = usePanelLocale();
  const [open, setOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const language = PUBLIC_LANGUAGES.find((item) => item.code === lang) ?? PUBLIC_LANGUAGES[0];
  const dark = theme === "dark";

  const openMenu = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpen(true);
  };

  const closeMenu = () => setOpen(false);

  const scheduleClose = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(closeMenu, 100);
  };

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open || openOnHover) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) closeMenu();
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open, openOnHover]);

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      onMouseEnter={openOnHover ? openMenu : undefined}
      onMouseLeave={openOnHover ? scheduleClose : undefined}
    >
      <button
        type="button"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full outline-none"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={lang === "fr" ? "Langue" : "Language"}
        onClick={() => (open ? closeMenu() : openMenu())}
      >
        <Flag src={language.flag} alt="" size={20} />
      </button>

      {open ? (
        <div
          role="menu"
          className={cn(
            "absolute top-[calc(100%+8px)] right-0 z-30 flex flex-col gap-1 rounded-full p-1.5",
            dark ? "bg-[#1A1A1A]" : "bg-white ring-1 ring-[#EBEBEB]",
          )}
        >
          {PUBLIC_LANGUAGES.map((item) => {
            const selected = lang === item.code;
            return (
              <button
                key={item.code}
                type="button"
                role="menuitem"
                aria-label={item.code === "fr" ? "Français" : "English"}
                aria-current={selected ? "true" : undefined}
                onClick={() => {
                  setLang(item.code);
                  closeMenu();
                }}
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-full outline-none",
                  dark
                    ? selected
                      ? "bg-white/15"
                      : "hover:bg-white/10"
                    : selected
                      ? "bg-[#F2F2F2]"
                      : "hover:bg-[#F7F7F5]",
                )}
              >
                <Flag src={item.flag} alt="" size={18} />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function MobileLocaleButtons({ onPick }: { onPick: () => void }) {
  const { lang, setLang } = usePanelLocale();

  return (
    <div className="flex gap-2">
      {PUBLIC_LANGUAGES.map((item) => {
        const selected = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            aria-label={item.code === "fr" ? "Français" : "English"}
            aria-current={selected ? "true" : undefined}
            onClick={() => {
              setLang(item.code);
              onPick();
            }}
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-full outline-none",
              selected ? "bg-white/15" : "hover:bg-white/10",
            )}
          >
            <Flag src={item.flag} alt="" size={20} />
          </button>
        );
      })}
    </div>
  );
}
