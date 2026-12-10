/**
 * Fails if EN/FR panel message trees diverge in key paths.
 * Run: node --import tsx scripts/check-i18n-keys.mjs
 */
import { panelMessages } from "../lib/panel/i18n.ts";

function paths(o, p = "") {
  if (o && typeof o === "object" && !Array.isArray(o)) {
    return Object.keys(o).flatMap((k) => paths(o[k], p ? `${p}.${k}` : k));
  }
  return [p];
}

const en = new Set(paths(panelMessages.en));
const fr = new Set(paths(panelMessages.fr));
const missingFr = [...en].filter((k) => !fr.has(k));
const missingEn = [...fr].filter((k) => !en.has(k));
if (missingFr.length || missingEn.length) {
  console.error("Missing FR:", missingFr.slice(0, 80));
  console.error("Missing EN:", missingEn.slice(0, 80));
  process.exit(1);
}
console.log(`i18n keys OK (${en.size} paths)`);
