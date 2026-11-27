"use client";

import { useActionState, useState } from "react";
import { FormMessage, SubmitButton } from "@/components/form-ui";
import { EVENT_TYPES, TIER_NAME } from "@/lib/constants";
import type { Package, Template } from "@/lib/types";
import { getTheme } from "@/lib/themes";
import { rupiah } from "@/lib/utils";
import { createInvitation } from "../actions";

export function CreateForm({
  packages,
  templates,
  defaultPackage,
}: {
  packages: Package[];
  templates: Template[];
  defaultPackage?: string;
}) {
  const [state, action] = useActionState(createInvitation, undefined);
  const [eventType, setEventType] = useState("wedding");
  const [pkg, setPkg] = useState(packages.find((p) => p.code === defaultPackage)?.code ?? "standar");
  const [templateId, setTemplateId] = useState("");

  const tier = packages.find((p) => p.code === pkg)?.tier ?? 1;
  const list = templates.filter((t) => t.event_type === eventType);

  return (
    <form action={action} className="mt-6 space-y-8">
      <section>
        <h2 className="mb-3 font-semibold">1. Jenis acara</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {EVENT_TYPES.map((e) => (
            <label
              key={e.value}
              className={`card cursor-pointer text-center text-sm ${eventType === e.value ? "border-brand ring-2 ring-brand/20" : ""} ${!e.available ? "cursor-not-allowed opacity-50" : ""}`}
            >
              <input
                type="radio"
                name="event_type"
                value={e.value}
                checked={eventType === e.value}
                disabled={!e.available}
                onChange={() => setEventType(e.value)}
                className="sr-only"
              />
              <span className="font-medium">{e.label}</span>
              {!e.available && <span className="mt-1 block text-xs">Segera hadir</span>}
            </label>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">2. Paket</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          {packages.map((p) => (
            <label
              key={p.code}
              className={`card cursor-pointer ${pkg === p.code ? "border-brand ring-2 ring-brand/20" : ""}`}
            >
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
                Aktif {p.active_days} hari ·{" "}
                {p.max_photos === 0 ? "teks saja" : p.max_photos === null ? "foto tanpa batas" : `maks ${p.max_photos} foto`}
              </p>
            </label>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">3. Template</h2>
        {list.length === 0 ? (
          <p className="text-sm text-stone-500">Belum ada template untuk jenis acara ini.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {list.map((t) => {
              const locked = t.min_tier > tier;
              return (
                <label
                  key={t.id}
                  className={`card cursor-pointer ${templateId === t.id ? "border-brand ring-2 ring-brand/20" : ""} ${locked ? "cursor-not-allowed opacity-50" : ""}`}
                >
                  <input
                    type="radio"
                    name="template_id"
                    value={t.id}
                    checked={templateId === t.id}
                    disabled={locked}
                    onChange={() => setTemplateId(t.id)}
                    className="sr-only"
                  />
                  <div className="mb-3 h-28 rounded-lg" style={{ background: getTheme(t.slug).thumb }} />
                  <p className="font-medium">{t.name}</p>
                  {locked && <p className="text-xs text-stone-500">Mulai paket {TIER_NAME[t.min_tier]}</p>}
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
