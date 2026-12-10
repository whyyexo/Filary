/** Emails that may sign in while HELIOS_BETA_LOCKED is not "0". */
export function readBetaAllowlist(): Set<string> {
  return new Set(
    (process.env.HELIOS_BETA_ALLOW_EMAILS ?? "")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function betaAllowsEmail(
  email: string,
  locked = process.env.HELIOS_BETA_LOCKED !== "0",
  allow = readBetaAllowlist(),
): boolean {
  if (!locked) return true;
  return allow.has(email.trim().toLowerCase());
}
