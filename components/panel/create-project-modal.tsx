"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  PanelField,
  PanelModal,
  panelInputClass,
} from "@/components/ui/panel-modal";
import { ErrorMessage } from "@heroui/react";

import { AdaptiveSelect } from "@/components/ui/adaptive-select";
import { KivoButton } from "@/components/ui/kivo-button";
import { PanelDatePicker } from "@/components/ui/panel-date-picker";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  getClientDisplayName,
  type PanelClient,
  type ProjectStatus,
} from "@/lib/panel/demo";
import type { CreateProjectInput } from "@/lib/panel/mutations";
import { usePanelLocale } from "@/lib/panel/panel-locale";

type Mode = "normal" | "advanced";

const MODES: { id: Mode; labelKey: string }[] = [
  { id: "normal", labelKey: "modals.normal" },
  { id: "advanced", labelKey: "modals.advanced" },
];

const STATUSES_NORMAL: { id: ProjectStatus; labelKey: string }[] = [
  { id: "upcoming", labelKey: "modals.upcoming" },
  { id: "active", labelKey: "modals.active" },
];

const STATUSES_ADVANCED: { id: ProjectStatus; labelKey: string }[] = [
  { id: "upcoming", labelKey: "modals.upcoming" },
  { id: "active", labelKey: "modals.active" },
  { id: "waiting", labelKey: "modals.waiting" },
  { id: "blocked", labelKey: "modals.blocked" },
  { id: "completed", labelKey: "modals.completed" },
];

