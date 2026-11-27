"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useActionState, useState } from "react";
import { FormMessage, SubmitButton } from "@/components/form-ui";
import { TemplateThumb } from "@/components/invitation/template-thumb";
import { EVENT_TYPES, TIER_NAME, type EventType } from "@/lib/constants";
import { getTemplate } from "@/lib/templates/registry";
import type { Package, Template } from "@/lib/types";
import { rupiah } from "@/lib/utils";
import { createInvitation } from "../actions";

export function CreateForm({
  packages,
  templates,
  defaultPackage,
  defaultTemplate,
}: {
  packages: Package[];
  templates: Template[];
  defaultPackage?: string;
  defaultTemplate?: string;
}) {
  const [state, action] = useActionState(createInvitation, undefined);
  const pre = templates.find((t) => t.slug === defaultTemplate);
  const [eventType, setEventType] = useState<EventType>(pre?.event_type ?? "wedding");
  const [pkg, setPkg] = useState(
    packages.find((p) => p.code === defaultPackage)?.code ?? (pre && pre.min_tier >= 3 ? "premium" : "standar"),
  );
  const [templateId, setTemplateId] = useState(pre?.id ?? "");

  const tier = packages.find((p) => p.code === pkg)?.tier ?? 1;
  const list = templates.filter((t) => t.event_type === eventType);

  return (
    <form action={action} className="mt-6 space-y-10">
      <section>
        <h2 className="mb-3 font-semibold">1. Jenis acara</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {EVENT_TYPES.map((e) => (
            <label key={e.value} className="choice text-center text-sm">
              <input
                type="radio"
                name="event_type"
                value={e.value}
                checked={eventType === e.value}
                disabled={!e.available}
                onChange={() => {
                  setEventType(e.value);
                  setTemplateId("");
                }}
                className="sr-only"
              />
              <span className="font-medium">{e.label}</span>
            </label>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">2. Paket</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          {packages.map((p) => (
            <label key={p.code} className="choice">
              <input
                type="radio"
                name="package_code"
                value={p.code}
                checked={pkg === p.code}
                onChange={() => {
                  setPkg(p.code);
                  const t = templates.find((x) => x.id === templateId);
                  if (t && t.min_tier > p.tier) setTemplateId("");
                }}
                className="sr-only"
              />
              <p className="font-medium">{p.name}</p>
              <p className="font-serif text-xl">{rupiah(p.price)}</p>
              <p className="mt-1 text-xs text-stone-500">
                Aktif {p.active_days} hari · {p.max_photos === 0 ? "teks saja" : p.max_photos === null ? "foto tanpa batas" : `maks ${p.max_photos} foto`}
              </p>
            </label>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-2">
          <h2 className="font-semibold">3. Template</h2>
          <Link href={`/template?kategori=${eventType}`} target="_blank" className="text-sm text-brand underline">
            Lihat demo semua template ↗
          </Link>
        </div>
        {list.length === 0 ? (
          <p className="text-sm text-stone-500">Template belum tersedia. Jalankan migrasi database template terbaru.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((t) => {
              const locked = t.min_tier > tier;
              const active = templateId === t.id;
              return (
                <label key={t.id} className={locked ? "cursor-not-allowed opacity-50" : "cursor-pointer"}>
                  <input type="radio" name="template_id" value={t.id} checked={active} disabled={locked} onChange={() => setTemplateId(t.id)} className="sr-only" />
                  <motion.div
                    whileHover={locked ? {} : { y: -6, rotate: -1 }}
                    whileTap={locked ? {} : { scale: 0.96 }}
                    className={`mx-auto w-max overflow-hidden rounded-2xl transition ${active ? "shadow-xl ring-4 ring-brand" : "shadow ring-1 ring-stone-200"}`}
                  >
                    <TemplateThumb template={getTemplate(t.slug)} scale={0.4} />
                  </motion.div>
                  <p className="mt-2 text-center text-sm font-medium">{t.name}</p>
                  {locked && <p className="text-center text-xs text-stone-500">Mulai paket {TIER_NAME[t.min_tier]}</p>}
                </label>
              );
            })}
          </div>
        )}
      </section>

      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full sm:w-auto">Buat & lanjut isi undangan</SubmitButton>
    </form>
  );
}
