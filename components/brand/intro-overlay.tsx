"use client";

import { useLayoutEffect, useRef, useState } from "react";

import {
  FILARY_MARK_LEFT,
  FILARY_MARK_RIGHT,
  FILARY_MARK_VIEWBOX,
} from "@/components/brand/filary-mark";

const INTRO_MS = 2600;

const INTRO_CSS = `
.filary-intro-veil{
  position:fixed;
  inset:0;
  z-index:490;
  background:#fff;
  animation:filary-intro-veil ${INTRO_MS}ms cubic-bezier(0.77,0,0.18,1) both;
}
.filary-intro-sheet{
  position:fixed;
  inset:0;
  z-index:500;
  display:flex;
  align-items:center;
  justify-content:center;
  background:#fff;
  touch-action:none;
  animation:filary-intro-sheet ${INTRO_MS}ms cubic-bezier(0.77,0,0.18,1) both;
}
.filary-intro-piece{
  transform:translate3d(-58vw,0,0);
  animation:filary-intro-piece 720ms cubic-bezier(0.16,1,0.3,1) 820ms both;
}
@keyframes filary-intro-veil{
  0%,70%{transform:translate3d(0,0,0)}
  100%{transform:translate3d(0,-100%,0)}
}
@keyframes filary-intro-sheet{
  0%{transform:translate3d(0,100%,0)}
  30%{transform:translate3d(0,0,0)}
  70%{transform:translate3d(0,0,0)}
  100%{transform:translate3d(0,-100%,0)}
}
@keyframes filary-intro-piece{
  from{transform:translate3d(-58vw,0,0)}
  to{transform:translate3d(0,0,0)}
}
`;

export function IntroOverlay() {
  const [on, setOn] = useState(true);
  const releaseRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setOn(false);
      return;
    }

    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.classList.add("filary-intro-lock");

    const block = (event: Event) => {
      event.preventDefault();
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });

    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
      html.classList.remove("filary-intro-lock");
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
    };
    releaseRef.current = release;
    const timer = window.setTimeout(() => {
      release();
      setOn(false);
    }, INTRO_MS + 120);

    return () => {
      window.clearTimeout(timer);
      release();
    };
  }, []);

  if (!on) return null;

  return (
    <>
      <style>{INTRO_CSS}</style>
      <div
        className="filary-intro-veil"
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 490,
          background: "#fff",
        }}
      />
      <div
        className="filary-intro-sheet"
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 500,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff",
        }}
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.animationName !== "filary-intro-sheet") return;
          releaseRef.current?.();
          setOn(false);
        }}
      >
        <svg
          viewBox={FILARY_MARK_VIEWBOX}
          aria-hidden
          style={{ height: "18vh", maxHeight: 148, width: "auto", overflow: "visible" }}
        >
          <path d={FILARY_MARK_RIGHT} fill="#0A0A0A" />
          <g className="filary-intro-piece">
            <path d={FILARY_MARK_LEFT} fill="#0A0A0A" />
          </g>
        </svg>
      </div>
    </>
  );
}
