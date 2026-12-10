import type { InvoiceTheme } from "@/lib/panel/invoice-model";
import type { TaxPresetId } from "@/lib/panel/tax-presets";

export type InvoiceBranding = {
  businessName: string;
  fromEmail: string;
  phone: string;
  address: string;
  website: string;
  /** Primary tax id (GST / TPS / TVA) */
  taxId: string;
  /** Secondary tax id (TVQ / QST) */
  taxIdSecondary: string;
  taxPreset: TaxPresetId;
  countryCode: string;
  /** data URL for logo */
  logoDataUrl: string;
  accent: string;
  background: string;
  theme: InvoiceTheme;
};

const KEY = "kivo_invoice_branding_v2";

export const DEFAULT_INVOICE_BRANDING: InvoiceBranding = {
  businessName: "",
  fromEmail: "",
  phone: "",
  address: "",
  website: "",
  taxId: "",
  taxIdSecondary: "",
  taxPreset: "ca_gst",
  countryCode: "CA",
  logoDataUrl: "",
  accent: "#0A0A0A",
  background: "#FFFFFF",
  theme: "light",
};

export function readInvoiceBranding(
  fallback?: Partial<InvoiceBranding>
): InvoiceBranding {
  const base: InvoiceBranding = {
    ...DEFAULT_INVOICE_BRANDING,
    ...fallback,
    businessName:
      fallback?.businessName?.trim() || DEFAULT_INVOICE_BRANDING.businessName,
    fromEmail: fallback?.fromEmail?.trim() || DEFAULT_INVOICE_BRANDING.fromEmail,
  };

  if (typeof window === "undefined") return base;

  try {
    const raw = localStorage.getItem(KEY) || localStorage.getItem("kivo_invoice_branding_v1");
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<InvoiceBranding>;
    // Remove legacy sample identity that was previously saved as a default.
    const samples: Partial<InvoiceBranding> = {
      businessName: "Alex Studio", fromEmail: "alex@alexstudio.co",
      phone: "+1 (514) 555-0142", address: "1200 Rue Saint-Jacques, Montreal, QC H3C 0M1",
      website: "alexstudio.co", taxId: "GST 123456789RT0001",
    };
    for (const key of Object.keys(samples) as (keyof InvoiceBranding)[]) {
      if (parsed[key] === samples[key]) delete parsed[key];
    }
    return {
      businessName: parsed.businessName?.trim() || base.businessName,
      fromEmail: parsed.fromEmail?.trim() || base.fromEmail,
      phone: parsed.phone ?? base.phone,
      address: parsed.address ?? base.address,
      website: parsed.website ?? base.website,
      taxId: parsed.taxId ?? base.taxId,
      taxIdSecondary: parsed.taxIdSecondary ?? base.taxIdSecondary,
      taxPreset: (parsed.taxPreset as TaxPresetId) || base.taxPreset,
      countryCode: parsed.countryCode || base.countryCode,
      logoDataUrl: parsed.logoDataUrl || "",
      accent: parsed.accent || base.accent,
      background:
        parsed.background ||
        (parsed.theme === "dark" ? "#0A0A0A" : base.background),
      theme: parsed.theme === "dark" ? "dark" : "light",
    };
  } catch {
    return base;
  }
}

export function writeInvoiceBranding(branding: InvoiceBranding) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(branding));
  } catch {
    // ignore quota
  }
}

export function themeColors(branding: InvoiceBranding) {
  const dark = branding.theme === "dark";
  const safeColor = (value: string, fallback: string) =>
    /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value) ? value : fallback;
  return {
    bg: safeColor(branding.background, dark ? "#0A0A0A" : "#FFFFFF"),
    text: dark ? "#F5F5F5" : "#0A0A0A",
    muted: dark ? "#A1A1AA" : "#737373",
    soft: dark ? "#27272A" : "#F4F4F5",
    line: dark ? "#3F3F46" : "#E4E4E7",
    accent: safeColor(branding.accent, dark ? "#F5F5F5" : "#0A0A0A"),
    danger: "#C1443A",
  };
}

export function fileToLogoDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read logo."));
    reader.onload = () => {
      const src = String(reader.result || "");
      if (!src) {
        reject(new Error("Empty logo."));
        return;
      }
      if (!file.type.startsWith("image/")) {
        reject(new Error("Logo must be an image."));
        return;
      }
      if (file.type === "image/svg+xml" || file.size < 80_000) {
        resolve(src);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const max = 512;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/png", 0.9));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
