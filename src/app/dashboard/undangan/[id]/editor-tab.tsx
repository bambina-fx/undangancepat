"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { TemplateThumb } from "@/components/invitation/template-thumb";
import { InvitationView } from "@/components/invitation/view";
import { NAME_FIELDS, TIER_NAME, TIMEZONES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { QUOTE_PRESETS } from "@/lib/templates/quotes";
import { getTemplate } from "@/lib/templates/registry";
import type { AgendaItem, EventItem, InvitationExtra, LayoutConfig, Speaker } from "@/lib/types";
import { friendlyError, randomSuffix, rupiah, slugify, storageUrl } from "@/lib/utils";
import { LayoutEditor } from "./layout-editor";
import type { ManagerProps } from "./manager";
import { SongPicker } from "./song-picker";

const EMPTY_EVENT: EventItem = { label: "", date: "", time_start: "09:00", time_end: "11:00", timezone: "Asia/Jakarta", venue: "", address: "", maps_url: "" };

export function EditorTab({
  invitation,
  pkg,
  packages,
  templates,
  songs,
  photos,
  settings,
  goToPayment,
}: ManagerProps & { goToPayment: () => void }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const isDraft = invitation.status === "draft";
  const type = invitation.event_type;
  const fields = NAME_FIELDS[type];

  const [names, setNames] = useState<Record<string, string>>(invitation.data.names ?? {});
  const [quote, setQuote] = useState(invitation.data.quote ?? "");
  const [events, setEvents] = useState<EventItem[]>(invitation.data.events ?? []);
  const [extra, setExtra] = useState<InvitationExtra>(invitation.data.extra ?? {});
  const [layout, setLayout] = useState<LayoutConfig>(invitation.data.layout ?? {});
  const [templateId, setTemplateId] = useState(invitation.template_id ?? "");
  const [songId, setSongId] = useState(invitation.song_id ?? "");
  const [packageCode, setPackageCode] = useState(invitation.package_code);
  const [consentChecked, setConsentChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const currentPkg = packages.find((p) => p.code === packageCode) ?? pkg;
  const hasConsent = !!invitation.lock_consent_at;
  const namesEditable = hasConsent && (!invitation.names_locked || invitation.name_edit_credits > 0);
  const templateRow = templates.find((t) => t.id === templateId);
  const template = getTemplate(templateRow?.slug);
  const available = { rsvp: !!currentPkg.features.rsvp, wishes: !!currentPkg.features.wishes, gallery: currentPkg.max_photos !== 0 };

  // tandai ada perubahan yang belum disimpan
  function touch<T>(fn: (v: T) => void) {
    return (v: T) => {
      fn(v);
      setDirty(true);
    };
  }
  const set = {
    names: touch(setNames),
    quote: touch(setQuote),
    events: touch(setEvents),
    extra: touch(setExtra),
    layout: touch(setLayout),
    template: touch(setTemplateId),
    song: touch(setSongId),
    pkg: touch(setPackageCode),
  };

  const previewData = useMemo(
    () => ({ ...invitation.data, names: hasConsent ? names : invitation.data.names, quote, events, extra, layout }),
    [invitation.data, names, quote, events, extra, layout, hasConsent],
  );

  async function giveConsent() {
    setSaving(true);
    const { error } = await supabase.from("invitations").update({ lock_consent_at: new Date().toISOString() }).eq("id", invitation.id);
    setSaving(false);
    if (error) return setMessage({ type: "error", text: friendlyError(error.message) });
    router.refresh();
  }

  async function save() {
    setSaving(true);
    setMessage(null);
    const cleanNames = Object.fromEntries(Object.entries(names).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
    const payload: Record<string, unknown> = {
      data: {
        ...invitation.data,
        names: hasConsent ? cleanNames : undefined,
        quote: quote.trim(),
        events,
        extra: {
          ...extra,
          agenda: (extra.agenda ?? []).filter((a) => a.title.trim()),
          speakers: (extra.speakers ?? []).filter((s) => s.name.trim()),
        },
        layout,
      },
      template_id: templateId || null,
      song_id: songId || null,
    };
    if (isDraft) {
      payload.package_code = packageCode;
      const base = slugify([cleanNames.groom, cleanNames.bride, cleanNames.celebrant, cleanNames.title, cleanNames.company].filter(Boolean).join(" "));
      if (invitation.slug.startsWith("undangan-") && base.length >= 3) payload.slug = `${base}-${randomSuffix(4)}`;
    }
    const { error } = await supabase.from("invitations").update(payload).eq("id", invitation.id);
    setSaving(false);
    if (error) return setMessage({ type: "error", text: friendlyError(error.message) });
    setDirty(false);
    setMessage({ type: "success", text: "Perubahan tersimpan." });
    router.refresh();
  }

  function updateEvent(i: number, patch: Partial<EventItem>) {
    set.events(events.map((e, idx) => (idx === i ? { ...e, ...patch } : e)));
  }

  const preview = (
    <InvitationView
      key={template.slug}
      template={template}
      eventType={type}
      data={previewData}
      features={{ ...available, watermark: !!currentPkg.features.watermark }}
      allowPhotos={available.gallery}
      photos={photos.map((p) => storageUrl("photos", p.file_path))}
      songUrl={null}
      guestName="Nama Tamu"
      wishes={[]}
      mode="editor"
    />
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 space-y-6">
        {/* TEMPLATE */}
        <section className="card">
          <h2 className="font-semibold">Template</h2>
          <p className="text-sm text-stone-500">Ganti kapan saja, isi undangan tetap tersimpan.</p>
          <div className="-mx-1 mt-4 flex gap-4 overflow-x-auto px-1 pb-3">
            {templates.map((t) => {
              const def = getTemplate(t.slug);
              const locked = t.min_tier > currentPkg.tier;
              const active = templateId === t.id;
              return (
                <label key={t.id} className={`w-[140px] shrink-0 ${locked ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
                  <input type="radio" className="sr-only" disabled={locked} checked={active} onChange={() => set.template(t.id)} />
                  <motion.div
                    whileHover={locked ? {} : { y: -4 }}
                    whileTap={locked ? {} : { scale: 0.96 }}
                    className={`overflow-hidden rounded-2xl ring-offset-2 transition ${active ? "shadow-lg ring-2 ring-brand" : "ring-1 ring-stone-200"}`}
                  >
                    <TemplateThumb template={def} scale={0.36} withPhoto={false} />
                  </motion.div>
                  <p className="mt-2 truncate text-sm font-medium">{t.name}</p>
                  {locked && <p className="text-xs text-stone-500">Mulai {TIER_NAME[t.min_tier]}</p>}
                </label>
              );
            })}
          </div>
        </section>

        {/* NAMA */}
        <section className="card">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Nama</h2>
            {invitation.names_locked && (
              <span className="text-sm text-stone-500">
                {invitation.name_edit_credits > 0 ? `🔓 ${invitation.name_edit_credits} revisi tersedia (sekali simpan)` : "🔒 Terkunci"}
              </span>
            )}
          </div>
          {!hasConsent ? (
            <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">⚠️ Perhatian</p>
              <p className="mt-2">
                Nama yang Anda masukkan akan <b>dikunci</b> setelah undangan aktif.
                {type === "wedding" && " Ini berlaku untuk nama kedua mempelai dan nama orang tua."} Perubahan nama setelahnya dikenakan biaya{" "}
                <b>{rupiah(settings.revisionPrice)} per revisi</b>. Pastikan penulisan nama dan gelar sudah benar.
              </p>
              <label className="mt-3 flex items-center gap-2">
                <input type="checkbox" checked={consentChecked} onChange={(e) => setConsentChecked(e.target.checked)} />
                Saya mengerti dan setuju
              </label>
              <button onClick={giveConsent} disabled={!consentChecked || saving} className="btn-primary mt-3">
                Lanjutkan isi nama
              </button>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.key}>
                  <label className="label">{f.label}</label>
                  <input className="input" value={names[f.key] ?? ""} maxLength={120} disabled={!namesEditable} onChange={(e) => set.names({ ...names, [f.key]: e.target.value })} />
                </div>
              ))}
              {invitation.names_locked && invitation.name_edit_credits === 0 && (
                <p className="text-sm text-stone-600 sm:col-span-2">
                  Ingin mengubah nama?{" "}
                  <button onClick={goToPayment} className="font-medium text-brand underline">
                    Ajukan revisi nama ({rupiah(settings.revisionPrice)})
                  </button>
                </p>
              )}
            </div>
          )}
        </section>

        {/* DETAIL KHUSUS JENIS ACARA */}
        <ExtraFields type={type} extra={extra} onChange={set.extra} quote={quote} onQuote={set.quote} />

        {/* ACARA */}
        <section className="card">
          <h2 className="font-semibold">Waktu & tempat</h2>
          <p className="text-sm text-stone-500">Tanggal, jam, dan lokasi bisa diubah kapan saja tanpa biaya.</p>
          <div className="mt-4 space-y-4">
            {events.map((ev, i) => (
              <div key={i} className="rounded-xl border border-stone-200 p-4">
                <div className="flex items-center justify-between gap-2">
                  <input className="input max-w-xs font-medium" placeholder="Nama acara (mis. Resepsi)" value={ev.label} onChange={(e) => updateEvent(i, { label: e.target.value })} />
                  <button onClick={() => set.events(events.filter((_, idx) => idx !== i))} className="text-sm text-red-600">Hapus</button>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="label">Tanggal</label>
                    <input type="date" className="input" value={ev.date} onChange={(e) => updateEvent(i, { date: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Mulai</label>
                    <input type="time" className="input" value={ev.time_start} onChange={(e) => updateEvent(i, { time_start: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Selesai</label>
                    <input type="time" className="input" value={ev.time_end} onChange={(e) => updateEvent(i, { time_end: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Zona waktu</label>
                    <select className="input" value={ev.timezone} onChange={(e) => updateEvent(i, { timezone: e.target.value })}>
                      {TIMEZONES.map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="label">Nama tempat</label>
                    <input className="input" value={ev.venue} onChange={(e) => updateEvent(i, { venue: e.target.value })} />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="label">Alamat</label>
                    <textarea className="input" rows={2} value={ev.address} onChange={(e) => updateEvent(i, { address: e.target.value })} />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="label">Link Google Maps</label>
                    <input className="input" placeholder="https://maps.app.goo.gl/..." value={ev.maps_url} onChange={(e) => updateEvent(i, { maps_url: e.target.value })} />
                  </div>
                </div>
              </div>
            ))}
            {events.length < 5 && (
              <button onClick={() => set.events([...events, { ...EMPTY_EVENT }])} className="btn-outline">+ Tambah acara</button>
            )}
          </div>
        </section>

        {/* TATA LETAK & TEKS MANUAL */}
        <LayoutEditor eventType={type} layout={layout} onChange={set.layout} available={available} template={template} />

        {/* PAKET (saat draft) */}
        {isDraft && (
          <section className="card">
            <h2 className="font-semibold">Paket</h2>
            <p className="text-sm text-stone-500">Paket masih bisa diganti sebelum pembayaran.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-4">
              {packages.map((p) => (
                <label key={p.code} className="choice p-3 text-sm">
                  <input type="radio" className="sr-only" checked={packageCode === p.code} onChange={() => set.pkg(p.code)} />
                  <span className="font-medium">{p.name}</span>
                  <span className="block text-stone-500">{rupiah(p.price)}</span>
                </label>
              ))}
            </div>
          </section>
        )}

        {/* MUSIK */}
        <SongPicker
          songs={songs}
          tier={currentPkg.tier}
          enabled={currentPkg.song_change_limit !== 0}
          value={songId}
          onChange={set.song}
          changesLeft={!isDraft && currentPkg.song_change_limit !== null ? Math.max(0, currentPkg.song_change_limit - invitation.song_changes) : null}
          locked={!isDraft && currentPkg.song_change_limit !== null && invitation.song_changes >= currentPkg.song_change_limit && !!invitation.song_id}
        />

        <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur">
          <button onClick={save} disabled={saving} className="btn-primary">
            {saving ? "Menyimpan..." : dirty ? "Simpan perubahan" : "Simpan"}
          </button>
          <button onClick={() => setMobilePreview(true)} className="btn-outline lg:hidden">👁 Preview</button>
          {isDraft && <button onClick={goToPayment} className="btn-outline">Lanjut ke pembayaran →</button>}
          {dirty && !message && <p className="text-sm text-amber-700">Ada perubahan yang belum disimpan</p>}
          {message && <p className={`text-sm ${message.type === "error" ? "text-red-700" : "text-green-700"}`}>{message.text}</p>}
        </div>
      </div>

      {/* PREVIEW LANGSUNG (desktop) */}
      <aside className="hidden lg:block">
        <div className="sticky top-20">
          <p className="mb-2 text-center text-xs font-medium uppercase tracking-widest text-stone-500">Preview langsung</p>
          <div className="mx-auto h-[700px] w-[340px] rounded-[2.6rem] bg-ink p-2.5 shadow-2xl">
            <div className="h-full overflow-hidden rounded-[2.1rem]">{preview}</div>
          </div>
          <p className="mt-2 text-center text-xs text-stone-500">Klik &ldquo;Buka Undangan&rdquo; untuk melihat isinya</p>
        </div>
      </aside>

      {/* PREVIEW (HP) */}
      <AnimatePresence>
        {mobilePreview && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/70 p-3 lg:hidden">
            <motion.div initial={{ y: 40 }} animate={{ y: 0 }} className="relative mx-auto h-full max-w-sm overflow-hidden rounded-3xl">
              {preview}
              <button onClick={() => setMobilePreview(false)} className="absolute right-3 top-3 z-50 rounded-full bg-black/70 px-3 py-1 text-sm text-white">
                Tutup ✕
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Pilihan kutipan / doa ---------- */
function QuotePicker({ type, quote, onQuote }: { type: ManagerProps["invitation"]["event_type"]; quote: string; onQuote: (q: string) => void }) {
  const presets = QUOTE_PRESETS[type];
  const groups = [...new Set(presets.map((p) => p.group))];
  const [group, setGroup] = useState(groups[0]);
  const active = presets.find((p) => p.text === quote);

  return (
    <div>
      <label className="label">Kutipan / doa</label>
      <p className="mb-2 text-xs text-stone-500">Pilih salah satu, lalu ubah sesuai keinginan. Tampil di bagian pembuka undangan.</p>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            data-sound="select"
            onClick={() => setGroup(g)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${group === g ? "bg-ink text-white" : "bg-stone-100 text-stone-600"}`}
          >
            {g}
          </button>
        ))}
      </div>
      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        {presets
          .filter((p) => p.group === group)
          .map((p) => (
            <button
              key={p.label}
              type="button"
              data-sound="select"
              onClick={() => onQuote(p.text)}
              className={`rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
                active?.label === p.label ? "border-brand bg-brand/5 ring-2 ring-brand/20" : "border-stone-200 bg-white"
              }`}
            >
              <p className="text-sm font-medium">{p.label}</p>
              <p className="mt-1 line-clamp-2 text-xs text-stone-500">{p.text}</p>
            </button>
          ))}
      </div>
      <textarea className="input" rows={4} maxLength={600} placeholder="Atau tulis kutipan sendiri..." value={quote} onChange={(e) => onQuote(e.target.value)} />
      {quote && (
        <button type="button" onClick={() => onQuote("")} className="mt-1 text-xs text-stone-500 underline">
          Kosongkan (tanpa kutipan)
        </button>
      )}
    </div>
  );
}

/* ---------- Isian khusus per jenis acara ---------- */
function ExtraFields({
  type,
  extra,
  onChange,
  quote,
  onQuote,
}: {
  type: ManagerProps["invitation"]["event_type"];
  extra: InvitationExtra;
  onChange: (e: InvitationExtra) => void;
  quote: string;
  onQuote: (q: string) => void;
}) {
  const set = (patch: Partial<InvitationExtra>) => onChange({ ...extra, ...patch });
  const agenda = extra.agenda ?? [];
  const speakers = extra.speakers ?? [];

  const setAgenda = (i: number, patch: Partial<AgendaItem>) => set({ agenda: agenda.map((a, idx) => (idx === i ? { ...a, ...patch } : a)) });
  const setSpeaker = (i: number, patch: Partial<Speaker>) => set({ speakers: speakers.map((a, idx) => (idx === i ? { ...a, ...patch } : a)) });

  return (
    <section className="card space-y-5">
      <h2 className="font-semibold">Detail acara</h2>

      <QuotePicker type={type} quote={quote} onQuote={onQuote} />

      {type === "birthday" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Ulang tahun ke-</label>
            <input className="input" inputMode="numeric" maxLength={3} value={extra.age ?? ""} onChange={(e) => set({ age: e.target.value.replace(/\D/g, "") })} />
          </div>
          <div>
            <label className="label">Nama orang tua</label>
            <input className="input" maxLength={120} placeholder="Bapak ... & Ibu ..." value={extra.parents ?? ""} onChange={(e) => set({ parents: e.target.value })} />
          </div>
        </div>
      )}

      {type === "family" && (
        <div>
          <label className="label">Keterangan tuan rumah</label>
          <textarea className="input" rows={2} maxLength={300} placeholder="Mis. Bersama keluarga Bapak Ahmad sekeluarga" value={extra.host_note ?? ""} onChange={(e) => set({ host_note: e.target.value })} />
        </div>
      )}

      {(type === "birthday" || type === "family" || type === "business") && (
        <div>
          <label className="label">{type === "birthday" ? "Tema & dress code" : "Dress code"}</label>
          <textarea className="input" rows={2} maxLength={300} value={extra.dress_code ?? ""} onChange={(e) => set({ dress_code: e.target.value })} />
        </div>
      )}

      {(type === "family" || type === "business") && (
        <div>
          <label className="label">{type === "business" ? "Agenda" : "Susunan acara"}</label>
          <div className="space-y-2">
            {agenda.map((a, i) => (
              <div key={i} className="flex gap-2">
                <input className="input w-24" placeholder="19.00" value={a.time} maxLength={12} onChange={(e) => setAgenda(i, { time: e.target.value })} />
                <input className="input" placeholder="Kegiatan" value={a.title} maxLength={120} onChange={(e) => setAgenda(i, { title: e.target.value })} />
                <button onClick={() => set({ agenda: agenda.filter((_, idx) => idx !== i) })} className="px-2 text-red-600" aria-label="Hapus">✕</button>
              </div>
            ))}
            {agenda.length < 15 && (
              <button onClick={() => set({ agenda: [...agenda, { time: "", title: "" }] })} className="btn-outline px-3 py-1.5 text-xs">+ Tambah baris</button>
            )}
          </div>
        </div>
      )}

      {type === "business" && (
        <div>
          <label className="label">Pembicara</label>
          <div className="space-y-2">
            {speakers.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input className="input" placeholder="Nama" value={s.name} maxLength={80} onChange={(e) => setSpeaker(i, { name: e.target.value })} />
                <input className="input" placeholder="Jabatan" value={s.role} maxLength={80} onChange={(e) => setSpeaker(i, { role: e.target.value })} />
                <button onClick={() => set({ speakers: speakers.filter((_, idx) => idx !== i) })} className="px-2 text-red-600" aria-label="Hapus">✕</button>
              </div>
            ))}
            {speakers.length < 10 && (
              <button onClick={() => set({ speakers: [...speakers, { name: "", role: "" }] })} className="btn-outline px-3 py-1.5 text-xs">+ Tambah pembicara</button>
            )}
          </div>
        </div>
      )}

      {(type === "family" || type === "business") && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Narahubung</label>
            <input className="input" maxLength={80} value={extra.contact_name ?? ""} onChange={(e) => set({ contact_name: e.target.value })} />
          </div>
          <div>
            <label className="label">No. WhatsApp narahubung</label>
            <input className="input" inputMode="tel" maxLength={20} placeholder="6281234567890" value={extra.contact_phone ?? ""} onChange={(e) => set({ contact_phone: e.target.value })} />
          </div>
        </div>
      )}
    </section>
  );
}
