"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { PACKAGE_FEATURES } from "@/lib/constants";
import type { Package } from "@/lib/types";
import { rupiah } from "@/lib/utils";
import { Parallax, Reveal, RevealWords, TiltCard } from "../motion";

/* ---------- Jenis acara ---------- */
const EVENTS = [
  { title: "Pernikahan", desc: "Islami, Jawa, modern, mewah, rustic + koleksi elegan", img: "/images/wedding-1.webp", key: "wedding", count: 8 },
  { title: "Ulang Tahun", desc: "Balon, dino, angkasa, putri, safari, bawah laut", img: "/images/birthday-1.webp", key: "birthday", count: 6 },
  { title: "Meet Keluarga", desc: "Hangat, klasik mewah, batik, emas", img: "/images/family-1.webp", key: "family", count: 5 },
  { title: "Meet Bisnis", desc: "Profesional, rapi, dan berkelas", img: "/images/business-1.webp", key: "business", count: 4 },
];

export function EventsSection() {
  return (
    <section id="acara" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4">
        <SectionTitle eyebrow="Untuk setiap momen" title="Satu tempat untuk semua acara Anda" />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EVENTS.map((e, i) => (
            <Reveal key={e.title} delay={i * 0.1}>
              <Link href={`/template?kategori=${e.key}`} className="block">
              <TiltCard className="group h-[420px] overflow-hidden rounded-3xl">
                {e.img ? (
                  <Image src={e.img} alt={e.title} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition duration-700 group-hover:scale-110" />
                ) : (
                  <div className="absolute inset-0 bg-ink">
                    <div className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_30%_20%,#9a6b3f,transparent_60%)]" />
                    <p className="absolute left-6 top-6 font-serif text-7xl italic text-white/10">Meet</p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white" style={{ transform: "translateZ(40px)" }}>
                  <span className="mb-3 inline-block rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink">
                    {e.count} template · Lihat contoh →
                  </span>
                  <h3 className="font-serif text-3xl">{e.title}</h3>
                  <p className="mt-1 text-sm text-white/75">{e.desc}</p>
                </div>
              </TiltCard>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Fitur + mockup HP ---------- */
const FEATURES = [
  { icon: "✉", title: "Nama tamu di setiap link", desc: "Satu klik, setiap tamu disapa \"Kepada Yth.\" dengan namanya sendiri." },
  { icon: "♫", title: "Musik latar pilihan", desc: "Library lagu romantis, islami, ceria, hingga instrumental." },
  { icon: "✓", title: "RSVP & ucapan", desc: "Tamu konfirmasi hadir dan kirim doa, Anda lihat rekapnya di dashboard." },
  { icon: "⌖", title: "Lokasi & kalender", desc: "Tombol Google Maps dan simpan ke kalender, lengkap WIB, WITA, WIT." },
  { icon: "▦", title: "QR check-in tamu", desc: "Tamu menunjukkan QR, panitia scan di pintu masuk (Premium & Platinum)." },
  { icon: "✦", title: "Galeri foto", desc: "Tampilkan momen terbaik Anda, otomatis dikompres agar cepat dibuka." },
];

export function FeaturesSection() {
  return (
    <section id="fitur" className="grain scroll-mt-20 overflow-hidden bg-sand py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-4 lg:grid-cols-2">
        <Reveal from="left" className="relative mx-auto">
          <PhoneMockup />
        </Reveal>
        <div>
          <SectionTitle eyebrow="Fitur lengkap" title="Semua yang tamu Anda butuhkan, dalam satu link" align="left" />
          <div className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.08}>
                <div className="group">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-lg text-brand shadow-[0_3px_0_0_var(--color-brand-light)] transition group-hover:-translate-y-1 group-hover:rotate-6">
                    {f.icon}
                  </span>
                  <h3 className="mt-4 font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PhoneMockup() {
  return (
    <TiltCard max={10} className="rounded-[3rem]">
      <div className="relative h-[600px] w-[290px] rounded-[3rem] bg-ink p-3 shadow-2xl shadow-black/30">
        <div className="absolute left-1/2 top-5 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
        <div className="relative h-full w-full overflow-hidden rounded-[2.4rem]">
          <Image src="/images/wedding-1.webp" alt="Contoh cover undangan pernikahan" fill sizes="290px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/80" />
          <div className="absolute inset-x-0 top-20 text-center text-white">
            <p className="text-[10px] uppercase tracking-[0.35em] text-white/80">The Wedding of</p>
            <p className="mt-2 font-serif text-4xl">Raka &amp; Nadia</p>
            <p className="mt-2 text-xs text-white/80">Sabtu, 14 Februari 2027</p>
          </div>
          <div className="absolute inset-x-5 bottom-8 text-center text-white">
            <p className="text-[11px] text-white/70">Kepada Yth. Bapak/Ibu/Saudara/i</p>
            <p className="mt-1 font-semibold">Tamu Undangan</p>
            <motion.p
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="mx-auto mt-4 w-max rounded-full bg-white px-5 py-2 text-xs font-semibold text-brand"
            >
              ✉ Buka Undangan
            </motion.p>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-stone-500">Contoh tampilan di HP tamu</p>
    </TiltCard>
  );
}

/* ---------- Paket ---------- */
export function PackagesSection({ packages }: { packages: Package[] }) {
  return (
    <section id="paket" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4">
        <SectionTitle eyebrow="Harga" title="Bayar sekali, tanpa biaya bulanan" />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {packages.map((p, i) => {
            const hl = p.code === "premium";
            return (
              <Reveal key={p.code} delay={i * 0.1} className="h-full">
                <TiltCard max={6} className="h-full rounded-3xl">
                  <div
                    className={`flex h-full flex-col rounded-3xl border p-7 transition ${
                      hl ? "border-ink bg-ink text-white shadow-2xl shadow-black/20" : "border-stone-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-semibold">{p.name}</p>
                      {hl && <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-medium">Paling populer</span>}
                    </div>
                    <p className="mt-4 font-serif text-4xl">{rupiah(p.price)}</p>
                    <p className={`text-xs ${hl ? "text-white/60" : "text-stone-500"}`}>aktif {p.active_days === 7 ? "1 minggu" : "1 bulan"}</p>
                    <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                      {PACKAGE_FEATURES.map((f) => {
                        const v = f.values[p.code];
                        if (v === "—") return null;
                        return (
                          <li key={f.label} className="flex gap-2.5">
                            <span className={hl ? "text-brand-light" : "text-brand"}>✓</span>
                            <span>
                              {f.label}
                              {v !== "✓" && <span className={hl ? "text-white/60" : "text-stone-500"}>: {v}</span>}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    <Link href={`/daftar?paket=${p.code}`} className={`mt-8 ${hl ? "btn-primary" : "btn-outline"}`}>
                      Pilih {p.name}
                    </Link>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Cara pesan ---------- */
const STEPS = [
  { t: "Daftar & pilih", d: "Pilih jenis acara, template, dan paket." },
  { t: "Isi undangan", d: "Masukkan nama, acara, lokasi, lalu lihat preview." },
  { t: "Bayar via WhatsApp", d: "Transfer sesuai nominal, kirim bukti." },
  { t: "Bagikan", d: "Undangan aktif, kirim link per nama tamu." },
];

export function StepsSection() {
  return (
    <section className="bg-ink py-24 text-white sm:py-32">
      <div className="mx-auto max-w-6xl px-4">
        <SectionTitle eyebrow="Cara pesan" title="Empat langkah, undangan siap dibagikan" dark />
        <div className="relative mt-16 grid gap-10 md:grid-cols-4">
          <motion.div
            className="absolute left-0 right-0 top-7 hidden h-px origin-left bg-white/20 md:block"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
          {STEPS.map((s, i) => (
            <Reveal key={s.t} delay={0.2 + i * 0.15}>
              <div className="relative">
                <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-brand font-serif text-2xl shadow-[0_4px_0_0_var(--color-brand-dark)]">
                  {i + 1}
                </span>
                <h3 className="mt-6 text-lg font-semibold">{s.t}</h3>
                <p className="mt-1 text-sm text-white/60">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Galeri bergerak ---------- */
const COLS = [
  ["/images/wedding-1.webp", "/images/family-2.webp"],
  ["/images/birthday-1.webp", "/images/wedding-2.webp"],
  ["/images/family-1.webp", "/images/birthday-2.webp"],
  ["/images/business-2.webp", "/images/business-1.webp"],
];

export function GallerySection() {
  return (
    <section className="overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4">
        <SectionTitle eyebrow="Momen" title="Setiap cerita layak dirayakan" />
        <div className="mt-14 grid h-[640px] grid-cols-3 gap-3 overflow-hidden sm:gap-5 lg:grid-cols-4">
          {COLS.map((col, i) => (
            <Parallax key={i} speed={i % 2 === 1 ? -0.12 : 0.12} className={`h-full ${i === 3 ? "hidden lg:block" : ""}`}>
              <div className="flex flex-col gap-3 sm:gap-5">
                {col.map((src) => (
                  <div key={src} className="relative h-[320px] overflow-hidden rounded-2xl sm:rounded-3xl">
                    <Image src={src} alt="" fill sizes="33vw" className="object-cover transition duration-700 hover:scale-105" />
                  </div>
                ))}
              </div>
            </Parallax>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
const FAQ = [
  { q: "Berapa lama undangan aktif?", a: "Basic aktif 1 minggu. Standar, Premium, dan Platinum aktif 1 bulan sejak pembayaran dikonfirmasi, dan bisa diperpanjang." },
  { q: "Apakah nama bisa diubah setelah aktif?", a: "Nama (untuk pernikahan: mempelai dan orang tua) dikunci setelah aktif. Perubahan dikenakan Rp5.000 per revisi. Tanggal, jam, dan lokasi tetap bisa diubah gratis." },
  { q: "Kapan saya bisa mengunggah foto?", a: "Setelah pembayaran dikonfirmasi. Sebelumnya, preview menampilkan foto contoh." },
  { q: "Bagaimana cara membayar?", a: "Klik Bayar via WhatsApp, transfer sesuai nominal (termasuk kode unik 3 digit), lalu kirim bukti transfer. Admin mengaktifkan undangan setelah dana masuk." },
  { q: "Apakah tamu perlu install aplikasi?", a: "Tidak. Tamu cukup membuka link dari WhatsApp, langsung tampil di browser HP." },
];

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-20 bg-cream py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-4">
        <SectionTitle eyebrow="FAQ" title="Pertanyaan yang sering ditanyakan" />
        <div className="mt-12 space-y-3">
          {FAQ.map((f, i) => (
            <Reveal key={f.q} delay={i * 0.06}>
              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium"
                  aria-expanded={open === i}
                >
                  {f.q}
                  <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="text-xl text-brand">+</motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="px-6 pb-5 text-sm leading-relaxed text-stone-600">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Ajakan akhir ---------- */
export function CtaSection() {
  return (
    <section className="px-4 py-24">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem]">
        <Parallax speed={0.1} className="absolute inset-0 scale-125">
          <div className="relative h-full w-full">
            <Image src="/images/family-1.webp" alt="" fill sizes="100vw" className="object-cover" />
          </div>
        </Parallax>
        <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/70 to-ink/30" />
        <div className="relative px-8 py-20 text-white sm:px-16 sm:py-28">
          <h2 className="max-w-xl font-serif text-4xl leading-tight sm:text-6xl">
            <RevealWords text="Siap mengundang orang-orang tersayang?" />
          </h2>
          <Reveal delay={0.4}>
            <p className="mt-5 max-w-md text-white/75">Buat undangan pertama Anda sekarang. Preview gratis, bayar saat sudah yakin.</p>
            <Link href="/daftar" className="btn-primary mt-8 px-8 py-3.5 text-base">
              Mulai Buat Undangan →
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- Judul bagian ---------- */
function SectionTitle({ eyebrow, title, align = "center", dark = false }: { eyebrow: string; title: string; align?: "center" | "left"; dark?: boolean }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <Reveal>
        <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${dark ? "text-brand-light" : "text-brand"}`}>{eyebrow}</p>
      </Reveal>
      <h2 className="mt-4 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
        <RevealWords text={title} delay={0.1} />
      </h2>
    </div>
  );
}
