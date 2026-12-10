"use client";

import { useEffect, useState } from "react";

import { PanelField, panelTextareaClass } from "@/components/ui/panel-modal";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "filary:reminder-settings";

export type ReminderScheduleKey = "minus3" | "plus1" | "plus7" | "plus14";

export type ReminderSettings = {
  enabled: Record<ReminderScheduleKey, boolean>;
  subjectTemplate: string;
  bodyTemplate: string;
};

const DEFAULT_ENABLED: ReminderSettings["enabled"] = {
  minus3: true,
  plus1: true,
  plus7: true,
  plus14: false,
};

export function readReminderSettings(lang: "en" | "fr"): ReminderSettings {
  const defaults: ReminderSettings = {
    enabled: { ...DEFAULT_ENABLED },
    subjectTemplate:
      lang === "fr"
        ? "Rappel : la facture {number} est en retard"
        : "Reminder: invoice {number} is overdue",
    bodyTemplate:
      lang === "fr"
        ? "Bonjour {name},\n\nPetit rappel : la facture {number} ({title}) de {amount} était due le {due} et reste ouverte.\n\nMerci,\n{business}"
        : "Hi {name},\n\nA quick reminder that invoice {number} ({title}) for {amount} was due on {due} and is still open.\n\nThank you,\n{business}",
  };
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<ReminderSettings>;
    return {
      enabled: { ...DEFAULT_ENABLED, ...(parsed.enabled || {}) },
      subjectTemplate: parsed.subjectTemplate || defaults.subjectTemplate,
      bodyTemplate: parsed.bodyTemplate || defaults.bodyTemplate,
    };
  } catch {
    return defaults;
  }
}

function writeReminderSettings(next: ReminderSettings) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

const SCHEDULE: { id: ReminderScheduleKey; labelKey: string }[] = [
  { id: "minus3", labelKey: "settings.remindMinus3" },
  { id: "plus1", labelKey: "settings.remindPlus1" },
  { id: "plus7", labelKey: "settings.remindPlus7" },
  { id: "plus14", labelKey: "settings.remindPlus14" },
];

export function RemindersSettingsCard() {
  const { t, lang } = usePanelLocale();
  const [settings, setSettings] = useState<ReminderSettings>(() =>
    readReminderSettings(lang)
  );

  useEffect(() => {
    setSettings(readReminderSettings(lang));
  }, [lang]);

  function patch(next: ReminderSettings) {
    setSettings(next);
    writeReminderSettings(next);
  }

  return (
    <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
      <h2 className="font-kraftig text-[15px] text-[var(--panel-text)]">
        {t("settings.remindersTitle")}
      </h2>
      <p className="mt-1 text-[13px] text-[var(--panel-text-muted)]">
        {t("settings.remindersHint")}
      </p>

      <ul className="mt-4 space-y-2">
        {SCHEDULE.map((row) => {
          const on = settings.enabled[row.id];
          return (
            <li key={row.id}>
              <button
                type="button"
                onClick={() =>
                  patch({
                    ...settings,
                    enabled: { ...settings.enabled, [row.id]: !on },
                  })
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left text-[13px] transition-colors",
                  on
                    ? "bg-[var(--panel-bg)] text-[var(--panel-text)]"
                    : "text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)]"
                )}
              >
                <span>{t(row.labelKey)}</span>
                <span
                  className={cn(
                    "inline-flex h-5 w-9 items-center rounded-full px-0.5 transition-colors",
                    on ? "bg-[var(--panel-growth)]" : "bg-[var(--panel-border)]"
                  )}
                  aria-hidden
                >
                  <span
                    className={cn(
                      "size-4 rounded-full bg-white transition-transform",
                      on ? "translate-x-4" : "translate-x-0"
                    )}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 space-y-3">
        <PanelField label={t("settings.remindSubjectLabel")}>
          <input
            className="flex h-10 w-full rounded-[12px] border border-[var(--panel-border)] bg-[var(--panel-bg)] px-3 text-[14px] text-[var(--panel-text)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--panel-accent)]"
            value={settings.subjectTemplate}
            onChange={(e) =>
              patch({ ...settings, subjectTemplate: e.target.value })
            }
          />
        </PanelField>
        <PanelField label={t("settings.remindBodyLabel")}>
          <textarea
            className={cn(panelTextareaClass, "bg-[var(--panel-bg)]")}
            rows={5}
            value={settings.bodyTemplate}
            onChange={(e) =>
              patch({ ...settings, bodyTemplate: e.target.value })
            }
          />
        </PanelField>
      </div>
    </section>
  );
}
