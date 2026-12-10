"use client";

import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { authPageHref } from "@/lib/auth/public-url";
import { LocaleMenu } from "@/components/ui/locale-menu";
import { landingCopy } from "@/lib/landing/copy";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { cn } from "@/lib/utils";

type NavItem = {
  id?: string;
  label: string;
  href: string;
  description?: string;
  icon?: string;
};

type MobilePanel = "root" | "features" | "company";

/** Keep hash links working from any page (e.g. /careers → /#explore). */
function siteHref(href: string) {
  if (href.startsWith("#")) return `/${href}`;
  return href;
}

const SHEET_EASE = [0.22, 1, 0.36, 1] as const;

const DOT_SPRING = {
  type: "spring" as const,
  stiffness: 520,
  damping: 32,
};

const DOT_CLOSED = [
  [0, 0],
  [1, 0],
  [2, 0],
  [0, 1],
  [1, 1],
  [2, 1],
  [0, 2],
  [1, 2],
  [2, 2],
] as const;

/** Open: diagonals of an X (unit 0–2). */
const DOT_OPEN = [
  [0.15, 0.15],
  [1.85, 0.15],
  [1.85, 0.15],
  [0.15, 0.15],
  [1, 1],
  [1.85, 1.85],
  [0.15, 1.85],
  [0.15, 1.85],
  [1.85, 1.85],
] as const;

const ICON_SIZE = 18;
const DOT_SIZE = 2.75;
const DOT_STEP = (ICON_SIZE - DOT_SIZE) / 2;

function NineDotMenuIcon({ open }: { open: boolean }) {
  return (
    <span
      className="relative block text-[#141414]"
      style={{ width: ICON_SIZE, height: ICON_SIZE }}
      aria-hidden
    >
      {DOT_CLOSED.map((_, i) => {
        const [cx, cy] = open ? DOT_OPEN[i] : DOT_CLOSED[i];
        // Mid-edge dots collapse into the X arms (overlap corners / center)
        const isMidEdge = i === 1 || i === 3 || i === 5 || i === 7;
        return (
          <motion.span
            key={i}
            className="absolute rounded-full bg-current"
            initial={false}
            animate={{
              left: cx * DOT_STEP,
              top: cy * DOT_STEP,
              width: DOT_SIZE,
              height: DOT_SIZE,
              opacity: open && isMidEdge ? 0.85 : 1,
              scale: open && i === 4 ? 0.85 : 1,
            }}
            transition={DOT_SPRING}
          />
        );
      })}
    </span>
  );
}

function hideMenuItems(container: HTMLElement | null) {
  if (!container) return;
  const items = container.querySelectorAll<HTMLElement>("[data-menu-anim]");
  gsap.killTweensOf(items);
  gsap.set(items, { opacity: 0, y: 14 });
}

function staggerIn(container: HTMLElement | null) {
  if (!container) return;
  const items = container.querySelectorAll<HTMLElement>("[data-menu-anim]");
  gsap.killTweensOf(items);
  gsap.set(items, { opacity: 0, y: 14 });
  gsap.to(items, {
    opacity: 1,
    y: 0,
    duration: 0.4,
    stagger: 0.05,
    ease: "power3.out",
    overwrite: true,
    onComplete: () => {
      gsap.set(items, { clearProps: "transform" });
    },
  });
}

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

