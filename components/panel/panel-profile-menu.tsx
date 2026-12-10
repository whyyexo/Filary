"use client";

import {
  Building2,
  Keyboard,
  Languages,
  LogOut,
  Monitor,
  Moon,
  Settings,
  Sun,
  SunMoon,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { useAuth } from "@/components/auth/AuthProvider";
import { PlusMark } from "@/components/panel/nav-icons";
import { ProfileOrb } from "@/components/panel/profile-orb";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import { getPanelIdentity } from "@/lib/panel/identity";
import {
  usePanelLocale,
  type PanelLang,
} from "@/lib/panel/panel-locale";
import {
  usePanelTheme,
  type PanelThemePreference,
} from "@/lib/panel/panel-theme";
import { cn } from "@/lib/utils";

type MenuItemId =
  | "profile"
  | "business"
  | "settings"
  | "shortcuts"
  | "plus"
  | "help"
  | "signout";

export function PanelProfileMenu() {
  const router = useRouter();
  const { session, signOut } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const { preference, setPreference } = usePanelTheme();
  const { t, lang, setLang } = usePanelLocale();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<MenuItemId | null>(null);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ top: 0, right: 16 });

  const email = session?.email || "";
  const identity = getPanelIdentity(session, demoEnabled);
  const displayName = identity.displayName;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onScroll = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open]);

  function openMenu() {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({
      top: rect.bottom + 8,
      right: Math.max(12, window.innerWidth - rect.right),
    });
    setHover(null);
    setOpen(true);
  }

  function handleSignOut() {
    setOpen(false);
    signOut();
    router.replace("/");
  }

  const close = () => setOpen(false);

  const menu: ReactNode =
    mounted &&
    open &&
    createPortal(
      <>
        <button
          type="button"
          aria-label={t("common.closeMenu")}
          className="fixed inset-0 z-[200] cursor-default bg-transparent"
          onClick={close}
        />
        <div
          role="menu"
          className="panel-pop fixed z-[210] w-[248px] overflow-hidden rounded-[12px] p-1.5 shadow-[0_4px_18px_rgba(0,0,0,0.06)]"
          style={{ top: pos.top, right: pos.right }}
          onMouseLeave={() => setHover(null)}
        >
          <div className="flex items-center gap-3 px-3 py-2.5">
            <ProfileOrb seed={identity.avatarSeed} className="h-9 w-9 shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-[13px] text-[var(--panel-text)]">
                {displayName}
              </p>
              <p className="mt-0.5 truncate text-[12px] text-[var(--panel-text-muted)]">
                {email}
              </p>
            </div>
          </div>

          <MenuRow
            id="profile"
            href="/dashboard/settings"
            label={t("menus.profile")}
            icon={<User className="h-4 w-4" strokeWidth={1.75} />}
            hover={hover}
            onHover={setHover}
            onNavigate={close}
          />
          <MenuRow
            id="business"
            href="/dashboard/settings"
            label={t("menus.business")}
            icon={<Building2 className="h-4 w-4" strokeWidth={1.75} />}
            hover={hover}
            onHover={setHover}
            onNavigate={close}
          />
          <MenuRow
            id="settings"
            href="/dashboard/settings"
            label={t("menus.settings")}
            icon={<Settings className="h-4 w-4" strokeWidth={1.75} />}
            hover={hover}
            onHover={setHover}
            onNavigate={close}
          />
          <MenuRow
            id="shortcuts"
            href="/dashboard/shortcuts"
            label={t("menus.shortcuts")}
            icon={<Keyboard className="h-4 w-4" strokeWidth={1.75} />}
            hover={hover}
            onHover={setHover}
            onNavigate={close}
          />
          <MenuRow
            id="plus"
            href="/pricing?return=/dashboard"
            label={
              <span className="inline-flex items-center gap-1.5">
                Filary
                <span
                  className="rounded-full px-1.5 py-0.5 text-[11px] font-kraftig tracking-[0.04em] text-white uppercase"
                  style={{
                    background:
                      "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)",
                  }}
                >
                  Plus
                </span>
              </span>
            }
            icon={<PlusMark className="h-4 w-4" />}
            hover={hover}
            onHover={setHover}
            onNavigate={close}
          />
          <div className="my-1 border-t border-[var(--panel-border)]" />
          <ThemeRow
            preference={preference}
            onChange={setPreference}
            onHover={() => setHover(null)}
            label={t("menus.theme")}
          />
          <LanguageRow
            lang={lang}
            onChange={setLang}
            onHover={() => setHover(null)}
            label={t("menus.language")}
          />
          <MenuRow
            id="signout"
            label={t("menus.signOut")}
            icon={<LogOut className="h-4 w-4" strokeWidth={1.75} />}
            hover={hover}
            onHover={setHover}
            onClick={handleSignOut}
            danger
          />
        </div>
      </>,
      document.body
    );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={cn(
          "inline-flex h-9 items-center gap-2 rounded-full bg-[var(--panel-pill)] py-1 pr-1.5 pl-3 text-[12px] transition-opacity hover:opacity-90",
          open && "opacity-90"
        )}
        aria-expanded={open}
        aria-haspopup="menu"
        title={displayName}
      >
        <span className="max-w-[140px] truncate">
          {displayName}
        </span>
        <ProfileOrb seed={identity.avatarSeed} className="h-6 w-6 shrink-0" />
      </button>
      {menu}
    </>
  );
}

