"use client";

import { Box, Folder } from "lucide-react";
import { useEffect, useState } from "react";

import { lucideSvgUrl, toLucideKebab } from "@/lib/files/icons";
import { cn } from "@/lib/utils";

export function LibraryIcon({
  icon,
  className,
  fallback = "box",
}: {
  icon?: string | null;
  className?: string;
  fallback?: "box" | "folder";
}) {
  const id = toLucideKebab(icon);
  const src = id ? lucideSvgUrl(id) : null;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [id]);

  if (src && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        width={16}
        height={16}
        className={cn("h-4 w-4 shrink-0", className)}
        draggable={false}
        onError={() => setFailed(true)}
      />
    );
  }

  if (fallback === "folder") {
    return (
      <Folder
        className={cn("h-4 w-4 shrink-0 opacity-70", className)}
        color="#000000"
        strokeWidth={1.75}
      />
    );
  }
  return (
    <Box
      className={cn("h-4 w-4 shrink-0 opacity-70", className)}
      color="#000000"
      strokeWidth={1.75}
    />
  );
}
