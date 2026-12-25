"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";

/**
 * Luxury **3D Royal Palace Double-Door Reveal** modal for the three
 * Discover MAHAL cards (Our Heritage, Our Gastronomy, Our Hospitality).
 * Two carved mahogany & gold palace doors swing smoothly apart in 3D space,
 * flooding the chamber with warm light to reveal the selected card's story.
 */
export default function RoyalMapModal({ card, onClose }) {
  const backdropRef = useRef(null);
  const frameRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const photoRef = useRef(null);
  const fullViewRef = useRef(null);
  const fullImgRef = useRef(null);
  const fullCaptionRef = useRef(null);
  const closingRef = useRef(false);
  const [expanded, setExpanded] = useState(false);

  const handleClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setExpanded(false);

    const tl = gsap.timeline({
      onComplete: () => {
        closingRef.current = false;
        onClose();
      },
    });

    tl.to("[data-gate-reveal]", {
      opacity: 0,
      y: 8,
      duration: 0.2,
      ease: "power2.in",
    });

    if (leftDoorRef.current && rightDoorRef.current) {
      tl.set([leftDoorRef.current, rightDoorRef.current], { autoAlpha: 1 }).to(
        leftDoorRef.current,
        { rotateY: 0, duration: 0.65, ease: "power3.inOut" },
        "-=0.05"
      ).to(
        rightDoorRef.current,
        { rotateY: 0, duration: 0.65, ease: "power3.inOut" },
        "<"
      );
    }

    if (frameRef.current) {
      tl.to(
        frameRef.current,
        { scale: 0.9, opacity: 0, duration: 0.32, ease: "power2.in" },
        "-=0.22"
      );
    }

    if (backdropRef.current) {
      tl.to(
        backdropRef.current,
        { opacity: 0, duration: 0.24, ease: "power2.in" },
        "-=0.22"
      );
    }
  };

  useEffect(() => {
    if (!card) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        if (expanded) setExpanded(false);
        else handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card, expanded]);

  // 3D Carved Palace Double-Door Opening Sequence
  useEffect(() => {
    if (!card || expanded || !backdropRef.current || !frameRef.current) {
      return undefined;
    }
    closingRef.current = false;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: "power2.out" }
      ).fromTo(
        frameRef.current,
        { opacity: 0, scale: 0.88, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: "power3.out" },
        "-=0.18"
      );

      // Swing left & right carved royal doors open outward in 3D space
      if (leftDoorRef.current && rightDoorRef.current) {
        gsap.set(leftDoorRef.current, { rotateY: 0, autoAlpha: 1 });
        gsap.set(rightDoorRef.current, { rotateY: 0, autoAlpha: 1 });

        tl.to(
          leftDoorRef.current,
          {
            rotateY: -108,
            duration: 1.15,
            ease: "power3.inOut",
          },
          "+=0.08"
        )
          .to(
            rightDoorRef.current,
            {
              rotateY: 108,
              duration: 1.15,
              ease: "power3.inOut",
            },
            "<"
          )
          .set([leftDoorRef.current, rightDoorRef.current], { autoAlpha: 0 });
      }

      // Inner arch photograph gracefully settles as light floods in
      if (photoRef.current) {
        tl.fromTo(
          photoRef.current,
          { scale: 1.12, opacity: 0.5 },
          { scale: 1, opacity: 1, duration: 1.15, ease: "power2.out" },
          "-=0.9"
        );
      }

      // Text details glide serenely into view
      tl.fromTo(
        "[data-gate-reveal]",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.72"
      );
    }, backdropRef);

    return () => ctx.revert();
  }, [card, expanded]);

  // Distinct Golden Portal Expand animation for Full View
  useEffect(() => {
    if (!expanded || !fullViewRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        fullViewRef.current,
        {
          clipPath: "inset(14% 26% 14% 26% round 18px)",
          scale: 0.94,
          opacity: 0.3,
        },
        {
          clipPath: "inset(0% 0% 0% 0% round 8px)",
          scale: 1,
          opacity: 1,
          duration: 0.9,
          ease: "power3.inOut",
        }
      );

      if (fullImgRef.current) {
        gsap.fromTo(
          fullImgRef.current,
          { scale: 1.12 },
          { scale: 1, duration: 1.3, ease: "power2.out" }
        );
      }

      if (fullCaptionRef.current) {
        gsap.fromTo(
          fullCaptionRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.65, delay: 0.4, ease: "power3.out" }
        );
      }
    }, fullViewRef);

    return () => ctx.revert();
  }, [expanded]);

  if (!card) return null;

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Discover Mahal — ${card.title}`}
      data-lenis-prevent
      onClick={handleClose}
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-[#0C0805]/86 p-4 backdrop-blur-lg sm:p-6"
      style={{ perspective: "2200px" }}
    >
      {/* Floating Close Button */}
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close chamber"
        className="fixed top-5 right-5 z-[140] flex h-10 w-10 items-center justify-center rounded-full border border-[#DFC089]/75 bg-[#22150D]/90 text-xl text-[#E6C57E] shadow-lg transition-all duration-300 hover:bg-[#C9A052]/25 hover:text-[#FAF3E6] sm:top-7 sm:right-7"
      >
        &times;
      </button>

      {expanded ? (
        /* FULL-SCREEN EMERGED IMAGE VIEW */
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative flex h-[86svh] w-full max-w-[1280px] flex-col items-center justify-center"
        >
          <div
            ref={fullViewRef}
            className="relative h-full w-full overflow-hidden rounded-[8px] border-2 border-[#C9A052] bg-[#1A120C] shadow-[0_36px_90px_rgba(0,0,0,0.85)] will-change-transform"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 z-10 border border-[#DFC089]/40"
            />
            <div
              ref={fullImgRef}
              className="relative h-full w-full will-change-transform"
            >
              <Image
                src={card.src}
                alt={card.alt}
                fill
                priority
                sizes="95vw"
                className="object-cover object-center"
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
            />
            <div
              ref={fullCaptionRef}
              className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center justify-between gap-4 p-7 text-center sm:flex-row sm:p-10 sm:text-left"
            >
              <div>
                <p className="text-[10px] font-light tracking-[0.3em] text-[#E6C57E] uppercase">
                  {card.chapter} &nbsp;&middot;&nbsp; Discover Mahal
                </p>
                <h3 className="mt-1 font-serif text-3xl font-normal tracking-[0.06em] text-[#FAF3E6] uppercase">
                  {card.title}
                </h3>
                <p className="mt-1 font-serif text-sm italic text-[#EFE3CE]/85">
                  {card.line1} {card.line2}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="shrink-0 rounded-full border border-[#DFC089]/80 bg-[#1A120C]/70 px-6 py-2.5 text-[10px] font-medium tracking-[0.22em] text-[#FAF3E6] uppercase backdrop-blur-sm transition-all duration-300 hover:bg-[#C9A052]/25"
              >
                Return to Chamber
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 3D ROYAL PALACE DOUBLE-DOOR CHAMBER */
        <div
          ref={frameRef}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[960px] overflow-visible"
          style={{
            transformStyle: "preserve-3d",
            perspective: "2000px",
          }}
        >
          {/* Inner Illuminated Sanctuary Card (Revealed as Doors Swing Open) */}
          <article
            data-lenis-prevent
            className="relative grid max-h-[85svh] grid-cols-1 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y rounded-[10px] border-2 border-[#C9A052] bg-[radial-gradient(ellipse_at_25%_25%,#FCF8F0_0%,#F2E5CF_65%,#E3CCA8_100%)] text-[#221911] shadow-[0_34px_85px_rgba(0,0,0,0.78),0_0_50px_rgba(212,170,86,0.18)] [-webkit-overflow-scrolling:touch] md:max-h-[88svh] md:grid-cols-12 md:overflow-hidden"
          >
            {/* Inner Gold Hairline Border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[8px] z-10 rounded-[6px] border border-[#B89250]/50"
            />

            {/* Left Column: Arched Photograph */}
            <div className="relative flex items-center justify-center p-5 pb-3 sm:p-6 md:col-span-6 md:p-8">
              <div className="relative aspect-[4/4.2] w-full max-w-[260px] drop-shadow-[0_18px_36px_rgba(40,26,12,0.34)] sm:max-w-[340px] md:max-w-[380px]">
                <div
                  aria-hidden="true"
                  className="absolute -inset-x-[2%] -top-[2%] bottom-0 bg-gradient-to-b from-[#D9B773] via-[#B48A49] to-[#825E28]"
                  style={{ clipPath: "url(#journey-triptych-arch)" }}
                />
                <div
                  className="relative h-full w-full overflow-hidden bg-[#2A1D12]"
                  style={{ clipPath: "url(#journey-triptych-arch)" }}
                >
                  <div
                    ref={photoRef}
                    className="relative h-full w-full will-change-transform"
                  >
                    <Image
                      src={card.src}
                      alt={card.alt}
                      fill
                      priority
                      sizes="(max-width: 768px) 90vw, 420px"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Royal Narrative & Actions */}
            <div className="relative z-10 flex flex-col justify-between p-6 pt-2 pb-8 sm:p-9 md:col-span-6 md:py-10 md:pl-2 md:pr-10">
              <div>
                <p
                  data-gate-reveal
                  className="text-[10px] font-medium tracking-[0.28em] text-[#8A652E] uppercase opacity-0"
                >
                  {card.chapter} &nbsp;&middot;&nbsp; Discover Mahal
                </p>

                <h3
                  data-gate-reveal
                  className="mt-2.5 font-serif text-[clamp(1.85rem,3vw,2.45rem)] font-normal leading-[1.1] tracking-[0.06em] text-[#1A130C] uppercase opacity-0"
                >
                  {card.title}
                </h3>

                <div
                  data-gate-reveal
                  aria-hidden="true"
                  className="my-4 flex items-center gap-2.5 opacity-0"
                >
                  <span className="h-px w-12 bg-[#A9844A]/75" />
                  <span className="h-2 w-2 rotate-45 border border-[#8E672D]" />
                  <span className="h-px w-12 bg-[#A9844A]/75" />
                </div>

                <p
                  data-gate-reveal
                  className="font-serif text-[16px] italic text-[#5B4429] opacity-0"
                >
                  {card.line1} {card.line2}
                </p>

                <p
                  data-gate-reveal
                  className="mt-4 font-serif text-[15px] leading-[1.78] text-[#35271A]/92 opacity-0"
                >
                  {card.description}
                </p>

                <ul
                  data-gate-reveal
                  className="mt-5 space-y-2 border-t border-[#C4A676]/55 pt-4 text-[10.5px] font-medium tracking-[0.16em] text-[#6B4E26] uppercase opacity-0"
                >
                  {card.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span aria-hidden="true" className="text-[9px] text-[#9E773B]">&#10022;</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                data-gate-reveal
                className="mt-6 flex flex-wrap items-center justify-center gap-3 pt-2 opacity-0 md:justify-start"
              >
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#8E672D] bg-[#FAF4E8] px-5 py-2 text-[10px] font-medium tracking-[0.2em] text-[#2D2115] uppercase transition-all duration-300 hover:bg-[#9E773B]/18"
                >
                  <span>Full View</span>
                  <span aria-hidden="true">&#10022;</span>
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-full bg-[#241A12] px-6 py-2 text-[10px] font-medium tracking-[0.2em] text-[#F5E8D0] uppercase transition-colors duration-300 hover:bg-[#8A652E]"
                >
                  Close
                </button>
              </div>
            </div>
          </article>

          {/* LEFT CARVED ROYAL PALACE DOOR */}
          <div
            ref={leftDoorRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2 origin-left overflow-hidden rounded-l-[10px] border-2 border-[#C9A052] bg-[radial-gradient(ellipse_at_75%_50%,#3D2514_0%,#24150B_72%,#160C06_100%)] shadow-[inset_-14px_0_32px_rgba(0,0,0,0.6)]"
            style={{
              transformStyle: "preserve-3d",
              backfaceVisibility: "hidden",
            }}
          >
            {/* Double Embossed Gold Door Panels */}
            <div className="absolute inset-2.5 rounded-[5px] border border-[#D4AA56]/65 sm:inset-5 sm:rounded-[6px]" />
            <div className="absolute inset-4 rounded-[3px] border border-[#C9A052]/35 sm:inset-9 sm:rounded-[4px]" />
            {/* Left Brass Door Handle / Ring */}
            <div className="absolute top-1/2 right-3 flex -translate-y-1/2 flex-col items-center gap-1 sm:right-7 sm:gap-1.5">
              <div className="h-3.5 w-3.5 rounded-full border-2 border-[#DFC089] bg-[#3A2313] sm:h-5 sm:w-5" />
              <div className="h-6 w-6 rounded-full border-2 border-[#E6C57E] shadow-[0_4px_14px_rgba(0,0,0,0.65)] sm:h-9 sm:w-9 sm:border-[3px]" />
            </div>
          </div>

          {/* RIGHT CARVED ROYAL PALACE DOOR */}
          <div
            ref={rightDoorRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-30 w-1/2 origin-right overflow-hidden rounded-r-[10px] border-2 border-[#C9A052] bg-[radial-gradient(ellipse_at_25%_50%,#3D2514_0%,#24150B_72%,#160C06_100%)] shadow-[inset_14px_0_32px_rgba(0,0,0,0.6)]"
            style={{
              transformStyle: "preserve-3d",
              backfaceVisibility: "hidden",
            }}
          >
            {/* Double Embossed Gold Door Panels */}
            <div className="absolute inset-2.5 rounded-[5px] border border-[#D4AA56]/65 sm:inset-5 sm:rounded-[6px]" />
            <div className="absolute inset-4 rounded-[3px] border border-[#C9A052]/35 sm:inset-9 sm:rounded-[4px]" />
            {/* Right Brass Door Handle / Ring */}
            <div className="absolute top-1/2 left-3 flex -translate-y-1/2 flex-col items-center gap-1 sm:left-7 sm:gap-1.5">
              <div className="h-3.5 w-3.5 rounded-full border-2 border-[#DFC089] bg-[#3A2313] sm:h-5 sm:w-5" />
              <div className="h-6 w-6 rounded-full border-2 border-[#E6C57E] shadow-[0_4px_14px_rgba(0,0,0,0.65)] sm:h-9 sm:w-9 sm:border-[3px]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
