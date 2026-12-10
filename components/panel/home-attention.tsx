"use client";

import { usePanelDemo } from "@/lib/panel/demo-mode";
import { getHomeAttention } from "@/lib/panel/demo";
import { mapLiveAttention } from "@/lib/panel/live-map";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export function PanelNeedsAttention() {
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { t } = usePanelLocale();
  const items = (
    !demoEnabled && live.data
      ? mapLiveAttention(live.data)
      : getHomeAttention(demoEnabled)
  ).slice(0, 5);

  return (
    <section className="mt-10">
      <h3 className="font-kraftig text-[18px] tracking-[-0.03em]">
        {t("home.attention")}
      </h3>
      {items.length === 0 ? (
        <p className="mt-4 text-[14px] leading-5 text-[var(--panel-text-muted)]">
          {t("home.needsAttentionEmptyAlt")}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--panel-border)]">
          {items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <p className="text-[14px] font-kraftig tracking-[-0.01em]">
                  {item.label}
                </p>
                {item.detail ? (
                  <p className="mt-0.5 text-[13px] text-[var(--panel-text-muted)]">
                    {item.detail}
                  </p>
                ) : null}
              </div>
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--panel-danger)]" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
