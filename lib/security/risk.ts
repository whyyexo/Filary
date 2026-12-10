import type { HeliosBotSignals, HeliosRiskResult } from "./types";

const BOT_UA =
  /bot|crawler|spider|curl|wget|python-requests|scrapy|headless|phantom|selenium|puppeteer|playwright/i;

type AssessInput = {
  userAgent?: string;
  signals?: HeliosBotSignals;
  /** Auth-only: email looks disposable / nonsense */
  email?: string;
  ipHitsLastMinute?: number;
};

export function assessRisk(input: AssessInput): HeliosRiskResult {
  let score = 0;
  const reasons: string[] = [];

  const ua = input.userAgent ?? "";
  if (!ua) {
    score += 25;
    reasons.push("missing_ua");
  } else if (BOT_UA.test(ua)) {
    score += 70;
    reasons.push("bot_ua");
  }

  if (input.signals?.webdriver) {
    score += 60;
    reasons.push("webdriver");
  }

  if (input.signals?.honeypot && input.signals.honeypot.trim().length > 0) {
    score += 90;
    reasons.push("honeypot");
  }

  if (typeof input.signals?.fillMs === "number") {
    if (input.signals.fillMs < 400) {
      score += 45;
      reasons.push("too_fast");
    } else if (input.signals.fillMs < 900) {
      score += 15;
      reasons.push("fast_fill");
    }
  }

  if (input.signals?.hasPointer === false) {
    score += 20;
    reasons.push("no_pointer");
  }

  if ((input.signals?.headlessHints ?? 0) >= 2) {
    score += 35;
    reasons.push("headless_hints");
  }

  if ((input.ipHitsLastMinute ?? 0) > 20) {
    score += 40;
    reasons.push("rate_burst");
  } else if ((input.ipHitsLastMinute ?? 0) > 8) {
    score += 20;
    reasons.push("rate_elevated");
  }

  if (input.email) {
    const local = input.email.split("@")[0] ?? "";
    if (/^(test|asdf|qwerty|admin|root)\d*$/i.test(local)) {
      score += 10;
      reasons.push("suspicious_email");
    }
  }

  score = Math.min(100, score);
  const isBot = score >= 70;
  const challenge = !isBot && score >= 45;
  const allow = score < 85;

  return { score, isBot, reasons, allow, challenge };
}
