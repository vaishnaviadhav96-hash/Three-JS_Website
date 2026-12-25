"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Section3DEffects from "./Section3DEffects";
import RoyalLetterModal from "./RoyalLetterModal";
import ExploreGalleryModal from "./ExploreGalleryModal";

gsap.registerPlugin(ScrollTrigger);

const CHRONICLE_ITEMS = {
  corridor: {
    src: "/images/chronicles-corridor.jpg",
    alt: "Sunlit royal palace colonnade corridor lined with marble floors and glowing brass lanterns",
    plate: "Plate I",
    wing: "East Colonnade",
    title: "The Colonnade Walk",
    subtitle: "Carved sandstone arches bathed in golden hour light.",
    story:
      "Hand-carved scalloped pillars frame this sunlit passage, where morning rays glide across inlaid Makrana marble and cast measured shadows along the royal corridor.",
    detail: "Architecture · Sandstone & Inlaid Marble",
  },
  tea: {
    src: "/images/chronicles-tea.jpg",
    alt: "Ornate silver royal teapot, gold-rimmed teacup, and white roses on a marble terrace table",
    plate: "Plate II",
    wing: "Morning Terrace",
    title: "Morning Hospitality",
    subtitle: "Silver service and quiet elegance overlooking the courtyard.",
    story:
      "A timeless ritual of Rajasthani welcome—fine spiced tea poured from heirloom silver beside fresh white roses as the palace awakens in soft amber light.",
    detail: "Tradition · Heirloom Silver Service",
  },
  palace: {
    src: "/images/chronicles-palace.jpg",
    alt: "Illuminated Rajasthani lake palace glowing across calm water at twilight",
    plate: "Plate III",
    wing: "Lakefront Facade",
    title: "Palace at Twilight",
    subtitle: "Warm lantern reflections suspended across still water.",
    story:
      "As dusk settles over the hills, hundreds of warm palace lights mirror across the tranquil lake—transforming centuries of carved stone into a floating silhouette of gold.",
    detail: "Dusk Study · Full Waterfront Reflection",
  },
  lounge: {
    src: "/images/chronicles-lounge.jpg",
    alt: "Rooftop palace lounge terrace overlooking distant hills at sunset",
    plate: "Plate IV",
    wing: "Skyline Pavilion",
    title: "Sunset Terrace",
    subtitle: "Amber horizons above the timeless skyline of Rajasthan.",
    story:
      "Perched above the carved parapets, the evening terrace invites unhurried conversation beneath glowing brass lamps while the sun dips quietly behind distant ridges.",
    detail: "Atmosphere · Rooftop Royal Lounge",
  },
  lantern: {
    src: "/images/chronicles-lantern.jpg",
    alt: "Intricately pierced antique brass palace lantern glowing warmly inside a carved corridor",
    plate: "Plate V",
    wing: "Lantern Gallery",
    title: "Glow of Heritage",
    subtitle: "Handcrafted brasswork illuminating centuries of stone.",
    story:
      "Each pierced antique lantern is forged by master artisans, filtering candlelight into delicate geometric filigree across the warm sandstone vaults.",
    detail: "Craft · Hand-Pierced Antique Brass",
  },
  elephant: {
    src: "/images/chronicles-elephant.jpg",
    alt: "Majestic royal elephant adorned in crimson and gold embroidered velvet before the sandstone palace",
    plate: "Plate VI",
    wing: "Ceremonial Courtyard",
    title: "Royal Procession",
    subtitle: "Living traditions preserved in crimson, gold, and grace.",
    story:
      "Draped in deeply embroidered crimson velvet and heirloom gold ornaments, the royal elephant embodies centuries of ceremonial grandeur welcoming honored guests.",
    detail: "Heritage · Ceremonial Royal Tradition",
  },
};

const ALL_ITEMS = [
  CHRONICLE_ITEMS.corridor,
  CHRONICLE_ITEMS.tea,
  CHRONICLE_ITEMS.palace,
  CHRONICLE_ITEMS.lounge,
  CHRONICLE_ITEMS.lantern,
  CHRONICLE_ITEMS.elephant,
];

