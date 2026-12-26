"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BookNowModal from "./BookNowModal";

const ThreeHeroCanvas = dynamic(() => import("./ThreeHeroCanvas"), {
  ssr: false,
});

gsap.registerPlugin(ScrollTrigger);

/**
 * Continuous Three.js + GSAP ScrollTrigger hero experience across all three
 * Mahal folders (Frames 1 -> frames -> frames3), synced with Lenis smooth scrolling.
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
}) {
  const heroRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const introRef = useRef(null);
  const progressBarRef = useRef(null);
  const scrollHintRef = useRef(null);

  const imagesRef = useRef([]);
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const activeIndexRef = useRef(0);
  const reportLoggedRef = useRef(false);

  const totalFrames = frames.length;
  const [bookOpen, setBookOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Lock body scroll & close mobile side drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Toggle warm smoked-obsidian navbar background as soon as user starts scrolling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleActiveIndexChange = useCallback((nextIndex) => {
    activeIndexRef.current = nextIndex;
  }, []);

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

        img.onload = () => resolve();
        img.onerror = () => resolve();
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

  // GSAP ScrollTrigger pinning + opening typography animations driving Three.js scroll target
  useEffect(() => {
    const hero = heroRef.current;
    const canvasWrap = canvasWrapRef.current;
    if (!hero || !canvasWrap || totalFrames === 0) return undefined;

    const introEl = introRef.current;
    const progressEl = progressBarRef.current;
    const scrollHintEl = scrollHintRef.current;
    const totalTransitions = Math.max(totalFrames - 1, 1);

    const mm = gsap.matchMedia();

    const introCtx = gsap.context(() => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reduced) {
        gsap.set(
          [
            "[data-hero-logo]",
            "[data-hero-line]",
            "[data-hero-rule]",
            "[data-hero-subtitle]",
            "[data-hero-scroll]",
          ],
          { opacity: 1, y: 0, yPercent: 0, scale: 1, scaleX: 1 }
        );
        return;
      }

      gsap.fromTo(
        canvasWrap,
        { scale: 1.03, opacity: 1 },
        { scale: 1, opacity: 1, duration: 1.4, ease: "power3.out" }
      );

      const playIntroEntrance = () => {
        gsap.killTweensOf([
          "[data-hero-logo]",
          "[data-hero-line]",
          "[data-hero-rule]",
          "[data-hero-subtitle]",
          "[data-hero-scroll]",
        ]);

        const entrance = gsap.timeline({
          defaults: { ease: "power4.out" },
          delay: 0.08,
        });

        entrance
          .fromTo(
            "[data-hero-logo]",
            { opacity: 0, y: 18, scale: 0.94 },
            { opacity: 1, y: 0, scale: 1, duration: 0.95 }
          )
          .fromTo(
            "[data-hero-line]",
            { yPercent: 112, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 1.0, stagger: 0.12 },
            "-=0.55"
          )
          .fromTo(
            "[data-hero-rule]",
            { scaleX: 0 },
            { scaleX: 1, duration: 0.8, ease: "power3.inOut" },
            "-=0.6"
          )
          .fromTo(
            "[data-hero-subtitle]",
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.85 },
            "-=0.5"
          )
          .fromTo(
            "[data-hero-scroll]",
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.7 },
            "-=0.45"
          );
      };

      playIntroEntrance();

      // Replay the crisp Hero entrance whenever returning back to the first page
      let wasScrolledAway = false;
      const onScrollReplay = () => {
        if (window.scrollY > window.innerHeight * 0.65) {
          wasScrolledAway = true;
        } else if (wasScrolledAway && window.scrollY <= 12) {
          wasScrolledAway = false;
          playIntroEntrance();
        }
      };

      window.addEventListener("scroll", onScrollReplay, { passive: true });
      return () => {
        window.removeEventListener("scroll", onScrollReplay);
      };
    }, hero);

    const buildScrollTimeline = ({ scrub = 1.0, reducedMotion }) => {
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
          // 2 viewport heights pinned + 1 viewport height to exit = 3 total scrolls to The Journey
          end: () => `+=${Math.round(window.innerHeight * 2)}`,
          pin: true,
          anticipatePin: 1,
          scrub: reducedMotion ? 0.2 : scrub,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            targetFrameRef.current = self.progress * totalTransitions;
          },
        },
      });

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

    // Desktop: 3 scrolls to The Journey across all 512 frames
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () =>
        buildScrollTimeline({
          scrub: 1.0,
          reducedMotion: false,
        })
    );

    // Tablet: 3 scrolls to The Journey
    mm.add(
      "(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      () =>
        buildScrollTimeline({
          scrub: 0.9,
          reducedMotion: false,
        })
    );

    // Mobile: 3 scrolls to The Journey
    mm.add(
      "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      () =>
        buildScrollTimeline({
          scrub: 0.8,
          reducedMotion: false,
        })
    );

    // Reduced motion
    mm.add("(prefers-reduced-motion: reduce)", () =>
      buildScrollTimeline({
        scrub: 0.2,
        reducedMotion: true,
      })
    );

    return () => {
      mm.revert();
      introCtx.revert();
    };
  }, [totalFrames]);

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
    <>
      {/* Sticky Architectural Navigation Bar (Transparent at top -> Smoked Dark Glass on scroll) */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? "border-b border-[#C8B28E]/18 bg-[#221E1B]/88 py-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-md md:py-4"
            : "border-b border-transparent bg-transparent py-5 md:py-7"
        }`}
      >
        <nav
          aria-label="Hero header"
          className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-6 sm:px-10 lg:px-16"
        >
          {/* Silver MAHAL Crest Logo */}
          <a
            href="#hero"
            aria-label="MAHAL Home"
            className="inline-flex shrink-0 items-center transition-opacity duration-300 hover:opacity-85"
          >
            <Image
              src="/images/mahal-logo-silver.png"
              alt="MAHAL crest"
              width={72}
              height={48}
              priority
              className={`w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] transition-all duration-500 ${
                scrolled ? "h-8 sm:h-9" : "h-9 sm:h-11"
              }`}
            />
          </a>

          {/* Navigation Options */}
          <ul className="hidden items-center gap-7 text-[10px] font-light tracking-[0.22em] text-[#F5F1EB]/88 uppercase md:flex lg:gap-11 lg:text-[11px] lg:tracking-[0.24em]">
            {[
              { label: "The Journey", href: "#the-journey" },
              { label: "Our Legacy", href: "#our-legacy" },
              { label: "Visual Chronicles", href: "#visual-chronicles" },
            ].map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="group relative inline-block whitespace-nowrap py-1 transition-colors duration-300 hover:text-[#F5F1EB]"
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#C8B28E]/90 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  />
                </a>
              </li>
            ))}
          </ul>

          {/* Right Controls: Book Now + Mobile Menu Toggle */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setBookOpen(true);
              }}
              className="inline-flex shrink-0 items-center justify-center border border-[#C8B28E]/70 bg-[#3B3022]/55 px-3.5 py-2 text-[9px] font-light tracking-[0.22em] text-[#E6CFA8] uppercase backdrop-blur-sm transition-all duration-300 hover:border-[#E6CFA8] hover:bg-[#C8B28E]/25 hover:text-[#F5F1EB] sm:px-6 sm:py-2.5 sm:text-[10px] sm:tracking-[0.26em]"
            >
              Book Now
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 text-[#F5F1EB] md:hidden"
            >
              <span
                className={`h-px w-5 bg-current transition-all duration-300 ${
                  mobileMenuOpen ? "translate-y-[3.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-px w-5 bg-current transition-all duration-300 ${
                  mobileMenuOpen ? "-translate-y-[3.5px] -rotate-45" : ""
                }`}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Right-Side Slide-In Navigation Drawer (Mobile Only) */}
      <div
        aria-hidden={!mobileMenuOpen}
        onClick={() => setMobileMenuOpen(false)}
        className={`fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm transition-opacity duration-400 md:hidden ${
          mobileMenuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        data-lenis-prevent
        className={`fixed inset-y-0 right-0 z-[100] flex h-[100svh] w-[78%] max-w-[320px] flex-col justify-between border-l border-[#C8B28E]/30 bg-[radial-gradient(ellipse_at_top_right,#2B2017_0%,#16110D_65%,#0E0A07_100%)] p-6 shadow-[-16px_0_48px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div>
          {/* Drawer Header: Crest Logo + Close Button */}
          <div className="flex items-center justify-between pb-5">
            <a
              href="#hero"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="MAHAL Home"
              className="inline-flex items-center"
            >
              <Image
                src="/images/mahal-logo-silver.png"
                alt="MAHAL crest"
                width={64}
                height={42}
                className="h-9 w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]"
              />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C8B28E]/40 text-xl text-[#E6CFA8] transition-colors hover:bg-[#C8B28E]/15 hover:text-[#F5F1EB]"
            >
              &times;
            </button>
          </div>

          {/* Gold Diamond Divider */}
          <div aria-hidden="true" className="mb-6 flex items-center gap-2.5">
            <span className="h-px flex-1 bg-[#C8B28E]/35" />
            <span className="h-1.5 w-1.5 rotate-45 border border-[#C8B28E]/75" />
            <span className="h-px flex-1 bg-[#C8B28E]/35" />
          </div>

          {/* Navigation Links */}
          <ul className="flex flex-col divide-y divide-white/10 text-[12px] font-light tracking-[0.24em] text-[#F5F1EB]/92 uppercase">
            {[
              { label: "The Journey", href: "#the-journey" },
              { label: "Our Legacy", href: "#our-legacy" },
              { label: "Visual Chronicles", href: "#visual-chronicles" },
            ].map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-4 transition-colors hover:text-[#E6CFA8]"
                >
                  <span>{item.label}</span>
                  <span aria-hidden="true" className="text-[11px] text-[#C8B28E]/75">
                    &#8594;
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Drawer Footer CTA */}
        <div className="pt-6">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setBookOpen(true);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#C8B28E]/75 bg-[#3B3022]/65 px-6 py-3 text-[10.5px] font-light tracking-[0.24em] text-[#E6CFA8] uppercase transition-all duration-300 hover:bg-[#C8B28E]/25 hover:text-[#F5F1EB]"
          >
            <span>Book Now</span>
            <span aria-hidden="true">&#10022;</span>
          </button>
          <p className="mt-4 text-center font-serif text-xs italic tracking-[0.04em] text-[#C8B28E]/70">
            Where Royalty Meets Timeless Beauty
          </p>
        </div>
      </aside>

      <section
        id="hero"
        ref={heroRef}
        aria-label="3D architectural hero showcase"
        className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-[#0B0907] text-[#F5F1EB] select-none"
      >

      {/* Subtle Ambient Background Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#17130E_0%,#0B0907_72%)]"
      />

      {/* Three.js WebGL Continuous Scroll Stage */}
      <div
        ref={canvasWrapRef}
        className="hero-frame relative z-10 h-full w-full overflow-hidden"
      >
        <ThreeHeroCanvas
          imagesRef={imagesRef}
          targetFrameRef={targetFrameRef}
          currentFrameRef={currentFrameRef}
          totalFrames={totalFrames}
          onActiveIndexChange={handleActiveIndexChange}
        />

        {/* Very Light Soft Black Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/18 via-transparent to-black/22"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(0,0,0,0.14)_100%)]"
        />
      </div>

      {/* Opening Editorial Heading Overlay (recedes on scroll so photographs dominate) */}
      <div
        ref={introRef}
        className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-6 text-center sm:px-10 lg:px-16"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center">
          {/* Gold MAHAL Royal Logo */}
          <div
            data-hero-logo
            className="mb-5 will-change-transform opacity-0 sm:mb-7"
          >
            <Image
              src="/images/mahal-logo-silver.png"
              alt="MAHAL royal crest logo"
              width={420}
              height={280}
              priority
              className="h-auto w-[155px] object-contain drop-shadow-[0_8px_28px_rgba(0,0,0,0.6)] sm:w-[240px] md:w-[285px] lg:w-[320px]"
            />
          </div>

          <h1 className="font-serif text-[clamp(1.65rem,5.2vw,4.7rem)] font-light leading-[1.08] tracking-[0.06em] text-[#F5F1EB] uppercase [text-shadow:0_4px_26px_rgba(0,0,0,0.55)] sm:tracking-[0.07em]">
            <span className="block overflow-hidden py-0.5">
              <span
                data-hero-line
                className="block will-change-transform opacity-0"
              >
                Where Royalty
              </span>
            </span>
            <span className="block overflow-hidden py-0.5">
              <span
                data-hero-line
                className="block italic font-light tracking-[0.05em] text-[#EFE6D8] will-change-transform opacity-0"
              >
                Meets Timeless Beauty
              </span>
            </span>
          </h1>

          <div
            data-hero-rule
            aria-hidden="true"
            className="my-5 h-px w-20 origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#C8B28E]/90 to-transparent sm:my-7 sm:w-28"
          />

          <p
            data-hero-subtitle
            className="max-w-xl text-[13px] font-light leading-relaxed tracking-[0.11em] text-[#F5F1EB]/92 opacity-0 [text-shadow:0_2px_18px_rgba(0,0,0,0.65)] sm:text-[15px] md:text-base"
          >
            Discover the timeless beauty of architectural heritage.
          </p>
        </div>
      </div>
      </section>

      <BookNowModal open={bookOpen} onClose={() => setBookOpen(false)} />
    </>
  );
}
