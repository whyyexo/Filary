"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { FILARY_LOGO_BLACK, FILARY_LOGO_SIZE } from "@/lib/brand/logos";
import { LEGAL_DOCUMENTS } from "@/lib/legal/documents";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { LocaleMenu } from "@/components/ui/locale-menu";
import { cn } from "@/lib/utils";

const LEGAL_CSS = `
.legal-root{background:#f6f5f1;color:#141414}
.legal-root header{border-color:#e6e2d8;background:rgba(246,245,241,.92)}
.legal-root aside,.legal-menu{border-color:#e6e2d8;background:#f6f5f1}
.legal-nav-link{color:#5c5954}
.legal-nav-link:hover{background:rgba(239,237,230,.7);color:#141414}
.legal-nav-link[data-active="true"]{background:#efede6;color:#141414;font-family:var(--font-kraftig)}
.legal-title{text-align:center;font-family:var(--font-leicht);font-size:clamp(2.6rem,6vw,3.75rem);line-height:1.02;letter-spacing:-.04em;color:#141414}
.legal-rule{border-color:#c8c3b6}
.legal-prose{font-size:16.5px;line-height:1.7;color:#1c1c1c}
.legal-prose h2{padding-top:1.5rem;font-family:var(--font-kraftig);font-size:18px;letter-spacing:-.02em;color:#141414}
.legal-heading-anchor{color:inherit;text-decoration:none}
.legal-heading-anchor:hover{text-decoration:underline;text-underline-offset:3px}
.legal-muted{color:#6f6c66}
.legal-ink{color:#141414}
`;

export function LegalShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const [open, setOpen] = useState(false);

  const Nav = (
    <nav>
      <p className="mb-2 px-2 text-[11px] font-kraftig uppercase tracking-[0.08em] text-[#71717A]">
        Documents
      </p>
      <ul className="space-y-0.5">
        <li>
          <Link
            href="/legal"
            onClick={() => setOpen(false)}
            className={cn(
              "legal-nav-link block rounded-lg px-2 py-1.5 text-[13px] transition-colors",
              pathname === "/legal" && "font-kraftig",
            )}
            data-active={pathname === "/legal" ? "true" : undefined}
          >
            {L === "fr" ? "Tous les documents" : "All documents"}
          </Link>
        </li>
        {LEGAL_DOCUMENTS.map((doc) => {
          const href = `/legal/${doc.slug}`;
          const active = pathname === href;
          return (
            <li key={doc.slug}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className={cn(
                  "legal-nav-link block rounded-lg px-2 py-1.5 text-[13px] transition-colors",
                  active && "font-kraftig",
                )}
                data-active={active ? "true" : undefined}
              >
                {doc.title[L]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <div className="legal-root min-h-screen">
      <style>{LEGAL_CSS}</style>
      <header className="sticky top-0 z-40 border-b backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="legal-menu inline-flex size-9 items-center justify-center rounded-lg border text-[#141414] lg:hidden"
              aria-label={open ? (L === "fr" ? "Fermer le menu" : "Close menu") : L === "fr" ? "Ouvrir le menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
            <Link href="/" className="inline-flex items-center gap-2">
              <Image
                src={FILARY_LOGO_BLACK}
                alt="Filary"
                width={FILARY_LOGO_SIZE.width}
                height={FILARY_LOGO_SIZE.height}
                className="h-[18px] w-auto object-contain"
                priority
              />
              <span className="hidden text-[13px] text-[#A1A1AA] sm:inline">/</span>
              <span className="hidden text-[13px] font-kraftig text-[#0A0A0A] sm:inline">
                {L === "fr" ? "Légal" : "Legal"}
              </span>
            </Link>
          </div>
          <LocaleMenu theme="light" openOnHover />
        </div>
      </header>

      <div className="mx-auto grid max-w-[1240px] lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto border-r px-4 py-8 lg:block">
          {Nav}
        </aside>

        {open ? (
          <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setOpen(false)}>
            <aside
              className="legal-menu absolute top-14 bottom-0 left-0 w-[280px] overflow-y-auto border-r px-4 py-6"
              onClick={(event) => event.stopPropagation()}
            >
              {Nav}
            </aside>
          </div>
        ) : null}

        <main className="min-w-0 px-4 py-10 sm:px-8 sm:py-14 lg:px-12">{children}</main>
      </div>
    </div>
  );
}
