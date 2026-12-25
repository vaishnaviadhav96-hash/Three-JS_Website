"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

// Circular shortest signed offset in [-N/2, N/2] for seamless infinite 3D coverflow
function getCircularOffset(index, activeIndex, total) {
  let diff = index - activeIndex;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

/**
 * Dual-mode luxury manual gallery modal:
 * - `variant="cinema"`: Calm single-frame full-screen showcase with 3D slide & zoom settle.
 * - `variant="fan"`: Showstopping **3D Coverflow Museum Corridor** displaying all 6 plates
 *   floating in true 3D perspective around the center masterpiece.
 *
 * Zero autoplay — 100% deliberate manual navigation.
 */
export default function ExploreGalleryModal({
  open,
  items,
  activeIndex,
  direction,
  variant = "cinema",
  onSelect,
  onClose,
}) {
  const backdropRef = useRef(null);
  const frameWrapRef = useRef(null);
  const imageRef = useRef(null);
  const captionRef = useRef(null);
  const coverflowRefs = useRef([]);
  const closingRef = useRef(false);
  const swipeStartXRef = useRef(null);

  const isCoverflow = variant === "fan";
  const currentItem = items[activeIndex] ?? null;

  const handleClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;

    const tl = gsap.timeline({
      onComplete: () => {
        closingRef.current = false;
        onClose();
      },
    });

    if (backdropRef.current) {
      tl.to(backdropRef.current, {
        opacity: 0,
        duration: 0.34,
        ease: "power2.in",
      });
    }
  };

  const handlePrev = () => {
    const next = (activeIndex - 1 + items.length) % items.length;
    onSelect(next, -1);
  };

  const handleNext = () => {
    const next = (activeIndex + 1) % items.length;
    onSelect(next, 1);
  };

  // Lock page scroll & handle keyboard controls
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        handleClose();
      } else if (event.key === "ArrowRight") {
        onSelect((activeIndex + 1) % items.length, 1);
      } else if (event.key === "ArrowLeft") {
        onSelect((activeIndex - 1 + items.length) % items.length, -1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeIndex, items.length]);

  // Smooth modal entrance
  useEffect(() => {
    if (!open || !backdropRef.current) return undefined;
    closingRef.current = false;

    const ctx = gsap.context(() => {
      if (isCoverflow) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0, clipPath: "circle(10% at 50% 50%)" },
          {
            opacity: 1,
            clipPath: "circle(150% at 50% 50%)",
            duration: 0.85,
            ease: "power3.inOut",
          }
        );
      } else {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.55, ease: "power2.out" }
        );
      }

      gsap.fromTo(
        "[data-eg-thumb]",
        { opacity: 0, y: isCoverflow ? 26 : 16, scale: isCoverflow ? 0.86 : 1 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          stagger: 0.055,
          delay: 0.2,
          ease: "power3.out",
        }
      );
    }, backdropRef);

    return () => ctx.revert();
  }, [open, isCoverflow]);

  // Animate single-frame cinema mode transitions
  useEffect(() => {
    if (!open || isCoverflow || !frameWrapRef.current || !imageRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        frameWrapRef.current,
        {
          opacity: 0,
          x: direction * 54,
          rotateY: direction * 9,
          scale: 0.96,
          transformPerspective: 1600,
        },
        {
          opacity: 1,
          x: 0,
          rotateY: 0,
          scale: 1,
          duration: 1.0,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        imageRef.current,
        { scale: 1.08 },
        { scale: 1.0, duration: 1.35, ease: "power2.out" }
      );
    });

    return () => ctx.revert();
  }, [open, isCoverflow, activeIndex, direction]);

  // Animate caption softly on every slide change in both modes
  useEffect(() => {
    if (!open || !captionRef.current) return undefined;
    const tween = gsap.fromTo(
      captionRef.current,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.65, delay: 0.16, ease: "power3.out" }
    );
    return () => tween.kill();
  }, [open, activeIndex]);

  // Animate **3D Coverflow Corridor** positions smoothly with GSAP
  useEffect(() => {
    if (!open || !isCoverflow) return undefined;

    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const total = items.length;

    coverflowRefs.current.forEach((el, idx) => {
      if (!el) return;
      const offset = getCircularOffset(idx, activeIndex, total);
      const absOff = Math.abs(offset);

      const xPercent = -50 + offset * (isMobile ? 74 : 62);
      const z = absOff === 0 ? 120 : absOff === 1 ? -150 : absOff === 2 ? -330 : -520;
      const rotateY = offset === 0 ? 0 : offset < 0 ? Math.min(38, absOff * 26) : -Math.min(38, absOff * 26);
      const scale = absOff === 0 ? 1 : absOff === 1 ? 0.78 : absOff === 2 ? 0.56 : 0.4;
      const opacity = absOff === 0 ? 1 : absOff === 1 ? 0.68 : absOff === 2 ? 0.28 : 0;
      const zIndex = 30 - absOff * 6;
      const filter = absOff === 0 ? "brightness(1)" : absOff === 1 ? "brightness(0.72)" : "brightness(0.42)";

      gsap.to(el, {
        xPercent,
        yPercent: -50,
        z,
        rotationY: rotateY,
        scale,
        opacity,
        filter,
        zIndex,
        duration: 0.9,
        ease: "power3.out",
        transformPerspective: 1800,
      });
    });

    return undefined;
  }, [open, isCoverflow, activeIndex, items.length]);

  // Subtle pointer parallax on cinema mode
  useEffect(() => {
    if (!open || isCoverflow || !frameWrapRef.current) return undefined;
    const isFine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFine || reduced) return undefined;

    const xTo = gsap.quickTo(frameWrapRef.current, "x", {
      duration: 1.2,
      ease: "power3.out",
    });
    const yTo = gsap.quickTo(frameWrapRef.current, "y", {
      duration: 1.2,
      ease: "power3.out",
    });
    const ryTo = gsap.quickTo(frameWrapRef.current, "rotationY", {
      duration: 1.2,
      ease: "power3.out",
    });
    const rxTo = gsap.quickTo(frameWrapRef.current, "rotationX", {
      duration: 1.2,
      ease: "power3.out",
    });

    const onMove = (event) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      xTo(nx * -8);
      yTo(ny * -6);
      ryTo(nx * 1.4);
      rxTo(-ny * 1.0);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
      ryTo(0);
      rxTo(0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [open, isCoverflow]);

  if (!open || !currentItem) return null;

  const handlePointerDown = (event) => {
    swipeStartXRef.current = event.clientX;
  };

  const handlePointerUp = (event) => {
    if (swipeStartXRef.current === null) return;
    const deltaX = event.clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
  };

  const progressPercent = ((activeIndex + 1) / items.length) * 100;

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label="MAHAL Visual Chronicles — Full-Screen Gallery"
      onClick={handleClose}
      className="fixed inset-0 z-[120] flex flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#2A1D13_0%,#150E09_60%,#090503_100%)] px-4 py-5 text-[#FAF3E6] backdrop-blur-xl sm:px-10 sm:py-7"
      style={{ perspective: "1800px" }}
    >
      {/* Top Minimal Architectural Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex w-full max-w-6xl items-center justify-between text-[10.5px] font-light tracking-[0.28em] text-[#E6CFA8] uppercase"
      >
        <div className="flex items-center gap-3 tabular-nums">
          <span className="font-mono text-xs text-[#FAF3E6]">
            {String(activeIndex + 1).padStart(2, "0")}
          </span>
          <span className="h-px w-6 bg-[#C8A46B]/55" />
          <span className="font-mono text-xs text-[#E6DDD0]/50">
            {String(items.length).padStart(2, "0")}
          </span>
        </div>

        <span className="hidden text-[#D9B982]/85 sm:inline">
          {isCoverflow ? "Royal 3D Exhibition" : "Visual Chronicles"}
        </span>

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close gallery"
          className="inline-flex items-center gap-2 rounded-full border border-[#C8A46B]/45 px-4 py-1.5 text-[10px] tracking-[0.24em] text-[#FAF3E6] transition-all duration-300 hover:border-[#DFC089] hover:bg-[#C8A46B]/15"
        >
          <span>Close</span>
          <span aria-hidden="true" className="text-sm leading-none">&times;</span>
        </button>
      </div>

      {/* Main Stage */}
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative mx-auto my-2 flex w-full max-w-[1380px] flex-1 flex-col items-center justify-center"
      >
        {isCoverflow ? (
          /* SHOWSTOPPING 3D COVERFLOW MUSEUM CORRIDOR */
          <div className="relative flex h-[48svh] min-h-[280px] w-full max-w-[1320px] items-center justify-center sm:h-[54svh]">
            {/* Left / Right Floating Arrows */}
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photograph"
              className="absolute left-1 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#DFC089]/65 bg-[#160E08]/75 text-lg text-[#E6C57E] backdrop-blur-md transition-all duration-300 hover:border-[#F5D993] hover:bg-[#C8A46B]/25 hover:text-[#FAF3E6] sm:left-4 sm:h-12 sm:w-12"
            >
              &#8592;
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photograph"
              className="absolute right-1 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#DFC089]/65 bg-[#160E08]/75 text-lg text-[#E6C57E] backdrop-blur-md transition-all duration-300 hover:border-[#F5D993] hover:bg-[#C8A46B]/25 hover:text-[#FAF3E6] sm:right-4 sm:h-12 sm:w-12"
            >
              &#8594;
            </button>

            {/* Subtle warm spotlight glow under the centered active plate */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-1/2 h-24 w-[65%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(212,170,86,0.16)_0%,transparent_70%)]"
            />
            <div
              className="relative h-full w-full"
              style={{
                perspective: "1800px",
                transformStyle: "preserve-3d",
              }}
            >
              {items.map((item, idx) => {
                const offset = getCircularOffset(idx, activeIndex, items.length);
                const isCenter = offset === 0;
                return (
                  <button
                    key={item.src}
                    type="button"
                    ref={(el) => {
                      coverflowRefs.current[idx] = el;
                    }}
                    onClick={() => {
                      if (!isCenter) onSelect(idx, offset > 0 ? 1 : -1);
                    }}
                    aria-label={isCenter ? item.title : `Focus ${item.title}`}
                    className={`absolute top-1/2 left-1/2 aspect-[4/3] w-[72vw] max-w-[580px] overflow-hidden rounded-[6px] border bg-[#120B07] will-change-transform focus:outline-none sm:w-[52vw] lg:w-[42vw] ${
                      isCenter
                        ? "cursor-default border-[#E6C57E] shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_40px_rgba(212,170,86,0.18)]"
                        : "cursor-pointer border-[#C8A46B]/45 shadow-[0_24px_60px_rgba(0,0,0,0.7)] hover:border-[#E6C57E]/80"
                    }`}
                  >
                    {/* Delicate Inner Gold Frame */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-2 z-10 border transition-opacity duration-500 ${
                        isCenter ? "border-[#E6C57E]/45 opacity-100" : "border-[#C8A46B]/20 opacity-50"
                      }`}
                    />
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      priority={Math.abs(offset) <= 1}
                      sizes="(max-width: 768px) 75vw, 600px"
                      className="object-cover object-center select-none"
                      draggable={false}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* CALM CINEMA SINGLE-FRAME VIEWER */
          <div className="flex w-full max-w-[1160px] items-center justify-center gap-4 sm:gap-8">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photograph"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C8A46B]/45 bg-black/25 text-base text-[#DFC089] transition-all duration-500 hover:border-[#EED299] hover:bg-[#C8A46B]/15 hover:text-[#FAF3E6] sm:h-12 sm:w-12 sm:text-lg"
            >
              &#8592;
            </button>

            <div
              ref={frameWrapRef}
              className="relative aspect-[16/10] w-full max-w-[920px] max-h-[56svh] overflow-hidden border border-[#C8A46B]/45 bg-[#120B07] shadow-[0_32px_90px_rgba(0,0,0,0.72)] will-change-transform"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 z-10 border border-[#DFC089]/25"
              />
              <div
                ref={imageRef}
                className="relative h-full w-full will-change-transform"
              >
                <Image
                  key={currentItem.src}
                  src={currentItem.src}
                  alt={currentItem.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 85vw, 920px"
                  className="object-cover object-center select-none"
                  draggable={false}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photograph"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C8A46B]/45 bg-black/25 text-base text-[#DFC089] transition-all duration-500 hover:border-[#EED299] hover:bg-[#C8A46B]/15 hover:text-[#FAF3E6] sm:h-12 sm:w-12 sm:text-lg"
            >
              &#8594;
            </button>
          </div>
        )}

        {/* Editorial Caption */}
        <div ref={captionRef} className="mt-4 text-center sm:mt-5">
          <p className="text-[9.5px] font-light tracking-[0.34em] text-[#C8A46B] uppercase sm:text-[10px]">
            {currentItem.plate ?? `Plate ${String(activeIndex + 1).padStart(2, "0")}`}
            {currentItem.wing ? `  ·  ${currentItem.wing}` : ""}
          </p>
          <h3 className="mt-1 font-serif text-[clamp(1.45rem,2.6vw,2.1rem)] font-light tracking-[0.06em] text-[#FAF3E6]">
            {currentItem.title}
          </h3>
          <p className="mt-1 font-serif text-[14.5px] italic tracking-[0.02em] text-[#E8DBC4]/80 sm:text-[15.5px]">
            {currentItem.subtitle}
          </p>
        </div>
      </div>

      {/* Bottom Thumbnail Strip & Progress Hairline */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex w-full max-w-4xl flex-col gap-3"
      >
        <div className="relative h-px w-full overflow-hidden bg-white/12">
          <div
            className="h-full bg-gradient-to-r from-[#A9844A] to-[#E6C57E] transition-all duration-700 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-6 gap-1.5 sm:gap-3">
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.src}
                type="button"
                data-eg-thumb
                onClick={() => onSelect(idx, idx >= activeIndex ? 1 : -1)}
                aria-label={`View ${item.title}`}
                aria-current={isActive ? "true" : undefined}
                className={`relative aspect-[16/10] overflow-hidden border transition-all duration-500 ${
                  isActive
                    ? "scale-[1.04] border-[#DFC089] opacity-100 shadow-[0_0_22px_rgba(200,164,107,0.3)]"
                    : "border-white/12 opacity-45 hover:border-[#C8A46B]/60 hover:opacity-85"
                }`}
              >
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="160px"
                  className="object-cover object-center"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
