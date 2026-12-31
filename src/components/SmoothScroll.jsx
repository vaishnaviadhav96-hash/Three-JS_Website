"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Global smooth scrolling powered by Lenis, synchronized with GSAP ScrollTrigger
 * and Three.js on a single animation frame loop.
 *
 * @param {{ children: React.ReactNode }} props
 */
export default function SmoothScroll({ children }) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return undefined;
    }

    const lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      syncTouch: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
      orientation: "vertical",
      gestureOrientation: "vertical",
      infinite: false,
    });

    // Expose instance so overlays like the preloader can cleanly pause/resume scrolling
    window.__mahalLenis = lenis;

    const handleLenisScroll = () => {
      ScrollTrigger.update();
    };

    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    // Smoothly glide for all same-page hash links (#the-journey, #our-legacy, etc.)
    const handleAnchorClick = (event) => {
      const link = event.target.closest?.('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      lenis.scrollTo(target, {
        duration: 1.4,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
    };

    lenis.on("scroll", handleLenisScroll);
    document.addEventListener("click", handleAnchorClick);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      document.removeEventListener("click", handleAnchorClick);
      lenis.off("scroll", handleLenisScroll);
      lenis.destroy();
      if (window.__mahalLenis === lenis) {
        delete window.__mahalLenis;
      }
    };
  }, []);

  return children;
}
