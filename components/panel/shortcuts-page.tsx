"use client";

import { PanelShell } from "@/components/panel/panel-shell";
import { usePanelLocale } from "@/lib/panel/panel-locale";

type ShortcutRow = {
  keys: string[];
  labelKey: string;
};

const SHORTCUTS: { sectionKey: string; rows: ShortcutRow[] }[] = [
  {
    sectionKey: "shortcuts.general",
    rows: [
      { keys: ["⌘", "K"], labelKey: "shortcuts.openSearch" },
      { keys: ["Esc"], labelKey: "shortcuts.closeMenus" },
    ],
  },
  {
    sectionKey: "shortcuts.search",
    rows: [
      { keys: ["↑", "↓"], labelKey: "shortcuts.moveResults" },
      { keys: ["↵"], labelKey: "shortcuts.openResult" },
    ],
  },
  {
    sectionKey: "shortcuts.workspace",
    rows: [
      { keys: ["Create"], labelKey: "shortcuts.quickFromHeader" },
    ],
  },
];

function KeyCap({ label }: { label: string }) {
  return (
    <kbd className="inline-flex min-w-[28px] items-center justify-center rounded-md bg-[var(--panel-elevated)] px-2 py-1 text-[12px] font-kraftig text-[var(--panel-text)]">
      {label}
    </kbd>
  );
}

export default function PanelShortcutsPage() {
  const { t } = usePanelLocale();

  return (
    <PanelShell title={t("shortcuts.title")}>
      <div className="mx-auto w-full max-w-xl">
        <p className="text-[13px] text-[var(--panel-text-muted)]">
          {t("shortcuts.subtitle")}
        </p>

        <div className="mt-8 space-y-6">
          {SHORTCUTS.map((section) => (
            <section key={section.sectionKey}>
              <p className="mb-2 text-[11px] font-kraftig tracking-[0.08em] text-[var(--panel-text-muted)] uppercase">
                {t(section.sectionKey)}
              </p>
              <ul className="overflow-hidden rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]">
                {section.rows.map((row) => (
                  <li
                    key={row.labelKey}
                    className="flex items-center justify-between gap-4 border-b border-[var(--panel-border)] px-4 py-3.5 last:border-b-0"
                  >
                    <span className="text-[13px] text-[var(--panel-text)]">
                      {t(row.labelKey)}
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      {row.keys.map((key) => (
                        <KeyCap key={key} label={key} />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </PanelShell>
  );
}
