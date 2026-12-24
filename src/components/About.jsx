"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef(null);
  const imageWrapRef = useRef(null);
  const imageParallaxRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(
          [
            "[data-about-eyebrow]",
            "[data-about-line]",
            "[data-about-rule]",
            "[data-about-copy]",
            "[data-about-meta]",
            "[data-about-caption]",
          ],
          { opacity: 1, y: 0, yPercent: 0, scaleX: 1 }
        );
        if (imageParallaxRef.current) {
          gsap.set(imageParallaxRef.current, { yPercent: 0, scale: 1 });
        }
        return;
      }

      // Smooth image reveal & continuous scroll parallax
      if (imageWrapRef.current) {
        gsap.fromTo(
          imageWrapRef.current,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: imageWrapRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      if (imageParallaxRef.current && imageWrapRef.current) {
        gsap.fromTo(
          imageParallaxRef.current,
          { yPercent: -7, scale: 1.12 },
          {
            yPercent: 7,
            scale: 1.12,
            ease: "none",
            scrollTrigger: {
              trigger: imageWrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
            },
          }
        );
      }

      // Editorial text reveal timeline
      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
        scrollTrigger: {
          trigger: "[data-about-content]",
          start: "top 78%",
          once: true,
        },
      });

      tl.fromTo(
        "[data-about-eyebrow]",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.85 }
      )
        .fromTo(
          "[data-about-line]",
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.12 },
          "-=0.5"
        )
        .fromTo(
          "[data-about-rule]",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, ease: "power3.inOut" },
          "-=0.65"
        )
        .fromTo(
          "[data-about-copy]",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.95 },
          "-=0.6"
        )
        .fromTo(
          "[data-about-meta]",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.85, stagger: 0.1 },
          "-=0.55"
        )
        .fromTo(
          "[data-about-caption]",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.8 },
          "-=0.7"
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="About the Mahal architectural study"
      className="relative w-full overflow-x-clip border-t border-white/10 bg-[#0C0A08] py-24 text-[#F5F1EB] sm:py-32 lg:py-40"
    >
      {/* Subtle Ambient Warm Backdrop Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(200,178,142,0.06),transparent_55%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Large Architectural Photograph with Scroll Parallax */}
          <div className="lg:col-span-7">
            <figure>
              <div
                ref={imageWrapRef}
                className="relative aspect-[4/5] w-full overflow-hidden border border-white/10 bg-[#14100C] opacity-0 sm:aspect-[5/4] lg:aspect-[4/5] xl:aspect-[5/5.6]"
              >
                <div
                  ref={imageParallaxRef}
                  className="relative h-full w-full will-change-transform"
                >
                  <Image
                    src="/images/frames3/frames3/frame_048_delay-0.041s.webp"
                    alt="Monumental stone arches and sunlit perspective of the Mahal"
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover object-center brightness-[0.92] contrast-[1.04] sepia-[0.05]"
                  />
                </div>

                {/* Delicate Inner Shadow Vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0A08]/45 via-transparent to-[#0C0A08]/15"
                />
              </div>

              <figcaption
                data-about-caption
                className="mt-4 flex items-center justify-between text-[10px] font-light tracking-[0.26em] text-[#F5F1EB]/45 uppercase opacity-0"
              >
                <span>Study 04 &nbsp;&middot;&nbsp; Light &amp; Proportion</span>
                <span className="text-[#C8B28E]/75">Archival Plate</span>
              </figcaption>
            </figure>
          </div>

          {/* Editorial Narrative Column */}
          <div
            data-about-content
            className="flex flex-col lg:col-span-5 lg:pl-4"
          >
            <p
              data-about-eyebrow
              className="mb-6 flex items-center gap-3 text-[10px] font-light tracking-[0.34em] text-[#C8B28E] uppercase opacity-0 sm:text-[11px]"
            >
              <span
                aria-hidden="true"
                className="inline-block h-px w-8 bg-[#C8B28E]/70"
              />
              About The Project
            </p>

            <h2 className="font-serif font-light leading-[1.08] tracking-[0.05em] text-[#F5F1EB] uppercase text-[clamp(2rem,3.6vw,3.4rem)]">
              <span className="block overflow-hidden py-0.5">
                <span
                  data-about-line
                  className="block will-change-transform opacity-0"
                >
                  The Beauty of
                </span>
              </span>
              <span className="block overflow-hidden py-0.5">
                <span
                  data-about-line
                  className="block italic font-light text-[#EFE6D8] will-change-transform opacity-0"
                >
                  Timeless
                </span>
              </span>
              <span className="block overflow-hidden py-0.5">
                <span
                  data-about-line
                  className="block will-change-transform opacity-0"
                >
                  Architecture
                </span>
              </span>
            </h2>

            <div
              data-about-rule
              aria-hidden="true"
              className="my-8 h-px w-20 origin-left scale-x-0 bg-[#C8B28E]/75"
            />

            <p
              data-about-copy
              className="max-w-md text-[14px] font-light leading-[1.9] tracking-[0.03em] text-[#E6DDD0]/75 opacity-0 sm:text-[15px]"
            >
              Captured in quiet hours when shadow defines every curve and carved
              edge, this visual monograph explores the enduring harmony of the
              Mahal. Each frame preserves a dialogue between stone, silence, and
              shifting natural light—inviting you to experience centuries of
              craftsmanship as a living spatial study.
            </p>

            {/* Minimal Architectural Details */}
            <dl className="mt-12 grid grid-cols-2 gap-8 border-t border-white/10 pt-8">
              <div data-about-meta className="opacity-0">
                <dt className="text-[9px] font-light tracking-[0.3em] text-[#C8B28E]/80 uppercase sm:text-[10px]">
                  Medium
                </dt>
                <dd className="mt-2 font-serif text-lg font-light tracking-[0.04em] text-[#F5F1EB]">
                  Digital &amp; 3D Space
                </dd>
              </div>
              <div data-about-meta className="opacity-0">
                <dt className="text-[9px] font-light tracking-[0.3em] text-[#C8B28E]/80 uppercase sm:text-[10px]">
                  Focus
                </dt>
                <dd className="mt-2 font-serif text-lg font-light tracking-[0.04em] text-[#F5F1EB]">
                  Heritage &amp; Light
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
