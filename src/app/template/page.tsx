import type { Metadata } from "next";
import { WhatsAppHelp } from "@/components/whatsapp-help";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isLoggedIn } from "@/lib/data";
import { TemplateGallery } from "./gallery";

export const metadata: Metadata = {
  title: "Contoh Template Undangan — UndanganCepat",
  description: "Lihat contoh template undangan pernikahan, ulang tahun anak, acara keluarga, dan acara bisnis.",
};

export default async function TemplatePage({ searchParams }: { searchParams: Promise<{ kategori?: string }> }) {
  const { kategori } = await searchParams;
  return (
    <div className="min-h-screen">
      <SiteHeader loggedIn={await isLoggedIn()} />
      <section className="grain bg-cream pb-10 pt-32 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">Template</p>
        <h1 className="mx-auto mt-4 max-w-2xl px-4 font-serif text-4xl leading-tight sm:text-6xl">
          Pilih desain yang paling <span className="italic text-brand">mewakili</span> acara Anda
        </h1>
        <p className="mx-auto mt-4 max-w-xl px-4 text-stone-600">
          Klik &ldquo;Lihat Demo&rdquo; untuk mencoba undangan contoh. Semua template bisa diatur ulang urutan, teks, huruf, dan warnanya.
        </p>
      </section>
      <TemplateGallery initial={kategori} />
      <WhatsAppHelp />
      <SiteFooter />
    </div>
  );
}
