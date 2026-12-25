"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RoyalScrollModal from "./RoyalScrollModal";

gsap.registerPlugin(ScrollTrigger);

// Delicate botanical corner flourish SVG matching the parchment sandstone aesthetic
function CornerFlourish({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 220"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <g stroke="#B89B72" strokeWidth="1.2" opacity="0.32">
        <path d="M0 10C48 16 92 48 124 96C142 124 152 156 156 196" />
        <path d="M18 0C42 36 58 76 62 128" />
        <path d="M0 58C38 56 72 72 98 106" />
        <path d="M62 24C86 12 114 14 134 32C116 44 88 42 62 24Z" fill="#C4A87E" fillOpacity="0.18" />
        <path d="M98 54C126 44 156 50 176 72C154 84 124 78 98 54Z" fill="#C4A87E" fillOpacity="0.16" />
        <path d="M126 98C156 90 186 100 202 126C178 136 148 126 126 98Z" fill="#C4A87E" fillOpacity="0.14" />
        <path d="M36 68C16 86 10 116 24 142C44 124 50 96 36 68Z" fill="#C4A87E" fillOpacity="0.18" />
        <path d="M74 106C56 128 54 158 70 184C88 162 90 132 74 106Z" fill="#C4A87E" fillOpacity="0.15" />
        <path d="M110 144C98 168 102 194 118 214C132 190 128 164 110 144Z" fill="#C4A87E" fillOpacity="0.14" />
        <path d="M14 24C34 10 60 8 80 22C62 34 36 36 14 24Z" fill="#C4A87E" fillOpacity="0.2" />
      </g>
    </svg>
  );
}

// Custom minimal line-art crown icon
function CrownIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 40"
      fill="none"
      className="h-9 w-11 text-[#8D6933]"
    >
      <path
        d="M8 29L5 12L15 20L24 7L33 20L43 12L40 29H8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9 34H39"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8 29C8 31 9 32.5 9 34M40 29C40 31 39 32.5 39 34"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="24" cy="6" r="1.6" fill="currentColor" />
      <circle cx="4.5" cy="11" r="1.5" fill="currentColor" />
      <circle cx="43.5" cy="11" r="1.5" fill="currentColor" />
      <path
        d="M17 29C17 25.5 20.2 23 24 23C27.8 23 31 25.5 31 29"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

// Custom minimal line-art royal palace icon
function PalaceIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 40"
      fill="none"
      className="h-9 w-12 text-[#8D6933]"
    >
      <path d="M5 35H51" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8 35V22H48V35" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M18 22V16C18 11.5 22 8.5 28 6C34 8.5 38 11.5 38 16V22" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M28 6V3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M8 22V16C8 14 10 12 12 11C14 12 16 14 16 16V22" stroke="currentColor" strokeWidth="1.3" />
      <path d="M40 22V16C40 14 42 12 44 11C46 12 48 14 48 16V22" stroke="currentColor" strokeWidth="1.3" />
      <path d="M24 35V28C24 26.2 25.8 25 28 25C30.2 25 32 26.2 32 28V35" stroke="currentColor" strokeWidth="1.3" />
      <path d="M12 35V29C12 27.6 13.2 26.8 14.5 26.8C15.8 26.8 17 27.6 17 29V35" stroke="currentColor" strokeWidth="1.2" />
      <path d="M39 35V29C39 27.6 40.2 26.8 41.5 26.8C42.8 26.8 44 27.6 44 29V35" stroke="currentColor" strokeWidth="1.2" />
      <path d="M14 22H42" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

// Custom minimal line-art lotus icon
function LotusIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 40"
      fill="none"
      className="h-9 w-11 text-[#8D6933]"
    >
      <path
        d="M24 32C24 32 18 24.5 18 16C18 11.5 24 7 24 7C24 7 30 11.5 30 16C30 24.5 24 32 24 32Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 32C24 32 12.5 27.5 10.5 19.5C9.5 15.5 12 12.5 12 12.5C12 12.5 17 15.5 19.5 21"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M24 32C24 32 35.5 27.5 37.5 19.5C38.5 15.5 36 12.5 36 12.5C36 12.5 31 15.5 28.5 21"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M24 32C24 32 8 31.5 5 24C8 22 12 22.5 15 24.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 32C24 32 40 31.5 43 24C40 22 36 22.5 33 24.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 35H36" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

const PILLARS = [
  { label: "A Royal Heritage", Icon: CrownIcon },
  { label: "Timeless Elegance", Icon: PalaceIcon },
  { label: "Modern Luxury", Icon: LotusIcon },
];

