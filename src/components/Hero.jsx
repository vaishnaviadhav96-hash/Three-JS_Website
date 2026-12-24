"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const formatCounter = (value, total) => {
  const width = Math.max(2, String(total).length);
  return String(value).padStart(width, "0");
};

// Draw an image onto canvas with CSS object-fit: cover math (zero distortion)
function drawCoverImage(ctx, img, width, height, alpha = 1) {
  if (!img || !img.complete || img.naturalWidth === 0) return;

  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = width / height;

  let drawWidth = width;
  let drawHeight = height;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    drawWidth = width;
    drawHeight = width / imgRatio;
    offsetY = (height - drawHeight) / 2;
  } else {
    drawHeight = height;
    drawWidth = height * imgRatio;
    offsetX = (width - drawWidth) / 2;
  }

  ctx.globalAlpha = alpha;
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  ctx.globalAlpha = 1;
}

// Find the closest already-loaded frame so the canvas never flashes blank
function getNearestLoadedImage(images, index) {
  if (images[index]?.complete && images[index]?.naturalWidth > 0) {
    return images[index];
  }
  const maxOffset = Math.max(index, images.length - 1 - index);
  for (let delta = 1; delta <= maxOffset; delta += 1) {
    const prev = index - delta;
    if (prev >= 0 && images[prev]?.complete && images[prev]?.naturalWidth > 0) {
      return images[prev];
    }
    const next = index + delta;
    if (
      next < images.length &&
      images[next]?.complete &&
      images[next]?.naturalWidth > 0
    ) {
      return images[next];
    }
  }
  return null;
}

/**
 * Continuous 3D scroll-controlled canvas sequence player across all three
 * Mahal folders (Frames 1 -> frames -> frames3), synced with Lenis + GSAP ScrollTrigger.
 *
 * @param {{
 *   frames?: Array<{ src: string, alt: string, folder: string, sequence: string, fileName: string }>,
 *   folderCounts?: Record<string, number>,
 *   totalDiscovered?: number,
 *   folderCount?: number
 * }} props
 */
