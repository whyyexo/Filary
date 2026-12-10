"use client";

import { ChevronLeft } from "lucide-react";

/** Flat back control — matches Filary pill secondary, no lip/press shadow. */
export function OnboardingBackButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="fixed top-5 left-5 z-[110] inline-flex h-9 items-center gap-1 rounded-full bg-[#F2F2F2] px-3 text-[13px] font-kraftig text-[#0A0A0A] transition-colors hover:bg-[#E8E8E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] md:left-8"
    >
      <ChevronLeft className="h-4 w-4" strokeWidth={2} />
      {label}
    </button>
  );
}
