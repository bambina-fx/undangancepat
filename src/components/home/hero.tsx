"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/** Kata naik satu per satu memakai CSS: langsung jalan tanpa menunggu JavaScript. */
function CssWords({ text, delay = 0 }: { text: string; delay?: number }) {
  const words = text.split(" ");
  return (
    <span aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden>
          <span className="uc-rise inline-block" style={{ animationDelay: `${delay + i * 0.04}s` }}>
            {w}
            {i < words.length - 1 ? "\u00a0" : ""}
          </span>
        </span>
      ))}
    </span>
  );
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ startPrice }: { startPrice: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yMain = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const ySmall = useTransform(scrollYProgress, [0, 1], ["0%", "-40%"]);
  const yText = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="grain relative overflow-hidden bg-cream pt-28 pb-20 sm:pt-36 lg:pb-28">
      {/* cahaya lembut di belakang */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-brand-light/60 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-[380px] w-[380px] rounded-full bg-white blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 lg:grid-cols-[1.1fr_1fr]">
        <motion.div style={{ y: yText, opacity: fade }}>
          <p
            className="uc-fade-up inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/70 px-3 py-1.5 text-xs font-medium text-brand backdrop-blur"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
            Undangan digital, siap dalam 5 menit
          </p>

          <h1 className="mt-6 font-serif text-[2.75rem] leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            <CssWords text="Undangan yang" delay={0} />
            <br />
            <span className="italic text-brand">
              <CssWords text="berkesan," delay={0.12} />
            </span>{" "}
            <CssWords text="dibuat dengan cepat." delay={0.2} />
          </h1>

          <p
            style={{ animationDelay: "0.3s" }}
            className="uc-fade-up mt-6 max-w-lg text-lg leading-relaxed text-stone-600"
          >
            Pernikahan, ulang tahun, kumpul keluarga, hingga acara bisnis. Setiap tamu disapa dengan namanya, lengkap dengan
            musik, RSVP, dan ucapan.
          </p>

          <div
            style={{ animationDelay: "0.4s" }}
            className="uc-fade-up mt-9 flex flex-wrap items-center gap-3"
          >
            <Link href="/daftar" className="btn-primary px-7 py-3.5 text-base">
              Buat Undangan Sekarang
              <span aria-hidden>→</span>
            </Link>
            <Link href="/template" className="btn-outline px-7 py-3.5 text-base">
              Lihat Contoh
            </Link>
          </div>

          <ul
            style={{ animationDelay: "0.5s" }}
            className="uc-fade-up mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-500"
          >
            <li>✓ Mulai {startPrice}</li>
            <li>✓ Bayar sekali</li>
            <li>✓ Tanpa install aplikasi</li>
          </ul>
          <p style={{ animationDelay: "0.55s" }} className="uc-fade-up mt-4 text-sm text-stone-600">
            Sudah punya akun?{" "}
            <Link href="/masuk" className="font-semibold text-brand underline underline-offset-4">
              Masuk di sini
            </Link>
          </p>
        </motion.div>

        {/* Kolase foto */}
        <div className="relative mx-auto h-[480px] w-full max-w-[440px] sm:h-[560px]">
          <motion.div
            style={{ y: yMain }}
            className="uc-zoom-in absolute inset-x-8 top-0 bottom-10 overflow-hidden rounded-t-[999px] rounded-b-[2rem] shadow-2xl shadow-brand/30 ring-8 ring-white"
          >
            <Image src="/images/wedding-2.webp" alt="Pasangan pengantin dengan buket bunga" fill priority sizes="(max-width: 768px) 80vw, 400px" className="object-cover" />
          </motion.div>

          <motion.div
            style={{ y: ySmall }}
            initial={{ opacity: 0, x: 40, rotate: 12 }}
            animate={{ opacity: 1, x: 0, rotate: 6 }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="absolute -right-2 top-10 h-32 w-28 overflow-hidden rounded-2xl shadow-xl ring-4 ring-white sm:h-40 sm:w-32"
          >
            <Image src="/images/birthday-2.webp" alt="Ulang tahun anak" fill sizes="140px" className="object-cover" />
          </motion.div>

          <motion.div
            style={{ y: ySmall }}
            initial={{ opacity: 0, x: -40, rotate: -14 }}
            animate={{ opacity: 1, x: 0, rotate: -6 }}
            transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
            className="absolute -left-2 bottom-24 h-28 w-36 overflow-hidden rounded-2xl shadow-xl ring-4 ring-white sm:h-32 sm:w-44"
          >
            <Image src="/images/family-2.webp" alt="Makan bersama keluarga" fill sizes="180px" className="object-cover" />
          </motion.div>

          {/* Kartu contoh undangan yang melayang */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: [0, -10, 0] }}
            transition={{ opacity: { delay: 0.9, duration: 0.8 }, y: { delay: 1.2, duration: 5, repeat: Infinity, ease: "easeInOut" } }}
            className="absolute bottom-0 left-1/2 w-64 -translate-x-1/2 rounded-2xl border border-white/60 bg-white/85 p-4 text-center shadow-2xl backdrop-blur-xl"
          >
            <p className="text-[10px] uppercase tracking-[0.25em] text-stone-500">Kepada Yth.</p>
            <p className="mt-1 font-serif text-lg">Bapak Joko &amp; Keluarga</p>
            <p className="mt-3 rounded-full bg-brand px-4 py-1.5 text-xs font-medium text-white">✉ Buka Undangan</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1, y: [0, 8, 0] }}
            transition={{ opacity: { delay: 1.1 }, scale: { delay: 1.1, type: "spring" }, y: { delay: 1.4, duration: 4, repeat: Infinity, ease: "easeInOut" } }}
            className="absolute right-0 bottom-36 flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-xs text-white shadow-xl"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500 text-[10px]">✓</span>
            RSVP: Hadir · 2 orang
          </motion.div>
        </div>
      </div>
    </section>
  );
}
