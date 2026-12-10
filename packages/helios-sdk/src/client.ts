import { applyAdapterPath, type HeliosAdapter } from "./adapter";
import { collectDeviceContext } from "./device";
import type {
  HeliosAttributionHooks,
  HeliosAuthRequest,
  HeliosAuthResponse,
  HeliosBotSignals,
  HeliosCampaignTouch,
  HeliosCollectPayload,
  HeliosEvent,
  HeliosUtm,
} from "./types";

export type HeliosClientOptions = {
  /** Public panel / project key (not a secret). Alias: panelKey. */
  apiKey?: string;
  /** Same as apiKey — preferred name for multi-panel Helios. */
  panelKey?: string;
  /** Helios API origin, e.g. https://helios.getfilary.com — empty = remote off. */
  endpoint?: string;
  /** Logical project id stamped into context (multi-app on one Helios). */
  projectId?: string;
  autoPageviews?: boolean;
  flushIntervalMs?: number;
  disabled?: boolean;
  /**
   * Optional same-origin ingest for apps that mirror events locally
   * (e.g. Next `/api/helios/ingest`). Best-effort; never blocks UI.
   */
  localIngestUrl?: string;
  /** Host-app attribution (campaigns, cookies, etc.). */
  attribution?: HeliosAttributionHooks;
  /** Storage key prefix — isolate visitors across products on the same origin. */
  storagePrefix?: string;
  /** Host adapter — path maps / funnels so Helios wraps the product. */
  adapter?: HeliosAdapter;
};

type StoredIds = { visitorId: string; sessionId: string };

function rid(prefix: string): string {
  const a = Math.random().toString(36).slice(2);
  const b = Date.now().toString(36);
  return `${prefix}_${b}${a}`;
}

function readUtm(search: string): HeliosUtm | undefined {
  const q = new URLSearchParams(search);
  const utm: HeliosUtm = {
    source: q.get("utm_source") || undefined,
    medium: q.get("utm_medium") || undefined,
    campaign: q.get("utm_campaign") || undefined,
    term: q.get("utm_term") || undefined,
    content: q.get("utm_content") || undefined,
  };
  if (!utm.source && !utm.medium && !utm.campaign) return undefined;
  return utm;
}

function headlessHints(): number {
  if (typeof navigator === "undefined") return 0;
  let n = 0;
  const nav = navigator as Navigator & {
    webdriver?: boolean;
    languages?: string[];
    plugins?: { length: number };
  };
  if (nav.webdriver) n += 1;
  if (!nav.languages || nav.languages.length === 0) n += 1;
  if (nav.plugins && nav.plugins.length === 0) n += 1;
  return n;
}

function getPointerFlag(): boolean {
  return Boolean((window as Window & { __heliosPointer?: boolean }).__heliosPointer);
}

