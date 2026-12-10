"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { landingCopy } from "@/lib/landing/copy";
import { usePanelLocale } from "@/lib/panel/panel-locale";

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

export function LandingCardSection() {
  const { lang } = usePanelLocale();
  const copy = landingCopy(lang);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    if (!section) return;

    const bits = section.querySelectorAll("[data-card-anim]");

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

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="card"
      ref={sectionRef}
      className="flex min-h-0 items-center bg-white px-5 py-14 sm:min-h-[60vh] sm:px-6 sm:py-16 md:py-20"
    >
      <div className="mx-auto grid w-full max-w-[1180px] items-center gap-8 md:gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-2">
        <div className="max-w-[440px] text-center lg:text-left">
          <h2
            data-card-anim
            className="font-leicht text-[clamp(1.85rem,6.5vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-[#141414] opacity-0"
          >
            {copy.card.titleBefore}{" "}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: PLUS_GRADIENT }}
            >
              {copy.card.titleAccent}
            </span>
          </h2>
          <p
            data-card-anim
            className="mt-5 text-[15px] leading-7 text-[#6F6C66] opacity-0 sm:text-[16px]"
          >
            {copy.card.body}
          </p>
          <div
            data-card-anim
            className="mt-8 flex justify-center opacity-0 lg:justify-start"
          >
            <Link href="/vision" className="hero-cta hero-cta--ink">
              {copy.card.cta}
            </Link>
          </div>
        </div>

        <div
          data-card-anim
          className="relative -mx-5 overflow-visible opacity-0 sm:mx-0 lg:-ml-2 lg:origin-left lg:scale-[0.96]"
        >
          <Image
            src="/landing/filary-card-platinum.png"
            alt={copy.card.imageAlt}
            width={1600}
            height={1000}
            className="h-auto w-full"
            sizes="(max-width: 1024px) 100vw, 720px"
            priority
          />
        </div>
      </div>
    </section>
  );
}
