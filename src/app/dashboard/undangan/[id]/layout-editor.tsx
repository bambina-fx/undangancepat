"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useDialog } from "@/components/dialog";
import type { EventType } from "@/lib/constants";
import { FONT_PAIRS } from "@/lib/templates/fonts";
import type { TemplateDef } from "@/lib/templates/registry";
import { DEFAULT_COPY, DEFAULT_HIDDEN, resolveSections, type SectionId } from "@/lib/templates/sections";
import type { Align, LayoutConfig } from "@/lib/types";

/** Pengaturan tata letak & teks manual: urutan, tampil/sembunyi, judul, isi, perataan, huruf, warna. */
export function LayoutEditor({
  eventType,
  layout,
  onChange,
  available,
  template,
}: {
  eventType: EventType;
  layout: LayoutConfig;
  onChange: (l: LayoutConfig) => void;
  available: { rsvp: boolean; wishes: boolean; gallery: boolean };
  template: TemplateDef;
}) {
  const [open, setOpen] = useState<SectionId | null>(null);
  const dialog = useDialog();
  const sections = resolveSections(eventType, layout, available);
  const hidden = layout.hidden ?? DEFAULT_HIDDEN[eventType];

  function move(i: number, dir: -1 | 1) {
    const ids = sections.map((s) => s.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    onChange({ ...layout, order: ids });
  }
  function toggle(id: SectionId) {
    const next = hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id];
    onChange({ ...layout, hidden: next });
  }
  function setText(id: SectionId, key: "heading" | "body", value: string) {
    onChange({ ...layout, text: { ...layout.text, [id]: { ...layout.text?.[id], [key]: value } } });
  }
  function resetText(id: SectionId) {
    const text = { ...layout.text };
    delete text[id];
    onChange({ ...layout, text });
  }
  function setAlign(id: SectionId, a: Align) {
    onChange({ ...layout, align: { ...layout.align, [id]: a } });
  }

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold">Tata letak & teks</h2>
          <p className="text-sm text-stone-500">Atur urutan bagian, sembunyikan yang tidak perlu, dan ubah teksnya sendiri.</p>
        </div>
        <button
          onClick={async () => (await dialog.confirm({ title: "Reset tata letak?", message: "Urutan, teks, huruf, dan warna akan kembali ke bawaan template.", confirmText: "Reset" })) && onChange({})}
          className="text-sm text-stone-500 underline hover:text-ink"
        >
          Reset ke bawaan
        </button>
      </div>

      {/* Huruf & warna */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Jenis huruf</label>
          <select className="input" value={layout.font ?? ""} onChange={(e) => onChange({ ...layout, font: e.target.value || undefined })}>
            <option value="">Bawaan template</option>
            {FONT_PAIRS.map((f) => (
              <option key={f.key} value={f.key}>{f.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Warna aksen</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              className="h-10 w-14 cursor-pointer rounded-lg border border-stone-300 bg-white p-1"
              value={layout.accent ?? template.palette.accent}
              onChange={(e) => onChange({ ...layout, accent: e.target.value })}
            />
            <span className="font-mono text-xs text-stone-500">{layout.accent ?? template.palette.accent}</span>
            {layout.accent && (
              <button onClick={() => onChange({ ...layout, accent: undefined })} className="text-xs text-stone-500 underline">
                bawaan
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Daftar bagian */}
      <ul className="mt-6 space-y-2">
        <li className="flex items-center gap-3 rounded-xl border border-dashed border-stone-300 px-3 py-2.5 text-sm text-stone-500">
          <span className="w-14 text-center">📌</span> Cover (selalu di atas)
        </li>
        {sections.map((s, i) => {
          const isOpen = open === s.id;
          const isHidden = hidden.includes(s.id);
          const custom = !!layout.text?.[s.id];
          const def = DEFAULT_COPY[eventType][s.id];
          return (
            <motion.li layout key={s.id} className={`overflow-hidden rounded-xl border bg-white ${isHidden ? "border-stone-200 opacity-60" : "border-stone-300"}`}>
              <div className="flex items-center gap-2 px-3 py-2">
                <div className="flex w-14 shrink-0 gap-1">
                  <button onClick={() => move(i, -1)} disabled={i === 0} className="h-7 w-6 rounded text-stone-500 hover:bg-stone-100 disabled:opacity-30" aria-label="Naikkan">▲</button>
                  <button onClick={() => move(i, 1)} disabled={i === sections.length - 1} className="h-7 w-6 rounded text-stone-500 hover:bg-stone-100 disabled:opacity-30" aria-label="Turunkan">▼</button>
                </div>
                <button onClick={() => setOpen(isOpen ? null : s.id)} className="min-w-0 flex-1 text-left">
                  <p className="text-sm font-medium">
                    {s.label}
                    {custom && <span className="ml-2 rounded bg-brand/10 px-1.5 text-[10px] text-brand">teks diubah</span>}
                  </p>
                  <p className="truncate text-xs text-stone-500">{s.heading || "—"}</p>
                </button>
                <button
                  onClick={() => toggle(s.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${isHidden ? "bg-stone-100 text-stone-500" : "bg-green-50 text-green-700"}`}
                >
                  {isHidden ? "Disembunyikan" : "Tampil"}
                </button>
                <button onClick={() => setOpen(isOpen ? null : s.id)} className="text-stone-400" aria-label="Edit teks">
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} className="inline-block">⌄</motion.span>
                </button>
              </div>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="border-t border-stone-100">
                    <div className="space-y-3 p-4">
                      <div>
                        <label className="label">Judul</label>
                        <input className="input" maxLength={120} value={s.heading} onChange={(e) => setText(s.id, "heading", e.target.value)} placeholder={def?.heading} />
                      </div>
                      <div>
                        <label className="label">Teks</label>
                        <textarea className="input" rows={3} maxLength={800} value={s.body} onChange={(e) => setText(s.id, "body", e.target.value)} placeholder={def?.body || "Opsional"} />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex gap-1 rounded-lg bg-stone-100 p-1">
                          {(["left", "center", "right"] as const).map((a) => (
                            <button
                              key={a}
                              data-sound="select"
                              onClick={() => setAlign(s.id, a)}
                              className={`rounded-md px-3 py-1 text-xs ${s.align === a ? "bg-white font-medium shadow" : "text-stone-500"}`}
                            >
                              {a === "left" ? "Kiri" : a === "center" ? "Tengah" : "Kanan"}
                            </button>
                          ))}
                        </div>
                        {custom && (
                          <button onClick={() => resetText(s.id)} className="text-xs text-stone-500 underline">
                            Kembalikan teks bawaan
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
