"use client";

import { ExternalLink } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { PanelShell } from "@/components/panel/panel-shell";
import { KivoButton } from "@/components/ui/kivo-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { publicStorefrontPath } from "@/lib/files/slug";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { createAuthedSupabase } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

type ThemeId = "minimal" | "card" | "dark";
type SectionId = "overview" | "stats" | "clients" | "products" | "appearance";

const THEME_KEY = "filary_storefront_theme";

function toHandle(raw: string) {
  return (
    raw
      .trim()
      .toLowerCase()
      .replace(/_/g, "-")
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "studio"
  );
}

function sectionFromPath(pathname: string): SectionId {
  if (pathname.endsWith("/stats")) return "stats";
  if (pathname.endsWith("/clients")) return "clients";
  if (pathname.endsWith("/products")) return "products";
  if (pathname.endsWith("/appearance")) return "appearance";
  return "overview";
}

export default function PanelStorefrontPage() {
  const { t } = usePanelLocale();
  const pathname = usePathname() ?? "/dashboard/storefront";
  const section = sectionFromPath(pathname);
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const mode: "demo" | "live" =
    demoEnabled || !live.data?.workspaceId ? "demo" : "live";

  const [exists, setExists] = useState(mode === "demo");
  const [loaded, setLoaded] = useState(mode === "demo");
  const [handle, setHandle] = useState("studio");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [tagline, setTagline] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [theme, setTheme] = useState<ThemeId>("minimal");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY) as ThemeId | null;
      if (saved === "minimal" || saved === "card" || saved === "dark") {
        setTheme(saved);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (mode === "demo") {
        if (!cancelled) {
          setExists(true);
          setLoaded(true);
          setHandle("studio");
          setStatus("published");
          setTagline("Filary Studio");
          setBio("Design & product for freelancers.");
          setLocation("Montréal");
        }
        return;
      }
      if (!session?.accessToken || !live.data?.workspaceId) {
        if (!cancelled) {
          setExists(false);
          setLoaded(true);
        }
        return;
      }

      const created = createAuthedSupabase(session.accessToken);
      if (!created.ok) {
        if (!cancelled) setLoaded(true);
        return;
      }
      const { data } = await created.client
        .from("storefronts")
        .select("handle, status, bio, tagline, location")
        .eq("workspace_id", live.data.workspaceId)
        .maybeSingle();
      if (cancelled) return;
      if (!data) {
        setExists(false);
        setLoaded(true);
        return;
      }
      const row = data as {
        handle: string;
        status: "draft" | "published";
        bio: string;
        tagline: string;
        location: string;
      };
      setExists(true);
      setStatus(row.status);
      setTagline(row.tagline || "");
      setBio(row.bio || "");
      setLocation(row.location || "");
      if (row.handle) setHandle(row.handle);
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [mode, session?.accessToken, live.data?.workspaceId]);

  async function save(nextStatus?: "draft" | "published") {
    setBusy(true);
    setMsg(null);
    const published = nextStatus ?? status;
    const nextHandle = toHandle(handle);
    setHandle(nextHandle);

    if (mode === "demo") {
      setExists(true);
      setStatus(published);
      setMsg(
        published === "published"
          ? t("sell.storefrontPublished")
          : t("sell.storefrontDraftSaved"),
      );
      setBusy(false);
      return;
    }

    if (!session?.accessToken || !live.data?.workspaceId) {
      setMsg(t("sell.storefrontSessionMissing"));
      setBusy(false);
      return;
    }

    const created = createAuthedSupabase(session.accessToken);
    if (!created.ok) {
      setMsg(created.error);
      setBusy(false);
      return;
    }

    const { error } = await created.client.from("storefronts").upsert(
      {
        workspace_id: live.data.workspaceId,
        handle: nextHandle,
        status: published,
        bio,
        tagline,
        location,
      },
      { onConflict: "workspace_id" },
    );

    setBusy(false);
    if (error) {
      setMsg(error.message);
      return;
    }
    setExists(true);
    setStatus(published);
    setMsg(
      published === "published"
        ? t("sell.storefrontPublished")
        : t("sell.storefrontDraftSaved"),
    );
  }

  function createEmpty() {
    setExists(true);
    setHandle("studio");
    setTagline("");
    setBio("");
    setLocation("");
    setStatus("draft");
    setMsg(null);
  }

  function saveTheme(next: ThemeId) {
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* ignore */
    }
    setMsg(t("sell.themeSaved"));
  }

  const previewUrl = useMemo(() => publicStorefrontPath(handle), [handle]);
  const themes = [
    { id: "minimal" as const, label: t("sell.themeMinimal") },
    { id: "card" as const, label: t("sell.themeCard") },
    { id: "dark" as const, label: t("sell.themeDark") },
  ];

  if (!loaded) {
    return (
      <PanelShell title={t("sell.storefrontTitle")} wide hideSecondary>
        <div className="h-40 animate-pulse rounded-[var(--panel-radius-card)] bg-[var(--panel-card)]" />
      </PanelShell>
    );
  }

  if (!exists) {
    return (
      <PanelShell title={t("sell.storefrontTitle")} wide hideSecondary>
        <section className="mx-auto flex min-h-[min(60vh,520px)] max-w-[480px] flex-col items-center justify-center text-center">
          <p className="font-kraftig text-[22px] tracking-[-0.03em] text-[var(--panel-text)]">
            {t("sell.emptyTitle")}
          </p>
          <p className="mt-3 text-[14px] leading-6 text-[var(--panel-text-muted)]">
            {t("sell.emptyBody")}
          </p>
          <KivoButton type="button" className="mt-7" onClick={createEmpty}>
            {t("sell.emptyCta")}
          </KivoButton>
        </section>
      </PanelShell>
    );
  }

  return (
    <PanelShell
      title={t("sell.storefrontTitle")}
      wide
      headerActions={
        <a
          href={previewUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)]"
        >
          {t("sell.storefrontOpen")}
          <ExternalLink className="h-3 w-3 opacity-60" />
        </a>
      }
    >
      {section === "overview" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
          <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-6">
            <p className="mb-5 max-w-[42rem] text-[13px] leading-5 text-[var(--panel-text-muted)]">
              {t("sell.storefrontDesc")}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-[12px] text-[var(--panel-text-muted)]">
                {t("sell.storefrontHandle")}
                <input
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-[10px] bg-[var(--panel-bg)] px-3 text-[14px] text-[var(--panel-text)] outline-none ring-1 ring-[var(--panel-border)] focus:ring-2 focus:ring-[#007AFF]"
                />
                <span className="mt-1 block text-[11px]">
                  {t("sell.storefrontHandleHint")}
                </span>
              </label>
              <label className="block text-[12px] text-[var(--panel-text-muted)]">
                {t("sell.storefrontTagline")}
                <input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-[10px] bg-[var(--panel-bg)] px-3 text-[14px] text-[var(--panel-text)] outline-none ring-1 ring-[var(--panel-border)] focus:ring-2 focus:ring-[#007AFF]"
                />
              </label>
              <label className="block text-[12px] text-[var(--panel-text-muted)] sm:col-span-2">
                {t("sell.storefrontBio")}
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="mt-1.5 w-full rounded-[10px] bg-[var(--panel-bg)] px-3 py-2 text-[14px] text-[var(--panel-text)] outline-none ring-1 ring-[var(--panel-border)] focus:ring-2 focus:ring-[#007AFF]"
                />
              </label>
              <label className="block text-[12px] text-[var(--panel-text-muted)]">
                {t("sell.storefrontLocation")}
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-[10px] bg-[var(--panel-bg)] px-3 text-[14px] text-[var(--panel-text)] outline-none ring-1 ring-[var(--panel-border)] focus:ring-2 focus:ring-[#007AFF]"
                />
              </label>
              <div className="flex items-end text-[13px] text-[var(--panel-text-muted)]">
                {t("sell.storefrontStatus")}:{" "}
                <span className="ml-1 font-kraftig text-[var(--panel-text)]">
                  {status === "published"
                    ? t("sell.storefrontStatusPublished")
                    : t("sell.storefrontStatusDraft")}
                </span>
              </div>
            </div>

            {msg ? (
              <p className="mt-4 text-[13px] text-[var(--panel-growth)]">{msg}</p>
            ) : null}

            <div className="mt-5 flex flex-wrap gap-2">
              <KivoButton
                type="button"
                variant="secondary"
                disabled={busy}
                onClick={() => void save("draft")}
              >
                {t("sell.storefrontSaveDraft")}
              </KivoButton>
              <KivoButton
                type="button"
                disabled={busy}
                onClick={() => void save("published")}
              >
                {t("sell.storefrontPublish")}
              </KivoButton>
            </div>
          </section>

          <aside className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-4">
            <p className="mb-3 text-[12px] font-kraftig tracking-[0.04em] text-[var(--panel-text-muted)] uppercase">
              {t("sell.preview")}
            </p>
            <StorefrontPreview
              theme={theme}
              tagline={tagline || handle}
              bio={bio}
              location={location}
            />
          </aside>
        </div>
      ) : null}

      {section === "appearance" ? (
        <section className="rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] p-6">
          <p className="mb-4 text-[12px] text-[var(--panel-text-muted)]">
            {t("sell.theme")}
          </p>
          <SegmentedControl
            options={themes}
            value={theme}
            onChange={saveTheme}
            layoutId="storefront-theme"
          />
          <div className="mt-6 max-w-[360px]">
            <StorefrontPreview
              theme={theme}
              tagline={tagline || handle}
              bio={bio}
              location={location}
            />
          </div>
          {msg ? (
            <p className="mt-4 text-[13px] text-[var(--panel-growth)]">{msg}</p>
          ) : null}
        </section>
      ) : null}

      {section === "stats" ? (
        <EmptyPanel copy={t("sell.statsEmpty")} />
      ) : null}
      {section === "clients" ? (
        <EmptyPanel copy={t("sell.clientsEmpty")} />
      ) : null}
      {section === "products" ? (
        <EmptyPanel copy={t("sell.productsEmpty")} />
      ) : null}
    </PanelShell>
  );
}

