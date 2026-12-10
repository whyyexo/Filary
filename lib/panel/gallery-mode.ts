"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const STORAGE_KEY = "filary_gallery_mode";

function readFlag() {
  if (typeof window === "undefined") return false;
  const raw = new URLSearchParams(window.location.search).get("gallery");
  if (raw === "1" || raw === "true") {
    sessionStorage.setItem(STORAGE_KEY, "1");
    return true;
  }
  if (raw === "0" || raw === "false") {
    sessionStorage.removeItem(STORAGE_KEY);
    return false;
  }
  return sessionStorage.getItem(STORAGE_KEY) === "1";
}

/** `?gallery=1` hides admin chrome for product shots. `?gallery=0` turns it off. */
export function useGalleryMode() {
  const pathname = usePathname();
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(readFlag());
  }, [pathname]);

  return on;
}