export class HeliosClient {
  private key: string;
  private endpoint: string;
  private projectId?: string;
  private queue: HeliosEvent[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private flushedOnce = false;
  private disabled: boolean;
  private landingPath: string;
  private utm?: HeliosUtm;
  private campaign?: HeliosCampaignTouch;
  private userId?: string;
  private email?: string;
  private localIngestUrl?: string;
  private attribution?: HeliosAttributionHooks;
  private adapter?: HeliosAdapter;
  private keys: { visitor: string; session: string; landing: string; utm: string };

  constructor(opts: HeliosClientOptions) {
    this.key = (opts.panelKey || opts.apiKey || "").trim();
    this.endpoint = (opts.endpoint || "").replace(/\/$/, "");
    this.projectId = opts.adapter?.projectId || opts.projectId;
    this.localIngestUrl = opts.localIngestUrl;
    this.attribution = opts.attribution;
    this.adapter = opts.adapter;
    this.disabled =
      Boolean(opts.disabled) ||
      typeof window === "undefined" ||
      !this.key;

    const prefix = opts.storagePrefix || (this.projectId ? `helios:${this.projectId}` : "helios");
    this.keys = {
      visitor: `${prefix}_vid`,
      session: `${prefix}_sid`,
      landing: `${prefix}_land`,
      utm: `${prefix}_utm`,
    };

    if (this.disabled) {
      this.landingPath = "/";
      return;
    }

    const existingLand = sessionStorage.getItem(this.keys.landing);
    this.landingPath = existingLand || window.location.pathname + window.location.search;
    if (!existingLand) sessionStorage.setItem(this.keys.landing, this.landingPath);

    this.campaign = this.attribution?.resolve?.();
    const campaignUtm =
      this.campaign && this.attribution?.toUtm
        ? this.attribution.toUtm(this.campaign)
        : this.campaign
          ? {
              source: typeof this.campaign.source === "string" ? this.campaign.source : undefined,
              medium: typeof this.campaign.medium === "string" ? this.campaign.medium : "social",
              campaign: typeof this.campaign.slug === "string" ? this.campaign.slug : undefined,
            }
          : undefined;

    const freshUtm = readUtm(window.location.search) || campaignUtm;
    if (freshUtm) {
      this.utm = freshUtm;
      sessionStorage.setItem(this.keys.utm, JSON.stringify(freshUtm));
    } else {
      try {
        this.utm = JSON.parse(sessionStorage.getItem(this.keys.utm) || "null") || undefined;
      } catch {
        this.utm = undefined;
      }
    }

    const onPointer = () => {
      (window as Window & { __heliosPointer?: boolean }).__heliosPointer = true;
      window.removeEventListener("pointerdown", onPointer);
    };
    window.addEventListener("pointerdown", onPointer, { once: true, passive: true });

    const flushMs = opts.flushIntervalMs ?? 4000;
    this.timer = setInterval(() => void this.flush(), flushMs);

    window.addEventListener("pagehide", () => void this.flush(true));
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") void this.flush(true);
    });

    const slug = typeof this.campaign?.slug === "string" ? this.campaign.slug : undefined;
    if (slug && this.attribution?.markLanded?.(slug)) {
      this.track("campaign_land", {
        ...this.campaign,
        href: window.location.href,
        referrer: document.referrer || null,
      });
    }