function NavHoverMenu({
  label,
  items,
  variant = "list",
}: {
  label: string;
  items: readonly NavItem[];
  variant?: "list" | "features";
}) {
  const [open, setOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMenu = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => setOpen(false), 100);
  };

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  return (
    <div
      className="relative"
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        className={cn(
          "inline-flex items-center gap-1 text-[14px] leading-none tracking-[-0.01em] text-[#141414] transition-opacity duration-200",
          open ? "opacity-100" : "opacity-70 hover:opacity-100"
        )}
        aria-expanded={open}
        aria-haspopup="menu"
        onFocus={openMenu}
      >
        {label}
        <span className="inline-flex opacity-50 [perspective:28px]" aria-hidden>
          <motion.span
            className="inline-flex will-change-[transform,filter]"
            initial={false}
            animate={
              open
                ? {
                    rotateX: 180,
                    filter: ["blur(0px)", "blur(2.5px)", "blur(0px)"],
                  }
                : {
                    rotateX: 0,
                    filter: ["blur(0px)", "blur(2.5px)", "blur(0px)"],
                  }
            }
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: "preserve-3d" }}
          >
            <ChevronDown className="h-2.5 w-2.5" strokeWidth={1.5} />
          </motion.span>
        </span>
      </button>

      <div
        role="menu"
        className={cn(
          "absolute top-[calc(100%+12px)] left-0 z-30 origin-top overflow-hidden rounded-2xl bg-white shadow-[0_12px_40px_rgba(20,20,20,0.08)] ring-1 ring-[#E6E2D8] transition-all duration-150",
          variant === "features" ? "w-[440px] p-2" : "min-w-[240px] p-1.5",
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0"
        )}
      >
        {variant === "features" ? (
          <div className="grid grid-cols-2 gap-0.5">
            {items.map((item) => (
              <a
                key={item.label}
                href={siteHref(item.href)}
                role="menuitem"
                className={cn(
                  "group flex items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors duration-150 hover:bg-[#F1EFEB]",
                  (item.id === "ai" || item.id === "sales") && "col-span-2"
                )}
                onClick={() => setOpen(false)}
              >
                {item.icon ? (
                  <img
                    src={item.icon}
                    alt=""
                    className="mt-0.5 h-11 w-14 shrink-0 object-contain"
                  />
                ) : null}
                <span className="min-w-0 pt-0.5">
                  <span className="block text-[13px] font-kraftig tracking-[-0.01em] text-[#141414]">
                    {item.label}
                  </span>
                  {item.description ? (
                    <span className="mt-0.5 block text-[11px] leading-4 text-[#6F6C66]">
                      {item.description}
                    </span>
                  ) : null}
                </span>
              </a>
            ))}
          </div>
        ) : (
          items.map((item) => (
            <a
              key={item.label}
              href={siteHref(item.href)}
              role="menuitem"
              className="group flex items-center gap-3 rounded-lg px-2 py-2 text-left text-[13px] text-[#3F3C38] transition-colors duration-150 hover:bg-[#F1EFEB] hover:text-[#141414]"
              onClick={() => setOpen(false)}
            >
              {item.icon ? (
                <img
                  src={item.icon}
                  alt=""
                  className="h-9 w-12 shrink-0 object-contain"
                />
              ) : null}
              <span className="min-w-0 flex-1">{item.label}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-transparent transition-all duration-150 group-hover:text-[#8A857C]"
                strokeWidth={1.5}
                aria-hidden
              />
            </a>
          ))
        )}
      </div>
    </div>
  );
}

function MobileLinkRow({
  label,
  href,
  onClick,
  chevron,
  gradient,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  chevron?: boolean;
  gradient?: boolean;
}) {
  const className =
    "flex w-full items-center justify-between gap-3 py-2.5 text-left text-[22px] leading-[1.2] tracking-[-0.03em] text-[#141414] opacity-0";

  const labelNode = gradient ? (
    <span
      className="bg-clip-text text-transparent"
      style={{ backgroundImage: PLUS_GRADIENT }}
    >
      {label}
    </span>
  ) : (
    <span>{label}</span>
  );

  if (href) {
    return (
      <a href={href} data-menu-anim className={className} onClick={onClick}>
        {labelNode}
        {chevron ? (
          <ChevronRight
            className="h-4 w-4 shrink-0 text-[#8A857C]"
            strokeWidth={1.75}
          />
        ) : null}
      </a>
    );
  }

  return (
    <button
      type="button"
      data-menu-anim
      className={className}
      onClick={onClick}
    >
      {labelNode}
      {chevron ? (
        <ChevronRight
          className="h-4 w-4 shrink-0 text-[#8A857C]"
          strokeWidth={1.75}
        />
      ) : null}
    </button>
  );
}

