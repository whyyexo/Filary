"use client";

import { Tabs } from "@heroui/react";
import type { ReactNode } from "react";

export type SegmentOption<T extends string> = {
  id: T;
  label: ReactNode;
  ariaLabel?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  tone = "light",
  className,
}: {
  options: readonly SegmentOption<T>[] | SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  size?: "sm" | "md";
  tone?: "light" | "dark";
  className?: string;
}) {
  const tabsClass = [
    "panel-tabs",
    size === "sm" ? "panel-tabs--sm" : "",
    tone === "dark" ? "panel-tabs--dark" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tabs
      className={tabsClass}
      selectedKey={value}
      onSelectionChange={(key) => {
        if (key == null) return;
        onChange(String(key) as T);
      }}
    >
      <Tabs.ListContainer>
        <Tabs.List aria-label="Sections">
          {options.map((option) => {
            const name =
              option.ariaLabel ??
              (typeof option.label === "string" ? option.label : option.id);
            return (
              <Tabs.Tab key={option.id} id={option.id} aria-label={name}>
                {option.label}
                <Tabs.Indicator />
              </Tabs.Tab>
            );
          })}
        </Tabs.List>
      </Tabs.ListContainer>
      {options.map((option) => (
        <Tabs.Panel key={option.id} id={option.id} style={{ display: "none" }}>
          {option.ariaLabel ?? option.id}
        </Tabs.Panel>
      ))}
    </Tabs>
  );
}
