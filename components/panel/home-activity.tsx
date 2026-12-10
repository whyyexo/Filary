"use client";

import { usePanelDemo } from "@/lib/panel/demo-mode";
import { getHomeActivity } from "@/lib/panel/demo";
import { mapLiveActivity } from "@/lib/panel/live-map";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export function PanelActivity() {
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { t } = usePanelLocale();
  const items = (
    !demoEnabled && live.data
      ? mapLiveActivity(live.data)
      : getHomeActivity(demoEnabled)
  ).slice(0, 10);

  return (
    <section className="mt-10">
      <h3 className="font-kraftig text-[18px] tracking-[-0.03em]">
        {t("home.activity")}
      </h3>
      {items.length === 0 ? (
        <p className="mt-4 text-[14px] leading-5 text-[var(--panel-text-muted)]">
          {t("home.activityEmptyAlt")}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--panel-border)]">
          {items.map((item) => (
            <li key={item.id} className="py-3.5">
              <p className="text-[14px] font-kraftig tracking-[-0.01em]">
                {item.title}
              </p>
              <p className="mt-0.5 text-[13px] text-[var(--panel-text-muted)]">{item.subtitle}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
