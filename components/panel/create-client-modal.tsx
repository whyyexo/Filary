"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  PanelField,
  PanelModal,
  panelInputClass,
  panelTextareaClass,
} from "@/components/ui/panel-modal";
import { ErrorMessage } from "@heroui/react";

import { AdaptiveSelect } from "@/components/ui/adaptive-select";
import { KivoButton } from "@/components/ui/kivo-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { ClientStatus, PanelClient } from "@/lib/panel/demo";
import {
  findClientByEmail,
  validateCreateClientFields,
  type AcquisitionSource,
  type CreateClientInput,
} from "@/lib/panel/mutations";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type Mode = "normal" | "advanced";

const MODES: { id: Mode; labelKey: string }[] = [
  { id: "normal", labelKey: "modals.normal" },
  { id: "advanced", labelKey: "modals.advanced" },
];

const STATUSES: { id: ClientStatus; labelKey: string }[] = [
  { id: "lead", labelKey: "modals.lead" },
  { id: "active", labelKey: "modals.active" },
  { id: "inactive", labelKey: "modals.inactive" },
];

const SOURCES: { id: AcquisitionSource; labelKey: string }[] = [
  { id: "direct", labelKey: "modals.sourceDirect" },
  { id: "referral", labelKey: "modals.sourceReferral" },
  { id: "instagram", labelKey: "modals.sourceInstagram" },
  { id: "linkedin", labelKey: "modals.sourceLinkedin" },
  { id: "website", labelKey: "modals.sourceWebsite" },
  { id: "storefront", labelKey: "modals.sourceStorefront" },
  { id: "other", labelKey: "modals.sourceOther" },
];

const CONTACT_PREFS: {
  id: "email" | "phone" | "either";
  labelKey: string;
}[] = [
  { id: "either", labelKey: "modals.either" },
  { id: "email", labelKey: "modals.contactEmail" },
  { id: "phone", labelKey: "modals.contactPhone" },
];

const MARKERS = [
  { color: "#1C8A5C", hint: "Growth" },
  { color: "#007AFF", hint: "Accent" },
  { color: "#C1443A", hint: "Attention" },
  { color: "#8E8E93", hint: "Neutral" },
  { color: "#F2896B", hint: "Warm" },
  { color: "#3D3A8C", hint: "Deep" },
] as const;

const emptyForm = {
  firstName: "",
  lastName: "",
  company: "",
  email: "",
  phone: "",
  status: "lead" as ClientStatus,
  acquisitionSource: "direct" as AcquisitionSource,
  markerColor: "" as string,
  markerHint: "",
  notes: "",
  website: "",
  city: "",
  country: "",
  preferredContact: "either" as "email" | "phone" | "either",
};

function formFromClient(client: PanelClient) {
  return {
    ...emptyForm,
    firstName: client.firstName || "",
    lastName: client.lastName || "",
    company: client.company || "",
    email: client.email || "",
    phone: client.phone || "",
    status: client.status,
    acquisitionSource: (client.acquisitionSource as AcquisitionSource) || "direct",
    markerColor: client.markerColor || "",
    markerHint: client.markerHint || "",
    notes: client.notes || "",
  };
}

export type ClientModalDefaults = {
  company?: string;
  editClient?: PanelClient;
};