function ThemeRow({
  preference,
  onChange,
  onHover,
  label,
}: {
  preference: PanelThemePreference;
  onChange: (preference: PanelThemePreference) => void;
  onHover: () => void;
  label: string;
}) {
  const { t } = usePanelLocale();
  const options: {
    id: PanelThemePreference;
    labelKey: string;
    icon: typeof Sun;
  }[] = [
    { id: "light", labelKey: "menus.light", icon: Sun },
    { id: "dark", labelKey: "menus.dark", icon: Moon },
    { id: "system", labelKey: "menus.system", icon: Monitor },
  ];

  return (
    <div
      className="flex items-center gap-2.5 rounded-[8px] px-2.5 py-1.5"
      onMouseEnter={onHover}
    >
      <SunMoon className="h-4 w-4 shrink-0 text-[var(--panel-text)]" strokeWidth={1.75} />
      <span className="min-w-0 flex-1 text-[13px] text-[var(--panel-text)]">
        {label}
      </span>
      <SegmentedControl
        size="sm"
        layoutId="profile-theme"
        value={preference}
        onChange={onChange}
        options={options.map((option) => {
          const Icon = option.icon;
          return {
            id: option.id,
            ariaLabel: t(option.labelKey),
            label: <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />,
          };
        })}
      />
    </div>
  );
}

function LanguageRow({
  lang,
  onChange,
  onHover,
  label,
}: {
  lang: PanelLang;
  onChange: (lang: PanelLang) => void;
  onHover: () => void;
  label: string;
}) {
  const options: { id: PanelLang; short: string; name: string }[] = [
    { id: "en", short: "EN", name: "English" },
    { id: "fr", short: "FR", name: "Français" },
  ];

  return (
    <div
      className="flex items-center gap-2.5 rounded-[8px] px-2.5 py-1.5"
      onMouseEnter={onHover}
    >
      <Languages
        className="h-4 w-4 shrink-0 text-[var(--panel-text)]"
        strokeWidth={1.75}
      />
      <span className="min-w-0 flex-1 text-[13px] text-[var(--panel-text)]">
        {label}
      </span>
      <SegmentedControl
        size="sm"
        layoutId="profile-lang"
        value={lang}
        onChange={onChange}
        options={options.map((option) => ({
          id: option.id,
          ariaLabel: option.name,
          label: option.short,
        }))}
      />
    </div>
  );
}

function MenuRow({
  id,
  label,
  icon,
  trailing,
  hover,
  onHover,
  href,
  onClick,
  onNavigate,
  danger,
}: {
  id: MenuItemId;
  label: ReactNode;
  icon?: ReactNode;
  trailing?: ReactNode;
  hover: MenuItemId | null;
  onHover: (id: MenuItemId) => void;
  href?: string;
  onClick?: () => void;
  onNavigate?: () => void;
  danger?: boolean;
}) {
  const active = hover === id;
  const className = cn(
    "flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-left text-[13px] text-[var(--panel-text)]",
    active && (danger ? "bg-[var(--panel-danger-hover)]" : "bg-[var(--panel-hover)]")
  );

  const content = (
    <>
      {icon ? <span className="shrink-0">{icon}</span> : null}
      <span className="min-w-0 flex-1">{label}</span>
      {trailing ? (
        <span className="shrink-0 text-[var(--panel-text)]">{trailing}</span>
      ) : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        role="menuitem"
        onMouseEnter={() => onHover(id)}
        onClick={onNavigate}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      role="menuitem"
      onMouseEnter={() => onHover(id)}
      onClick={onClick}
      className={className}
    >
      {content}
    </button>
  );
}
