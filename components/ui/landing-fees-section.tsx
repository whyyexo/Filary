"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { landingCopy } from "@/lib/landing/copy";
import { usePanelLocale } from "@/lib/panel/panel-locale";

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

export function LandingFeesSection() {
  const { lang } = usePanelLocale();
  const copy = landingCopy(lang);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    if (!section) return;

    const bits = section.querySelectorAll("[data-fees-anim]");

    const playIn = () => {
      gsap.fromTo(
        bits,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          overwrite: true,
        }
      );
    };

    const reset = () => {
      gsap.set(bits, { opacity: 0, y: 28 });
    };

    const ctx = gsap.context(() => {
      reset();
      ScrollTrigger.create({
        trigger: section,
        start: "top 82%",
        end: "bottom 16%",
        onEnter: playIn,
        onEnterBack: playIn,
        onLeave: reset,
        onLeaveBack: reset,
      });
    }, section);

    const kick = requestAnimationFrame(() => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) playIn();
    });

    return () => {
      cancelAnimationFrame(kick);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="fees"
      ref={sectionRef}
      className="bg-white px-5 py-20 sm:px-6 sm:py-28 md:py-32"
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col items-center text-center">
        <Image
          data-fees-anim
          src="/landing/values/ink-eye.png"
          alt=""
          width={942}
          height={520}
          unoptimized
          className="mb-5 h-12 w-auto object-contain opacity-0 sm:mb-6 sm:h-14"
        />
        <h2
          data-fees-anim
          className="font-leicht text-[clamp(1.85rem,6.5vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-[#141414] opacity-0"
        >
          {copy.fees.titleBefore}{" "}
          <span
            className="bg-clip-text text-transparent"
            style={{ backgroundImage: PLUS_GRADIENT }}
          >
            {copy.fees.titleAccent}
          </span>
          {copy.fees.titleAfter.startsWith(".") ? "" : " "}
          {copy.fees.titleAfter}
        </h2>
        <p
          data-fees-anim
          className="mx-auto mt-5 max-w-[520px] text-[15px] leading-7 text-[#6F6C66] opacity-0 sm:text-[16px]"
        >
          {copy.fees.body}
        </p>
        <div data-fees-anim className="mt-8 flex justify-center opacity-0">
          <Link href="/pricing" className="hero-cta hero-cta--ink">
            {copy.fees.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