function EmptyPanel({ copy }: { copy: string }) {
  return (
    <section className="flex min-h-[280px] items-center justify-center rounded-[var(--panel-radius-card)] bg-[var(--panel-card)] px-6 text-center">
      <p className="max-w-sm text-[14px] leading-6 text-[var(--panel-text-muted)]">
        {copy}
      </p>
    </section>
  );
}

function StorefrontPreview({
  theme,
  tagline,
  bio,
  location,
}: {
  theme: ThemeId;
  tagline: string;
  bio: string;
  location: string;
}) {
  const dark = theme === "dark";
  const card = theme === "card";
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[14px] border border-[var(--panel-border)] p-5",
        dark ? "bg-[#111113] text-white" : "bg-white text-[#141414]",
      )}
    >
      <div
        className={cn(
          "mx-auto flex h-12 w-12 items-center justify-center rounded-full text-[13px] font-kraftig",
          dark ? "bg-white/10" : "bg-[#F2F2F2]",
        )}
      >
        {tagline.slice(0, 1).toUpperCase() || "F"}
      </div>
      <p className="mt-3 text-center font-kraftig text-[15px] tracking-[-0.02em]">
        {tagline || "Storefront"}
      </p>
      {bio ? (
        <p
          className={cn(
            "mt-1.5 text-center text-[12px] leading-5",
            dark ? "text-white/55" : "text-[#6F6C66]",
          )}
        >
          {bio}
        </p>
      ) : null}
      {location ? (
        <p
          className={cn(
            "mt-1 text-center text-[11px]",
            dark ? "text-white/35" : "text-[#A3A3A3]",
          )}
        >
          {location}
        </p>
      ) : null}
      <div className="mt-4 space-y-2">
        {["Brand package", "Landing page"].map((label) => (
          <div
            key={label}
            className={cn(
              "px-3 py-2.5 text-center text-[12.5px] font-kraftig",
              card
                ? dark
                  ? "rounded-[12px] bg-white/10"
                  : "rounded-[12px] bg-[#F7F7F5]"
                : dark
                  ? "rounded-full border border-white/15"
                  : "rounded-full border border-[#E8E8E6]",
            )}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
