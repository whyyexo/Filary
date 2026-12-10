"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { authPageHref } from "@/lib/auth/public-url";
import { LocaleMenu } from "@/components/ui/locale-menu";
import { DOCS_NAV } from "@/lib/docs/nav";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

export function DocsShell({
  children,
  title,
  description,
}: {
  children: ReactNode;
  title: string;
  description?: string;
}) {
  const pathname = usePathname();
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const [open, setOpen] = useState(false);

  const Nav = (
    <nav className="space-y-7">
      {DOCS_NAV.map((group) => (
        <div key={group.id}>
          <p
            className={cn(
              "mb-2 px-2 text-[11px] font-kraftig uppercase tracking-[0.08em]",
              group.id === "important" ? "text-[#8F7018]" : "text-[#71717A]"
            )}
          >
            {group.title[L]}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.slug}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] transition-colors",
                      active
                        ? "bg-[#F4F4F5] font-kraftig text-[#0A0A0A]"
                        : "text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#0A0A0A]",
                      item.important && !active && "text-[#3F3F46]"
                    )}
                  >
                    {item.important ? (
                      <span
                        aria-hidden
                        className="size-1.5 shrink-0 rounded-full bg-[#E8C56A]"
                      />
                    ) : null}
                    <span className="truncate">{item.label[L]}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A]">
      <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#0A0A0A] lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
            <Link href="/" className="inline-flex items-center gap-2">
              <Image
                src="/filary-logo-black.png"
                alt="Filary"
                width={879}
                height={260}
                className="h-[18px] w-auto object-contain"
                priority
              />
              <span className="hidden text-[13px] text-[#A1A1AA] sm:inline">
                /
              </span>
              <span className="hidden text-[13px] font-kraftig text-[#0A0A0A] sm:inline">
                Docs
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <LocaleMenu theme="light" openOnHover />
            <Link
              href="/pricing"
              className="hidden rounded-full px-3 py-1.5 text-[13px] text-[#52525B] transition-colors hover:text-[#0A0A0A] sm:inline"
            >
              {L === "fr" ? "Tarifs" : "Pricing"}
            </Link>
            <Link
              href={authPageHref()}
              className="inline-flex h-8 items-center rounded-full bg-[#0A0A0A] px-3.5 text-[12px] font-kraftig text-white"
            >
              {L === "fr" ? "Commencer" : "Get started"}
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1240px] lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-[#E4E4E7] px-4 py-8 lg:block">
          {Nav}
        </aside>

        {open ? (
          <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setOpen(false)}>
            <aside
              className="absolute top-14 bottom-0 left-0 w-[280px] overflow-y-auto border-r border-[#E4E4E7] bg-white px-4 py-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {Nav}
            </aside>
          </div>
        ) : null}

        <main className="min-w-0 px-4 py-10 sm:px-8 sm:py-12 lg:px-12">
          <article className="mx-auto max-w-[720px]">
            <p className="mb-3 text-[12px] font-kraftig uppercase tracking-[0.08em] text-[#71717A]">
              Docs
            </p>
            <h1 className="font-kraftig text-[clamp(1.75rem,3vw,2.25rem)] tracking-[-0.03em] text-[#0A0A0A]">
              {title}
            </h1>
            {description ? (
              <p className="mt-3 text-[16px] leading-7 text-[#52525B]">{description}</p>
            ) : null}
            <div className="mt-10">{children}</div>
          </article>
        </main>
      </div>
    </div>
  );
}
