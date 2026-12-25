"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";

const SCROLL_IMAGES = [
  {
    src: "/images/our-story-palace.jpg",
    alt: "Sunlit royal Rajasthani palace viewed through a carved scalloped arch veranda",
  },
  {
    src: "/images/journey-courtyard.jpg",
    alt: "Symmetrical royal palace courtyard walkway lined with palm trees",
  },
  {
    src: "/images/chronicles-corridor.jpg",
    alt: "Sunlit palace colonnade corridor lined with marble floors and brass lanterns",
  },
  {
    src: "/images/chronicles-palace.jpg",
    alt: "Illuminated Rajasthani lake palace glowing across calm water at twilight",
  },
  {
    src: "/images/journey-hospitality.jpg",
    alt: "Ornate carved sandstone veranda lounge overlooking misty hills",
  },
  {
    src: "/images/chronicles-elephant.jpg",
    alt: "Majestic royal elephant draped in crimson and gold velvet before the palace",
  },
  {
    src: "/images/journey-gastronomy.jpg",
    alt: "Royal palace terrace dining table set at golden sunset",
  },
  {
    src: "/images/chronicles-lantern.jpg",
    alt: "Antique pierced brass palace lantern glowing in a carved corridor",
  },
];

function ScrollRoller({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`relative z-20 flex w-[calc(100%+28px)] -ml-[14px] items-center justify-between ${className}`}
    >
      {/* Left Golden Finial Cap */}
      <div className="h-7 w-5 shrink-0 rounded-l-full border border-[#E6C57E] bg-gradient-to-b from-[#DFB868] via-[#8F682B] to-[#4A3214] shadow-md sm:h-8 sm:w-6" />
      {/* Carved Mahogany & Brass Scroll Rod */}
      <div className="h-5 flex-1 border-y border-[#C9A052] bg-gradient-to-b from-[#6B4828] via-[#3A2312] to-[#1A0F07] shadow-[0_6px_18px_rgba(0,0,0,0.6)] sm:h-6">
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#EED299]/60 to-transparent" />
      </div>
      {/* Right Golden Finial Cap */}
      <div className="h-7 w-5 shrink-0 rounded-r-full border border-[#E6C57E] bg-gradient-to-b from-[#DFB868] via-[#8F682B] to-[#4A3214] shadow-md sm:h-8 sm:w-6" />
    </div>
  );
}

/**
 * Vertically unfolding **Royal Scroll** modal triggered by clicking the
 * Our Story palace arch photograph. Displays multiple palace photographs
 * cycling automatically every 2 seconds with zero text clutter.
 *
 * @param {{ open: boolean, onClose: () => void }} props
 */
