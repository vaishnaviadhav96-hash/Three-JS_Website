"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Gallery", href: "#gallery" },
  { label: "Architecture", href: "#architecture" },
  { label: "About", href: "#about" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled || menuOpen
            ? "border-b border-white/10 bg-[#0D0C0A]/80 py-4 backdrop-blur-md"
            : "border-b border-transparent bg-transparent py-6 md:py-8"
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-16"
        >
          {/* Brand Wordmark */}
          <Link
            href="#home"
            onClick={closeMenu}
            className="group relative inline-flex items-baseline text-[#F5F1EB] transition-opacity duration-300 hover:opacity-85"
          >
            <span className="font-serif text-[1.25rem] font-light tracking-[0.28em] uppercase sm:text-[1.4rem]">
              MAHAL
            </span>
            <span
              aria-hidden="true"
              className="ml-0.5 text-[1.4rem] leading-none text-[#C8B28E] transition-transform duration-500 ease-out group-hover:translate-x-0.5"
            >
              .
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden items-center gap-10 md:flex lg:gap-12">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group relative inline-block py-1.5 text-[11px] font-light tracking-[0.24em] text-[#F5F1EB]/75 uppercase transition-colors duration-300 hover:text-[#F5F1EB]"
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#C8B28E]/90 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  />
                </Link>
              </li>
            ))}
          </ul>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="relative flex h-10 w-10 items-center justify-center text-[#F5F1EB] transition-opacity duration-300 hover:opacity-75 md:hidden"
          >
            <span className="relative h-3 w-6">
              <span
                className={`absolute left-0 h-px w-full bg-current transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  menuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 h-px w-full bg-current transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  menuOpen
                    ? "top-1/2 -translate-y-1/2 -rotate-45"
                    : "bottom-0"
                }`}
              />
            </span>
          </button>
        </nav>
      </header>

      {/* Mobile Full-Screen Overlay Navigation */}
      <div
        id="mobile-navigation"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 flex flex-col justify-between bg-[#0B0A09]/95 px-8 pt-28 pb-12 backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          menuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <ul className="flex flex-col divide-y divide-white/10 border-y border-white/10">
          {NAV_LINKS.map((item, index) => (
            <li
              key={item.href}
              className={`transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                menuOpen
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
              style={{
                transitionDelay: menuOpen ? `${80 + index * 60}ms` : "0ms",
              }}
            >
              <Link
                href={item.href}
                onClick={closeMenu}
                className="group flex items-baseline justify-between py-6 text-[#F5F1EB]/85 transition-colors duration-300 hover:text-[#F5F1EB]"
              >
                <span className="font-serif text-3xl font-light tracking-[0.06em]">
                  {item.label}
                </span>
                <span className="text-[10px] tracking-[0.25em] text-[#C8B28E]/80 transition-transform duration-300 group-hover:translate-x-1">
                  0{index + 1}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between text-[10px] tracking-[0.24em] text-[#F5F1EB]/45 uppercase">
          <span>Architectural Photography</span>
          <span className="text-[#C8B28E]/70">MAHAL.</span>
        </div>
      </div>
    </>
  );
}
