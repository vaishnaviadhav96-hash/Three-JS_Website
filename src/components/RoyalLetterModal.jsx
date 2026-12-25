"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

/**
 * Realistic 3D Hardcover Royal Book Modal.
 * Opens like a real embossed palace book: closed cover enters -> shifts to a
 * two-page spread while the front cover swings open in 3D -> reveals the
 * original photograph on the left page and royal story/info on the right page.
 *
 * @param {{
 *   item: {
 *     src: string,
 *     alt: string,
 *     title: string,
 *     subtitle: string,
 *     plate?: string,
 *     wing?: string,
 *     story?: string,
 *     detail?: string,
 *   } | null,
 *   onClose: () => void,
 *   onOpenGallery?: () => void,
 * }} props
 */
export default function RoyalLetterModal({ item, onClose, onOpenGallery }) {
  const backdropRef = useRef(null);
  const bookRef = useRef(null);
  const coverRef = useRef(null);
  const rightContentRef = useRef(null);
  const closingRef = useRef(false);

  const handleClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;

    const tl = gsap.timeline({
      onComplete: () => {
        closingRef.current = false;
        onClose();
      },
    });

    if (rightContentRef.current) {
      tl.to(rightContentRef.current, {
        opacity: 0,
        duration: 0.18,
        ease: "power2.in",
      });
    }

    if (coverRef.current) {
      tl.to(
        coverRef.current,
        {
          rotateY: 0,
          duration: 0.62,
          ease: "power3.inOut",
        },
        "-=0.05"
      );
    }

    if (bookRef.current) {
      tl.to(
        bookRef.current,
        {
          xPercent: -25,
          scale: 0.9,
          opacity: 0,
          duration: 0.36,
          ease: "power2.in",
        },
        "-=0.35"
      );
    }

    if (backdropRef.current) {
      tl.to(
        backdropRef.current,
        { opacity: 0, duration: 0.25, ease: "power2.in" },
        "-=0.25"
      );
    }
  };

  useEffect(() => {
    if (!item) return undefined;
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
  }, [item]);

  // 3D Hardcover Book-Opening Sequence
  useEffect(() => {
    if (!item || !backdropRef.current || !bookRef.current || !coverRef.current) {
      return undefined;
    }
    closingRef.current = false;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // Backdrop fades softly in
      tl.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.35, ease: "power2.out" }
      );

      // Same realistic 3D hardcover book-opening animation on both mobile & desktop
      gsap.set(coverRef.current, { rotateY: 0 });
      gsap.set(bookRef.current, { xPercent: -25 });
      gsap.set(rightContentRef.current, { opacity: 0 });

      tl.fromTo(
        bookRef.current,
        { opacity: 0, scale: 0.88, y: 24, rotateX: 8 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          rotateX: 0,
          duration: 0.55,
          ease: "power3.out",
        },
        "-=0.15"
      )
        .to(bookRef.current, {
          xPercent: 0,
          duration: 0.95,
          ease: "power3.inOut",
        })
        .to(
          coverRef.current,
          {
            rotateY: -180,
            duration: 1.05,
            ease: "power3.inOut",
          },
          "<"
        )
        .to(
          rightContentRef.current,
          { opacity: 1, duration: 0.35, ease: "power2.out" },
          "-=0.45"
        )
        .fromTo(
          "[data-book-text]",
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.06,
            ease: "power3.out",
          },
          "-=0.3"
        );
    }, backdropRef);

    return () => ctx.revert();
  }, [item]);

  if (!item) return null;

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={handleClose}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#090604]/86 p-4 backdrop-blur-lg sm:p-6"
      style={{ perspective: "2000px" }}
    >
      {/* Close Button Floating Top-Right */}
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close royal book"
        className="fixed top-5 right-5 z-[130] flex h-10 w-10 items-center justify-center rounded-full border border-[#DFC089]/70 bg-[#1E130B]/90 text-xl text-[#E6C57E] shadow-lg transition-all duration-300 hover:bg-[#C9A052]/25 hover:text-[#FAF3E6] sm:top-7 sm:right-7"
      >
        &times;
      </button>

      {/* 3D Two-Page Open Hardcover Book (Responsive on Mobile & Identical on Desktop) */}
      <div
        ref={bookRef}
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-[920px]"
        style={{
          transformStyle: "preserve-3d",
          filter: "drop-shadow(0 32px 60px rgba(0, 0, 0, 0.78))",
        }}
      >
        {/* Left Empty Footprint (occupied when the cover swings open to -180deg) */}
        <div className="relative h-[360px] w-1/2 sm:h-[430px] md:h-[530px]" aria-hidden="true" />

        {/* Right Side: Fixed Hardcover Back + Right Parchment Page */}
        <div
          className="relative h-[360px] w-1/2 sm:h-[430px] md:h-[530px]"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Hardcover Leather Back Thickness & Gold Trim */}
          <div
            aria-hidden="true"
            className="absolute -inset-y-1.5 -right-1.5 -left-0.5 rounded-r-[8px] border-2 border-[#C9A052] bg-[linear-gradient(135deg,#2C1B10_0%,#1A0F08_100%)] shadow-[inset_0_0_24px_rgba(0,0,0,0.65)] md:-inset-y-2.5 md:-right-2.5 md:-left-1 md:rounded-r-[10px]"
          />

          {/* Stacked Paper Edges (Right Edge Realism) */}
          <div
            aria-hidden="true"
            className="absolute inset-y-1 -right-1 w-1.5 rounded-r-[3px] bg-[repeating-linear-gradient(to_right,#E8DAC2_0px,#D1BA93_1px,#F6EFE1_2px)] md:inset-y-1.5 md:-right-1.5 md:w-2"
          />

          {/* Right Parchment Page (Title, Description & Info) */}
          <div className="relative z-10 flex h-full w-full flex-col justify-between overflow-y-auto overflow-x-hidden rounded-r-[6px] border-y border-r border-[#C4A062] bg-[radial-gradient(ellipse_at_65%_25%,#FCF8F0_0%,#F2E5CF_65%,#E4CEAD_100%)] p-3.5 text-[#221911] sm:p-6 md:overflow-hidden md:p-8">
            {/* Realistic Book Spine Inner Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-[#5A3F1B]/30 via-[#5A3F1B]/10 to-transparent md:w-10"
            />
            {/* Thin Golden Page Border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-r-[3px] border border-[#B89250]/55 md:inset-3"
            />

            <div ref={rightContentRef} className="relative z-10 flex h-full flex-col justify-between p-1 md:p-2">
              <div>
                <div
                  data-book-text
                  className="flex flex-wrap items-center gap-1.5 text-[7.5px] font-medium tracking-[0.18em] text-[#8A652E] uppercase sm:text-[9px] md:gap-2.5 md:text-[10px] md:tracking-[0.28em]"
                >
                  <span>{item.plate ?? "Royal Plate"}</span>
                  <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-[#9E773B]" />
                  <span>{item.wing ?? "Mahal Archive"}</span>
                </div>

                <h3
                  data-book-text
                  className="mt-1.5 font-serif text-[1.05rem] font-normal leading-[1.12] tracking-[0.03em] text-[#1A130C] sm:text-[1.45rem] md:mt-3 md:text-[2rem] md:tracking-[0.04em]"
                >
                  {item.title}
                </h3>

                <div
                  data-book-text
                  aria-hidden="true"
                  className="my-2 flex items-center gap-1.5 md:my-4 md:gap-2.5"
                >
                  <span className="h-px w-6 bg-[#A9844A]/70 md:w-12" />
                  <span className="h-1.5 w-1.5 rotate-45 border border-[#8E672D] md:h-2 md:w-2" />
                  <span className="h-px w-6 bg-[#A9844A]/70 md:w-12" />
                </div>

                <p
                  data-book-text
                  className="font-serif text-[11px] italic leading-snug text-[#5B4429] sm:text-[13px] md:text-[16px]"
                >
                  {item.subtitle}
                </p>

                <p
                  data-book-text
                  className="mt-2 font-serif text-[10.5px] leading-[1.52] text-[#35271A]/92 sm:text-[12.5px] md:mt-4 md:text-[15px] md:leading-[1.78]"
                >
                  {item.story}
                </p>

                {item.detail && (
                  <p
                    data-book-text
                    className="mt-2.5 border-t border-[#C4A676]/55 pt-2 text-[7.5px] font-medium tracking-[0.12em] text-[#7A592A] uppercase sm:text-[9px] md:mt-5 md:pt-3 md:text-[10.5px] md:tracking-[0.18em]"
                  >
                    {item.detail}
                  </p>
                )}
              </div>

              <div
                data-book-text
                className="flex items-center justify-center gap-3 pt-2.5 md:pt-4"
              >
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#241A12] px-4 py-1.5 text-[8.5px] font-medium tracking-[0.18em] text-[#F5E8D0] uppercase transition-colors duration-300 hover:bg-[#8A652E] md:px-5 md:py-2 md:text-[10px] md:tracking-[0.2em]"
                >
                  Close Book
                </button>
              </div>
            </div>
          </div>

          {/* 3D Turning Front Hardcover (Starts closed over Right Page -> rotates -180deg to become Left Page) */}
          <div
            ref={coverRef}
            className="absolute inset-0 z-20 origin-left"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* OUTER FRONT COVER (Visible while book is closed) */}
            <div
              className="absolute -inset-y-1.5 -right-1.5 -left-0.5 flex flex-col items-center justify-center rounded-r-[8px] border-2 border-[#D4AA56] bg-[radial-gradient(ellipse_at_50%_35%,#3F2614_0%,#24150B_70%,#160C06_100%)] p-4 text-center shadow-[10px_0_30px_rgba(0,0,0,0.45)] md:-inset-y-2.5 md:-right-2.5 md:-left-1 md:rounded-r-[10px] md:p-8"
              style={{ backfaceVisibility: "hidden" }}
            >
              {/* Double Embossed Gold Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-[5px] border border-[#DFC089]/70 md:inset-4 md:rounded-[6px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-[3px] border border-[#C9A052]/40 md:inset-6 md:rounded-[4px]"
              />
              {/* Spine Rib Detail */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#0E0804] via-[#4A2E19]/60 to-transparent md:w-4"
              />

              <Image
                src="/images/mahal-logo-silver.png"
                alt="MAHAL Royal Crest"
                width={140}
                height={96}
                className="mb-3 h-14 w-auto object-contain drop-shadow-[0_4px_16px_rgba(0,0,0,0.65)] md:mb-5 md:h-24"
              />
              <p className="text-[8px] font-light tracking-[0.26em] text-[#D9B982] uppercase md:text-[10px] md:tracking-[0.34em]">
                Royal Chronicle
              </p>
              <h4 className="mt-1 font-serif text-xl font-normal tracking-[0.12em] text-[#FAF3E6] uppercase md:mt-2 md:text-3xl md:tracking-[0.14em]">
                Mahal
              </h4>
              <div aria-hidden="true" className="my-2.5 flex items-center gap-2 md:my-4 md:gap-2.5">
                <span className="h-px w-8 bg-[#C9A052]/80 md:w-12" />
                <span className="h-1.5 w-1.5 rotate-45 bg-[#E6C57E] md:h-2 md:w-2" />
                <span className="h-px w-8 bg-[#C9A052]/80 md:w-12" />
              </div>
              <p className="font-serif text-[11px] italic text-[#EFE3CE]/80 md:text-sm">
                {item.title}
              </p>
            </div>

            {/* INNER LEFT PAGE (Back of front cover — shows the original Card Image when book opens!) */}
            <div
              className="absolute inset-0 overflow-hidden rounded-l-[6px] border-y border-l border-[#C4A062] bg-[#F2E5CF]"
              style={{
                transform: "rotateY(180deg)",
                backfaceVisibility: "hidden",
              }}
            >
              {/* Hardcover Left Backing Border */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-y-1.5 -left-1.5 right-0 -z-10 rounded-l-[8px] border-2 border-[#C9A052] bg-[#24150B] md:-inset-y-2.5 md:-left-2.5 md:rounded-l-[10px]"
              />

              {/* Left Page Parchment Mat + Framed Original Image */}
              <div className="relative flex h-full w-full items-center justify-center p-2.5 md:p-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-l-[3px] border border-[#B89250]/60 md:inset-3"
                />
                <div className="relative h-full w-full overflow-hidden rounded-[3px] border border-[#C4A062]/80 bg-[#1A120C] shadow-[inset_0_0_24px_rgba(0,0,0,0.45)] md:border-2">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    priority
                    sizes="(max-width: 768px) 46vw, 440px"
                    className="object-cover object-center"
                  />
                </div>
                {/* Realistic Center Spine Crease Shadow on Left Page */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#3D2812]/42 via-[#3D2812]/14 to-transparent md:w-12"
                />
              </div>
            </div>
          </div>

          {/* Center Spine Ribbon Shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-[1px] z-30 w-[2px] bg-[#6D4E26]/65 shadow-[0_0_12px_rgba(0,0,0,0.5)]"
          />
        </div>
      </div>
    </div>
  );
}