export function CreateProjectModal({
  open,
  onClose,
  onSubmit,
  clients,
  busy,
  error,
  defaults,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: CreateProjectInput, clientName: string) => Promise<void> | void;
  clients: PanelClient[];
  busy?: boolean;
  error?: string | null;
  defaults?: { clientId?: string };
}) {
  const { t } = usePanelLocale();
  const [mode, setMode] = useState<Mode>("normal");
  const modes = MODES.map((m) => ({ id: m.id, label: t(m.labelKey) }));
  const [title, setTitle] = useState("");
  const [clientId, setClientId] = useState("");
  const [noClient, setNoClient] = useState(false);
  const [status, setStatus] = useState<ProjectStatus>("active");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [waitingLabel, setWaitingLabel] = useState("");
  const [progress, setProgress] = useState("");
  const wasOpen = useRef(false);

  const sortedClients = useMemo(
    () =>
      [...clients].sort((a, b) =>
        getClientDisplayName(a).localeCompare(getClientDisplayName(b))
      ),
    [clients]
  );

  useEffect(() => {
    if (open && !wasOpen.current) {
      setMode("normal");
      setTitle("");
      setStatus("active");
      setAmount("");
      setDueDate("");
      setWaitingLabel("");
      setProgress("");
      const preferred = defaults?.clientId || sortedClients[0]?.id || "";
      setNoClient(false);
      setClientId(preferred);
    }
    wasOpen.current = open;
  }, [open, defaults?.clientId, sortedClients]);

  useEffect(() => {
    if (!open || noClient || clientId) return;
    const next = defaults?.clientId || sortedClients[0]?.id;
    if (next) setClientId(next);
  }, [open, noClient, clientId, defaults?.clientId, sortedClients]);

  useEffect(() => {
    if (mode !== "normal") return;
    if (status === "waiting" || status === "blocked" || status === "completed") {
      setStatus("active");
    }
  }, [mode, status]);

  const selected = sortedClients.find((c) => c.id === clientId);
  const statusDefs = mode === "advanced" ? STATUSES_ADVANCED : STATUSES_NORMAL;
  const statuses = statusDefs.map((s) => ({ id: s.id, label: t(s.labelKey) }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!noClient && !clientId.trim()) return;
    const dollars = amount.trim() ? Number(amount.replace(",", ".")) : NaN;
    const progressNum = progress.trim() ? Number(progress) : NaN;
    const clientName = noClient
      ? t("clients.noClient")
      : selected
        ? getClientDisplayName(selected) || selected.company || t("modals.client")
        : t("modals.client");

    await onSubmit(
      {
        clientId: noClient ? undefined : clientId,
        title,
        status,
        amountCents: Number.isFinite(dollars)
          ? Math.round(dollars * 100)
          : null,
        dueDate: dueDate.trim() || null,
        waitingLabel:
          mode === "advanced" && waitingLabel.trim()
            ? waitingLabel.trim()
            : null,
        progress:
          mode === "advanced" && Number.isFinite(progressNum)
            ? progressNum
            : undefined,
      },
      clientName
    );
  }

  const canSubmit =
    title.trim().length > 0 && (noClient || Boolean(clientId.trim()));

  return (
    <PanelModal
      open={open}
      onClose={onClose}
      title={t("modals.newProject")}
      description={t("modals.newProjectDesc")}
      wide={mode === "advanced"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <SegmentedControl
          options={modes}
          value={mode}
          onChange={setMode}
          layoutId="create-project-mode"
        />

        <PanelField label={t("modals.title")} required>
          <input
            className={panelInputClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("modals.projectTitlePlaceholder")}
            required
            autoFocus
          />
        </PanelField>

        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={noClient}
              onChange={(e) => {
                const on = e.target.checked;
                setNoClient(on);
                if (on) setClientId("");
                else if (!clientId && sortedClients[0]) {
                  setClientId(sortedClients[0].id);
                }
              }}
              className="h-4 w-4 rounded border-[var(--panel-border)] accent-[var(--panel-inverse)]"
            />
            <span className="text-[13px] text-[var(--panel-text)]">
              {t("modals.noClientCheckbox")}
            </span>
          </label>

          {!noClient ? (
            <PanelField
              label={t("modals.client")}
              required
              hint={
                sortedClients.length === 0
                  ? t("modals.noClientsHint")
                  : undefined
              }
            >
              <AdaptiveSelect
                variant="panel"
                value={clientId}
                onChange={setClientId}
                placeholder={
                  sortedClients.length === 0
                    ? t("modals.noClientsYet")
                    : t("modals.selectClient")
                }
                options={sortedClients.map((c) => ({
                  id: c.id,
                  label: [
                    getClientDisplayName(c) || c.company || t("modals.client"),
                    c.company && getClientDisplayName(c) ? c.company : null,
                  ]
                    .filter(Boolean)
                    .join(" · "),
                }))}
              />
            </PanelField>
          ) : (
            <p className="rounded-[12px] bg-[var(--panel-card)] px-3 py-2 text-[12px] text-[var(--panel-text-muted)]">
              {t("modals.noClientHint")}
            </p>
          )}
        </div>

        <div>
          <p className="mb-1.5 text-[12px] text-[var(--panel-text-muted)]">
            {t("modals.status")}
          </p>
          <SegmentedControl
            options={statuses}
            value={
              statuses.some((s) => s.id === status) ? status : "active"
            }
            onChange={setStatus}
            layoutId="create-project-status"
            size="sm"
          />
        </div>

        <PanelField label={t("modals.amount")}>
          <input
            className={panelInputClass}
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))}
            placeholder="2500"
            inputMode="decimal"
          />
        </PanelField>

        {mode === "advanced" ? (
          <>
            <PanelDatePicker
              label={t("modals.dueDate")}
              value={dueDate}
              onChange={setDueDate}
            />

            <PanelField
              label={t("modals.waitingLabel")}
              hint={t("modals.waitingHint")}
            >
              <input
                className={panelInputClass}
                value={waitingLabel}
                onChange={(e) => setWaitingLabel(e.target.value)}
                placeholder={t("modals.waitingPlaceholder")}
              />
            </PanelField>

            <PanelField label={t("modals.progress")}>
              <input
                className={panelInputClass}
                value={progress}
                onChange={(e) =>
                  setProgress(e.target.value.replace(/[^\d]/g, "").slice(0, 3))
                }
                placeholder="0"
                inputMode="numeric"
              />
            </PanelField>
          </>
        ) : null}

        {error ? (
          <ErrorMessage>{error}</ErrorMessage>
        ) : null}

        <div className="flex items-center justify-end gap-2 pt-1">
          <KivoButton
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={busy}
          >
            {t("modals.cancel")}
          </KivoButton>
          <KivoButton type="submit" disabled={busy || !canSubmit}>
            {busy ? t("modals.creating") : t("modals.createProject")}
          </KivoButton>
        </div>
      </form>
    </PanelModal>
  );
}
