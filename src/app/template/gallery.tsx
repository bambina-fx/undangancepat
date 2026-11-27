"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { TemplateThumb } from "@/components/invitation/template-thumb";
import { TiltCard } from "@/components/motion";
import { EVENT_LABEL, type EventType } from "@/lib/constants";
import { TEMPLATES } from "@/lib/templates/registry";

const TABS: { key: EventType; label: string; desc: string }[] = [
  { key: "wedding", label: EVENT_LABEL.wedding, desc: "Islami, Jawa, modern, mewah, rustic, dan koleksi elegan" },
  { key: "birthday", label: "Ulang Tahun Anak", desc: "Ceria dan penuh warna untuk si kecil" },
  { key: "family", label: EVENT_LABEL.family, desc: "Hangat, klasik, hingga mewah" },
  { key: "business", label: EVENT_LABEL.business, desc: "Profesional, rapi, dan berkelas" },
];

export function TemplateGallery({ initial }: { initial?: string }) {
  const [tab, setTab] = useState<EventType>((TABS.find((t) => t.key === initial)?.key ?? "wedding") as EventType);
  const list = TEMPLATES.filter((t) => t.eventType === tab);
  const info = TABS.find((t) => t.key === tab)!;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-24">
      <div className="sticky top-16 z-20 -mx-4 bg-white/85 px-4 py-4 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              data-sound="select"
              onClick={() => setTab(t.key)}
              className={`relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${tab === t.key ? "text-white" : "text-stone-600 hover:bg-stone-100"}`}
            >
              {tab === t.key && <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", bounce: 0.25 }} />}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-stone-500">
        {info.desc} · {list.length} template
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4 }}
          className="mt-8 grid justify-items-center gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          {list.map((t, i) => (
            <motion.div key={t.slug} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="w-[234px]">
              <TiltCard max={7} className="overflow-hidden rounded-[1.75rem] shadow-xl ring-1 ring-black/5">
                <Link href={`/template/${t.slug}`} className="block">
                  <TemplateThumb template={t} />
                </Link>
              </TiltCard>
              <div className="mt-4 flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-xs text-stone-500">{t.tagline}</p>
                </div>
                {t.minTier >= 3 && <span className="shrink-0 rounded-full bg-ink px-2 py-0.5 text-[10px] font-medium text-white">Premium</span>}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link href={`/template/${t.slug}`} className="btn-outline px-3 py-2 text-xs">Lihat Demo</Link>
                <Link href={`/dashboard/buat?template=${t.slug}`} className="btn-primary px-3 py-2 text-xs">Pakai</Link>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
