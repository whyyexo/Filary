"use client";

import { useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type ServiceStatus = {
  id: string;
  label: string;
  ok: boolean;
  latencyMs: number;
};

type StatusPayload = {
  ok: boolean;
  status: "operational" | "degraded";
  checkedAt?: string;
  services?: ServiceStatus[];
  bars: { id: string; ok: boolean; latencyMs: number }[];
};

const SERVICE_LABELS: Record<string, { en: string; fr: string }> = {
  app: { en: "App runtime", fr: "App" },
  auth: { en: "Auth", fr: "Auth" },
  api: { en: "API", fr: "API" },
};

const FALLBACK_SERVICES: ServiceStatus[] = [
  { id: "app", label: "App", ok: true, latencyMs: 0 },
  { id: "auth", label: "Auth", ok: false, latencyMs: 0 },
  { id: "api", label: "API", ok: true, latencyMs: 0 },
];

function localizeLabel(service: ServiceStatus, lang: "en" | "fr") {
  return SERVICE_LABELS[service.id]?.[lang] ?? service.label;
}

function formatCheckedAt(iso: string | undefined, lang: "en" | "fr") {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    return d.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return null;
  }
}

function serviceDetail(
  service: ServiceStatus,
  lang: "en" | "fr"
): string {
  if (!service.ok) {
    return lang === "fr" ? "Indisponible" : "Down";
  }
  if (service.latencyMs <= 0) {
    return lang === "fr" ? "OK" : "OK";
  }
  if (service.latencyMs > 800) {
    return lang === "fr"
      ? `Lent · ${service.latencyMs} ms`
      : `Slow · ${service.latencyMs} ms`;
  }
  return `${service.latencyMs} ms`;
}

export function LandingStatus({
  onlineLabel,
  degradedLabel,
  lang = "en",
}: {
  onlineLabel: string;
  degradedLabel: string;
  lang?: "en" | "fr";
}) {
  const [data, setData] = useState<StatusPayload | null>(null);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      void fetch("/api/status", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((json: StatusPayload | null) => {
          if (!cancelled && json?.bars) setData(json);
        })
        .catch(() => {
          if (!cancelled) {
            setData({
              ok: false,
              status: "degraded",
              services: FALLBACK_SERVICES,
              bars: FALLBACK_SERVICES.map(({ id, ok, latencyMs }) => ({
                id,
                ok,
                latencyMs,
              })),
            });
          }
        });
    };
    load();
    const timer = window.setInterval(load, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const ok = data?.ok ?? true;
  const services: ServiceStatus[] =
    data?.services && data.services.length > 0
      ? data.services
      : (data?.bars ?? []).map((bar) => ({
          id: bar.id,
          label: bar.id,
          ok: bar.ok,
          latencyMs: bar.latencyMs,
        }));
  const bars =
    data?.bars ??
    services.map(({ id, ok: serviceOk, latencyMs }) => ({
      id,
      ok: serviceOk,
      latencyMs,
    }));
  const displayBars =
    bars.length > 0
      ? bars
      : [
          { id: "1", ok: true, latencyMs: 0 },
          { id: "2", ok: true, latencyMs: 0 },
          { id: "3", ok: true, latencyMs: 0 },
        ];

  const failing = services.filter((s) => !s.ok);
  const checkedLabel = formatCheckedAt(data?.checkedAt, lang);
  const L = lang === "fr" ? "fr" : "en";

  return (
    <div
      ref={rootRef}
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="inline-flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#E8C56A]/60"
        aria-describedby={open ? panelId : undefined}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <div className="flex items-end gap-[3px]" aria-hidden>
          {displayBars.map((bar) => {
            const height = bar.ok
              ? Math.max(7, Math.min(16, Math.round(18 - bar.latencyMs / 25)))
              : 6;
            return (
              <span
                key={bar.id}
                className={cn(
                  "w-[3px] rounded-full transition-colors",
                  bar.ok ? "bg-[#1C8A5C]" : "bg-[#C1443A]/80"
                )}
                style={{ height }}
              />
            );
          })}
        </div>
        <span
          className={cn(
            "text-[12px]",
            ok ? "text-[#1C8A5C]" : "text-[#C1443A]"
          )}
        >
          {ok ? onlineLabel : degradedLabel}
        </span>
      </button>

      <div
        id={panelId}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute bottom-full right-0 z-30 mb-2 w-[240px] origin-bottom-right rounded-xl bg-white p-3 shadow-[0_12px_40px_rgba(0,0,0,0.45)] ring-1 ring-[#E6E2D8] transition-all duration-150",
          "hidden md:block",
          open
            ? "translate-y-0 opacity-100"
            : "translate-y-1 opacity-0"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-kraftig tracking-[0.06em] text-[#8A857C] uppercase">
            {L === "fr" ? "Santé" : "Health"}
          </p>
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[10px] font-kraftig",
              ok
                ? "bg-[#1C8A5C]/15 text-[#1C8A5C]"
                : "bg-[#C1443A]/15 text-[#C1443A]"
            )}
          >
            {ok
              ? L === "fr"
                ? "Opérationnel"
                : "Operational"
              : L === "fr"
                ? "Perturbé"
                : "Degraded"}
          </span>
        </div>

        {!ok && failing.length > 0 ? (
          <p className="mt-2 text-[12px] leading-4 text-[#C1443A]/90">
            {L === "fr"
              ? `${failing.length} service${failing.length > 1 ? "s" : ""} en erreur`
              : `${failing.length} service${failing.length > 1 ? "s" : ""} failing`}
          </p>
        ) : null}

        <ul className="mt-2.5 flex flex-col gap-1.5">
          {services.map((service) => (
            <li
              key={service.id}
              className="flex items-center justify-between gap-3 rounded-lg px-1.5 py-1.5"
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    service.ok ? "bg-[#1C8A5C]" : "bg-[#C1443A]"
                  )}
                />
                <span className="truncate text-[12px] text-[#3F3C38]">
                  {localizeLabel(service, L)}
                </span>
              </span>
              <span
                className={cn(
                  "shrink-0 text-[11px] tabular-nums",
                  service.ok
                    ? service.latencyMs > 800
                      ? "text-[#C1443A]/90"
                      : "text-[#8A857C]"
                    : "text-[#C1443A]"
                )}
              >
                {serviceDetail(service, L)}
              </span>
            </li>
          ))}
        </ul>

        {checkedLabel ? (
          <p className="mt-2 border-t border-[#E6E2D8] pt-2 text-[10px] text-[#8A857C]">
            {L === "fr" ? "Vérifié" : "Checked"} · {checkedLabel}
          </p>
        ) : null}
      </div>
    </div>
  );
}
