export const SHOT_CLIENTS = [
  { id: "lea", name: "Léa Fontaine", company: "Northwind Labs", monthly: 4800, outstanding: 1200, total: 57600, initials: "LF" },
  { id: "marcus", name: "Marcus Hale", company: "Harbor Hotels", monthly: 0, outstanding: 4800, total: 28600, initials: "MH" },
  { id: "camille", name: "Camille Roux", company: "Atelier Vale", monthly: 2200, outstanding: 0, total: 7600, initials: "CR" },
  { id: "priya", name: "Priya Shah", company: "Kindred Health", monthly: 0, outstanding: 3600, total: 22400, initials: "PS" },
  { id: "jonah", name: "Jonah Ellis", company: "The Line Magazine", monthly: 0, outstanding: 1600, total: 14400, initials: "JE" },
  { id: "thomas", name: "Thomas Nguyen", company: "Rivet Capital", monthly: 4200, outstanding: 0, total: 14200, initials: "TN" },
  { id: "sofia", name: "Sofia Mendes", company: "Orchard Pay", monthly: 7200, outstanding: 0, total: 21400, initials: "SM" },
] as const;

export const SHOT_PROJECTS = [
  { id: "q3", title: "Q3 product sprint", client: "Léa Fontaine", amount: 4800, due: "Oct 3", progress: 0.65, overdue: false },
  { id: "harbor", title: "Harbor hotels website", client: "Marcus Hale · Waiting on copy", amount: 4800, due: "Overdue", progress: 0.92, overdue: true },
  { id: "autumn", title: "Autumn packaging", client: "Camille Roux", amount: 2200, due: "Oct 8", progress: 0.55, overdue: false },
  { id: "patient", title: "Patient app · Phase 2", client: "Priya Shah · Clinical review", amount: 3600, due: "Sep 30", progress: 0.4, overdue: false },
  { id: "station", title: "Station screens v2", client: "Owen Park", amount: 1800, due: "Sep 28", progress: 0.7, overdue: false },
  { id: "fintech", title: "Fintech dashboard overflow", client: "Ben Adler", amount: 2400, due: "Oct 15", progress: 0.35, overdue: false },
] as const;

export const SHOT_INVOICES = [
  { id: "2148", number: "INV-2148", title: "Harbor hotels website · final", client: "Marcus Hale", amount: 4800, due: "Sep 12", status: "overdue" as const },
  { id: "2139", number: "INV-2139", title: "Patient app · Phase 2 deposit", client: "Priya Shah", amount: 3600, due: "Sep 1", status: "overdue" as const },
  { id: "2156", number: "INV-2156", title: "Art direction · September", client: "Jonah Ellis", amount: 1600, due: "Oct 1", status: "open" as const },
  { id: "2161", number: "INV-2161", title: "Spring menu site · 50%", client: "Daniel Costa", amount: 2200, due: "Sep 30", status: "open" as const },
  { id: "2158", number: "INV-2158", title: "Design workshop · September", client: "Léa Fontaine", amount: 1200, due: "Oct 2", status: "open" as const },
  { id: "2154", number: "INV-2154", title: "Autumn packaging · September", client: "Camille Roux", amount: 2200, due: "Sep 15", status: "paid" as const },
] as const;

export function money(n: number) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}
