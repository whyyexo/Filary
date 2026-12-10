"use client";

import { useEffect } from "react";

function isProtectedAsset(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest("img, picture, canvas, svg, video, [data-protect-asset]")
  );
}

export function LandingProtect() {
  useEffect(() => {
    const root = document.querySelector(".landing-protect");
    if (!root) return;

    const lockImages = () => {
      root.querySelectorAll("img").forEach((img) => {
        img.setAttribute("draggable", "false");
        img.setAttribute("decoding", "async");
      });
    };

    lockImages();
    const mo = new MutationObserver(lockImages);
    mo.observe(root, { childList: true, subtree: true });

    const onContext = (e: Event) => {
      if (isProtectedAsset(e.target)) e.preventDefault();
    };
    const onDragStart = (e: Event) => {
      if (isProtectedAsset(e.target)) e.preventDefault();
    };
    const onCopy = (e: Event) => {
      if (isProtectedAsset(e.target)) e.preventDefault();
    };
    const onDrop = (e: Event) => {
      if (isProtectedAsset(e.target)) e.preventDefault();
    };

    root.addEventListener("contextmenu", onContext);
    root.addEventListener("dragstart", onDragStart);
    root.addEventListener("copy", onCopy);
    root.addEventListener("cut", onCopy);
    root.addEventListener("drop", onDrop);
    root.addEventListener("dragover", onDrop);

    return () => {
      mo.disconnect();
      root.removeEventListener("contextmenu", onContext);
      root.removeEventListener("dragstart", onDragStart);
      root.removeEventListener("copy", onCopy);
      root.removeEventListener("cut", onCopy);
      root.removeEventListener("drop", onDrop);
      root.removeEventListener("dragover", onDrop);
    };
  }, []);

  return null;
}
