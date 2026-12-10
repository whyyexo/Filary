"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";

import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";
import { authPageHref } from "@/lib/auth/public-url";
import { landingCopy } from "@/lib/landing/copy";
import { usePanelLocale } from "@/lib/panel/panel-locale";

export function LandingGetStarted() {
  const { lang } = usePanelLocale();
  const copy = landingCopy(lang);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    if (!section) return;

    const bits = section.querySelectorAll("[data-started-anim]");

    const playIn = () => {
      gsap.fromTo(
        bits,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          overwrite: true,
        },
      );
    };

    const reset = () => {
      gsap.set(bits, { opacity: 0, y: 22 });
    };

    const ctx = gsap.context(() => {
      reset();
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top 80%",
        end: "bottom 20%",
        onEnter: playIn,
        onEnterBack: playIn,
        onLeave: reset,
        onLeaveBack: reset,
      });
      ScrollTrigger.refresh();
      if (trigger.isActive) playIn();
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="get-started"
      ref={sectionRef}
      className="relative bg-white pt-20 sm:pt-24 md:pt-32"
    >
      <div className="relative mx-auto flex max-w-[1100px] flex-col items-center px-5 pb-10 text-center sm:px-6 sm:pb-12 md:pb-14">
        <h2
          data-started-anim
          className="font-leicht text-[clamp(1.65rem,6vw,3.25rem)] leading-[1.1] tracking-[-0.03em] text-[#141414] opacity-0"
        >
          {copy.started.title}
        </h2>
        <span
          data-started-anim
          className="mt-5 inline-flex w-full max-w-xs justify-center opacity-0 sm:mt-6 sm:w-auto sm:max-w-none"
        >
          <Link
            href={authPageHref()}
            className="hero-cta hero-cta--ink w-full sm:w-auto"
          >
            {copy.started.cta}
          </Link>
        </span>
      </div>

      <div className="w-full">
        <HalftoneWordmarkFooter
          wordmark="filary"
          preset="filary"
          wordmarkOnly
          height="min(52vw, 440px)"
          crop={0.28}
          fontFamily='var(--font-kraftig), "Helvetica Neue", Arial, system-ui, sans-serif'
          fontWeight={700}
          palette={{
            background: "#FFFFFF",
            ink: "#141414",
            warm: "#007AFF",
          }}
        />
      </div>
    </section>
  );
}
