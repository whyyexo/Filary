export type HeliosEventName =
  | "page_view"
  | "click"
  | "identify"
  | "account_created"
  | "login_attempt"
  | "login_success"
  | "login_failure"
  | "signup_attempt"
  | "custom";

export type HeliosUtm = {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
};

export type HeliosEvent = {
  name: HeliosEventName | string;
  path?: string;
  referrer?: string;
  title?: string;
  ts?: number;
  properties?: Record<string, unknown>;
};

export type HeliosCollectPayload = {
  visitorId: string;
  sessionId: string;
  events: HeliosEvent[];
  context?: {
    userAgent?: string;
    language?: string;
    languages?: string[];
    timezone?: string;
    screen?: Record<string, unknown>;
    viewport?: { w: number; h: number };
    utm?: HeliosUtm;
    landingPath?: string;
    campaign?: Record<string, unknown>;
    device?: Record<string, unknown>;
    connection?: Record<string, unknown>;
    page?: Record<string, unknown>;
    projectId?: string;
    [key: string]: unknown;
  };
  userId?: string;
  email?: string;
  signals?: HeliosBotSignals;
};

export type HeliosBotSignals = {
  fillMs?: number;
  honeypot?: string;
  hasPointer?: boolean;
  webdriver?: boolean;
  headlessHints?: number;
};

export type HeliosRiskResult = {
  score: number;
  isBot: boolean;
  reasons: string[];
  allow: boolean;
  challenge?: boolean;
};

export type HeliosAuthRequest = {
  email: string;
  password: string;
  mode: "login" | "signup";
  visitorId: string;
  sessionId: string;
  signals?: HeliosBotSignals;
  challengeToken?: string;
  betaCode?: string;
};

export type HeliosAuthResponse = {
  ok: boolean;
  risk: HeliosRiskResult;
  user?: { id: string; email: string };
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  accountExists?: boolean;
  retryAfterMs?: number;
  stored?: boolean;
  needsCode?: boolean;
};

/** Opaque first-party attribution blob supplied by the host app. */
export type HeliosCampaignTouch = Record<string, unknown> & {
  slug?: string;
  source?: string;
  medium?: string;
};

export type HeliosAttributionHooks = {
  /** Resolve current campaign/attribution for this page load. */
  resolve?: () => HeliosCampaignTouch | undefined;
  /** Return true the first time a campaign land should be tracked. */
  markLanded?: (slug: string) => boolean;
  /** Map a campaign touch into UTM fields. */
  toUtm?: (campaign: HeliosCampaignTouch) => HeliosUtm | undefined;
};
