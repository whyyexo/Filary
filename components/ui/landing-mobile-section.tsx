"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { authPageHref } from "@/lib/auth/public-url";
import { landingCopy } from "@/lib/landing/copy";
import { usePanelLocale } from "@/lib/panel/panel-locale";

const PLUS_GRADIENT = "linear-gradient(105deg, #3D3A8C 0%, #F2896B 100%)";

export function LandingMobileSection() {
  const { lang } = usePanelLocale();
  const L = lang === "fr" ? "fr" : "en";
  const copy = landingCopy(lang);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    if (!section) return;

    const bits = section.querySelectorAll("[data-mobile-anim]");

    const playIn = () => {
      gsap.fromTo(
        bits,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: "power3.out",
          overwrite: true,
        }
      );
    };

    const reset = () => {
      gsap.set(bits, { opacity: 0, y: 32 });
    };

    const ctx = gsap.context(() => {
      reset();
      ScrollTrigger.create({
        trigger: section,
        start: "top 82%",
        end: "bottom 18%",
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
      id="mobile"
      ref={sectionRef}
      className="bg-white px-5 pt-14 pb-24 sm:px-6 sm:pt-16 sm:pb-32 md:pt-24 md:pb-40"
    >
      <div className="mx-auto grid max-w-[1100px] items-center gap-10 sm:gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-10">
        <div className="text-center lg:text-left">
          <h2
            data-mobile-anim
            className="font-leicht text-[clamp(1.85rem,6.5vw,3.75rem)] leading-[1.08] tracking-[-0.03em] text-[#141414] opacity-0"
          >
            {L === "fr" ? "Filary, aussi dans votre" : "Filary, also in your"}{" "}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: PLUS_GRADIENT }}
            >
              {L === "fr" ? "poche" : "pocket"}
            </span>
            .
          </h2>
          <p
            data-mobile-anim
            className="mx-auto mt-5 max-w-md text-[15px] leading-7 text-[#6F6C66] opacity-0 lg:mx-0 sm:text-[16px]"
          >
            {copy.mobile.body}
          </p>
          <div
            data-mobile-anim
            className="mt-8 flex flex-wrap items-center justify-center gap-2 opacity-0 lg:justify-start"
          >
            <Link href={authPageHref()} className="hero-cta hero-cta--ink">
              {copy.mobile.cta}
            </Link>
          </div>
        </div>

        <div
          data-mobile-anim
          className="relative mx-auto aspect-[4/5] w-full max-w-[340px] opacity-0 sm:max-w-[520px] lg:max-w-none"
        >
          <div className="absolute top-[-2%] right-[-4%] h-[96%] w-[78%] opacity-55 sm:right-[-8%] sm:w-[82%]">
            <Image
              src="/landing/iphone-back.png?v=9"
              alt=""
              fill
              unoptimized
              className="object-contain"
            />
          </div>
          <div className="absolute bottom-[-2%] left-[-2%] h-[102%] w-[86%] sm:left-[-6%] sm:w-[88%]">
            <Image
              src="/landing/iphone.png?v=9"
              alt={L === "fr" ? "Filary sur iPhone" : "Filary on iPhone"}
              fill
              unoptimized
              className="object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