export function LandingSiteHeader({
  logoUrl = "/filary-logo-black.png",
  loginHref = authPageHref(),
}: {
  logoUrl?: string;
  loginHref?: string;
}) {
  const { loggedIn, ready } = useAuth();
  const { lang } = usePanelLocale();
  const copy = landingCopy(lang);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [panel, setPanel] = useState<MobilePanel>("root");
  const [renderedSub, setRenderedSub] = useState<"features" | "company">(
    "features"
  );
  const rootPanelRef = useRef<HTMLDivElement>(null);
  const subPanelRef = useRef<HTMLDivElement>(null);

  const authed = ready && loggedIn;
  const navCtaHref = authed ? "/contact" : loginHref;
  const navCtaLabel = authed ? copy.nav.contact : copy.nav.logIn;
  const navSecondaryHref = authed ? "/dashboard" : "/contact";
  const navSecondaryLabel = authed ? copy.nav.dashboard : copy.nav.contact;
  const outlineHref = authed ? "/dashboard" : loginHref;
  const outlineLabel = authed ? copy.nav.dashboard : copy.nav.logIn;
  const filledHref = "/contact";
  const filledLabel = copy.nav.contact;

  const navCtaClass =
    "press-cta press-cta--accent inline-flex h-9 items-center justify-center px-4 font-kraftig text-[13px]";

  const closeMobile = () => {
    setMobileMenuOpen(false);
    setPanel("root");
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (panel !== "root") setPanel("root");
        else closeMobile();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen, panel]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (mq.matches) closeMobile();
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Hide on the same frame, then stagger after sheet / swipe settles
  useLayoutEffect(() => {
    if (!mobileMenuOpen) return;
    const target =
      panel === "root" ? rootPanelRef.current : subPanelRef.current;
    hideMenuItems(target);
    const delay = panel === "root" ? 320 : 180;
    const timer = window.setTimeout(() => staggerIn(target), delay);
    return () => window.clearTimeout(timer);
  }, [mobileMenuOpen, panel]);

  const openPanel = (next: "features" | "company") => {
    setRenderedSub(next);
    setPanel(next);
  };

  const subItems =
    renderedSub === "features" ? copy.explore : copy.company;
  const subTitle =
    renderedSub === "features" ? copy.nav.features : copy.nav.company;
  const showCategoryChrome = mobileMenuOpen && panel !== "root";

  return (
    <header className="fixed inset-x-0 top-0 z-[200]">
      <div
        className={cn(
          "relative z-[201] transition-colors duration-300",
          mobileMenuOpen ? "bg-white" : "bg-white/95 backdrop-blur-xl"
        )}
      >
        <div className="mx-auto flex h-14 w-full max-w-[1250px] items-center justify-between gap-3 px-5 md:h-[68px] md:gap-6 md:px-10">
          <div className="flex min-w-0 items-center gap-7">
            {/* Desktop logo */}
            <a href="/" className="hidden shrink-0 items-center md:inline-flex">
              <Image
                src={logoUrl}
                alt="Filary"
                width={860}
                height={278}
                className="w-auto object-contain"
                style={{ height: 30 }}
                priority
              />
            </a>

            {/* Mobile: logo at root · category chip + back in sub */}
            <div className="relative flex min-h-8 min-w-0 items-center md:hidden">
              <AnimatePresence mode="wait" initial={false}>
                {showCategoryChrome ? (
                  <motion.div
                    key={`cat-${renderedSub}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.22, ease: SHEET_EASE }}
                    className="flex min-w-0 items-center"
                  >
                    <button
                      type="button"
                      onClick={() => setPanel("root")}
                      className="inline-flex min-w-0 items-center gap-1 rounded-full bg-[#F2F2F2] py-1.5 pr-3 pl-1.5 font-kraftig text-[13px] tracking-[-0.01em] text-[#141414] transition-colors active:bg-[#E8E8E8]"
                      aria-label={copy.nav.back}
                    >
                      <ChevronLeft className="h-4 w-4 shrink-0" strokeWidth={2} />
                      <span className="truncate">{subTitle}</span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.a
                    key="logo-mobile"
                    href="/"
                    initial={mobileMenuOpen ? { opacity: 0, x: -6 } : false}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.22, ease: SHEET_EASE }}
                    className="inline-flex shrink-0 items-center"
                  >
                    <Image
                      src={logoUrl}
                      alt="Filary"
                      width={860}
                      height={278}
                      className="w-auto object-contain"
                      style={{ height: 24 }}
                      priority
                    />
                  </motion.a>
                )}
              </AnimatePresence>
            </div>

            <nav className="hidden items-center gap-6 md:flex">
              <NavHoverMenu
                label={copy.nav.features}
                items={copy.explore}
                variant="features"
              />
              <NavHoverMenu
                label={copy.nav.company}
                items={copy.company}
                variant="features"
              />
              <a
                href="/pricing"
                className="text-[14px] leading-none tracking-[-0.01em] text-[#141414] opacity-70 transition-opacity duration-200 hover:opacity-100"
              >
                {copy.nav.pricing}
              </a>
              <a
                href="/docs"
                className="text-[14px] leading-none tracking-[-0.01em] text-[#141414] opacity-70 transition-opacity duration-200 hover:opacity-100"
              >
                {copy.nav.news}
              </a>
            </nav>
          </div>

          <div className="relative z-10 flex items-center gap-1.5 md:gap-2.5">
            <div className="hidden items-center gap-2.5 md:flex">
              <LocaleMenu theme="light" openOnHover />
              <a
                href={navSecondaryHref}
                className="press-cta press-cta--paper inline-flex h-9 items-center justify-center px-4 font-kraftig text-[13px]"
              >
                {navSecondaryLabel}
              </a>
              <a href={navCtaHref} className={navCtaClass}>
                {navCtaLabel}
              </a>
            </div>

            {/* Closed → Log in · Open → Language */}
            {!mobileMenuOpen ? (
              <a href={navCtaHref} className={cn(navCtaClass, "md:hidden")}>
                {navCtaLabel}
              </a>
            ) : (
              <div className="md:hidden">
                <LocaleMenu theme="light" />
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                mobileMenuOpen ? closeMobile() : setMobileMenuOpen(true)
              }
              className="inline-flex h-10 w-10 items-center justify-center md:hidden"
              aria-expanded={mobileMenuOpen}
              aria-label={copy.nav.toggleMenu}
            >
              <NineDotMenuIcon open={mobileMenuOpen} />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence
        onExitComplete={() => {
          setPanel("root");
        }}
      >
        {mobileMenuOpen ? (
          <motion.nav
            key="mobile-sheet"
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.5, ease: SHEET_EASE }}
            className="fixed inset-0 z-[199] flex flex-col bg-white pt-14 md:hidden"
            aria-label={copy.nav.toggleMenu}
          >
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                {panel === "root" ? (
                  <motion.div
                    key="root"
                    ref={rootPanelRef}
                    initial={{ x: 0, opacity: 1 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: "-28%", opacity: 0 }}
                    transition={{ duration: 0.38, ease: SHEET_EASE }}
                    className="absolute inset-0 flex flex-col"
                  >
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-6 pb-4">
                      <MobileLinkRow
                        label={copy.nav.features}
                        chevron
                        onClick={() => openPanel("features")}
                      />
                      <MobileLinkRow
                        label={copy.nav.company}
                        chevron
                        onClick={() => openPanel("company")}
                      />
                      <MobileLinkRow
                        label={copy.nav.pricing}
                        href="/pricing"
                        onClick={closeMobile}
                      />
                      <MobileLinkRow
                        label={copy.nav.news}
                        href="/docs"
                        onClick={closeMobile}
                      />
                    </div>

                    <div className="shrink-0 px-6 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                      <div className="flex flex-col gap-3">
                        <a
                          href={outlineHref}
                          data-menu-anim
                          className="press-cta press-cta--paper inline-flex h-12 w-full items-center justify-center font-kraftig text-[15px] opacity-0"
                          onClick={closeMobile}
                        >
                          {outlineLabel}
                        </a>
                        <a
                          href={filledHref}
                          data-menu-anim
                          className="press-cta press-cta--accent inline-flex h-12 w-full items-center justify-center font-kraftig text-[15px] opacity-0"
                          onClick={closeMobile}
                        >
                          {filledLabel}
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="sub"
                    ref={subPanelRef}
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ duration: 0.4, ease: SHEET_EASE }}
                    className="absolute inset-0 flex flex-col"
                  >
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-5 pb-8">
                      {subItems.map((item) => (
                        <MobileLinkRow
                          key={item.label}
                          label={item.label}
                          href={siteHref(item.href)}
                          onClick={closeMobile}
                          gradient={item.id === "ai"}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
