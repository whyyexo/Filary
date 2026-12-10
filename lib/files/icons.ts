/** Stored as Lucide kebab id: `box`, `file-text`, … */
export const DEFAULT_LIBRARY_ICON = "box";
export const DEFAULT_FOLDER_ICON = "folder";

export const LIBRARY_ICON_PRESETS = [
  "box",
  "layers",
  "image",
  "palette",
  "type",
  "brush",
  "file-text",
  "folder",
  "camera",
  "video",
  "music",
  "code",
  "package",
  "sparkles",
  "star",
  "heart",
  "bookmark",
  "layout-grid",
  "shapes",
  "pen-tool",
  "scissors",
  "stamp",
  "frame",
  "component",
] as const;

/** PascalCase / lucide:foo / fileText → kebab-case Lucide id. */
export function toLucideKebab(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;
  let s = raw.trim();
  if (s.startsWith("lucide:")) s = s.slice(7);
  const colon = s.lastIndexOf(":");
  if (colon >= 0) s = s.slice(colon + 1);
  if (!s) return null;

  if (s.includes("_")) s = s.replace(/_/g, "-");

  // Already kebab
  if (s.includes("-") && s === s.toLowerCase()) return s;

  // PascalCase / camelCase → kebab
  if (/[A-Z]/.test(s)) {
    return s
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
      .toLowerCase();
  }

  return s.toLowerCase();
}

/** Black Lucide SVG via Iconify CDN. */
export function lucideSvgUrl(icon: string) {
  const id = toLucideKebab(icon);
  if (!id) return null;
  return `https://api.iconify.design/lucide/${encodeURIComponent(id)}.svg?color=%23000000`;
}

let cachedNames: string[] | null = null;
let cachePromise: Promise<string[]> | null = null;

/** Full Lucide set from Iconify (hundreds of icons). */
export async function loadLucideIconNames(): Promise<string[]> {
  if (cachedNames) return cachedNames;
  if (cachePromise) return cachePromise;

  cachePromise = (async () => {
    const res = await fetch(
      "https://api.iconify.design/collection?prefix=lucide"
    );
    if (!res.ok) throw new Error("Iconify lucide collection failed");
    const json = (await res.json()) as {
      uncategorized?: string[];
      categories?: Record<string, string[]>;
    };
    const set = new Set<string>();
    for (const name of json.uncategorized || []) set.add(name);
    for (const list of Object.values(json.categories || {})) {
      for (const name of list) set.add(name);
    }
    cachedNames = Array.from(set).sort((a, b) => a.localeCompare(b));
    return cachedNames;
  })();

  try {
    return await cachePromise;
  } catch (e) {
    cachePromise = null;
    throw e;
  }
}

export function filterLucideIcons(
  all: string[],
  query: string,
  limit = 120
): string[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    // Presets first, then rest of catalog
    const preset = LIBRARY_ICON_PRESETS.filter((p) => all.includes(p));
    const rest = all.filter((n) => !preset.includes(n as (typeof LIBRARY_ICON_PRESETS)[number]));
    return [...preset, ...rest].slice(0, limit);
  }
  return all.filter((n) => n.includes(q) || n.replace(/-/g, " ").includes(q)).slice(0, limit);
}
