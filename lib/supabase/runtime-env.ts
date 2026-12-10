/** Dot access to NEXT_PUBLIC_* is frozen when the site is built. A value
 * present only on the running Vercel function (for example a sensitive
 * variable) would stay empty. Bracket access reads the live environment. */
export function runtimeEnv(name: string): string {
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
}
