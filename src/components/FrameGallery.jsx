"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MAHAL_IMAGE_SEQUENCE } from "@/lib/mahalImages";

const DepthCanvas = dynamic(() => import("./DepthCanvas"), {
  ssr: false,
});

gsap.registerPlugin(ScrollTrigger);

// Unified naturally-sorted image sequence across all three Mahal folders
const GALLERY_FRAMES = MAHAL_IMAGE_SEQUENCE.map((item, idx) => ({
  ...item,
  tag: `${item.sequence} · Plate ${String(idx + 1).padStart(3, "0")}`,
  title: item.folder,
  subtitle: item.fileName,
}));

const formatCounter = (value, total = 0) => {
  const width = Math.max(2, String(total).length);
  return String(value).padStart(width, "0");
};

export default function FrameGallery() {
  const sectionRef = useRef(null);
  const stageTiltRef = useRef(null);
  const frameRefs = useRef([]);
  const imageRefs = useRef([]);
  const captionRefs = useRef([]);
  const progressBarRef = useRef(null);
  const progressRef = useRef(0);
  const activeIndexRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const totalFrames = GALLERY_FRAMES.length;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || totalFrames === 0) return;

    const frames = frameRefs.current.filter(Boolean);
    const images = imageRefs.current.filter(Boolean);
    const captions = captionRefs.current.filter(Boolean);

    const mm = gsap.matchMedia();

    const buildTimeline = (config) => {
      const {
        perspective,
        depthEnter,
        depthExit,
        rotateYEnter,
        rotateYExit,
        rotateXEnter,
        rotateXExit,
        parallaxShift,
        stepDistance,
        scrub,
        reducedMotion,
      } = config;

      // Apply stage perspective dynamically for smooth breakpoint tuning
      const stage = section.querySelector("[data-gallery-stage]");
      if (stage) {
        stage.style.perspective = `${perspective}px`;
      }

      // Reset initial states for all frames, inner parallax layers, and captions
      frames.forEach((frame, index) => {
        const direction = index % 2 === 0 ? 1 : -1;

        if (index === 0) {
          gsap.set(frame, {
            opacity: 1,
            scale: 1,
            xPercent: 0,
            yPercent: 0,
            z: 0,
            rotationY: 0,
            rotationX: 0,
            zIndex: 2,
            transformPerspective: perspective,
          });
        } else {
          gsap.set(frame, {
            opacity: 0,
            scale: reducedMotion ? 1 : 0.86,
            xPercent: 0,
            yPercent: reducedMotion ? 0 : 4,
            z: reducedMotion ? 0 : -depthEnter,
            rotationY: reducedMotion ? 0 : direction * rotateYEnter,
            rotationX: reducedMotion ? 0 : rotateXEnter,
            zIndex: 1,
            transformPerspective: perspective,
          });
        }
      });

      images.forEach((image, index) => {
        gsap.set(image, {
          scale: reducedMotion ? 1 : 1.08,
          yPercent: index === 0 || reducedMotion ? 0 : parallaxShift,
        });
      });

      captions.forEach((caption, index) => {
        gsap.set(caption, {
          opacity: index === 0 ? 1 : 0,
          y: index === 0 || reducedMotion ? 0 : 28,
        });
      });

      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, {
          scaleX: 1 / totalFrames,
          transformOrigin: "left center",
        });
      }

      const totalTransitions = Math.max(totalFrames - 1, 1);

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${totalTransitions * stepDistance}`,
          pin: true,
          anticipatePin: 1,
          scrub: reducedMotion ? 0.3 : scrub,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            const nextIndex = Math.min(
              totalFrames - 1,
              Math.round(self.progress * totalTransitions)
            );
            if (nextIndex !== activeIndexRef.current) {
              activeIndexRef.current = nextIndex;
              setActiveIndex(nextIndex);
            }
          },
        },
      });

      // Animate progress bar continuously across the full scroll range
      if (progressBarRef.current) {
        tl.to(
          progressBarRef.current,
          {
            scaleX: 1,
            duration: totalTransitions,
            ease: "none",
          },
          0
        );
      }

      // Build sequential, overlapping 3D transitions driven purely by scroll
      for (let i = 0; i < totalFrames - 1; i += 1) {
        const currentFrame = frames[i];
        const nextFrame = frames[i + 1];
        const currentImage = images[i];
        const nextImage = images[i + 1];
        const currentCaption = captions[i];
        const nextCaption = captions[i + 1];

        const exitDir = i % 2 === 0 ? -1 : 1;
        const stepStart = i;

        // Subtle caption exit ahead of departing frame
        if (currentCaption) {
          tl.to(
            currentCaption,
            {
              opacity: 0,
              y: reducedMotion ? 0 : -22,
              duration: 0.38,
              ease: "power2.in",
            },
            stepStart
          );
        }

        // Previous frame recedes in 3D space
        tl.to(
          currentFrame,
          {
            opacity: 0,
            scale: reducedMotion ? 1 : 0.88,
            yPercent: reducedMotion ? 0 : -3,
            z: reducedMotion ? 0 : -depthExit,
            rotationY: reducedMotion ? 0 : exitDir * rotateYExit,
            rotationX: reducedMotion ? 0 : -rotateXExit,
            zIndex: 1,
            duration: 0.92,
            ease: "power2.inOut",
          },
          stepStart + 0.04
        );

        // Subtle inner image parallax drift on exit
        if (currentImage && !reducedMotion) {
          tl.to(
            currentImage,
            {
              yPercent: -parallaxShift,
              scale: 1.12,
              duration: 0.92,
              ease: "power2.inOut",
            },
            stepStart + 0.04
          );
        }

        // Next frame enters smoothly while previous exits
        tl.to(
          nextFrame,
          {
            opacity: 1,
            scale: 1,
            yPercent: 0,
            z: 0,
            rotationY: 0,
            rotationX: 0,
            zIndex: 3,
            duration: 0.96,
            ease: "power3.out",
          },
          stepStart + 0.06
        );

        // Counter-parallax settle on entering image
        if (nextImage && !reducedMotion) {
          tl.to(
            nextImage,
            {
              yPercent: 0,
              scale: 1.06,
              duration: 0.96,
              ease: "power3.out",
            },
            stepStart + 0.06
          );
        }

        // Next caption fades and rises smoothly into place
        if (nextCaption) {
          tl.to(
            nextCaption,
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              ease: "power3.out",
            },
            stepStart + 0.46
          );
        }
      }

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    };

    // Desktop: deeper 3D perspective and longer scroll pacing
    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () =>
        buildTimeline({
          perspective: 1400,
          depthEnter: 420,
          depthExit: 280,
          rotateYEnter: 16,
          rotateYExit: 13,
          rotateXEnter: 6,
          rotateXExit: 4,
          parallaxShift: 5,
          stepDistance: 950,
          scrub: 1.05,
          reducedMotion: false,
        })
    );

    // Mobile: lighter 3D angles for performance and tight framing
    mm.add(
      "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      () =>
        buildTimeline({
          perspective: 950,
          depthEnter: 240,
          depthExit: 170,
          rotateYEnter: 10,
          rotateYExit: 8,
          rotateXEnter: 4,
          rotateXExit: 3,
          parallaxShift: 3,
          stepDistance: 650,
          scrub: 0.85,
          reducedMotion: false,
        })
    );

    // Reduced motion: crisp scroll-linked crossfade without 3D tilt
    mm.add("(prefers-reduced-motion: reduce)", () =>
      buildTimeline({
        perspective: 1000,
        depthEnter: 0,
        depthExit: 0,
        rotateYEnter: 0,
        rotateYExit: 0,
        rotateXEnter: 0,
        rotateXExit: 0,
        parallaxShift: 0,
        stepDistance: 550,
        scrub: 0.3,
        reducedMotion: true,
      })
    );

    return () => {
      mm.revert();
    };
  }, [totalFrames]);

  // Subtle mouse-responsive 3D tilt on the outer stage wrapper (isolated from ScrollTrigger frame tweens)
  useEffect(() => {
    const stageTilt = stageTiltRef.current;
    if (!stageTilt) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const rotateYTo = gsap.quickTo(stageTilt, "rotationY", {
      duration: 0.9,
      ease: "power3.out",
    });
    const rotateXTo = gsap.quickTo(stageTilt, "rotationX", {
      duration: 0.9,
      ease: "power3.out",
    });

    const handlePointerMove = (event) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      rotateYTo(nx * 2.2);
      rotateXTo(-ny * 1.6);
    };

    const handlePointerLeave = () => {
      rotateYTo(0);
      rotateXTo(0);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      aria-label="3D architectural photography gallery"
      className="relative h-[100svh] min-h-[580px] w-full overflow-hidden bg-[#0B0907] text-[#F5F1EB] select-none"
    >
      {/* Top Minimal Gallery Header & Counter */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pt-20 sm:px-10 sm:pt-24 lg:px-16">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="hidden h-px w-8 bg-[#C8B28E]/70 sm:inline-block"
          />
          <span className="text-[10px] font-light tracking-[0.34em] text-[#C8B28E] uppercase sm:text-[11px]">
            Gallery Archive
          </span>
        </div>

        <div
          aria-live="polite"
          aria-atomic="true"
          className="flex items-baseline gap-1.5 font-mono text-xs tracking-[0.18em] text-[#F5F1EB]/90 tabular-nums sm:text-sm"
        >
          <span>{formatCounter(activeIndex + 1, totalFrames)}</span>
          <span className="text-[#C8B28E]/60">/</span>
          <span className="text-[#F5F1EB]/45">{formatCounter(totalFrames, totalFrames)}</span>
        </div>
      </div>

      {/* Layered 3D Background Environment (visible around and between tilted frames) */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <DepthCanvas progressRef={progressRef} layer="background" />
      </div>

      {/* 3D Perspective Stage */}
      <div
        ref={stageTiltRef}
        className="relative z-10 h-full w-full overflow-hidden will-change-transform"
        style={{
          perspective: "1600px",
          transformStyle: "preserve-3d",
        }}
      >
        <div
          data-gallery-stage
          className="relative h-full w-full overflow-hidden"
          style={{
            perspective: "1400px",
            transformStyle: "preserve-3d",
          }}
        >
        {GALLERY_FRAMES.map((frame, index) => (
          <article
            key={frame.src}
            ref={(el) => {
              frameRefs.current[index] = el;
            }}
            aria-hidden={activeIndex !== index}
            className="absolute inset-0 flex h-full w-full items-center justify-center overflow-hidden bg-transparent will-change-transform [backface-visibility:hidden]"
          >
            {/* Parallax Image Container */}
            <div
              ref={(el) => {
                imageRefs.current[index] = el;
              }}
              className="relative h-full w-full will-change-transform"
            >
              <Image
                src={frame.src}
                alt={frame.alt}
                fill
                priority={index === 0}
                loading={index < 2 ? "eager" : "lazy"}
                sizes="100vw"
                className="object-cover object-center brightness-[0.9] contrast-[1.03]"
              />
            </div>

            {/* Warm Architectural Edge Vignette & Text Scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0907]/85 via-[#0B0907]/15 to-[#0B0907]/55"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(11,9,7,0.52)_100%)]"
            />

            {/* Editorial Caption Overlay */}
            <div
              ref={(el) => {
                captionRefs.current[index] = el;
              }}
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[1440px] px-6 pb-16 sm:px-10 sm:pb-20 lg:px-16"
            >
              <div className="max-w-xl">
                <p className="mb-2 text-[10px] font-light tracking-[0.32em] text-[#C8B28E] uppercase sm:text-[11px]">
                  {frame.tag}
                </p>
                <h2 className="font-serif text-[clamp(1.75rem,3.6vw,3.15rem)] font-light leading-[1.1] tracking-[0.04em] text-[#F5F1EB]">
                  {frame.title}
                </h2>
                <p className="mt-3 text-[13px] font-light leading-relaxed tracking-[0.05em] text-[#E6DDD0]/80 sm:text-[15px]">
                  {frame.subtitle}
                </p>
              </div>
            </div>
          </article>
        ))}
        </div>
      </div>

      {/* Subtle Layered 3D Foreground Atmospheric Depth */}
      <div className="pointer-events-none absolute inset-0 z-20 opacity-85">
        <DepthCanvas progressRef={progressRef} layer="foreground" />
      </div>

      {/* Bottom Scroll Progress Rail */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-6 pb-7 sm:px-10 sm:pb-9 lg:px-16">
        <div className="relative h-px flex-1 overflow-hidden bg-white/15">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#C8B28E]"
          />
        </div>
        <span className="shrink-0 text-[9px] font-light tracking-[0.28em] text-[#F5F1EB]/50 uppercase sm:text-[10px]">
          Scroll to explore
        </span>
      </div>
    </section>
  );
}