function ArchCard({ item, clipId, className = "", onSelect, sizes }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      aria-label={`View ${item.title}`}
      data-chronicle-card
      data-3d
      data-3d-depth="1.15"
      className={`group relative block w-full overflow-hidden text-left opacity-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B982] ${className}`}
    >
      {/* Thin Gold Scalloped Arch Border */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-[1.4%] -top-[1.4%] bottom-0 bg-gradient-to-b from-[#DFC089] via-[#B8904D] to-[#7B5A2C] transition-opacity duration-500 group-hover:from-[#F0D7A6]"
        style={{ clipPath: `url(#${clipId})` }}
      />

      {/* Clipped Photograph */}
      <div
        className="relative h-full w-full overflow-hidden bg-[#1D150E]"
        style={{ clipPath: `url(#${clipId})` }}
      >
        <Image
          src={item.src}
          alt={item.alt}
          fill
          sizes={sizes}
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Subtle Hover Caption */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 sm:p-5">
          <p className="font-serif text-base font-normal tracking-[0.06em] text-[#FAF3E8] sm:text-lg">
            {item.title}
          </p>
        </div>
      </div>
    </button>
  );
}

export default function VisualChronicles() {
  const sectionRef = useRef(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [letterItem, setLetterItem] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [galleryVariant, setGalleryVariant] = useState("cinema");

  const openLetter = (item) => {
    setGalleryOpen(false);
    setLetterItem(item);
  };

  const openGallery = (index = 0, variant = "cinema") => {
    setGalleryVariant(variant);
    setSlideDirection(1);
    setActiveSlide(index);
    setGalleryOpen(true);
  };

  const closeGallery = () => {
    setGalleryOpen(false);
  };

  const goToSlide = (nextIndex, direction = 1) => {
    setSlideDirection(direction);
    setActiveSlide((nextIndex + ALL_ITEMS.length) % ALL_ITEMS.length);
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(["[data-chronicle-head]", "[data-chronicle-card]", "[data-chronicle-cta]"], {
          opacity: 1,
          y: 0,
          scale: 1,
        });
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
        "[data-chronicle-head]",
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
          "[data-chronicle-card]",
          {
            opacity: 0,
            y: 52,
            scale: 0.9,
            rotationX: 9,
            transformPerspective: 1100,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotationX: 0,
            duration: 0.9,
            stagger: 0.18,
            ease: "power3.out",
          },
          "-=0.2"
        )
        .fromTo(
          "[data-chronicle-cta]",
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
          },
          "-=0.3"
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="visual-chronicles"
      ref={sectionRef}
      aria-label="Visual Chronicles — Moments at Mahal"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[#1B130D] py-20 text-[#F6EFE2] sm:py-24 lg:py-28"
    >
      {/* Rich Dark Espresso Architectural Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,#2E2116_0%,#1D140E_56%,#120C08_100%)]"
      />

      {/* Subtle Outer Carved Arch Framing Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-6 bottom-6 rounded-t-[180px] border border-[#C7A163]/14 sm:inset-x-10 lg:inset-x-16"
      />

      {/* Three.js Ambient Golden Motes & Element 3D Tilt */}
      <Section3DEffects sectionRef={sectionRef} tone="dark" seed={303} particleCount={42} maxTilt={7.5} />

      {/* SVG Scalloped Mughal Arch ClipPaths */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="chronicle-arch-tall" clipPathUnits="objectBoundingBox">
            <path d="M 0.015,1 L 0.015,0.2 C 0.015,0.14 0.12,0.115 0.19,0.08 C 0.29,0.035 0.43,0.03 0.5,0.005 C 0.57,0.03 0.71,0.035 0.81,0.08 C 0.88,0.115 0.985,0.14 0.985,0.2 L 0.985,1 Z" />
          </clipPath>
          <clipPath id="chronicle-arch-wide" clipPathUnits="objectBoundingBox">
            <path d="M 0.012,1 L 0.012,0.28 C 0.012,0.2 0.13,0.17 0.21,0.12 C 0.31,0.06 0.43,0.045 0.5,0.008 C 0.57,0.045 0.69,0.06 0.79,0.12 C 0.87,0.17 0.988,0.2 0.988,0.28 L 0.988,1 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-14">
        {/* Editorial Heading */}
        <div
          data-3d
          data-3d-depth="0.55"
          className="mx-auto flex max-w-3xl flex-col items-center text-center"
        >
          <div
            data-chronicle-head
            className="mb-3 flex items-center justify-center gap-4 opacity-0 sm:gap-5"
          >
            <span aria-hidden="true" className="h-px w-12 bg-[#C8A46B]/65 sm:w-16" />
            <span className="text-[10.5px] font-light tracking-[0.34em] text-[#E9D7B7] uppercase sm:text-[11.5px]">
              Visual Chronicles
            </span>
            <span aria-hidden="true" className="h-px w-12 bg-[#C8A46B]/65 sm:w-16" />
          </div>

          <h2
            data-chronicle-head
            className="font-serif text-[clamp(2.3rem,5vw,4.25rem)] font-normal leading-[1.06] tracking-[0.1em] text-[#FAF3E6] uppercase opacity-0"
          >
            Moments At Mahal
          </h2>

          <p
            data-chronicle-head
            className="mt-3 font-serif text-[clamp(1.1rem,1.9vw,1.5rem)] font-light italic tracking-[0.02em] text-[#EFE3CE]/88 opacity-0"
          >
            A glimpse into the royal elegance and timeless beauty.
          </p>

          <div
            data-chronicle-head
            aria-hidden="true"
            className="mt-5 mb-10 flex items-center justify-center gap-2.5 opacity-0 sm:mb-12"
          >
            <span className="h-px w-16 bg-[#C8A46B]/70 sm:w-20" />
            <span className="relative flex h-2.5 w-2.5 rotate-45 items-center justify-center border border-[#DFC089]">
              <span className="h-1 w-1 bg-[#DFC089]" />
            </span>
            <span className="h-px w-16 bg-[#C8A46B]/70 sm:w-20" />
          </div>
        </div>

        {/* 6-Frame Mughal Arch Gallery Grid */}
        <div
          data-chronicle-grid
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:items-stretch lg:gap-4"
        >
          {/* Left Tall Arch: Colonnade Corridor */}
          <ArchCard
            item={CHRONICLE_ITEMS.corridor}
            clipId="chronicle-arch-tall"
            onSelect={openLetter}
            sizes="(max-width: 1024px) 100vw, 24vw"
            className="aspect-[4/4.2] sm:aspect-[3/4.1] lg:col-span-3 lg:aspect-auto lg:min-h-[470px]"
          />

          {/* Center Stacked Pair: Left Column */}
          <div className="grid grid-cols-1 gap-4 lg:col-span-3 lg:grid-rows-2">
            <ArchCard
              item={CHRONICLE_ITEMS.tea}
              clipId="chronicle-arch-wide"
              onSelect={openLetter}
              sizes="(max-width: 1024px) 100vw, 24vw"
              className="aspect-[4/3] lg:aspect-auto"
            />
            <ArchCard
              item={CHRONICLE_ITEMS.lounge}
              clipId="chronicle-arch-wide"
              onSelect={openLetter}
              sizes="(max-width: 1024px) 100vw, 24vw"
              className="aspect-[4/3] lg:aspect-auto"
            />
          </div>

          {/* Center Stacked Pair: Right Column */}
          <div className="grid grid-cols-1 gap-4 lg:col-span-3 lg:grid-rows-2">
            <ArchCard
              item={CHRONICLE_ITEMS.palace}
              clipId="chronicle-arch-wide"
              onSelect={openLetter}
              sizes="(max-width: 1024px) 100vw, 24vw"
              className="aspect-[4/3] lg:aspect-auto"
            />
            <ArchCard
              item={CHRONICLE_ITEMS.lantern}
              clipId="chronicle-arch-wide"
              onSelect={openLetter}
              sizes="(max-width: 1024px) 100vw, 24vw"
              className="aspect-[4/3] lg:aspect-auto"
            />
          </div>

          {/* Right Tall Arch: Royal Elephant */}
          <ArchCard
            item={CHRONICLE_ITEMS.elephant}
            clipId="chronicle-arch-tall"
            onSelect={openLetter}
            sizes="(max-width: 1024px) 100vw, 24vw"
            className="aspect-[4/4.2] sm:aspect-[3/4.1] lg:col-span-3 lg:aspect-auto lg:min-h-[470px]"
          />
        </div>

        {/* Bottom Framed Pill CTA */}
        <div
          data-chronicle-cta
          data-3d
          data-3d-depth="0.6"
          className="mt-12 flex items-center justify-center gap-5 opacity-0 sm:mt-14 sm:gap-7"
        >
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 max-w-[260px] bg-gradient-to-r from-transparent to-[#C8A46B]/60 sm:block"
          />
          <button
            type="button"
            onClick={() => openGallery(0, "fan")}
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-[#DFC089]/75 px-8 py-3 text-[10.5px] font-light tracking-[0.26em] text-[#FAF3E6] uppercase transition-all duration-300 hover:border-[#F0D7A6] hover:bg-[#C8A46B]/18"
          >
            <span>Explore The Gallery</span>
            <span aria-hidden="true" className="text-[#DFC089]">&#10022;</span>
          </button>
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 max-w-[260px] bg-gradient-to-l from-transparent to-[#C8A46B]/60 sm:block"
          />
        </div>
      </div>

      {/* Cinematic Manual Full-Screen Heritage Gallery */}
      <ExploreGalleryModal
        open={galleryOpen}
        items={ALL_ITEMS}
        activeIndex={activeSlide}
        direction={slideDirection}
        variant={galleryVariant}
        onSelect={goToSlide}
        onClose={closeGallery}
      />

      {/* 3D Hardcover Royal Book Modal (when clicking any arch image) */}
      <RoyalLetterModal
        item={letterItem}
        onClose={() => setLetterItem(null)}
        onOpenGallery={() => openGallery(0, "fan")}
      />
    </section>
  );
}
