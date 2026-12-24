import Link from "next/link";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Photography Gallery", href: "#gallery" },
  { label: "Architecture", href: "#architecture" },
  { label: "About", href: "#about" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Behance", href: "https://behance.net" },
  { label: "Pinterest", href: "https://pinterest.com" },
];

export default function Footer() {
  const year = 2026;

  return (
    <footer
      aria-label="Site footer"
      className="relative w-full overflow-x-clip border-t border-white/10 bg-[#0A0806] text-[#F5F1EB]"
    >
      {/* Subtle Top Warm Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C8B28E]/40 to-transparent"
      />

      <div className="mx-auto w-full max-w-[1440px] px-6 pt-20 pb-12 sm:px-10 sm:pt-24 lg:px-16 lg:pt-28">
        {/* Main Editorial Footer Grid */}
        <div className="grid grid-cols-1 gap-14 pb-16 md:grid-cols-12 md:gap-10 lg:pb-24">
          {/* Brand Identity */}
          <div className="md:col-span-6 lg:col-span-5">
            <Link
              href="#home"
              className="group inline-flex items-baseline text-[#F5F1EB] transition-opacity duration-300 hover:opacity-85"
            >
              <span className="font-serif text-[clamp(2.2rem,4vw,3.5rem)] font-light tracking-[0.22em] uppercase">
                MAHAL
              </span>
              <span
                aria-hidden="true"
                className="ml-0.5 text-[clamp(2.2rem,4vw,3.5rem)] leading-none text-[#C8B28E] transition-transform duration-500 ease-out group-hover:translate-x-1"
              >
                .
              </span>
            </Link>

            <p className="mt-6 max-w-sm text-[13px] font-light leading-[1.85] tracking-[0.04em] text-[#E6DDD0]/60 sm:text-[14px]">
              An archival architectural photography monograph dedicated to
              enduring form, carved stone, and the quiet interplay of natural
              light.
            </p>
          </div>

          {/* Navigation Index */}
          <div className="md:col-span-3 lg:col-span-4 lg:pl-10">
            <h3 className="mb-6 text-[10px] font-light tracking-[0.34em] text-[#C8B28E] uppercase">
              Index
            </h3>
            <ul className="space-y-4">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group relative inline-flex items-center text-[13px] font-light tracking-[0.14em] text-[#F5F1EB]/75 uppercase transition-colors duration-300 hover:text-[#F5F1EB]"
                  >
                    <span className="relative py-0.5">
                      {item.label}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#C8B28E]/80 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Minimal Social Links */}
          <div className="md:col-span-3 lg:col-span-3">
            <h3 className="mb-6 text-[10px] font-light tracking-[0.34em] text-[#C8B28E] uppercase">
              Follow
            </h3>
            <ul className="space-y-4">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2.5 text-[13px] font-light tracking-[0.14em] text-[#F5F1EB]/75 uppercase transition-colors duration-300 hover:text-[#F5F1EB]"
                  >
                    <span>{social.label}</span>
                    <span
                      aria-hidden="true"
                      className="text-[#C8B28E]/70 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      &#8599;
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Back-to-Top Rail */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-[10px] font-light tracking-[0.24em] text-[#F5F1EB]/45 uppercase sm:flex-row sm:items-center">
          <p>&copy; {year} MAHAL. All Rights Reserved.</p>

          <div className="flex items-center gap-6">
            <span className="hidden sm:inline text-[#F5F1EB]/30">
              Architectural Photography Archive
            </span>
            <Link
              href="#home"
              className="group inline-flex items-center gap-2 text-[#C8B28E]/80 transition-colors duration-300 hover:text-[#F5F1EB]"
            >
              <span>Back to Top</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-y-0.5"
              >
                &uarr;
              </span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
