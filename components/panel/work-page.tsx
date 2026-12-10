"use client";

import { Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { GlassEmptyState } from "@/components/panel/glass-icon";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import {
  filterProjectsByQuery,
  filterProjectsByTab,
  getWorkProjects,
  type WorkTab,
} from "@/lib/panel/demo";
import { formatDueDate, formatMoney } from "@/lib/panel/format";
import { mapLiveProjects } from "@/lib/panel/live-map";
import { mergeDemoProjects } from "@/lib/panel/mutations";
import { usePanelCreate } from "@/lib/panel/panel-create";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

function parseWorkTab(value: string | null | undefined): WorkTab | null {
  if (value === "active" || value === "upcoming" || value === "completed") {
    return value;
  }
  return null;
}

function workTabFromPath(pathname: string | null): WorkTab {
  const section = pathname?.split("/")[3];
  return parseWorkTab(section) ?? "active";
}

export default function PanelWorkPage() {
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { openCreateProject } = usePanelCreate();
  const { t, lang } = usePanelLocale();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = workTabFromPath(pathname);
  const [query, setQuery] = useState("");
  const [demoTick, setDemoTick] = useState(0);

  useEffect(() => {
    const legacy = parseWorkTab(searchParams?.get("tab"));
    if (!legacy) return;
    const next =
      legacy === "active" ? "/dashboard/work" : `/dashboard/work/${legacy}`;
    router.replace(next);
  }, [searchParams, router]);

  useEffect(() => {
    const onStore = () => setDemoTick((n) => n + 1);
    window.addEventListener("kivo:demo-store", onStore);
    return () => window.removeEventListener("kivo:demo-store", onStore);
  }, []);

  const projects = useMemo(() => {
    void demoTick;
    if (!demoEnabled && live.data) return mapLiveProjects(live.data);
    return mergeDemoProjects(getWorkProjects(demoEnabled));
  }, [demoEnabled, live.data, demoTick]);

  const rows = useMemo(() => {
    return filterProjectsByQuery(filterProjectsByTab(projects, tab), query);
  }, [projects, tab, query]);

  return (
    <PanelShell
      title={t(
        tab === "active"
          ? "work.active"
          : tab === "upcoming"
            ? "work.upcoming"
            : "work.completed"
      )}
      headerActions={
        <KivoButton
          type="button"
          compact
          className="gap-1.5"
          onClick={() => openCreateProject()}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          {t("work.newProject")}
        </KivoButton>
      }
    >
      <div className="mb-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("work.search")}
          className="h-9 w-full rounded-full border border-[var(--panel-border)] bg-[var(--panel-bg)] px-4 text-[13px] outline-none placeholder:text-[var(--panel-text-muted)] focus-visible:ring-2 focus-visible:ring-[var(--panel-accent)] sm:max-w-[260px]"
        />
      </div>

      {!demoEnabled && live.status === "error" ? (
        <div className="mb-4 rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-4 py-3 text-[13px] text-[var(--panel-text-muted)]">
          {live.error}{" "}
          <button
            type="button"
            onClick={() => live.refresh()}
            className="text-[var(--panel-accent)] hover:underline"
          >
            {t("common.retry")}
          </button>
        </div>
      ) : null}

      {rows.length === 0 ? (
        <div className="mt-6">
          <GlassEmptyState
            iconSrc="/icons/empty-work.png?v=2"
            title={
              projects.length === 0
                ? t("work.startFirst")
                : t("work.noMatch")
            }
            hint={
              projects.length === 0
                ? t("work.startFirstHint")
                : t("work.noMatchHint")
            }
            action={
              <KivoButton
                type="button"
                className="gap-1.5"
                onClick={() => openCreateProject()}
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                {t("work.newProject")}
              </KivoButton>
            }
          />
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-[var(--panel-border)]">
          {rows.map((project) => {
            const due = formatDueDate(project.dueDate, lang);
            const overdue = due === t("common.overdue");
            return (
              <li key={project.id} className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-kraftig tracking-[-0.02em]">
                      {project.title}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[var(--panel-text-muted)]">
                      {project.clientName}
                      {project.waitingLabel ? ` · ${project.waitingLabel}` : ""}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    {project.amount != null ? (
                      <p className="text-[13px] tabular-nums text-[var(--panel-text-muted)]">
                        {formatMoney(project.amount)}
                      </p>
                    ) : null}
                    <p
                      className={cn(
                        "mt-0.5 text-[12px]",
                        overdue
                          ? "text-[var(--panel-danger)]"
                          : "text-[var(--panel-text-muted)]"
                      )}
                    >
                      {due}
                    </p>
                  </div>
                </div>
                {tab !== "completed" ? (
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-[var(--panel-elevated)]">
                    <div
                      className="h-full rounded-full bg-[var(--panel-inverse)]"
                      style={{ width: `${Math.min(100, project.progress)}%` }}
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </PanelShell>
  );
}
