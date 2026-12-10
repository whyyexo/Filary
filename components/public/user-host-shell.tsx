import Link from "next/link";
import type { ReactNode } from "react";

import type { PublicUserHost } from "@/lib/files/types";
import { cn } from "@/lib/utils";

const NAV = [
  { id: "about", href: "", label: "About" },
  { id: "files", href: "/files", label: "Files" },
  { id: "storefront", href: "/storefront", label: "Storefront" },
] as const;

export function UserHostShell({
  host,
  active,
  children,
}: {
  host: PublicUserHost;
  active: "about" | "files" | "storefront";
  children: ReactNode;
}) {
  const base = `/u/${encodeURIComponent(host.username)}`;

  return (
    <div className="min-h-dvh bg-[#F7F7F5] text-[#111]">
      <header className="border-b border-black/5 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <p className="truncate font-kraftig text-[15px] tracking-[-0.02em]">
              {host.displayName}
            </p>
            <p className="truncate text-[12px] text-black/45">
              getfilary.com/u/{host.username}
              {host.businessName ? ` · ${host.businessName}` : ""}
            </p>
          </div>
          <Link
            href="/"
            className="shrink-0 text-[12px] text-black/40 hover:text-black/70"
          >
            Filary
          </Link>
        </div>
        <nav className="mx-auto flex max-w-3xl gap-1 px-5 pb-3">
          {NAV.map((item) => {
            const href = `${base}${item.href}`;
            const isActive = active === item.id;
            return (
              <Link
                key={item.id}
                href={href}
                className={cn(
                  "rounded-[10px] px-3 py-1.5 text-[13px]",
                  isActive
                    ? "bg-[#F2F2F2] font-kraftig text-black"
                    : "text-black/50 hover:bg-[#F2F2F2] hover:text-black"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-8">{children}</main>
    </div>
  );
}
