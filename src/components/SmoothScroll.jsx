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
      lerp: 0.06,
      smoothWheel: true,
      syncTouch: true,
      wheelMultiplier: 0.8,
      touchMultiplier: 1.15,
      orientation: "vertical",
      gestureOrientation: "vertical",
      infinite: false,
    });

    const handleLenisScroll = () => {
      ScrollTrigger.update();
    };

    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    lenis.on("scroll", handleLenisScroll);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      lenis.off("scroll", handleLenisScroll);
      lenis.destroy();
    };
  }, []);

  return children;
}
