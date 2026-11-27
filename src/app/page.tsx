import { Hero } from "@/components/home/hero";
import { WhatsAppHelp } from "@/components/whatsapp-help";
import {
  CtaSection,
  EventsSection,
  FaqSection,
  FeaturesSection,
  GallerySection,
  PackagesSection,
  StepsSection,
} from "@/components/home/sections";
import { Marquee } from "@/components/motion";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPackages, isLoggedIn } from "@/lib/data";
import { rupiah } from "@/lib/utils";

export default async function Home() {
  const packages = await getPackages();

  return (
    <div className="min-h-screen overflow-x-hidden">
      <SiteHeader loggedIn={await isLoggedIn()} />
      <Hero startPrice={rupiah(packages[0]?.price ?? 15000)} />
      <div className="border-y border-stone-200 bg-white py-5 font-serif text-2xl italic text-stone-400">
        <Marquee items={["Pernikahan", "Ulang Tahun", "Meet Keluarga", "Meet Bisnis", "Nama Tamu", "RSVP Online", "Musik Latar", "QR Check-in"]} />
      </div>
      <EventsSection />
      <FeaturesSection />
      <PackagesSection packages={packages} />
      <StepsSection />
      <GallerySection />
      <FaqSection />
      <CtaSection />
      <WhatsAppHelp />
      <SiteFooter />
    </div>
  );
}
