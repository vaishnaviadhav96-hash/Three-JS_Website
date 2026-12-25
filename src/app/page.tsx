import Hero from "@/components/Hero";
import TheJourney from "@/components/TheJourney";
import OurStory from "@/components/OurStory";
import VisualChronicles from "@/components/VisualChronicles";
import Footer from "@/components/Footer";
import {
  IMAGE_FOLDER_COUNTS,
  MAHAL_IMAGE_SEQUENCE,
  TOTAL_MAHAL_IMAGES,
} from "@/lib/mahalImages";

export default function Home() {
  const folderCount = Object.values(IMAGE_FOLDER_COUNTS).filter(
    (count) => count > 0
  ).length;

  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[#0B0907] text-[#F5F1EB]">
      <Hero
        frames={MAHAL_IMAGE_SEQUENCE}
        folderCounts={IMAGE_FOLDER_COUNTS}
        totalDiscovered={TOTAL_MAHAL_IMAGES}
        folderCount={folderCount}
      />
      <TheJourney />
      <OurStory />
      <VisualChronicles />
      <Footer />
    </main>
  );
}
