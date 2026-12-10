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
    timezone?: string;
    screen?: { w: number; h: number };
    utm?: HeliosUtm;
    landingPath?: string;
  };
  signals?: HeliosBotSignals;
};

export type HeliosBotSignals = {
  /** Form fill time in ms (auth) */
  fillMs?: number;
  /** Honeypot field filled = bot */
  honeypot?: string;
  /** Pointer / touch interaction seen */
  hasPointer?: boolean;
  /** Webdriver / automation flag */
  webdriver?: boolean;
  /** Headless-ish hints from client */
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
  /** Anti-CSRF / challenge token from Helios */
  challengeToken?: string;
};

export type HeliosAuthResponse = {
  ok: boolean;
  risk: HeliosRiskResult;
  user?: { id: string; email: string };
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  retryAfterMs?: number;
};
