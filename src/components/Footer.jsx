"use client";

import { useRef } from "react";
import Image from "next/image";
import Section3DEffects from "./Section3DEffects";

const EXPLORE_LINKS = [
  { label: "Home", href: "#hero" },
  { label: "The Journey", href: "#the-journey" },
  { label: "Our Legacy", href: "#our-legacy" },
  { label: "Visual Chronicles", href: "#visual-chronicles" },
];

const DINING_LINKS = [
  { label: "Menu", href: "#book-now" },
  { label: "Gastronomy", href: "#the-journey" },
  { label: "Private Dining", href: "#book-now" },
  { label: "Tea Experience", href: "#visual-chronicles" },
];

const EXPERIENCE_LINKS = [
  { label: "Royal Heritage", href: "#our-legacy" },
  { label: "Architecture", href: "#the-journey" },
  { label: "Sunset Terrace", href: "#visual-chronicles" },
  { label: "Private Events", href: "#book-now" },
];

function HeadingDivider({ title }) {
  return (
    <div className="mb-4 flex flex-col items-start">
      <h3 className="font-serif text-[15px] font-medium tracking-[0.2em] text-[#7A592A] uppercase">
        {title}
      </h3>
      <div aria-hidden="true" className="mt-1.5 flex items-center gap-1.5">
        <span className="h-px w-8 bg-[#A9844A]/70" />
        <span className="h-1.5 w-1.5 rotate-45 bg-[#9E773B]" />
        <span className="h-px w-8 bg-[#A9844A]/70" />
      </div>
    </div>
  );
}

function GoldLotus() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 44"
      fill="none"
      className="h-7 w-12 shrink-0 text-[#9E773B]"
    >
      <path
        d="M36 37C36 37 29 26 29 14C29 7 36 3 36 3C36 3 43 7 43 14C43 26 36 37 36 37Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="#F4EEE2"
      />
      <path
        d="M36 37C36 37 21 31 18 20C16 14 20 10 20 10C20 10 27 14 30 22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M36 37C36 37 51 31 54 20C56 14 52 10 52 10C52 10 45 14 42 22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M36 37C36 37 13 36 8 26C13 23 19 24 23 27"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M36 37C36 37 59 36 64 26C59 23 53 24 49 27"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="36" cy="39" r="2.2" fill="currentColor" />
    </svg>
  );
}

const SOCIALS = [
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M14 8h2.5V4.5H14c-2.6 0-4.2 1.7-4.2 4.3V11H7v3.5h2.8V20h3.6v-5.5H16l.5-3.5h-3.1V9.2c0-.8.3-1.2 1.1-1.2Z" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.9C18.1 4.9 12 4.9 12 4.9s-6.1 0-7.8.4a2.6 2.6 0 0 0-1.8 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.6 2.6 0 0 0 1.8 1.9c1.7.4 7.8.4 7.8.4s6.1 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8ZM10 15.1V8.9l5.2 3.1L10 15.1Z" />
      </svg>
    ),
  },
  {
    label: "Pinterest",
    href: "https://pinterest.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M12.2 3.5C7.4 3.5 5 6.9 5 9.8c0 1.7.6 3.3 2 3.9.2.1.4 0 .5-.2l.3-1.1c0-.2 0-.3-.1-.5-.4-.5-.7-1.2-.7-2.1 0-2.7 2-5.1 5.3-5.1 2.9 0 4.5 1.8 4.5 4.1 0 3.1-1.4 5.7-3.4 5.7-1.1 0-2-.9-1.7-2.1.3-1.3 1-2.8 1-3.7 0-.9-.5-1.6-1.4-1.6-1.1 0-2.1 1.2-2.1 2.7 0 1 .3 1.7.3 1.7l-1.3 5.5c-.4 1.6-.1 3.6 0 3.8 0 .1.2.1.2 0 .1-.1 1.3-1.6 1.7-3.1l.6-2.4c.3.6 1.3 1.2 2.4 1.2 3.2 0 5.3-2.9 5.3-6.7 0-2.9-2.5-5.6-6.2-5.6Z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
        <path d="M6.9 8.8H3.8V19h3.1V8.8ZM5.4 4.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM19.2 13.1c0-3-1.6-4.5-3.8-4.5-1.7 0-2.5.9-2.9 1.6V8.8H9.4V19h3.1v-5.3c0-1.4.3-2.7 2-2.7s1.7 1.6 1.7 2.8V19h3v-5.9Z" />
      </svg>
    ),
  },
];

