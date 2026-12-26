"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  date: "",
  guests: "2 Guests",
  experience: "Palace Stay",
};

const GUEST_OPTIONS = [
  "1 Guest",
  "2 Guests",
  "4 Guests",
  "6 Guests",
  "8+ Guests",
];

const EXPERIENCE_OPTIONS = [
  "Palace Stay",
  "Royal Dining",
  "Heritage Tour",
  "Private Event",
];

function LuxurySelect({
  id,
  label,
  value,
  options,
  isOpen,
  onToggle,
  onChange,
  openUp = false,
}) {
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutside = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        onToggle(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isOpen, onToggle]);

  return (
    <div ref={wrapRef} className={`relative ${isOpen ? "z-50" : "z-10"}`}>
      <span className="mb-1.5 block text-[10px] font-medium tracking-[0.22em] text-[#D9B982] uppercase">
        {label}
      </span>
      <button
        type="button"
        onClick={() => onToggle(isOpen ? null : id)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`flex w-full items-center justify-between rounded-[6px] border bg-[#24170E] px-3.5 py-2.5 text-left font-serif text-[15.5px] text-[#FAF3E6] transition-all duration-200 focus:outline-none ${
          isOpen
            ? "border-[#E6C57E] shadow-[0_0_0_1px_rgba(230,197,126,0.25)]"
            : "border-[#C9A052]/40 hover:border-[#C9A052]/75"
        }`}
      >
        <span>{value}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className={`h-4 w-4 text-[#DFB868] transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          <path d="M5 7.5L10 12.5L15 7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {isOpen && (
        <ul
          role="listbox"
          data-lenis-prevent
          className={`absolute inset-x-0 z-[60] max-h-48 overflow-y-auto rounded-[8px] border border-[#DFB868]/85 bg-[#160E08] py-1.5 shadow-[0_18px_42px_rgba(0,0,0,0.85)] sm:max-h-none sm:overflow-hidden ${
            openUp ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {options.map((option) => {
            const active = option === value;
            return (
              <li key={option} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option);
                    onToggle(null);
                  }}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left font-serif text-[15px] transition-colors ${
                    active
                      ? "bg-[#DFB868]/22 text-[#F5D993]"
                      : "text-[#FAF3E6] hover:bg-[#DFB868]/14 hover:text-[#F5D993]"
                  }`}
                >
                  <span>{option}</span>
                  {active && (
                    <span aria-hidden="true" className="text-[11px] text-[#E6C57E]">
                      &#10022;
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/**
 * Animated luxury reservation modal triggered by the "BOOK NOW" button.
 *
 * @param {{ open: boolean, onClose: () => void }} props
 */
export default function BookNowModal({ open, onClose }) {
  const backdropRef = useRef(null);
  const cardRef = useRef(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  // Lock body scroll & close on Escape
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (openDropdown) {
          setOpenDropdown(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, openDropdown, onClose]);

  // Smooth GSAP entrance animation
  useEffect(() => {
    if (!open || !backdropRef.current || !cardRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.35, ease: "power2.out" }
      );
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 30, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }
      );
      gsap.fromTo(
        "[data-book-field]",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.05,
          delay: 0.12,
          ease: "power3.out",
        }
      );
    }, backdropRef);

    return () => ctx.revert();
  }, [open]);

  if (!open) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setOpenDropdown(null);
    setSubmitted(true);
  };

  const handleClose = () => {
    setOpenDropdown(null);
    setSubmitted(false);
    setForm(INITIAL_FORM);
    onClose();
  };

  const inputClass =
    "mahal-input w-full rounded-[6px] border border-[#C9A052]/40 bg-[#24170E] px-3.5 py-2.5 font-serif text-[15.5px] text-[#FAF3E6] placeholder:text-[#C8B493]/50 transition-colors hover:border-[#C9A052]/75 focus:border-[#E6C57E] focus:outline-none";

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label="Book Now reservation form"
      data-lenis-prevent
      onClick={handleClose}
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden overscroll-contain bg-black/80 p-4 backdrop-blur-md sm:p-6"
    >
      <div
        ref={cardRef}
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-[520px] rounded-[14px] border border-[#D4AA56]/75 bg-[radial-gradient(ellipse_at_50%_0%,#382213_0%,#1D120A_60%,#130B06_100%)] text-[#FAF3E6] shadow-[0_28px_80px_rgba(0,0,0,0.75)]"
      >
        {/* Subtle inner hairline border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[7px] z-20 rounded-[9px] border border-[#C9A052]/25"
        />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close booking form"
          className="absolute top-4 right-5 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-[#1D120A]/70 text-xl text-[#E6C57E]/80 transition-colors hover:bg-[#C9A052]/15 hover:text-[#FAF3E6] sm:bg-transparent"
        >
          &times;
        </button>

        {/* Scrollable Content Wrapper (Mobile Scrolling Only; Unclipped on Desktop) */}
        <div
          data-lenis-prevent
          className="relative z-10 max-h-[86svh] overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y p-6 pb-8 [-webkit-overflow-scrolling:touch] sm:max-h-none sm:overflow-visible sm:p-9"
        >
          {/* Header */}
          <div className="relative z-10 mb-5 flex flex-col items-center text-center sm:mb-6">
          <Image
            src="/images/mahal-logo-silver.png"
            alt="MAHAL crest"
            width={68}
            height={46}
            className="mb-2 h-11 w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]"
          />
          <p className="text-[10px] font-light tracking-[0.34em] text-[#D9B982] uppercase">
            Royal Reservations
          </p>
          <h2 className="mt-1 font-serif text-[1.95rem] font-normal tracking-[0.09em] text-[#FAF3E6] uppercase sm:text-[2.2rem]">
            Book Now
          </h2>
          <div aria-hidden="true" className="mt-2.5 flex items-center gap-2.5">
            <span className="h-px w-14 bg-[#C9A052]/65" />
            <span className="h-2 w-2 rotate-45 bg-[#E6C57E]" />
            <span className="h-px w-14 bg-[#C9A052]/65" />
          </div>
        </div>

        {submitted ? (
          <div className="relative z-10 flex flex-col items-center py-6 text-center">
            <p className="font-serif text-2xl italic text-[#E6C57E]">
              Thank you, {form.name || "Guest"}.
            </p>
            <p className="mt-3 max-w-xs font-serif text-[15.5px] leading-relaxed text-[#EFE3CE]/88">
              Your {form.experience.toLowerCase()} inquiry for {form.guests} has
              been received. Our concierge will reach out shortly.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#DFC089]/80 px-7 py-2.5 text-[10.5px] font-medium tracking-[0.24em] text-[#FAF3E6] uppercase transition-all duration-300 hover:bg-[#C9A052]/20"
            >
              <span>Return to Mahal</span>
              <span aria-hidden="true">&#10022;</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
            <div data-book-field className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-medium tracking-[0.22em] text-[#D9B982] uppercase">
                  Full Name
                </span>
                <input
                  type="text"
                  name="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[10px] font-medium tracking-[0.22em] text-[#D9B982] uppercase">
                  Phone
                </span>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className={inputClass}
                />
              </label>
            </div>

            <label data-book-field className="relative z-10 block">
              <span className="mb-1.5 block text-[10px] font-medium tracking-[0.22em] text-[#D9B982] uppercase">
                Email Address
              </span>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={inputClass}
              />
            </label>

            <div
              data-book-field
              className={`relative grid grid-cols-1 gap-4 sm:grid-cols-2 ${
                openDropdown === "guests" ? "z-50" : "z-20"
              }`}
            >
              <label className="block min-w-0">
                <span className="mb-1.5 block text-[10px] font-medium tracking-[0.22em] text-[#D9B982] uppercase">
                  Preferred Date
                </span>
                <input
                  type="date"
                  name="date"
                  required
                  value={form.date}
                  onChange={handleChange}
                  className={`${inputClass} min-h-[44px] min-w-0 max-w-full [color-scheme:dark]`}
                />
              </label>

              <LuxurySelect
                id="guests"
                label="Guests"
                value={form.guests}
                options={GUEST_OPTIONS}
                isOpen={openDropdown === "guests"}
                onToggle={setOpenDropdown}
                onChange={(value) => setForm((prev) => ({ ...prev, guests: value }))}
              />
            </div>

            <div
              data-book-field
              className={`relative ${openDropdown === "experience" ? "z-50" : "z-10"}`}
            >
              <LuxurySelect
                id="experience"
                label="Experience"
                value={form.experience}
                options={EXPERIENCE_OPTIONS}
                isOpen={openDropdown === "experience"}
                onToggle={setOpenDropdown}
                onChange={(value) => setForm((prev) => ({ ...prev, experience: value }))}
                openUp
              />
            </div>

            <div data-book-field className="relative z-0 pt-3">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#D4AA56] via-[#E5C170] to-[#D4AA56] px-6 py-3.5 text-[11px] font-semibold tracking-[0.24em] text-[#1A1109] uppercase shadow-[0_8px_24px_rgba(212,170,86,0.28)] transition-all duration-300 hover:brightness-110"
              >
                <span>Confirm Reservation</span>
                <span aria-hidden="true">&#10022;</span>
              </button>
            </div>
          </form>
        )}
        </div>
      </div>
    </div>
  );
}
