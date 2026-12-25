"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Section3DEffects from "./Section3DEffects";
import RoyalMapModal from "./RoyalMapModal";

gsap.registerPlugin(ScrollTrigger);

const JOURNEY_CARDS = [
  {
    src: "/images/journey-courtyard.jpg",
    alt: "Grand sunlit sandstone facade of the royal Mahal palace",
    chapter: "Chapter I",
    title: "Our Heritage",
    line1: "A legacy of grandeur,",
    line2: "carried through generations.",
    description:
      "Every carved arch, courtyard colonnade, and Makrana marble corridor preserves centuries of Rajasthani craftsmanship. Walk through timeless proportions shaped by royal architects who designed every stone to celebrate natural light and enduring grace.",
    highlights: ["Hand-Carved Sandstone", "Symmetrical Courtyards", "Centuries of Lineage"],
  },
  {
    src: "/images/journey-gastronomy.jpg",
    alt: "Royal palace terrace dining table set with gold-rimmed porcelain and white roses at sunset",
    chapter: "Chapter II",
    title: "Our Gastronomy",
    line1: "A royal dining experience",
    line2: "crafted with finesse.",
    description:
      "Rooted in heirloom palace kitchens and refined for modern palates, dining at MAHAL honors slow-cooked spice craft, seasonal produce, and heirloom silver service beneath glowing sunset skies.",
    highlights: ["Heirloom Royal Recipes", "Candlelit Terrace Dining", "Artisanal Silver Service"],
  },
  {
    src: "/images/journey-hospitality.jpg",
    alt: "Ornate carved sandstone veranda lounge with plush cushions and glowing brass lantern overlooking misty hills",
    chapter: "Chapter III",
    title: "Our Hospitality",
    line1: "Unmatched warmth,",
    line2: "true royal care.",
    description:
      "Guided by the sacred spirit of Atithi Devo Bhava, every stay is composed with quiet attentiveness. From shaded veranda teas to private twilight tours, each detail is tailored to feel effortless and deeply personal.",
    highlights: ["Dedicated Concierge", "Private Veranda Suites", "Curated Heritage Walks"],
  },
];

function TopLotus() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 38"
      fill="#8E672D"
      className="h-7 w-12"
    >
      <path d="M32 32C32 32 25 22 25 12C25 6 32 2 32 2C32 2 39 6 39 12C39 22 32 32 32 32Z" />
      <path d="M29 31C29 31 17 26 14 16C13 11 17 9 17 9C17 9 23 13 26 21" opacity="0.9" />
      <path d="M35 31C35 31 47 26 50 16C51 11 47 9 47 9C47 9 41 13 38 21" opacity="0.9" />
      <path d="M26 32C26 32 11 31 7 23C12 20 18 22 23 26" opacity="0.8" />
      <path d="M38 32C38 32 53 31 57 23C52 20 46 22 41 26" opacity="0.8" />
    </svg>
  );
}

function CornerFlourish({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 220"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <g stroke="#B39262" strokeWidth="1.2" opacity="0.3">
        <path d="M0 12C48 18 92 50 124 98C142 126 152 158 156 196" />
        <path d="M18 0C42 36 58 76 62 128" />
        <path d="M0 58C38 56 72 72 98 106" />
        <path d="M62 24C86 12 114 14 134 32C116 44 88 42 62 24Z" fill="#C4A87E" fillOpacity="0.18" />
        <path d="M98 54C126 44 156 50 176 72C154 84 124 78 98 54Z" fill="#C4A87E" fillOpacity="0.16" />
        <path d="M126 98C156 90 186 100 202 126C178 136 148 126 126 98Z" fill="#C4A87E" fillOpacity="0.14" />
        <path d="M36 68C16 86 10 116 24 142C44 124 50 96 36 68Z" fill="#C4A87E" fillOpacity="0.16" />
      </g>
    </svg>
  );
}