export function CreateClientModal({
  open,
  onClose,
  onSubmit,
  busy,
  error,
  defaults,
  existingClients = [],
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    input: CreateClientInput,
    opts?: { allowDuplicateEmail?: boolean }
  ) => Promise<void> | void;
  busy?: boolean;
  error?: string | null;
  defaults?: ClientModalDefaults;
  existingClients?: PanelClient[];
}) {
  const { t } = usePanelLocale();
  const [mode, setMode] = useState<Mode>("normal");
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"firstName" | "lastName" | "company" | "email" | "phone", string>>
  >({});
  const [duplicate, setDuplicate] = useState<PanelClient | null>(null);
  const wasOpen = useRef(false);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const editing = Boolean(defaults?.editClient);
  const modes = MODES.map((m) => ({ id: m.id, label: t(m.labelKey) }));
  const statuses = STATUSES.map((s) => ({ id: s.id, label: t(s.labelKey) }));
  const contactPrefs = CONTACT_PREFS.map((c) => ({
    id: c.id,
    label: t(c.labelKey),
  }));

  useEffect(() => {
    if (open && !wasOpen.current) {
      setMode("normal");
      setFieldErrors({});
      setDuplicate(null);
      if (defaults?.editClient) {
        setForm(formFromClient(defaults.editClient));
      } else {
        setForm({
          ...emptyForm,
          company: defaults?.company ?? "",
        });
      }
    }
    wasOpen.current = open;
  }, [open, defaults?.company, defaults?.editClient]);

  function patch<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key as keyof typeof next];
      return next;
    });
    if (key === "email") setDuplicate(null);
  }

  function fieldMessage(code: string | undefined, field: string) {
    if (!code) return null;
    if (code === "required") {
      if (field === "firstName") return t("modals.errFirstName");
      if (field === "lastName") return t("modals.errLastName");
      if (field === "company") return t("modals.errCompany");
    }
    if (code === "invalid") {
      if (field === "email") return t("modals.errEmail");
      if (field === "phone") return t("modals.errPhone");
    }
    return code;
  }

  async function handleSubmit(
    e: React.FormEvent,
    opts?: { allowDuplicateEmail?: boolean }
  ) {
    e.preventDefault();
    if (busy) return;

    const input: CreateClientInput = {
      firstName: form.firstName,
      lastName: form.lastName,
      company: form.company,
      status: form.status,
      email: form.email || undefined,
      phone: form.phone || undefined,
      markerColor: form.markerColor || undefined,
      markerHint:
        form.markerHint.trim() ||
        MARKERS.find((m) => m.color === form.markerColor)?.hint,
    };

    if (mode === "advanced") {
      input.acquisitionSource = form.acquisitionSource;
      input.notes = form.notes || undefined;
      input.website = form.website || undefined;
      input.city = form.city || undefined;
      input.country = form.country || undefined;
      input.preferredContact = form.preferredContact;
    }

    const errors = validateCreateClientFields(input);
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      const order = ["firstName", "lastName", "company", "email", "phone"] as const;
      const first = order.find((k) => errors[k]);
      const refs = {
        firstName: firstNameRef,
        lastName: lastNameRef,
        company: companyRef,
        email: emailRef,
        phone: phoneRef,
      };
      if (first) refs[first].current?.focus();
      return;
    }

    if (!opts?.allowDuplicateEmail) {
      const match = findClientByEmail(
        existingClients,
        input.email,
        defaults?.editClient?.id
      );
      if (match) {
        setDuplicate(match);
        emailRef.current?.focus();
        return;
      }
    }

    setDuplicate(null);
    await onSubmit(input, opts);
  }

  return (
    <PanelModal
      open={open}
      onClose={onClose}
      title={editing ? t("modals.editClient") : t("modals.addClient")}
      description={
        editing ? t("modals.editClientDesc") : t("modals.addClientDesc")
      }
      wide={mode === "advanced"}
    >
      <form
        onSubmit={(e) => handleSubmit(e)}
        className="space-y-4"
        noValidate
      >
        <SegmentedControl
          options={modes}
          value={mode}
          onChange={setMode}
          layoutId="create-client-mode"
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <PanelField label={t("modals.firstName")} required>
            <input
              ref={firstNameRef}
              className={panelInputClass}
              value={form.firstName}
              onChange={(e) => patch("firstName", e.target.value)}
              placeholder="Alex"
              autoFocus
              aria-invalid={Boolean(fieldErrors.firstName)}
            />
            {fieldErrors.firstName ? (
              <p className="mt-1 text-[12px] text-[var(--panel-danger)]">
                {fieldMessage(fieldErrors.firstName, "firstName")}
              </p>
            ) : null}
          </PanelField>
          <PanelField label={t("modals.lastName")} required>
            <input
              ref={lastNameRef}
              className={panelInputClass}
              value={form.lastName}
              onChange={(e) => patch("lastName", e.target.value)}
              placeholder="Martin"
              aria-invalid={Boolean(fieldErrors.lastName)}
            />
            {fieldErrors.lastName ? (
              <p className="mt-1 text-[12px] text-[var(--panel-danger)]">
                {fieldMessage(fieldErrors.lastName, "lastName")}
              </p>
            ) : null}
          </PanelField>
        </div>

        <PanelField label={t("modals.company")} required>
          <input
            ref={companyRef}
            className={panelInputClass}
            value={form.company}
            onChange={(e) => patch("company", e.target.value)}
            placeholder="Studio name"
            aria-invalid={Boolean(fieldErrors.company)}
          />
          {fieldErrors.company ? (
            <p className="mt-1 text-[12px] text-[var(--panel-danger)]">
              {fieldMessage(fieldErrors.company, "company")}
            </p>
          ) : null}
        </PanelField>

        <div className="grid gap-3 sm:grid-cols-2">
          <PanelField label={t("modals.email")}>
            <input
              ref={emailRef}
              type="email"
              className={panelInputClass}
              value={form.email}
              onChange={(e) => patch("email", e.target.value)}
              placeholder="client@email.com"
              aria-invalid={Boolean(fieldErrors.email) || Boolean(duplicate)}
            />
            {fieldErrors.email ? (
              <p className="mt-1 text-[12px] text-[var(--panel-danger)]">
                {fieldMessage(fieldErrors.email, "email")}
              </p>
            ) : null}
          </PanelField>
          <PanelField label={t("modals.phone")}>
            <input
              ref={phoneRef}
              className={panelInputClass}
              value={form.phone}
              onChange={(e) => patch("phone", e.target.value)}
              placeholder="+1…"
              aria-invalid={Boolean(fieldErrors.phone)}
            />
            {fieldErrors.phone ? (
              <p className="mt-1 text-[12px] text-[var(--panel-danger)]">
                {fieldMessage(fieldErrors.phone, "phone")}
              </p>
            ) : null}
          </PanelField>
        </div>

        {duplicate ? (
          <div className="rounded-[12px] bg-[var(--panel-hover)] px-3 py-2.5 text-[13px]">
            <p className="font-kraftig text-[var(--panel-text)]">
              {t("modals.duplicateEmail")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Link
                href={`/dashboard/clients/${duplicate.id}`}
                className="link-accent text-[13px]"
                onClick={onClose}
              >
                {t("modals.openExistingClient")}
              </Link>
              <button
                type="button"
                className="text-[13px] text-[var(--panel-text-muted)] underline-offset-2 hover:underline"
                disabled={busy}
                onClick={(e) =>
                  void handleSubmit(e as unknown as React.FormEvent, {
                    allowDuplicateEmail: true,
                  })
                }
              >
                {t("modals.createAnyway")}
              </button>
            </div>
          </div>
        ) : null}

        <div>
          <p className="mb-1.5 text-[12px] text-[var(--panel-text-muted)]">
            {t("modals.status")}
          </p>
          <SegmentedControl
            options={statuses}
            value={form.status}
            onChange={(status) => patch("status", status)}
            layoutId="create-client-status"
            size="sm"
          />
        </div>

        <div>
          <p className="mb-1.5 text-[12px] text-[var(--panel-text-muted)]">
            {t("modals.marker")}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => patch("markerColor", "")}
              className={cn(
                "h-8 rounded-[10px] px-2.5 text-[12px] transition-colors",
                !form.markerColor
                  ? "bg-[var(--panel-hover)] text-[var(--panel-text)]"
                  : "text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)]"
              )}
            >
              {t("modals.markerNone")}
            </button>
            {MARKERS.map((m) => (
              <button
                key={m.color}
                type="button"
                aria-label={m.hint}
                onClick={() => patch("markerColor", m.color)}
                className={cn(
                  "size-8 shrink-0 rounded-full border-2 transition-transform",
                  form.markerColor === m.color
                    ? "scale-105 border-[var(--panel-text)]"
                    : "border-transparent opacity-80 hover:opacity-100"
                )}
                style={{ background: m.color }}
              />
            ))}
          </div>
        </div>

        {mode === "advanced" ? (
          <>
            <PanelField
              label={t("modals.markerLabel")}
              hint={t("modals.markerLabelHint")}
            >
              <input
                className={panelInputClass}
                value={form.markerHint}
                onChange={(e) => patch("markerHint", e.target.value)}
                placeholder="VIP, retainer, overdue…"
              />
            </PanelField>

            <PanelField label={t("modals.acquisitionSource")}>
              <AdaptiveSelect
                variant="panel"
                value={form.acquisitionSource}
                onChange={(v) => patch("acquisitionSource", v)}
                options={SOURCES.map((s) => ({
                  id: s.id,
                  label: t(s.labelKey),
                }))}
              />
            </PanelField>

            <div>
              <p className="mb-1.5 text-[12px] text-[var(--panel-text-muted)]">
                {t("modals.preferredContact")}
              </p>
              <SegmentedControl
                options={contactPrefs}
                value={form.preferredContact}
                onChange={(v) => patch("preferredContact", v)}
                layoutId="create-client-contact"
                size="sm"
              />
            </div>

            <PanelField label={t("modals.website")}>
              <input
                className={panelInputClass}
                value={form.website}
                onChange={(e) => patch("website", e.target.value)}
                placeholder="https://"
              />
            </PanelField>

            <div className="grid gap-3 sm:grid-cols-2">
              <PanelField label={t("modals.city")}>
                <input
                  className={panelInputClass}
                  value={form.city}
                  onChange={(e) => patch("city", e.target.value)}
                  placeholder="Montréal"
                />
              </PanelField>
              <PanelField label={t("modals.country")}>
                <input
                  className={panelInputClass}
                  value={form.country}
                  onChange={(e) => patch("country", e.target.value)}
                  placeholder="Canada"
                />
              </PanelField>
            </div>

            <PanelField label={t("modals.notes")}>
              <textarea
                className={panelTextareaClass}
                value={form.notes}
                onChange={(e) => patch("notes", e.target.value)}
                placeholder="Context, preferences, next steps…"
              />
            </PanelField>
          </>
        ) : null}

        {error ? <ErrorMessage>{error}</ErrorMessage> : null}

        <div className="flex items-center justify-end gap-2 pt-1">
          <KivoButton
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={busy}
          >
            {t("modals.cancel")}
          </KivoButton>
          <KivoButton type="submit" disabled={busy}>
            {busy
              ? t("modals.creating")
              : editing
                ? t("modals.saveClient")
                : t("modals.createClient")}
          </KivoButton>
        </div>
      </form>
    </PanelModal>
  );
}
