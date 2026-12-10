"use client";

import {
  BarChart3,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Eye,
  Folder,
  Gift,
  LayoutGrid,
  Link2,
  Menu,
  MessageSquare,
  Package,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Shield,
  Sparkles,
  Store,
  UserRound,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { useAuth } from "@/components/auth/AuthProvider";
import { FILARY_LOGO_BLACK, FILARY_LOGO_WHITE } from "@/lib/brand/logos";
import {
  NavClientsIcon,
  NavEarnIcon,
  NavHomeIcon,
  NavInvoiceIcon,
  NavStatsIcon,
  NavWorkIcon,
  PlusMark,
} from "@/components/panel/nav-icons";
import { FilesLibrariesNav } from "@/components/panel/files-libraries-nav";
import { openPanelSearch } from "@/components/panel/panel-search";
import { PanelProfileMenu } from "@/components/panel/panel-profile-menu";
import { ProductTourHost } from "@/components/onboarding/product-tour";
import { SetupStrip } from "@/components/panel/setup-strip";
import { PanelQuickActions } from "@/components/panel/panel-quick-actions";
import { PanelTopMenu } from "@/components/panel/panel-top-menu";
import { FilaryOrb } from "@/components/ui/filary-orb";
import { isAdminSession } from "@/lib/admin/access";
import { useGalleryMode } from "@/lib/panel/gallery-mode";
import {
  bottomRailAreas,
  isNavChildActive,
  railAreas,
  resolvePanelArea,
  switchableAreas,
  type PanelAreaDef,
  type PanelAreaId,
  type PanelCreateAction,
  type PanelNavIconId,
} from "@/lib/panel/nav";
import { usePanelCreate } from "@/lib/panel/panel-create";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { usePanelTheme } from "@/lib/panel/panel-theme";
import { trackHelios } from "@/lib/helios/track";
import { cn } from "@/lib/utils";

type NavIcon = ComponentType<{ className?: string; active?: boolean }>;

const COLLAPSE_KEY = "filary_panel_secondary_collapsed";

function FilesIcon({ className }: { className?: string; active?: boolean }) {
  return <Folder className={className} strokeWidth={1.75} />;
}

function AiIcon({
  className,
  active,
}: {
  className?: string;
  active?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center justify-center", className)}>
      <FilaryOrb
        size={18}
        tone="brand"
        variant="icon"
        mood={active ? "attentive" : "rest"}
      />
    </span>
  );
}

function ConversationIcon({
  className,
}: {
  className?: string;
  active?: boolean;
}) {
  return <MessageSquare className={className} strokeWidth={1.75} />;
}

const AREA_ICONS: Record<PanelAreaId, NavIcon> = {
  home: NavHomeIcon,
  files: FilesIcon,
  ai: AiIcon,
  conversation: ConversationIcon,
  clients: NavClientsIcon,
  work: NavWorkIcon,
  money: NavInvoiceIcon,
  stats: NavStatsIcon,
  sell: NavEarnIcon,
  admin: AdminIcon,
  settings: SettingsIcon,
};

const CHILD_ICONS: Record<PanelNavIconId, LucideIcon> = {
  home: LayoutGrid,
  files: Folder,
  ai: Sparkles,
  conversation: MessageSquare,
  clients: Building2,
  work: Briefcase,
  invoice: CircleDollarSign,
  payment: Wallet,
  stats: BarChart3,
  earn: Gift,
  services: Sparkles,
  products: Package,
  storefront: Store,
  helios: Shield,
  referrals: Gift,
  links: Link2,
  preview: Eye,
  profile: UserRound,
  appearance: Palette,
  workspace: Users,
  overview: LayoutGrid,
  revenue: CircleDollarSign,
  advanced: BarChart3,
  upcoming: Clock3,
  completed: CheckCircle2,
};

function AdminIcon({ className }: { className?: string; active?: boolean }) {
  return <Shield className={className} strokeWidth={1.75} />;
}

function SettingsIcon({ className }: { className?: string; active?: boolean }) {
  return <Settings className={className} strokeWidth={1.75} />;
}

function createLabelKey(action: PanelCreateAction) {
  if (action === "client") return "menus.addClient";
  if (action === "project") return "work.newProject";
  if (action === "invoice") return "menus.newInvoice";
  return null;
}

const DROPDOWN_SURFACE =
  "panel-pop rounded-[12px] shadow-[0_4px_18px_rgba(0,0,0,0.06)]";

function ShortcutKeys({ keys, thenLabel }: { keys: string[]; thenLabel: string }) {
  return (
    <span className="ml-2 inline-flex items-center gap-1">
      {keys.map((key, i) => (
        <span key={`${key}-${i}`} className="inline-flex items-center gap-1">
          {i > 0 ? (
            <span className="text-[11px] text-[var(--panel-text-muted)]">
              {thenLabel}
            </span>
          ) : null}
          <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] border border-[#e0e0e0] bg-[#fafafa] px-1 font-mono text-[10px] font-medium tracking-wide text-[var(--panel-text)]">
            {key}
          </kbd>
        </span>
      ))}
    </span>
  );
}

function GoToTooltip({
  anchor,
  label,
  keys,
  thenLabel,
}: {
  anchor: DOMRect | null;
  label: string;
  keys?: string[];
  thenLabel?: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted || !anchor) return null;
  return createPortal(
    <div
      role="tooltip"
      className={cn(
        "pointer-events-none fixed z-[9999] inline-flex items-center px-2.5 py-1.5 text-[12px] leading-none text-[var(--panel-text)]",
        DROPDOWN_SURFACE
      )}
      style={{
        top: anchor.top + anchor.height / 2,
        left: anchor.right + 12,
        transform: "translateY(-50%)",
      }}
    >
      <span className="whitespace-nowrap">{label}</span>
      {keys && keys.length > 0 ? (
        <ShortcutKeys keys={keys} thenLabel={thenLabel || "then"} />
      ) : null}
    </div>,
    document.body
  );
}

function SecondaryLink({
  href,
  active,
  label,
  onNavigate,
  badge,
  Icon,
}: {
  href: string;
  active: boolean;
  label: string;
  onNavigate?: () => void;
  badge?: "plus";
  Icon: LucideIcon;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      data-active={active ? "true" : undefined}
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded-[10px] px-2.5 text-[13px] transition-colors",
        active
          ? "bg-[var(--panel-hover)] text-[var(--panel-text)]"
          : "text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
      )}
    >
      <Icon className="h-4 w-4 shrink-0 opacity-70" strokeWidth={1.75} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge === "plus" ? (
        <span
          className="shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-kraftig tracking-[0.04em] text-white uppercase"
          style={{
            background: "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)",
          }}
        >
          Plus
        </span>
      ) : null}
    </Link>
  );
}

