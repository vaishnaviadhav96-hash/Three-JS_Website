import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import Preloader from "@/components/Preloader";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: "MAHAL. — Architectural Photography",
  description:
    "An immersive 3D architectural photography monograph exploring the timeless beauty, carved stone, and light of the Mahal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} antialiased`}
    >
      <body className="min-h-screen overflow-x-clip bg-[#0C0A08] font-sans text-[#F5F1EB] selection:bg-[#C8B28E]/30 selection:text-[#F5F1EB]">
        <Preloader />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
