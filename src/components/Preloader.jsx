"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * Minimal full-screen preloader with a thin horizontal gold progress bar
 * and a smooth 0 → 100 numeric counter displayed while the website opens.
 */
export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevScrollRestoration =
      "scrollRestoration" in window.history
        ? window.history.scrollRestoration
        : null;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const resetToTop = () => {
      window.scrollTo(0, 0);
      window.__mahalLenis?.scrollTo(0, { immediate: true, force: true });
    };

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.__mahalLenis?.stop();
    resetToTop();

    const preventScroll = (event) => {
      event.preventDefault();
    };

    const preventScrollKeys = (event) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Space",
          " ",
          "Home",
          "End",
        ].includes(event.key)
      ) {
        event.preventDefault();
      }
    };

    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });
    window.addEventListener("keydown", preventScrollKeys, { passive: false });

    let rafId = null;
    let exitTimer = null;
    let unmountTimer = null;
    let pageLoaded = document.readyState === "complete";
    let startTime = performance.now();

    const duration = prefersReducedMotion ? 400 : 1800;

    const handleLoad = () => {
      pageLoaded = true;
    };

    if (!pageLoaded) {
      window.addEventListener("load", handleLoad, { once: true });
    }

    const unlockScroll = () => {
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
      window.removeEventListener("keydown", preventScrollKeys);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      if (prevScrollRestoration !== null) {
        window.history.scrollRestoration = prevScrollRestoration;
      }
      resetToTop();
      window.__mahalLenis?.start();
    };

    const tick = (now) => {
      const elapsed = now - startTime;
      const raw = Math.min(elapsed / duration, 1);

      // Smooth ease-out curve so counting feels natural and refined
      const eased = 1 - Math.pow(1 - raw, 2.2);

      // If the page is still loading, hold at 96 until load fires (max 4.5s)
      const cap = pageLoaded || elapsed > 4500 ? 100 : 96;
      const nextValue = Math.min(Math.round(eased * 100), cap);

      setProgress(nextValue);

      if (nextValue < 100) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        exitTimer = window.setTimeout(() => {
          setIsLeaving(true);
          unlockScroll();

          unmountTimer = window.setTimeout(() => {
            setIsDone(true);
          }, 550);
        }, 220);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (exitTimer !== null) window.clearTimeout(exitTimer);
      if (unmountTimer !== null) window.clearTimeout(unmountTimer);
      window.removeEventListener("load", handleLoad);
      unlockScroll();
    };
  }, []);

  if (isDone) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${progress} percent`}
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#0C0A08] transition-opacity duration-500 ease-out ${
        isLeaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex w-full flex-col items-center justify-center px-6 text-center">
        <Image
          src="/images/mahal-logo-silver.png"
          alt="MAHAL crest"
          width={96}
          height={64}
          priority
          className="mb-4 h-14 w-auto object-contain opacity-85 sm:h-16"
        />

        <p className="mb-5 font-serif text-xl font-light tracking-[0.28em] text-[#F5F1EB] sm:text-2xl">
          MAHAL.
        </p>

        <div className="relative h-[3px] w-[240px] overflow-hidden rounded-full bg-[#2A2826] sm:w-[300px]">
          <div
            className="h-full w-full origin-left rounded-full bg-[#E6C285] will-change-transform"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>

        <p className="mt-4 font-sans text-xs font-light tracking-[0.22em] text-[#F5F1EB]/55 tabular-nums sm:text-[13px]">
          {progress}%
        </p>
      </div>
    </div>
  );
}
