"use client";

import { FileText, FolderKanban, Layers, Users } from "lucide-react";
import Link from "next/link";

import { usePanelLocale } from "@/lib/panel/panel-locale";

const ACTIONS = [
  {
    labelKey: "home.quickInvoice",
    href: "/dashboard/clients",
    icon: FileText,
  },
  {
    labelKey: "home.quickServices",
    href: "/dashboard/settings",
    icon: Layers,
  },
  {
    labelKey: "home.quickClients",
    href: "/dashboard/clients",
    icon: Users,
  },
  {
    labelKey: "home.quickProject",
    href: "/dashboard/work",
    icon: FolderKanban,
  },
] as const;

export function PanelQuickActions() {
  const { t } = usePanelLocale();

  return (
    <section className="mt-8">
      <div className="grid grid-cols-4 gap-3">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.labelKey}
              href={action.href}
              className="flex flex-col items-center gap-2 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-2 py-4 transition-opacity hover:opacity-[0.85]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--panel-elevated)]">
                <Icon className="h-4 w-4 text-[var(--panel-text)]" strokeWidth={1.75} />
              </span>
              <span className="text-[12px] font-kraftig text-[var(--panel-text)]">
                {t(action.labelKey)}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