export default function Hero({
  frames = [],
  folderCounts = {},
  totalDiscovered = 0,
  folderCount = 0,
}) {
  const heroRef = useRef(null);
  const stageTiltRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const canvasRef = useRef(null);
  const introRef = useRef(null);
  const progressBarRef = useRef(null);
  const scrollHintRef = useRef(null);

  const imagesRef = useRef([]);
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const activeIndexRef = useRef(0);
  const reportLoggedRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [loadedRatio, setLoadedRatio] = useState(0);

  const totalFrames = frames.length;
  const activeFrame = frames[activeIndex] ?? null;

  // Compute exact folder segment widths for the bottom progress rail
  const segments = useMemo(() => {
    if (totalFrames === 0) return [];
    const grouped = [];
    let current = null;

    frames.forEach((frame, index) => {
      if (!current || current.folder !== frame.folder) {
        current = {
          folder: frame.folder,
          sequence: frame.sequence,
          start: index,
          count: 1,
        };
        grouped.push(current);
      } else {
        current.count += 1;
      }
    });

    return grouped.map((seg) => ({
      ...seg,
      widthPercent: (seg.count / totalFrames) * 100,
    }));
  }, [frames, totalFrames]);

  // Development console report confirming all three folders are ordered continuously
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "development" ||
      reportLoggedRef.current ||
      totalFrames === 0
    ) {
      return;
    }
    reportLoggedRef.current = true;

    console.groupCollapsed("[MAHAL Hero] Unified Image Sequence Report");
    Object.entries(folderCounts).forEach(([folder, count]) => {
      console.log(`Total images in ${folder}/: ${count}`);
    });
    console.log(`Total combined images: ${totalFrames}`);
    console.log(
      "Final ordered image paths:",
      frames.map((frame) => frame.src)
    );
    console.groupEnd();
  }, [frames, folderCounts, totalFrames]);

  // Progressive image preloader: paints frame 0 immediately, then streams all 512 in order
  useEffect(() => {
    if (totalFrames === 0) return undefined;

    let cancelled = false;
    const loadedFlags = new Array(totalFrames).fill(false);
    const images = new Array(totalFrames);
    imagesRef.current = images;

    let loadedCount = 0;
    let lastReportedPct = -1;

    const reportLoaded = () => {
      if (cancelled) return;
      loadedCount += 1;
      const pct = Math.round((loadedCount / totalFrames) * 100);
      if (pct === 100 || pct - lastReportedPct >= 5) {
        lastReportedPct = pct;
        setLoadedRatio(loadedCount / totalFrames);
      }
    };

    const loadSingleFrame = (index) =>
      new Promise((resolve) => {
        if (cancelled || loadedFlags[index]) {
          resolve();
          return;
        }
        loadedFlags[index] = true;

        const img = new window.Image();
        img.decoding = "async";
        img.src = frames[index].src;
        images[index] = img;

        const finish = () => {
          reportLoaded();
          if (index === 0 || Math.abs(index - activeIndexRef.current) <= 1) {
            lastDrawnFrameRef.current = -1;
          }
          resolve();
        };

        img.onload = finish;
        img.onerror = finish;
      });

    // Prioritize frame 0 first, then preload remaining frames sequentially in parallel batches
    const CONCURRENCY = 6;
    const runPreload = async () => {
      await loadSingleFrame(0);
      let cursor = 1;

      const worker = async () => {
        while (!cancelled && cursor < totalFrames) {
          const nextIdx = cursor;
          cursor += 1;
          await loadSingleFrame(nextIdx);
        }
      };

      const workers = Array.from({ length: CONCURRENCY }, () => worker());
      await Promise.all(workers);
    };

    runPreload();

    return () => {
      cancelled = true;
    };
  }, [frames, totalFrames]);

  // High-DPI canvas sizing, continuous lerp rendering, GSAP ScrollTrigger pinning, and 3D depth motion
  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    const canvasWrap = canvasWrapRef.current;
    if (!hero || !canvas || !canvasWrap || totalFrames === 0) return undefined;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return undefined;

    const introEl = introRef.current;
    const progressEl = progressBarRef.current;
    const scrollHintEl = scrollHintRef.current;
    const totalTransitions = Math.max(totalFrames - 1, 1);

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawnFrameRef.current = -1;
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Smooth continuous canvas render tick synced with GSAP ticker (same RAF loop as Lenis)
    const renderFrame = () => {
      const target = targetFrameRef.current;
      const current = currentFrameRef.current;
      const diff = target - current;

      // Smooth inertial interpolation between frames
      const nextValue = Math.abs(diff) < 0.0015 ? target : current + diff * 0.14;
      currentFrameRef.current = nextValue;

      const roundedIndex = Math.max(
        0,
        Math.min(totalFrames - 1, Math.round(nextValue))
      );

      if (roundedIndex !== activeIndexRef.current) {
        activeIndexRef.current = roundedIndex;
        setActiveIndex(roundedIndex);
      }

      // Redraw only when the fractional frame position meaningfully shifts
      if (Math.abs(nextValue - lastDrawnFrameRef.current) < 0.002) {
        return;
      }
      lastDrawnFrameRef.current = nextValue;

      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const images = imagesRef.current;
      const baseIndex = Math.max(
        0,
        Math.min(totalFrames - 1, Math.floor(nextValue))
      );
      const nextIndex = Math.min(totalFrames - 1, baseIndex + 1);
      const fraction = nextValue - baseIndex;

      ctx.fillStyle = "#0B0907";
      ctx.fillRect(0, 0, rect.width, rect.height);

      const baseImg = getNearestLoadedImage(images, baseIndex);
      const nextImg = images[nextIndex];

      if (baseImg) {
        drawCoverImage(ctx, baseImg, rect.width, rect.height, 1);
      }

      // Subtle continuous cross-blend between neighboring frames (and across folder seams)
      if (
        nextIndex !== baseIndex &&
        fraction > 0.01 &&
        nextImg?.complete &&
        nextImg?.naturalWidth > 0
      ) {
        drawCoverImage(ctx, nextImg, rect.width, rect.height, fraction);
      }
    };

    gsap.ticker.add(renderFrame);

    const mm = gsap.matchMedia();

    // Opening editorial entrance
    const introCtx = gsap.context(() => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reduced) {
        gsap.set(
          [
            "[data-hero-eyebrow]",
            "[data-hero-line]",
            "[data-hero-rule]",
            "[data-hero-subtitle]",
            "[data-hero-scroll]",
          ],
          { opacity: 1, y: 0, yPercent: 0, scaleX: 1 }
        );
        return;
      }

      gsap.fromTo(
        canvasWrap,
        { scale: 1.07, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 1.6, ease: "power3.out" }
      );

      const entrance = gsap.timeline({
        defaults: { ease: "power4.out" },
        delay: 0.12,
      });

      entrance
        .fromTo(
          "[data-hero-eyebrow]",
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.8 }
        )
        .fromTo(
          "[data-hero-line]",
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.12 },
          "-=0.45"
        )
        .fromTo(
          "[data-hero-rule]",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.85, ease: "power3.inOut" },
          "-=0.65"
        )
        .fromTo(
          "[data-hero-subtitle]",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.9 },
          "-=0.55"
        )
        .fromTo(
          "[data-hero-scroll]",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.75 },
          "-=0.45"
        );
    }, hero);

    const buildScrollTimeline = ({ scrollDistance, scrub, reducedMotion }) => {
      if (progressEl) {
        gsap.set(progressEl, {
          scaleX: 1 / totalFrames,
          transformOrigin: "left center",
        });
      }

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: () => `+=${scrollDistance}`,
          pin: true,
          anticipatePin: 1,
          scrub: reducedMotion ? 0.2 : scrub,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            targetFrameRef.current = self.progress * totalTransitions;
          },
        },
      });

      // Gently recede opening headline as user glides into the continuous 3D sequence
      if (introEl) {
        tl.to(
          introEl,
          {
            opacity: 0,
            y: reducedMotion ? 0 : -40,
            scale: reducedMotion ? 1 : 0.96,
            duration: 0.08,
            ease: "power2.in",
          },
          0
        );
      }

      if (scrollHintEl) {
        tl.to(
          scrollHintEl,
          {
            opacity: 0,
            y: 12,
            duration: 0.05,
            ease: "power2.in",
          },
          0
        );
      }

      // Subtle continuous 3D camera breathing across all three folder sequences
      if (!reducedMotion) {
        tl.to(
          canvasWrap,
          {
            keyframes: [
              { scale: 1.03, rotationY: 1.4, rotationX: -0.6, duration: 0.33 },
              { scale: 1.05, rotationY: -1.4, rotationX: 0.7, duration: 0.34 },
              { scale: 1.02, rotationY: 0, rotationX: 0, duration: 0.33 },
            ],
            ease: "sine.inOut",
          },
          0
        );
      }

      // Progress bar spanning all 512 frames across Frames 1 -> frames -> frames3
      if (progressEl) {
        tl.to(
          progressEl,
          {
            scaleX: 1,
            duration: 1,
            ease: "none",
          },
          0
        );
      }

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    };

    // Desktop: silky, unhurried fly-through across all 3 sequences (~10,200px total)
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () =>
        buildScrollTimeline({
          scrollDistance: Math.max(totalTransitions * 20, 4800),
          scrub: 0.75,
          reducedMotion: false,
        })
    );

    // Tablet
    mm.add(
      "(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      () =>
        buildScrollTimeline({
          scrollDistance: Math.max(totalTransitions * 17, 4000),
          scrub: 0.65,
          reducedMotion: false,
        })
    );

    // Mobile: lighter scroll distance for effortless continuous touch scrubbing
    mm.add(
      "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      () =>
        buildScrollTimeline({
          scrollDistance: Math.max(totalTransitions * 13, 3200),
          scrub: 0.5,
          reducedMotion: false,
        })
    );

    // Reduced motion
    mm.add("(prefers-reduced-motion: reduce)", () =>
      buildScrollTimeline({
        scrollDistance: Math.max(totalTransitions * 12, 2600),
        scrub: 0.2,
        reducedMotion: true,
      })
    );

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      gsap.ticker.remove(renderFrame);
      mm.revert();
      introCtx.revert();
    };
  }, [totalFrames]);

  // Subtle pointer-reactive 3D stage tilt (isolated from ScrollTrigger tweens)
  useEffect(() => {
    const tiltEl = stageTiltRef.current;
    if (!tiltEl) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (prefersReducedMotion || !isFinePointer) return undefined;

    const rotateYTo = gsap.quickTo(tiltEl, "rotationY", {
      duration: 0.9,
      ease: "power3.out",
    });
    const rotateXTo = gsap.quickTo(tiltEl, "rotationX", {
      duration: 0.9,
      ease: "power3.out",
    });

    const handleMove = (event) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      rotateYTo(nx * 2.2);
      rotateXTo(-ny * 1.6);
    };

    const handleLeave = () => {
      rotateYTo(0);
      rotateXTo(0);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerleave", handleLeave);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  if (totalFrames === 0) {
    return (
      <section className="flex h-[100svh] w-full items-center justify-center bg-[#0B0907] px-6 text-center text-[#F5F1EB]">
        <p className="text-sm tracking-[0.18em] text-[#C8B28E] uppercase">
          No photographs discovered in public/images.
        </p>
      </section>
    );
  }

  return (
    <section
      id="hero"
      ref={heroRef}
      aria-label="3D architectural hero showcase"
      className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-[#0B0907] text-[#F5F1EB] select-none"
    >
      {/* Minimal Architectural Navigation Bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-40">
        <nav
          aria-label="Hero header"
          className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-6 sm:px-10 md:py-8 lg:px-16"
        >
          <span className="pointer-events-auto inline-flex items-baseline text-[#F5F1EB]">
            <span className="font-serif text-[1.15rem] font-light tracking-[0.28em] uppercase sm:text-[1.35rem]">
              MAHAL
            </span>
            <span
              aria-hidden="true"
              className="ml-0.5 text-[1.35rem] leading-none text-[#C8B28E]"
            >
              .
            </span>
          </span>

          <div className="flex items-center gap-5 text-[10px] font-light tracking-[0.26em] text-[#F5F1EB]/70 uppercase sm:gap-8 sm:text-[11px]">
            <span className="hidden sm:inline">
              {folderCount} Archives &nbsp;&middot;&nbsp;{" "}
              {totalDiscovered || totalFrames} Plates
            </span>
            <span className="text-[#C8B28E]">
              {activeFrame?.sequence ?? "Sequence I"}
            </span>
          </div>
        </nav>
      </header>

      {/* Subtle Ambient Background Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#17130E_0%,#0B0907_72%)]"
      />

      {/* Pointer-Tilt Outer 3D Wrapper */}
      <div
        ref={stageTiltRef}
        className="relative z-10 h-full w-full overflow-hidden will-change-transform"
        style={{
          perspective: "1600px",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Scroll-Driven 3D Canvas Sequence Stage */}
        <div
          ref={canvasWrapRef}
          className="hero-frame relative h-full w-full overflow-hidden"
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full brightness-[0.9] contrast-[1.04]"
          />

          {/* Cinematic Dark Architectural Overlays */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B0907]/68 via-[#0B0907]/16 to-[#0B0907]/82"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(11,9,7,0.58)_100%)]"
          />
        </div>
      </div>

      {/* Opening Editorial Heading Overlay (recedes on scroll so photographs dominate) */}
      <div
        ref={introRef}
        className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-6 text-center sm:px-10 lg:px-16"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center">
          <p
            data-hero-eyebrow
            className="mb-5 text-[10px] font-light tracking-[0.36em] text-[#C8B28E] uppercase opacity-0 sm:mb-7 sm:text-[11px]"
          >
            Architectural Heritage &nbsp;&middot;&nbsp; 3D Study
          </p>

          <h1 className="font-serif text-[clamp(2.2rem,6.4vw,5.6rem)] font-light leading-[1.06] tracking-[0.08em] text-[#F5F1EB] uppercase">
            <span className="block overflow-hidden py-0.5">
              <span
                data-hero-line
                className="block will-change-transform opacity-0"
              >
                Where History
              </span>
            </span>
            <span className="block overflow-hidden py-0.5">
              <span
                data-hero-line
                className="block italic font-light tracking-[0.06em] text-[#EFE6D8] will-change-transform opacity-0"
              >
                Meets Eternity
              </span>
            </span>
          </h1>

          <div
            data-hero-rule
            aria-hidden="true"
            className="my-6 h-px w-20 origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#C8B28E]/90 to-transparent sm:my-8 sm:w-28"
          />

          <p
            data-hero-subtitle
            className="max-w-xl text-[13px] font-light leading-relaxed tracking-[0.11em] text-[#E6DDD0]/88 opacity-0 sm:text-[15px] md:text-base"
          >
            Discover the timeless beauty of architectural heritage.
          </p>
        </div>
      </div>

      {/* Bottom Minimal Continuous Sequence Progress Rail & Live Counter */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 mx-auto flex w-full max-w-[1440px] items-end justify-between gap-6 px-6 pb-7 sm:px-10 sm:pb-9 lg:px-16">
        <div className="flex flex-1 flex-col gap-2.5">
          <div className="flex items-center justify-between text-[9px] font-light tracking-[0.26em] text-[#F5F1EB]/55 uppercase sm:text-[10px]">
            <div className="flex items-center gap-4 truncate">
              <span className="truncate">
                {activeFrame
                  ? `${activeFrame.sequence} — ${activeFrame.folder}`
                  : "Mahal Archive"}
              </span>
              {loadedRatio < 1 && (
                <span className="hidden text-[#C8B28E]/65 tabular-nums md:inline">
                  Buffering {Math.round(loadedRatio * 100)}%
                </span>
              )}
            </div>
            <span
              ref={scrollHintRef}
              data-hero-scroll
              className="hidden text-[#C8B28E]/80 opacity-0 sm:inline"
            >
              Scroll to explore &darr;
            </span>
          </div>

          {/* Segmented Rail Showing All 3 Continuous Sequences */}
          <div className="relative h-px w-full overflow-hidden bg-white/15">
            {segments.slice(1).map((seg) => (
              <span
                key={seg.folder}
                aria-hidden="true"
                className="absolute top-0 z-10 h-full w-px bg-[#0B0907]/85"
                style={{ left: `${(seg.start / totalFrames) * 100}%` }}
              />
            ))}
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#C8B28E]"
            />
          </div>
        </div>

        {/* Live Frame Counter (001 / 512) */}
        <div
          aria-live="polite"
          aria-atomic="true"
          className="shrink-0 font-mono text-xs tracking-[0.2em] text-[#F5F1EB]/95 tabular-nums sm:text-sm"
        >
          <span>{formatCounter(activeIndex + 1, totalFrames)}</span>
          <span className="mx-1.5 text-[#C8B28E]/65">/</span>
          <span className="text-[#F5F1EB]/45">
            {formatCounter(totalFrames, totalFrames)}
          </span>
        </div>
      </div>
    </section>
  );
}