    if (opts.autoPageviews !== false) {
      this.page();
      const wrap = (type: "pushState" | "replaceState") => {
        const orig = history[type];
        history[type] = function (...args) {
          const ret = orig.apply(this, args as never);
          window.dispatchEvent(new Event("helios:navigate"));
          return ret;
        };
      };
      wrap("pushState");
      wrap("replaceState");
      window.addEventListener("popstate", () => this.page());
      window.addEventListener("helios:navigate", () => this.page());
    }
  }

  private ensureIds(): StoredIds {
    let visitorId = localStorage.getItem(this.keys.visitor);
    if (!visitorId) {
      visitorId = rid("v");
      localStorage.setItem(this.keys.visitor, visitorId);
    }
    let sessionId = sessionStorage.getItem(this.keys.session);
    if (!sessionId) {
      sessionId = rid("s");
      sessionStorage.setItem(this.keys.session, sessionId);
    }
    return { visitorId, sessionId };
  }

  ids(): StoredIds {
    if (this.disabled) return { visitorId: "ssr", sessionId: "ssr" };
    return this.ensureIds();
  }

  track(name: string, properties?: Record<string, unknown>) {
    if (this.disabled) return;
    const rawPath = window.location.pathname + window.location.search;
    this.queue.push({
      name,
      path: applyAdapterPath(rawPath, this.adapter),
      referrer: document.referrer || undefined,
      title: document.title,
      ts: Date.now(),
      properties: {
        ...properties,
        ...(this.adapter?.funnels ? { heliosFunnels: this.adapter.funnels } : {}),
      },
    });
    if (this.queue.length >= 12) void this.flush();
  }

  page(path?: string) {
    const mapped = path ? applyAdapterPath(path, this.adapter) : undefined;
    this.track("page_view", mapped ? { path: mapped } : undefined);
  }

  identify(userId: string, traits?: Record<string, unknown>) {
    this.userId = userId;
    if (typeof traits?.email === "string") this.email = traits.email;
    this.track("identify", {
      userId,
      campaign: this.campaign,
      ...traits,
    });
  }

  signals(extra?: Partial<HeliosBotSignals>): HeliosBotSignals {
    const nav = navigator as Navigator & { webdriver?: boolean };
    return {
      hasPointer: getPointerFlag(),
      webdriver: Boolean(nav.webdriver),
      headlessHints: headlessHints(),
      ...extra,
    };
  }

  async lookupEmail(email: string): Promise<{ ok: boolean; exists?: boolean; error?: string }> {
    if (!this.endpoint) return { ok: false, error: "Helios endpoint unset" };
    try {
      const res = await fetch(`${this.endpoint}/v1/auth/lookup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Helios-Key": this.key,
          "X-Helios-Client": "web/0.1",
        },
        body: JSON.stringify({ email: email.trim() }),
        credentials: "omit",
      });
      return (await res.json()) as { ok: boolean; exists?: boolean; error?: string };
    } catch {
      return { ok: false, error: "Network error" };
    }
  }

  async auth(
    input: Omit<HeliosAuthRequest, "visitorId" | "sessionId" | "signals"> & {
      signals?: Partial<HeliosBotSignals>;
    }
  ): Promise<HeliosAuthResponse> {
    if (!this.endpoint) {
      return {
        ok: false,
        risk: { score: 0, isBot: false, reasons: ["endpoint_unset"], allow: false },
        error: "Helios endpoint unset",
      };
    }
    const { visitorId, sessionId } = this.ids();
    const body: HeliosAuthRequest = {
      email: input.email,
      password: input.password,
      mode: input.mode,
      visitorId,
      sessionId,
      challengeToken: input.challengeToken,
      betaCode: input.betaCode,
      signals: this.signals(input.signals),
    };

    try {
      const res = await fetch(`${this.endpoint}/v1/auth`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Helios-Key": this.key,
          "X-Helios-Client": "web/0.1",
        },
        body: JSON.stringify(body),
        credentials: "omit",
      });

      const data = (await res.json()) as HeliosAuthResponse;
      if (data.ok && data.user) {
        this.identify(data.user.id, { email: data.user.email });
      } else if (!data.ok) {
        this.track(input.mode === "signup" ? "signup_attempt" : "login_attempt", {
          ok: false,
        });
      }
      return data;
    } catch {
      return {
        ok: false,
        risk: {
          score: 0,
          isBot: false,
          reasons: ["network_error"],
          allow: false,
        },
        error: "Network error",
      };
    }
  }

  async flush(useBeacon = false) {
    if (this.disabled || this.queue.length === 0) return;
    const { visitorId, sessionId } = this.ids();
    const events = this.queue.splice(0, this.queue.length);

    const device = collectDeviceContext();
    const payload: HeliosCollectPayload = {
      visitorId,
      sessionId,
      events: events.map((event) => ({
        ...event,
        properties: {
          ...event.properties,
          campaign: this.campaign,
        },
      })),
      userId: this.userId,
      email: this.email,
      context: {
        ...device,
        utm: this.utm,
        landingPath: this.landingPath,
        campaign: this.campaign,
        projectId: this.projectId,
      },
      signals: this.signals(),
    };

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Helios-Key": this.key,
      "X-Helios-Client": "web/0.1",
    };
    const body = JSON.stringify(payload);

    try {
      if (this.localIngestUrl) {
        void fetch(this.localIngestUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            visitorId,
            sessionId,
            userId: this.userId,
            email: this.email,
            campaign: this.campaign,
            events: payload.events,
            context: payload.context,
          }),
          keepalive: true,
          credentials: "same-origin",
        }).catch(() => {
          // local ingest is best-effort
        });
      }

      if (this.endpoint && this.key && this.key !== "local") {
        const url = `${this.endpoint}/v1/collect`;
        const send = () =>
          fetch(url, {
            method: "POST",
            headers,
            body,
            credentials: "omit",
            keepalive: true,
          }).catch(() => {
            this.queue.unshift(...events);
          });

        if (useBeacon) {
          void send();
        } else if (!this.flushedOnce && "requestIdleCallback" in window) {
          this.flushedOnce = true;
          (
            window as Window & {
              requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => void;
            }
          ).requestIdleCallback(() => void send(), { timeout: 2000 });
        } else {
          void send();
        }
      }
    } catch {
      this.queue.unshift(...events);
    }
  }

  destroy() {
    if (this.timer) clearInterval(this.timer);
    void this.flush(true);
  }
}

let singleton: HeliosClient | null = null;

export function initHelios(opts: HeliosClientOptions): HeliosClient {
  if (singleton) singleton.destroy();
  singleton = new HeliosClient(opts);
  return singleton;
}

export function getHelios(): HeliosClient | null {
  return singleton;
}
