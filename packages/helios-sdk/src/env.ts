/** Read public Helios config from the host app env (Next / Vite / etc.). */
export function readHeliosEnv(prefix = "NEXT_PUBLIC_HELIOS") {
  const env =
    typeof process !== "undefined" && process.env
      ? process.env
      : ({} as NodeJS.ProcessEnv);

  const apiKey = env[`${prefix}_KEY`]?.trim() || env.HELIOS_KEY?.trim() || "";
  const endpoint = env[`${prefix}_URL`]?.trim() || env.HELIOS_URL?.trim() || "";
  const projectId =
    env[`${prefix}_PROJECT`]?.trim() || env.HELIOS_PROJECT?.trim() || undefined;

  return { apiKey, endpoint, projectId };
}
