import type { PanelLang } from "@/lib/panel/i18n";
import { translate } from "@/lib/panel/i18n";
import type { RevenuePeriod } from "@/lib/panel/demo";

export function periodLabel(lang: PanelLang, period: RevenuePeriod): string {
  switch (period) {
    case "1D":
      return translate(lang, "period.today");
    case "1W":
      return translate(lang, "period.thisWeek");
    case "1M":
      return translate(lang, "period.thisMonth");
    case "1Y":
      return translate(lang, "period.thisYear");
    case "ALL":
      return translate(lang, "period.allTime");
  }
}

export function periodVsLabel(lang: PanelLang, period: RevenuePeriod): string {
  switch (period) {
    case "1D":
      return translate(lang, "common.vsYesterday");
    case "1W":
      return translate(lang, "common.vsLastWeek");
    case "1M":
      return translate(lang, "common.vsLastMonth");
    case "1Y":
      return translate(lang, "common.vsLastYear");
    case "ALL":
      return translate(lang, "common.vsPriorPeriod");
  }
}
