/** Slug → filename stem under content/legal (without .en.md / .fr.md). */
export const LEGAL_POLICY_FILES = [
  {
    slug: "terms",
    stem: "01-terms-of-service",
    title: { en: "Terms of Service", fr: "Conditions d’utilisation" },
    summary: {
      en: "How Filary can be used, and what stays your responsibility.",
      fr: "Comment Filary peut être utilisé, et ce qui reste de votre responsabilité.",
    },
  },
  {
    slug: "privacy",
    stem: "02-privacy-policy",
    title: { en: "Privacy Policy", fr: "Politique de confidentialité" },
    summary: {
      en: "How personal information is collected, used, and kept.",
      fr: "Comment les informations personnelles sont collectées, utilisées et conservées.",
    },
  },
  {
    slug: "refunds",
    stem: "03-refund-cancellation",
    title: {
      en: "Refund & Cancellation Policy",
      fr: "Politique d’annulation et de remboursement",
    },
    summary: {
      en: "When Filary subscriptions and fees can be refunded or cancelled.",
      fr: "Quand les abonnements et frais Filary peuvent être remboursés ou annulés.",
    },
  },
  {
    slug: "billing",
    stem: "04-billing-payment-terms",
    title: { en: "Billing & Payment Terms", fr: "Conditions de facturation et de paiement" },
    summary: {
      en: "Plans, fees, Stripe Connect, and how money moves.",
      fr: "Forfaits, frais, Stripe Connect, et comment l’argent circule.",
    },
  },
  {
    slug: "seller-terms",
    stem: "05-seller-merchant-terms",
    title: { en: "Seller Terms", fr: "Conditions vendeur" },
    summary: {
      en: "Rules for collecting payments and selling through Filary.",
      fr: "Règles pour encaisser et vendre via Filary.",
    },
  },
  {
    slug: "acceptable-use",
    stem: "06-acceptable-use",
    title: { en: "Acceptable Use Policy", fr: "Politique d’utilisation acceptable" },
    summary: {
      en: "What you may and may not do with Filary.",
      fr: "Ce que vous pouvez et ne pouvez pas faire avec Filary.",
    },
  },
  {
    slug: "cookies",
    stem: "07-cookie-policy",
    title: { en: "Cookie Policy", fr: "Politique relative aux témoins" },
    summary: {
      en: "What is stored in the browser, and why.",
      fr: "Ce qui est stocké dans le navigateur, et pourquoi.",
    },
  },
  {
    slug: "intellectual-property",
    stem: "08-intellectual-property",
    title: {
      en: "Intellectual Property Policy",
      fr: "Politique de propriété intellectuelle",
    },
    summary: {
      en: "Ownership of Filary, your content, and client work.",
      fr: "Propriété de Filary, de votre contenu et du travail client.",
    },
  },
  {
    slug: "dpa",
    stem: "09-data-processing-agreement",
    title: {
      en: "Data Processing Agreement",
      fr: "Entente de traitement des données",
    },
    summary: {
      en: "How Filary processes personal data on your behalf.",
      fr: "Comment Filary traite des données personnelles pour votre compte.",
    },
  },
  {
    slug: "ai-terms",
    stem: "10-ai-terms-of-use",
    title: {
      en: "AI Terms of Use (Filary Intelligence)",
      fr: "Conditions d’utilisation de l’IA (Filary Intelligence)",
    },
    summary: {
      en: "Rules for Filary Intelligence and connected AI providers.",
      fr: "Règles pour Filary Intelligence et les fournisseurs d’IA connectés.",
    },
  },
  {
    slug: "ai-data",
    stem: "11-ai-data-usage",
    title: {
      en: "AI & Data Usage Policy",
      fr: "Politique d’utilisation des données par l’IA",
    },
    summary: {
      en: "What workspace data AI features can read, and how to turn them off.",
      fr: "Quelles données l’IA peut lire, et comment la désactiver.",
    },
  },
  {
    slug: "subprocessors",
    stem: "12-subprocessors",
    title: { en: "Subprocessors", fr: "Sous-traitants" },
    summary: {
      en: "Third parties that help run Filary.",
      fr: "Tiers qui aident à faire fonctionner Filary.",
    },
  },
  {
    slug: "security",
    stem: "13-security-privacy-overview",
    title: {
      en: "Security & Privacy Overview",
      fr: "Aperçu sécurité et confidentialité",
    },
    summary: {
      en: "How Filary approaches security and privacy in practice.",
      fr: "Comment Filary aborde la sécurité et la confidentialité en pratique.",
    },
  },
] as const;

export type LegalSlug = (typeof LEGAL_POLICY_FILES)[number]["slug"];

export function isLegalSlug(value: string): value is LegalSlug {
  return LEGAL_POLICY_FILES.some((item) => item.slug === value);
}

export function stemForSlug(slug: string) {
  return LEGAL_POLICY_FILES.find((item) => item.slug === slug)?.stem ?? null;
}
