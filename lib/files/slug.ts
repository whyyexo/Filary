/** URL-safe slug for /u/{user}/files/{slug}/… */
export function slugifyFileName(name: string): string {
  const base = name
    .trim()
    .replace(/\.[^/.]+$/, "") // drop extension for cleaner URLs; keep uniqueness via suffix
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  if (base) return base;

  const fallback = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  return fallback || "item";
}

export function uniqueSlug(base: string, taken: Set<string>): string {
  let candidate = base || "item";
  if (!taken.has(candidate)) return candidate;
  let i = 2;
  while (taken.has(`${base}-${i}`)) i += 1;
  return `${base}-${i}`;
}

export function randomShareToken(): string {
  const bytes = new Uint8Array(18);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function publicFilePath(username: string, slugs: string[]) {
  const base = `/u/${encodeURIComponent(username)}/files`;
  if (!slugs.length) return base;
  return `${base}/${slugs.map(encodeURIComponent).join("/")}`;
}

export function publicSharePath(token: string) {
  return `/s/${encodeURIComponent(token)}`;
}

export function publicStorefrontPath(username: string) {
  return `/u/${encodeURIComponent(username)}/storefront`;
}

export function publicUserPath(username: string) {
  return `/u/${encodeURIComponent(username)}`;
}