function AreaSwitcher({
  area,
  areas,
  onNavigate,
}: {
  area: PanelAreaDef;
  areas: PanelAreaDef[];
  onNavigate?: () => void;
}) {
  const { t } = usePanelLocale();
  const [open, setOpen] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onScroll = () => setOpen(false);
    const timer = window.setTimeout(() => {
      document.addEventListener("mousedown", onDoc);
      document.addEventListener("keydown", onKey);
      window.addEventListener("scroll", onScroll, true);
      window.addEventListener("resize", onScroll);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [open]);

  function toggle() {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setMenuPos({ top: rect.bottom + 8, left: rect.left });
    setOpen((v) => !v);
  }

  const menu =
    mounted &&
    open &&
    createPortal(
      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        className={cn("fixed z-[9999] w-[248px] p-1.5", DROPDOWN_SURFACE)}
        style={{ top: menuPos.top, left: menuPos.left }}
        onMouseLeave={() => setHoverId(null)}
      >
        {areas.map((item, index) => {
          const Icon = AREA_ICONS[item.id];
          const active = item.id === area.id;
          const hovered = hoverId === item.id;
          const showDivider =
            item.railBottom && index > 0 && !areas[index - 1]?.railBottom;
          return (
            <div key={item.id}>
              {showDivider ? (
                <div className="my-1.5 border-t border-[#eee]" />
              ) : null}
              <Link
                href={item.href}
                role="menuitem"
                onMouseEnter={() => setHoverId(item.id)}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className={cn(
                  "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] text-[var(--panel-text)] transition-colors",
                  (hovered || active) && "bg-[var(--panel-hover)]"
                )}
              >
                <span className="relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center">
                  <Icon className="h-[18px] w-[18px]" active={active} />
                  {item.dot ? (
                    <span
                      className="absolute -top-0.5 -right-0.5 h-[6px] w-[6px] rounded-full bg-[#007AFF]"
                      aria-hidden
                    />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1 truncate">{t(item.labelKey)}</span>
                {active ? (
                  <Check
                    className="h-4 w-4 shrink-0 text-[var(--panel-text)]"
                    strokeWidth={2}
                  />
                ) : null}
              </Link>
            </div>
          );
        })}
      </div>,
      document.body
    );

  return (
    <div className="relative min-w-0 flex-1">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={t("nav.switchArea")}
        onClick={toggle}
        className={cn(
          "inline-flex h-8 max-w-full items-center gap-1.5 rounded-full px-3 text-left transition-colors",
          open ? "bg-[var(--panel-hover)]" : "hover:bg-[var(--panel-hover)]"
        )}
      >
        <span className="truncate text-[13px] font-kraftig tracking-[-0.01em] text-[var(--panel-text)]">
          {t(area.labelKey)}
        </span>
        <ChevronDown
          className="h-3.5 w-3.5 shrink-0 text-[var(--panel-text)]"
          strokeWidth={2}
        />
      </button>
      {menu}
    </div>
  );
}

function SecondaryNav({
  onNavigate,
  collapsed,
  onToggleCollapse,
  customBody,
}: {
  onNavigate?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  /** Replaces the default sub-links list (e.g. Intelligence history). */
  customBody?: ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const { session } = useAuth();
  const { t } = usePanelLocale();
  const gallery = useGalleryMode();
  const showAdmin = !gallery && isAdminSession(session?.email, session?.appRole);
  const area = resolvePanelArea(pathname, { showAdmin });
  const areas = switchableAreas({ showAdmin });
  const {
    openCreateClient,
    openCreateProject,
    openCreateInvoice,
    openCreatePayment,
  } = usePanelCreate();

  const createKey = createLabelKey(area.create ?? null);
  const [createOpen, setCreateOpen] = useState(false);
  const createWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!createOpen) return;
    function onDoc(e: MouseEvent) {
      if (!createWrapRef.current?.contains(e.target as Node)) {
        setCreateOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setCreateOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [createOpen]);

  const createItems = [
    {
      id: "client",
      label: t("menus.addClient"),
      run: () => openCreateClient(),
      primary: area.create === "client",
    },
    {
      id: "project",
      label: t("menus.newProject"),
      run: () => openCreateProject(),
      primary: area.create === "project",
    },
    {
      id: "invoice",
      label: t("menus.newInvoice"),
      run: () => openCreateInvoice(),
      primary: area.create === "invoice",
    },
    {
      id: "payment",
      label: t("search.actions.createPayment"),
      run: () => void openCreatePayment(),
      primary: false,
    },
  ].sort((a, b) => Number(b.primary) - Number(a.primary));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-0.5">
        <AreaSwitcher area={area} areas={areas} onNavigate={onNavigate} />
        <button
          type="button"
          onClick={() => openPanelSearch()}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--panel-text-muted)] transition-colors hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
          aria-label={t("common.search")}
          title={`${t("common.search")} ⌘K`}
        >
          <Search className="h-4 w-4" strokeWidth={1.75} />
        </button>
        {onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--panel-text-muted)] transition-colors hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
            aria-label={
              collapsed ? t("nav.expandSidebar") : t("nav.collapseSidebar")
            }
            title={collapsed ? t("nav.expandSidebar") : t("nav.collapseSidebar")}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
        ) : null}
      </div>

      {createKey ? (
        <div className="relative mb-3" ref={createWrapRef}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={createOpen}
            className="inline-flex h-8 w-full items-center justify-between gap-1.5 rounded-full bg-[var(--panel-hover)] px-3 text-[12.5px] font-kraftig text-[var(--panel-text)] transition-colors hover:opacity-90"
            onClick={() => setCreateOpen((v) => !v)}
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
              {t("nav.new")}
            </span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-[var(--panel-text-muted)] transition-transform",
                createOpen && "rotate-180",
              )}
              strokeWidth={2}
            />
          </button>
          {createOpen ? (
            <div
              role="menu"
              className={cn(
                "absolute top-[calc(100%+6px)] left-0 z-30 w-full min-w-[200px] overflow-hidden p-1",
                DROPDOWN_SURFACE,
              )}
            >
              {createItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center rounded-[9px] px-2.5 py-2 text-left text-[13px] text-[var(--panel-text)] hover:bg-[var(--panel-hover)]"
                  onClick={() => {
                    setCreateOpen(false);
                    item.run();
                    onNavigate?.();
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {customBody ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden pb-2">
          {customBody}
        </div>
      ) : area.id === "files" ? (
        <Suspense fallback={null}>
          <FilesLibrariesNav onNavigate={onNavigate} />
        </Suspense>
      ) : (
        <nav className="scrollbar-none flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto pb-2">
          {area.children.map((child) => {
            const active = isNavChildActive(pathname, child);
            const Icon = CHILD_ICONS[child.icon];
            return (
              <SecondaryLink
                key={child.href}
                href={child.href}
                active={active}
                label={t(child.labelKey)}
                onNavigate={onNavigate}
                badge={child.badge}
                Icon={Icon}
              />
            );
          })}
        </nav>
      )}

      <div className="mt-auto pt-3">
        <SetupStrip />
        <Link
          href="/pricing?return=/dashboard"
          onClick={() => {
            trackHelios("plus_click", { surface: "sidebar_banner" });
            onNavigate?.();
          }}
          className="mb-3 block rounded-[var(--panel-radius-card)] p-3.5 transition-opacity hover:opacity-[0.92]"
          style={{
            background: "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)",
          }}
        >
          <div className="flex items-center gap-1.5 text-white">
            <PlusMark className="h-3.5 w-3.5 shrink-0" />
            <span className="text-[11px] font-kraftig tracking-[0.06em] uppercase">
              Plus
            </span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-2">
            <p className="min-w-0 flex-1 text-[13px] leading-snug text-white">
              {t("nav.plusBanner")}
            </p>
            <ChevronRight
              className="mb-0.5 h-4 w-4 shrink-0 text-white/80"
              strokeWidth={2}
            />
          </div>
        </Link>
        <p className="px-1 pb-0.5 text-center text-[10px] tracking-[0.02em] text-[var(--panel-text-muted)]">
          {t("common.betaVersion")}
        </p>
      </div>
    </div>
  );
}

function IconRail({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname() ?? "";
  const { session } = useAuth();
  const { t } = usePanelLocale();
  const { theme } = usePanelTheme();
  const live = usePanelLive();
  const gallery = useGalleryMode();
  const showAdmin = !gallery && isAdminSession(session?.email, session?.appRole);
  const activeArea = resolvePanelArea(pathname, { showAdmin });
  const top = railAreas({ showAdmin });
  const bottom = bottomRailAreas({ showAdmin });
  const workspaceLabel =
    live.data?.workspaceKind === "agency"
      ? t("nav.agencies")
      : t("nav.personal");
  const [tip, setTip] = useState<{
    label: string;
    shortcut: string;
    rect: DOMRect;
  } | null>(null);
  const tipClear = useRef<number | null>(null);

  function showTip(el: HTMLElement, area: PanelAreaDef) {
    if (tipClear.current) {
      window.clearTimeout(tipClear.current);
      tipClear.current = null;
    }
    setTip({
      label: t("nav.goTo", { name: t(area.labelKey) }),
      shortcut: area.shortcut,
      rect: el.getBoundingClientRect(),
    });
  }

  function hideTip() {
    if (tipClear.current) window.clearTimeout(tipClear.current);
    tipClear.current = window.setTimeout(() => setTip(null), 60);
  }

  useEffect(() => {
    return () => {
      if (tipClear.current) window.clearTimeout(tipClear.current);
    };
  }, []);

  return (
    <aside
      className={cn(
        "relative z-30 flex w-[64px] shrink-0 flex-col items-center py-3",
        className
      )}
    >
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="mb-5 flex h-10 w-10 items-center justify-center rounded-[12px]"
        aria-label={`Filary ${workspaceLabel}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/filary-mark.svg"
          alt=""
          width={24}
          height={24}
          className={cn("h-6 w-6", theme === "dark" && "invert")}
        />
      </Link>

      <nav className="flex min-h-0 flex-1 flex-col items-center gap-2 overflow-y-auto px-2">
        {top.map((area) => {
          const active = activeArea.id === area.id;
          const Icon = AREA_ICONS[area.id];
          return (
            <Link
              key={area.id}
              href={area.href}
              onClick={onNavigate}
              aria-label={t("nav.goTo", { name: t(area.labelKey) })}
              data-active={active ? "true" : undefined}
              onMouseEnter={(e) => showTip(e.currentTarget, area)}
              onMouseLeave={hideTip}
              onFocus={(e) => showTip(e.currentTarget, area)}
              onBlur={hideTip}
              className={cn(
                "relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] transition-colors",
                active
                  ? "bg-[var(--panel-hover)] text-[var(--panel-text)]"
                  : "text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
              )}
            >
              <Icon className="h-[18px] w-[18px]" active={active} />
              {area.dot ? (
                <span
                  className="absolute top-1.5 right-1.5 h-[7px] w-[7px] rounded-full bg-[#007AFF] ring-2 ring-[var(--panel-card)]"
                  aria-hidden
                />
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-2 px-2 pt-3">
        {bottom.map((area) => {
          const active = activeArea.id === area.id;
          const Icon = AREA_ICONS[area.id];
          return (
            <Link
              key={area.id}
              href={area.href}
              onClick={onNavigate}
              aria-label={t("nav.goTo", { name: t(area.labelKey) })}
              data-active={active ? "true" : undefined}
              onMouseEnter={(e) => showTip(e.currentTarget, area)}
              onMouseLeave={hideTip}
              onFocus={(e) => showTip(e.currentTarget, area)}
              onBlur={hideTip}
              className={cn(
                "relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] transition-colors",
                active
                  ? "bg-[var(--panel-hover)] text-[var(--panel-text)]"
                  : "text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
              )}
            >
              <Icon className="h-[18px] w-[18px]" active={active} />
              {area.dot ? (
                <span
                  className="absolute top-1.5 right-1.5 h-[7px] w-[7px] rounded-full bg-[#007AFF] ring-2 ring-[var(--panel-card)]"
                  aria-hidden
                />
              ) : null}
            </Link>
          );
        })}
      </div>

      {tip ? (
        <GoToTooltip
          anchor={tip.rect}
          label={tip.label}
          keys={["G", tip.shortcut === "," ? "," : tip.shortcut.toUpperCase()]}
          thenLabel={t("nav.then")}
        />
      ) : null}
    </aside>
  );
}

function useGoThenShortcut(showAdmin: boolean) {
  const router = useRouter();
  const armed = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const areas = switchableAreas({ showAdmin });
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (!armed.current) {
        if (e.key.toLowerCase() === "g") {
          e.preventDefault();
          armed.current = true;
          if (timer.current) window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => {
            armed.current = false;
          }, 1000);
        }
        return;
      }

      const key = e.key.toLowerCase();
      const match = areas.find((a) => a.shortcut === key);
      armed.current = false;
      if (timer.current) window.clearTimeout(timer.current);
      if (!match) return;
      e.preventDefault();
      router.push(match.href);
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [router, showAdmin]);
}

export function PanelShell({
  children,
  detail,
  wide = false,
  title,
  hideTitle = false,
  hideSecondary: hideSecondaryProp = false,
  secondary,
  flush = false,
  headerLeading,
  headerActions,
}: {
  title?: string;
  children: ReactNode;
  detail?: ReactNode;
  wide?: boolean;
  hideTitle?: boolean;
  /** Force-hide the middle secondary rail (e.g. storefront empty state). */
  hideSecondary?: boolean;
  /** Replace default SecondaryNav (e.g. Intelligence chat history). */
  secondary?: ReactNode;
  /** Drop page padding so content can fill (chat). */
  flush?: boolean;
  headerLeading?: ReactNode;
  headerActions?: ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const { session } = useAuth();
  const { t } = usePanelLocale();
  const { theme } = usePanelTheme();
  const live = usePanelLive();
  const gallery = useGalleryMode();
  const showAdmin = !gallery && isAdminSession(session?.email, session?.appRole);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const area = resolvePanelArea(pathname, { showAdmin });
  const hideSecondary = hideSecondaryProp || area.id === "home";
  const activeChild =
    area.children.find((child) => isNavChildActive(pathname, child)) ??
    area.children[0];
  const pageTitle =
    title ?? (activeChild ? t(activeChild.labelKey) : t(area.labelKey));

  useGoThenShortcut(showAdmin);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      // ignore
    }
  }, []);

  function toggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  const workspaceLabel =
    live.data?.workspaceKind === "agency"
      ? t("nav.agencies")
      : t("nav.personal");

  return (
    <div className="relative flex h-dvh overflow-hidden bg-[var(--panel-card)] text-[var(--panel-text)]">
      <IconRail className="hidden md:flex" />

      <div className="relative z-10 m-2 ml-0 hidden min-w-0 flex-1 overflow-hidden rounded-[16px] bg-[var(--panel-bg)] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] md:flex">
        {!hideSecondary && !collapsed ? (
          <aside className="relative z-20 flex w-[232px] shrink-0 flex-col border-r border-[var(--panel-border)]/70 px-3 pb-3">
            <SecondaryNav
              collapsed={collapsed}
              onToggleCollapse={toggleCollapse}
              customBody={secondary}
            />
          </aside>
        ) : null}
        {!hideSecondary && collapsed ? (
          <div className="flex w-11 shrink-0 flex-col items-center border-r border-[var(--panel-border)]/70 pt-3">
            <button
              type="button"
              onClick={toggleCollapse}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--panel-text-muted)] transition-colors hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
              aria-label={t("nav.expandSidebar")}
              title={t("nav.expandSidebar")}
            >
              <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        ) : null}

        <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-x-hidden">
          <header className="flex h-12 shrink-0 items-center justify-between gap-3 px-5">
            <div className="flex min-w-0 items-center gap-3">
              {!hideTitle ? (
                <h1 className="truncate text-[13px] font-kraftig tracking-[-0.01em] text-[var(--panel-text)]">
                  {pageTitle}
                </h1>
              ) : null}
              {headerLeading}
            </div>
            <div className="flex min-w-0 items-center justify-end gap-1.5">
              {headerActions}
              <PanelQuickActions />
              <PanelTopMenu />
              <PanelProfileMenu />
            </div>
          </header>

          <div
            className={cn(
              "flex min-h-0 flex-1 overflow-hidden",
              detail && "divide-x divide-[var(--panel-border)]"
            )}
          >
            <main
              className={cn(
                "scrollbar-none min-h-0 min-w-0 flex-1",
                flush ? "overflow-hidden" : "overflow-y-auto",
              )}
            >
              <div
                className={cn(
                  "mx-auto w-full animate-[fadeSlideIn_280ms_ease-out]",
                  flush
                    ? "flex h-full min-h-0 max-w-none flex-col"
                    : cn(
                        hideSecondary ? "px-6 py-4 pb-8" : "px-7 py-6 pb-16",
                        wide || detail ? "max-w-none" : "max-w-[760px]",
                      ),
                )}
              >
                {children}
              </div>
            </main>

            {detail ? (
              <aside className="scrollbar-none hidden w-[360px] shrink-0 overflow-y-auto xl:block">
                <div className="p-5">{detail}</div>
              </aside>
            ) : null}
          </div>
        </div>
      </div>

      {/* Mobile */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-x-hidden bg-[var(--panel-bg)] md:hidden">
        <header
          className="h-14 shrink-0 gap-2 px-4"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0,1fr) auto minmax(0,1fr)",
            alignItems: "center",
          }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
              aria-label={t("common.open")}
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <Link
              href="/dashboard"
              className="flex min-w-0 items-center gap-2"
              aria-label={`Filary ${workspaceLabel}`}
            >
              <Image
                src={theme === "dark" ? FILARY_LOGO_WHITE : FILARY_LOGO_BLACK}
                alt="Filary"
                width={879}
                height={260}
                className="h-[18px] w-auto"
              />
            </Link>
          </div>
          <div />
          <div className="flex min-w-0 items-center justify-end gap-2">
            {headerActions}
            <PanelQuickActions />
            <PanelTopMenu />
            <PanelProfileMenu />
          </div>
        </header>
        <main
          className={cn(
            "scrollbar-none min-h-0 min-w-0 flex-1",
            flush ? "overflow-hidden" : "overflow-y-auto",
          )}
        >
          <div
            className={cn(
              "mx-auto w-full",
              flush
                ? "flex h-full min-h-0 max-w-none flex-col"
                : cn(
                    "px-5 py-5 pb-16",
                    wide || detail ? "max-w-none" : "max-w-[760px]",
                  ),
            )}
          >
            {children}
          </div>
        </main>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/30"
            aria-label={t("common.closeMenu")}
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(100%,320px)] bg-[var(--panel-card)] shadow-xl">
            <IconRail onNavigate={() => setMobileOpen(false)} />
            {!hideSecondary ? (
              <div className="m-2 ml-0 flex min-w-0 flex-1 flex-col rounded-[14px] bg-[var(--panel-bg)] px-3 pb-3 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
                <div className="flex h-12 items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
                    aria-label={t("common.close")}
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
                <SecondaryNav
                  onNavigate={() => setMobileOpen(false)}
                  customBody={secondary}
                />
              </div>
            ) : (
              <div className="flex flex-1 items-start justify-end p-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
                  aria-label={t("common.close")}
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
      <ProductTourHost />
    </div>
  );
}