export default function RoyalScrollModal({ open, onClose }) {
  const backdropRef = useRef(null);
  const scrollWrapRef = useRef(null);
  const canvasRef = useRef(null);
  const bottomRollerRef = useRef(null);
  const imgWrapRef = useRef(null);
  const closingRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;

    const tl = gsap.timeline({
      onComplete: () => {
        closingRef.current = false;
        setActiveIndex(0);
        onClose();
      },
    });

    const scrollHeight = canvasRef.current?.offsetHeight || 460;

    if (canvasRef.current) {
      tl.to(canvasRef.current, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.72,
        ease: "power3.inOut",
      });
    }
    if (bottomRollerRef.current) {
      tl.to(
        bottomRollerRef.current,
        {
          y: -scrollHeight,
          duration: 0.72,
          ease: "power3.inOut",
        },
        "<"
      );
    }

    if (scrollWrapRef.current) {
      tl.to(
        scrollWrapRef.current,
        { scale: 0.9, opacity: 0, duration: 0.3, ease: "power2.in" },
        "-=0.22"
      );
    }

    if (backdropRef.current) {
      tl.to(
        backdropRef.current,
        { opacity: 0, duration: 0.24, ease: "power2.in" },
        "-=0.2"
      );
    }
  };

  // Lock page scroll & handle Escape key
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Smooth vertical Royal Scroll unfolding animation on open
  useEffect(() => {
    if (!open || !backdropRef.current || !scrollWrapRef.current || !canvasRef.current) {
      return undefined;
    }
    closingRef.current = false;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      const scrollHeight = canvasRef.current.offsetHeight || 460;

      gsap.set(canvasRef.current, { clipPath: "inset(0% 0% 100% 0%)" });
      if (bottomRollerRef.current) {
        gsap.set(bottomRollerRef.current, { y: -scrollHeight });
      }

      tl.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.38, ease: "power2.out" }
      )
        .fromTo(
          scrollWrapRef.current,
          { opacity: 0, scale: 0.94, y: 12 },
          { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: "power3.out" },
          "-=0.16"
        )
        // Bottom roller physically glides downward in exact lockstep with the unrolling scroll
        .to(
          canvasRef.current,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.15,
            ease: "power3.inOut",
          },
          "-=0.05"
        );

      if (bottomRollerRef.current) {
        tl.to(
          bottomRollerRef.current,
          {
            y: 0,
            duration: 1.15,
            ease: "power3.inOut",
          },
          "<"
        );
      }
    }, backdropRef);

    return () => ctx.revert();
  }, [open]);

  // Auto-scroll through all photographs every 2 seconds (2000ms)
  useEffect(() => {
    if (!open) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SCROLL_IMAGES.length);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [open]);

  // Each new auto-scrolled image glides smoothly downward (up to down)
  useEffect(() => {
    if (!open || !imgWrapRef.current) return undefined;

    const tween = gsap.fromTo(
      imgWrapRef.current,
      { opacity: 0.3, yPercent: -100 },
      { opacity: 1, yPercent: 0, duration: 0.78, ease: "power3.out" }
    );

    return () => tween.kill();
  }, [open, activeIndex]);

  if (!open) return null;

  const currentImage = SCROLL_IMAGES[activeIndex];

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label="Royal Scroll — Mahal Gallery"
      onClick={handleClose}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0D0906]/86 px-7 py-6 backdrop-blur-lg sm:p-8"
    >
      {/* Floating Close Button */}
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close royal scroll"
        className="fixed top-5 right-5 z-[140] flex h-10 w-10 items-center justify-center rounded-full border border-[#DFC089]/75 bg-[#22150D]/90 text-xl text-[#E6C57E] shadow-lg transition-all duration-300 hover:bg-[#C9A052]/25 hover:text-[#FAF3E6] sm:top-7 sm:right-7"
      >
        &times;
      </button>

      {/* Vertically Unfolding Royal Scroll */}
      <div
        ref={scrollWrapRef}
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-[780px] flex-col items-center"
      >
        {/* Top Ornate Scroll Roller */}
        <ScrollRoller />

        {/* Unfolding Parchment Canvas (Displays ONLY Multiple Images Auto-Scrolling Every 2s) */}
        <div
          ref={canvasRef}
          className="relative -my-[2px] w-full overflow-hidden border-x-2 border-[#C49D55] bg-[#EFE0C7] p-3 shadow-[0_30px_80px_rgba(0,0,0,0.72)] sm:p-4"
        >
          {/* Inner Gold Border */}
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[3px] border border-[#A9844A]/80 bg-[#1A120C]">
            <div
              ref={imgWrapRef}
              className="relative h-full w-full will-change-transform"
            >
              <Image
                key={currentImage.src}
                src={currentImage.src}
                alt={currentImage.alt}
                fill
                priority
                sizes="(max-width: 768px) 92vw, 760px"
                className="object-cover object-center"
              />
            </div>

            {/* Subtle minimal bottom dot indicator */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-1.5"
            >
              {SCROLL_IMAGES.map((img, idx) => (
                <span
                  key={img.src}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    idx === activeIndex
                      ? "w-6 bg-[#E6C57E]"
                      : "w-1.5 bg-[#FAF3E6]/50"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Ornate Scroll Roller (glides physically down from top roller as scroll unrolls) */}
        <div ref={bottomRollerRef} className="relative z-20 w-full will-change-transform">
          <ScrollRoller />
        </div>
      </div>
    </div>
  );
}