function DiamondLine({ className = "", widthClass = "w-14 sm:w-20" }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-2.5 ${className}`}
    >
      <span className={`h-px ${widthClass} bg-[#9B753C]/70`} />
      <span className="relative flex h-2.5 w-2.5 rotate-45 items-center justify-center border border-[#8E672D]">
        <span className="h-1 w-1 bg-[#8E672D]" />
      </span>
      <span className={`h-px ${widthClass} bg-[#9B753C]/70`} />
    </div>
  );
}

export default function TheJourney() {
  const sectionRef = useRef(null);
  const [activeCard, setActiveCard] = useState(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(
          ["[data-journey-head]", "[data-journey-card]", "[data-journey-footer]"],
          { opacity: 1, y: 0, scale: 1 }
        );
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          toggleActions: "play none none reset",
        },
      });

      tl.fromTo(
        "[data-journey-head]",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: "power3.out",
        }
      )
        .fromTo(
          "[data-journey-card]",
          {
            opacity: 0,
            y: 56,
            scale: 0.92,
            rotationX: 10,
            transformPerspective: 1100,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotationX: 0,
            duration: 0.95,
            stagger: 0.24,
            ease: "power3.out",
          },
          "-=0.2"
        )
        .fromTo(
          "[data-journey-footer]",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
          },
          "-=0.35"
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="the-journey"
      ref={sectionRef}
      aria-label="The Journey — Discover Mahal"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#EFE0C7] text-[#221911]"
    >
      {/* Warm Sandstone Parchment Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,#F8F0E1_0%,#EFE0C6_55%,#E2CCA8_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.055] mix-blend-multiply"
        style={{
          backgroundImage:
            "radial-gradient(#5A3F1B 0.6px, transparent 0.6px), radial-gradient(#8A6A3B 0.6px, #EFE0C7 0.6px)",
          backgroundSize: "24px 24px",
          backgroundPosition: "0 0, 12px 12px",
        }}
      />

      {/* Corner Botanical Flourishes */}
      <CornerFlourish className="absolute -top-2 -left-2 h-44 w-44 sm:h-56 sm:w-56" />
      <CornerFlourish className="absolute -top-2 -right-2 h-44 w-44 -scale-x-100 sm:h-56 sm:w-56" />

      {/* Three.js Ambient Depth Particles & Subtle Card 3D Tilt */}
      <Section3DEffects sectionRef={sectionRef} tone="warm" seed={101} particleCount={34} maxTilt={5} />

      {/* SVG ClipPath for Scalloped Mughal Arches */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="journey-triptych-arch" clipPathUnits="objectBoundingBox">
            <path d="M 0.015,1 L 0.015,0.33 C 0.015,0.25 0.11,0.22 0.16,0.16 C 0.22,0.1 0.34,0.09 0.42,0.05 C 0.46,0.025 0.485,0.012 0.5,0.004 C 0.515,0.012 0.54,0.025 0.58,0.05 C 0.66,0.09 0.78,0.1 0.84,0.16 C 0.89,0.22 0.985,0.25 0.985,0.33 L 0.985,1 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-4 pt-10 pb-8 sm:px-8 sm:pt-12 sm:pb-10 lg:px-10">
        {/* Centered Royal Header */}
        <div
          data-3d
          data-3d-depth="0.55"
          className="mx-auto flex max-w-3xl flex-col items-center text-center"
        >
          <div data-journey-head className="mb-1 opacity-0">
            <TopLotus />
          </div>

          <div
            data-journey-head
            className="mb-2 flex items-center justify-center gap-3 opacity-0 sm:gap-4"
          >
            <span aria-hidden="true" className="h-px w-10 bg-[#9B753C]/70 sm:w-20" />
            <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 border border-[#8E672D]" />
            <span className="text-[11px] font-medium tracking-[0.32em] text-[#352616] uppercase sm:text-[12px]">
              The Journey
            </span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 border border-[#8E672D]" />
            <span aria-hidden="true" className="h-px w-10 bg-[#9B753C]/70 sm:w-20" />
          </div>

          <h2
            data-journey-head
            className="font-serif text-[clamp(2.35rem,5.2vw,4.35rem)] font-normal leading-[1.06] tracking-[0.09em] text-[#1A1610] uppercase opacity-0"
          >
            Discover Mahal
          </h2>

          <div
            data-journey-head
            className="mt-2 flex items-center justify-center gap-4 opacity-0 sm:gap-6"
          >
            <span aria-hidden="true" className="hidden h-px w-14 bg-[#9B753C]/65 sm:block sm:w-24" />
            <p className="font-serif text-[clamp(1.1rem,2vw,1.5rem)] font-normal italic tracking-[0.015em] text-[#281E14]">
              A royal escape into timeless elegance.
            </p>
            <span aria-hidden="true" className="hidden h-px w-14 bg-[#9B753C]/65 sm:block sm:w-24" />
          </div>
        </div>

        {/* 3 Equal-Width Scalloped Mughal Arch Cards */}
        <div
          id="journey-experience"
          data-journey-grid
          className="mx-auto mt-7 grid w-full grid-cols-1 gap-8 md:grid-cols-3 md:gap-5 lg:mt-8 lg:gap-7"
        >
          {JOURNEY_CARDS.map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => setActiveCard(card)}
              aria-label={`Explore ${card.title}`}
              data-journey-card
              data-3d
              data-3d-depth="1.05"
              className="group mx-auto flex w-full max-w-[380px] cursor-pointer flex-col items-center text-center opacity-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2.5 focus:outline-none md:max-w-none"
            >
              {/* Scalloped Arch Image + Soft Golden Border Glow on Hover */}
              <div className="relative w-full transition-all duration-700 ease-out group-hover:drop-shadow-[0_16px_34px_rgba(180,138,73,0.34)]">
                <div className="relative aspect-[4/4.15] w-full">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-x-[1.6%] -top-[2%] bottom-0 bg-gradient-to-b from-[#C79C53] via-[#A77B35] to-[#7D5A24] transition-all duration-700 group-hover:from-[#E5C682] group-hover:via-[#C99F52] group-hover:to-[#9B7230]"
                    style={{ clipPath: "url(#journey-triptych-arch)" }}
                  />
                  <div
                    className="relative h-full w-full overflow-hidden bg-[#2A1D12]"
                    style={{ clipPath: "url(#journey-triptych-arch)" }}
                  >
                    <Image
                      src={card.src}
                      alt={card.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-center transition-transform duration-[1100ms] ease-out group-hover:scale-[1.06]"
                    />
                  </div>
                </div>

                {/* Cream Nameplate Banner Overlapping Arch Base */}
                <div className="relative z-10 mx-auto -mt-6 w-[92%] rounded-[4px] border border-[#B08846] bg-[linear-gradient(180deg,#FAF4E8_0%,#F1E4CD_100%)] px-4 py-2.5 shadow-[0_6px_18px_rgba(68,48,20,0.16)] transition-all duration-700 group-hover:border-[#D4AA56] group-hover:shadow-[0_10px_28px_rgba(180,138,73,0.3)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[3px] rounded-[2px] border border-[#C6A366]/65 transition-colors duration-700 group-hover:border-[#DFBE78]"
                  />
                  <h3 className="relative font-serif text-[clamp(1.05rem,1.4vw,1.28rem)] font-medium tracking-[0.09em] text-[#1E160E] uppercase">
                    {card.title}
                  </h3>
                </div>
              </div>

              {/* Italic Description */}
              <p className="mt-4 font-serif text-[15.5px] italic leading-[1.45] text-[#2A1F14] transition-colors duration-500 group-hover:text-[#1A130C] sm:text-[16.5px]">
                {card.line1}
                <span className="block">{card.line2}</span>
              </p>

              {/* Diamond Divider */}
              <DiamondLine className="mt-4 transition-transform duration-700 group-hover:scale-105" widthClass="w-16" />
            </button>
          ))}
        </div>

        {/* Bottom Scroll-Down Ornament */}
        <div
          data-journey-footer
          data-3d
          data-3d-depth="0.5"
          className="mt-7 flex items-center justify-center gap-4 opacity-0 sm:mt-8"
        >
          <span aria-hidden="true" className="h-px w-16 bg-[#9B753C]/70 sm:w-32" />
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 border border-[#8E672D]" />
          <a
            href="#our-legacy"
            aria-label="Scroll to Our Story"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#8E672D]/85 bg-[#FAF4E8]/70 text-sm text-[#4A3519] transition-all duration-300 hover:bg-[#9E773B]/18"
          >
            &darr;
          </a>
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 border border-[#8E672D]" />
          <span aria-hidden="true" className="h-px w-16 bg-[#9B753C]/70 sm:w-32" />
        </div>
      </div>

      {/* Ornate Repeating Golden Lotus Border Separating The Journey & Our Legacy */}
      <div
        aria-hidden="true"
        className="relative z-10 w-full border-y border-[#B89250]/85 bg-[#2A2215]"
      >
        {/* Inner Top Gold Hairline */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#8C6A34] via-[#DFC07D] to-[#8C6A34]" />

        {/* Repeating Lotus & Floral Frieze SVG */}
        <svg
          width="100%"
          height="34"
          className="block h-[30px] w-full sm:h-[36px]"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern
              id="royal-lotus-border"
              width="54"
              height="36"
              patternUnits="userSpaceOnUse"
            >
              {/* Dark Olive-Bronze Base */}
              <rect width="54" height="36" fill="#2A2215" />

              {/* Center Lotus Blossom */}
              <g fill="none" stroke="#CFA963" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round">
                {/* Center Upright Petal */}
                <path d="M27 29C27 29 22.5 20.5 22.5 13.5C22.5 9.5 27 6 27 6C27 6 31.5 9.5 31.5 13.5C31.5 20.5 27 29 27 29Z" fill="#CFA963" fillOpacity="0.18" />
                {/* Inner Flanking Petals */}
                <path d="M26 28C26 28 16.5 24.5 14 15.5C13.5 12 16 10.5 16 10.5C16 10.5 20.5 13.5 23 19.5" />
                <path d="M28 28C28 28 37.5 24.5 40 15.5C40.5 12 38 10.5 38 10.5C38 10.5 33.5 13.5 31 19.5" />
                {/* Outer Sweeping Leaves */}
                <path d="M25 29C25 29 12 29.5 8 22.5C11.5 20 16.5 21.5 20 24.5" />
                <path d="M29 29C29 29 42 29.5 46 22.5C42.5 20 37.5 21.5 34 24.5" />
                {/* Tiny Center Seed Dot */}
                <circle cx="27" cy="21" r="1.2" fill="#DFC07D" stroke="none" />
                {/* Side Spacer Buds & Diamonds */}
                <path d="M0 18L3 13L6 18L3 23Z" fill="#CFA963" fillOpacity="0.28" stroke="#DFC07D" strokeWidth="1" />
                <path d="M48 18L51 13L54 18L51 23Z" fill="#CFA963" fillOpacity="0.28" stroke="#DFC07D" strokeWidth="1" />
                <circle cx="9.5" cy="11" r="1.2" fill="#CFA963" stroke="none" />
                <circle cx="44.5" cy="11" r="1.2" fill="#CFA963" stroke="none" />
                {/* Base Line */}
                <line x1="16" y1="31" x2="38" y2="31" stroke="#CFA963" strokeWidth="1" opacity="0.7" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="36" fill="url(#royal-lotus-border)" />
        </svg>

        {/* Inner Bottom Gold Hairline */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#8C6A34] via-[#DFC07D] to-[#8C6A34]" />
      </div>

      {/* Multi-Section 3D Royal Map Unfolding Modal */}
      <RoyalMapModal card={activeCard} onClose={() => setActiveCard(null)} />
    </section>
  );
}