export default function OurStory() {
  const sectionRef = useRef(null);
  const [scrollOpen, setScrollOpen] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(
          [
            "[data-story-eyebrow]",
            "[data-story-heading]",
            "[data-story-line-left]",
            "[data-story-line-right]",
            "[data-story-diamond]",
            "[data-story-subtitle]",
            "[data-story-copy]",
            "[data-story-pillar]",
            "[data-story-arch-mask]",
          ],
          { opacity: 1, y: 0, scale: 1, scaleX: 1, clipPath: "inset(0% 0% 0% 0%)" }
        );
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 72%",
          toggleActions: "play none none reset",
        },
      });

      // 1. Palace image reveals smoothly upward through its golden arch mask
      tl.fromTo(
        "[data-story-arch-mask]",
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.4,
          ease: "power3.inOut",
        },
        0
      )
        // 2. Eyebrow glides softly in
        .fromTo(
          "[data-story-eyebrow]",
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" },
          0.15
        )
        // 3. OUR STORY heading settles with refined letter-spacing
        .fromTo(
          "[data-story-heading]",
          { opacity: 0, y: 20, letterSpacing: "0.24em" },
          {
            opacity: 1,
            y: 0,
            letterSpacing: "0.09em",
            duration: 1.15,
            ease: "power3.out",
          },
          0.25
        )
        // 4. Golden divider draws smoothly outward from the center diamond
        .fromTo(
          "[data-story-diamond]",
          { opacity: 0, scale: 0, rotation: 0 },
          { opacity: 1, scale: 1, rotation: 45, duration: 0.55, ease: "power3.out" },
          0.55
        )
        .fromTo(
          "[data-story-line-left]",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.7, ease: "power3.inOut" },
          0.6
        )
        .fromTo(
          "[data-story-line-right]",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.7, ease: "power3.inOut" },
          0.6
        )
        // 5. Subtitle & paragraph fade serenely upward
        .fromTo(
          "[data-story-subtitle]",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.85, ease: "power3.out" },
          0.72
        )
        .fromTo(
          "[data-story-copy]",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" },
          0.86
        )
        // 6. Three heritage icons reveal one by one with gentle upward motion
        .fromTo(
          "[data-story-pillar]",
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.2,
            ease: "power3.out",
          },
          1.05
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="our-legacy"
      ref={sectionRef}
      aria-label="Our Legacy — Our Story"
      className="relative flex w-full flex-col justify-end overflow-hidden bg-[#EFE1CC] text-[#221911] lg:min-h-[100svh]"
    >
      {/* Warm Sandstone Parchment Texture Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_35%,#F7EFE1_0%,#EFE0C8_52%,#E5D0B2_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-multiply"
        style={{
          backgroundImage:
            "radial-gradient(#5A3F1B 0.6px, transparent 0.6px), radial-gradient(#8A6A3B 0.6px, #EFE1CC 0.6px)",
          backgroundSize: "24px 24px",
          backgroundPosition: "0 0, 12px 12px",
        }}
      />

      {/* Decorative Corner Botanicals */}
      <CornerFlourish className="absolute -top-2 -left-2 h-44 w-44 sm:h-56 sm:w-56" />
      <CornerFlourish className="absolute -top-2 -right-2 h-44 w-44 -scale-x-100 sm:h-56 sm:w-56" />

      {/* SVG ClipPath Definition for Scalloped Mughal Arch */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="mughal-arch-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0.04,1 L 0.04,0.44 C 0.04,0.38 0.09,0.36 0.11,0.31 C 0.13,0.25 0.19,0.24 0.22,0.19 C 0.26,0.14 0.33,0.14 0.37,0.09 C 0.41,0.04 0.47,0.03 0.5,0.01 C 0.53,0.03 0.59,0.04 0.63,0.09 C 0.67,0.14 0.74,0.14 0.78,0.19 C 0.81,0.24 0.87,0.25 0.89,0.31 C 0.91,0.36 0.96,0.38 0.96,0.44 L 0.96,1 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="relative z-10 mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 items-end gap-10 px-5 pt-14 sm:px-10 sm:pt-24 lg:grid-cols-12 lg:gap-8 lg:pl-16 lg:pr-10 lg:pt-20 xl:pl-24 xl:pr-14">
        {/* Left Editorial Narrative Column */}
        <div className="flex flex-col items-center pb-8 text-center lg:col-span-6 lg:self-center lg:py-20 xl:pr-6">
          {/* Eyebrow with flanking gold rules */}
          <div
            data-story-eyebrow
            className="mb-3 flex items-center justify-center gap-4 opacity-0"
          >
            <span aria-hidden="true" className="h-px w-12 bg-[#A9844A]/70 sm:w-16" />
            <span className="text-[11px] font-medium tracking-[0.28em] text-[#6B4E26] uppercase sm:text-[12px]">
              Our Legacy
            </span>
            <span aria-hidden="true" className="h-px w-12 bg-[#A9844A]/70 sm:w-16" />
          </div>

          {/* Main Heading with Animated Letter Spacing */}
          <h2
            data-story-heading
            className="font-serif text-[clamp(2.4rem,4.6vw,3.9rem)] font-normal leading-[1.06] tracking-[0.09em] text-[#1A130C] uppercase opacity-0"
          >
            Our Story
          </h2>

          {/* Smoothly Drawing Golden Diamond Divider */}
          <div
            aria-hidden="true"
            className="my-3.5 flex items-center justify-center gap-2.5 sm:my-4"
          >
            <span
              data-story-line-left
              className="h-px w-16 origin-right scale-x-0 bg-[#A9844A]/75 sm:w-20"
            />
            <span
              data-story-diamond
              className="relative flex h-2.5 w-2.5 rotate-45 items-center justify-center border border-[#9E773B] opacity-0"
            >
              <span className="h-1 w-1 bg-[#9E773B]" />
            </span>
            <span
              data-story-line-right
              className="h-px w-16 origin-left scale-x-0 bg-[#A9844A]/75 sm:w-20"
            />
          </div>

          {/* Italic Tagline */}
          <p
            data-story-subtitle
            className="mt-1 font-serif text-[clamp(1.2rem,2.1vw,1.65rem)] font-normal italic leading-snug tracking-[0.015em] text-[#221911] opacity-0"
          >
            A legacy of royal heritage, crafted for today.
          </p>

          {/* Editorial Description */}
          <p
            data-story-copy
            className="mt-6 max-w-[590px] font-serif text-[15.5px] leading-[1.78] tracking-[0.01em] text-[#35271A]/92 opacity-0 sm:text-[17px]"
          >
            MAHAL is more than a destination &mdash; it is a celebration of
            timeless elegance, royal traditions and heartfelt hospitality. Rooted
            in heritage and inspired by a legacy of grandeur, our story is a
            journey of passion, culture and the art of living.
          </p>

          {/* Three Heritage Pillars Revealing One by One */}
          <div className="mt-10 grid w-full max-w-[580px] grid-cols-3 divide-x divide-[#B6935E]/55 sm:mt-12">
            {PILLARS.map(({ label, Icon }) => (
              <div
                key={label}
                data-story-pillar
                className="flex flex-col items-center gap-3 px-2 opacity-0 sm:px-4"
              >
                <Icon />
                <span className="text-[8.5px] font-medium leading-tight tracking-[0.11em] text-[#2D2115] uppercase sm:text-[10.5px] sm:tracking-[0.16em]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Scalloped Mughal Arch Palace Photograph */}
        <div className="relative mx-auto w-full max-w-[700px] self-end lg:col-span-6 lg:mx-0 lg:max-w-none">
          <div
            data-story-arch-mask
            className="relative aspect-[5/4.35] w-full sm:aspect-[4/3.6] lg:aspect-[4/3.85] xl:min-h-[600px]"
          >
            {/* Outer Gold Scalloped Arch Border Accent */}
            <div
              aria-hidden="true"
              className="absolute -inset-x-[1.5%] -top-[1.5%] bottom-0 bg-gradient-to-b from-[#C7A163] via-[#B48A49] to-[#8C6833]"
              style={{ clipPath: "url(#mughal-arch-clip)" }}
            />

            {/* Clipped Palace Veranda Photograph (Click to Unfold Royal Scroll) */}
            <button
              type="button"
              onClick={() => setScrollOpen(true)}
              aria-label="Open royal scroll gallery"
              className="group relative block h-full w-full cursor-pointer overflow-hidden bg-[#2C2014] focus:outline-none"
              style={{ clipPath: "url(#mughal-arch-clip)" }}
            >
              <Image
                src="/images/our-story-palace.jpg"
                alt="Sunlit royal Rajasthani palace viewed through a carved scalloped arch veranda with hanging brass lanterns"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Vertically Unfolding Royal Scroll Modal (Auto-scrolls multiple images every 2s) */}
      <RoyalScrollModal open={scrollOpen} onClose={() => setScrollOpen(false)} />
    </section>
  );
}