export default function Footer() {
  const year = 2026;
  const sectionRef = useRef(null);

  return (
    <footer
      ref={sectionRef}
      id="book-now"
      aria-label="Site footer"
      className="relative w-full overflow-x-clip bg-[linear-gradient(180deg,#FAF6EE_0%,#F4EEE2_55%,#ECE2D0_100%)] px-6 pt-12 pb-6 text-[#1E160F] sm:px-10 lg:px-16"
    >
      {/* Three.js Ambient Depth Particles & Element 3D Tilt */}
      <Section3DEffects sectionRef={sectionRef} tone="warm" seed={404} particleCount={24} maxTilt={5} />

      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        {/* Exact 5-Column Order: MAHAL | EXPLORE | DINING | EXPERIENCES | VISIT US */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 pb-8 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* 1. MAHAL Brand Lockup & Social Icons */}
          <div
            data-3d
            data-3d-depth="0.9"
            className="col-span-2 flex flex-col items-center text-center lg:col-span-4 lg:items-start lg:text-left"
          >
            <div className="flex items-center gap-3">
              <Image
                src="/images/mahal-logo-silver.png"
                alt="MAHAL royal crest"
                width={72}
                height={48}
                className="h-11 w-auto object-contain drop-shadow-[0_2px_8px_rgba(30,22,15,0.2)]"
              />
              <a
                href="#hero"
                className="font-serif text-[clamp(1.85rem,2.8vw,2.45rem)] font-normal leading-none tracking-[0.24em] text-[#1A130C] uppercase transition-opacity duration-300 hover:opacity-80"
              >
                MAHAL
              </a>
            </div>

            <div
              aria-hidden="true"
              className="my-3 flex items-center gap-2.5"
            >
              <span className="h-px w-14 bg-[#A9844A]/70" />
              <span className="h-2 w-2 rotate-45 bg-[#9E773B]" />
              <span className="h-px w-14 bg-[#A9844A]/70" />
            </div>

            <p className="max-w-xs font-serif text-[16px] italic tracking-[0.02em] text-[#3B2D1F]/90">
              A royal escape into timeless elegance.
            </p>

            {/* 5 Circular Gold Social Icons */}
            <div className="mt-4 flex items-center gap-2.5">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#A9844A]/80 text-[#7A592A] transition-all duration-300 hover:border-[#7A592A] hover:bg-[#9E773B]/15 hover:text-[#1A130C]"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* 2. Explore */}
          <div data-3d data-3d-depth="0.65" className="lg:col-span-2">
            <HeadingDivider title="Explore" />
            <ul className="space-y-2.5 font-serif text-[15.5px] tracking-[0.02em] text-[#2E2217]">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="transition-colors duration-300 hover:text-[#8A652E]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Dining */}
          <div data-3d data-3d-depth="0.65" className="lg:col-span-2">
            <HeadingDivider title="Dining" />
            <ul className="space-y-2.5 font-serif text-[15.5px] tracking-[0.02em] text-[#2E2217]">
              {DINING_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="transition-colors duration-300 hover:text-[#8A652E]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. Experiences */}
          <div data-3d data-3d-depth="0.65" className="lg:col-span-2">
            <HeadingDivider title="Experiences" />
            <ul className="space-y-2.5 font-serif text-[15.5px] tracking-[0.02em] text-[#2E2217]">
              {EXPERIENCE_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="transition-colors duration-300 hover:text-[#8A652E]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* 5. Visit Us */}
          <div data-3d data-3d-depth="0.65" className="lg:col-span-2">
            <HeadingDivider title="Visit Us" />
            <div className="space-y-3 font-serif text-[15.5px] text-[#2E2217]">
              <div className="flex items-start gap-2.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#9E773B]"
                >
                  <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
                </svg>
                <p className="leading-snug">
                  Mahal, Jaipur
                  <span className="block">Rajasthan, India</span>
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4 shrink-0 text-[#9E773B]"
                >
                  <path d="M6.6 10.8a15.3 15.3 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2c1.1.4 2.3.6 3.6.6a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.6 3.6a1 1 0 0 1-.3 1l-2.2 2.2Z" />
                </svg>
                <span>+91 98765 43210</span>
              </div>

              <a
                href="https://maps.google.com/?q=Jaipur+Rajasthan"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#9E773B]/80 px-4 py-1.5 font-sans text-[10px] font-medium tracking-[0.18em] text-[#7A592A] uppercase transition-all duration-300 hover:bg-[#9E773B]/15 hover:text-[#1A130C]"
              >
                <span>Get Directions</span>
                <span aria-hidden="true">&rsaquo;</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Gold Rail with Centered Lotus Emblem */}
        <div className="flex flex-col items-center gap-3 pt-1">
          <div className="flex w-full items-center gap-4">
            <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-[#A9844A]/25 via-[#A9844A]/75 to-[#A9844A]/75" />
            <GoldLotus />
            <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-l from-[#A9844A]/25 via-[#A9844A]/75 to-[#A9844A]/75" />
          </div>

          <div className="flex w-full flex-col items-center justify-between gap-2 pb-1 font-serif text-[13.5px] text-[#4C3B2B] sm:flex-row">
            <p>&copy; {year} MAHAL. All Rights Reserved.</p>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[13px]">
              <a href="#book-now" className="transition-colors hover:text-[#8A652E]">
                Privacy Policy
              </a>
              <span aria-hidden="true" className="text-[#A9844A]/65">|</span>
              <a href="#book-now" className="transition-colors hover:text-[#8A652E]">
                Terms &amp; Conditions
              </a>
              <span aria-hidden="true" className="text-[#A9844A]/65">|</span>
              <a href="#book-now" className="transition-colors hover:text-[#8A652E]">
                Contact Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
