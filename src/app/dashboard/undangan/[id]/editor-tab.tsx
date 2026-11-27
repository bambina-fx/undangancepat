"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { NAME_FIELDS, SONG_CATEGORIES, TIER_NAME, TIMEZONES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { getTheme } from "@/lib/themes";
import type { EventItem } from "@/lib/types";
import { friendlyError, randomSuffix, rupiah, slugify, storageUrl } from "@/lib/utils";
import type { ManagerProps } from "./manager";

const EMPTY_EVENT: EventItem = {
  label: "",
  date: "",
  time_start: "09:00",
  time_end: "11:00",
  timezone: "Asia/Jakarta",
  venue: "",
  address: "",
  maps_url: "",
};

export function EditorTab({
  invitation,
  pkg,
  packages,
  templates,
  songs,
  settings,
  goToPayment,
}: ManagerProps & { goToPayment: () => void }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const isDraft = invitation.status === "draft";
  const fields = NAME_FIELDS[invitation.event_type];

  const [names, setNames] = useState<Record<string, string>>(invitation.data.names ?? {});
  const [quote, setQuote] = useState(invitation.data.quote ?? "");
  const [events, setEvents] = useState<EventItem[]>(invitation.data.events ?? []);
  const [templateId, setTemplateId] = useState(invitation.template_id ?? "");
  const [songId, setSongId] = useState(invitation.song_id ?? "");
  const [packageCode, setPackageCode] = useState(invitation.package_code);
  const [consentChecked, setConsentChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const currentPkg = packages.find((p) => p.code === packageCode) ?? pkg;
  const hasConsent = !!invitation.lock_consent_at;
  const namesEditable = hasConsent && (!invitation.names_locked || invitation.name_edit_credits > 0);

  async function giveConsent() {
    setSaving(true);
    const { error } = await supabase
      .from("invitations")
      .update({ lock_consent_at: new Date().toISOString() })
      .eq("id", invitation.id);
    setSaving(false);
    if (error) return setMessage({ type: "error", text: friendlyError(error.message) });
    router.refresh();
  }

  async function save() {
    setSaving(true);
    setMessage(null);

    const cleanNames = Object.fromEntries(
      Object.entries(names).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v),
    );
    const payload: Record<string, unknown> = {
      data: { ...invitation.data, names: hasConsent ? cleanNames : undefined, quote: quote.trim(), events },
      template_id: templateId || null,
      song_id: songId || null,
    };
    if (isDraft) {
      payload.package_code = packageCode;
      // Buat link yang mudah dibaca dari nama, mis. "andi-sari-7k2m"
      const base = slugify([cleanNames.groom, cleanNames.bride, cleanNames.celebrant, cleanNames.title, cleanNames.company].filter(Boolean).join(" "));
      if (invitation.slug.startsWith("undangan-") && base.length >= 3) {
        payload.slug = `${base}-${randomSuffix(4)}`;
      }
    }

    const { error } = await supabase.from("invitations").update(payload).eq("id", invitation.id);
    setSaving(false);
    if (error) return setMessage({ type: "error", text: friendlyError(error.message) });
    setMessage({ type: "success", text: "Perubahan tersimpan." });
    router.refresh();
  }

  function updateEvent(i: number, patch: Partial<EventItem>) {
    setEvents((evs) => evs.map((e, idx) => (idx === i ? { ...e, ...patch } : e)));
  }

  return (
    <div className="space-y-6">
      {/* NAMA (dikunci) */}
      <section className="card">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold">Nama</h2>
          {invitation.names_locked && (
            <span className="text-sm text-stone-500">
              {invitation.name_edit_credits > 0
                ? `🔓 ${invitation.name_edit_credits} revisi tersedia (sekali simpan)`
                : "🔒 Terkunci"}
            </span>
          )}
        </div>

        {!hasConsent ? (
          <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">⚠️ Perhatian</p>
            <p className="mt-2">
              Nama yang Anda masukkan akan <b>dikunci</b> setelah undangan aktif.
              {invitation.event_type === "wedding" && " Ini berlaku untuk nama kedua mempelai dan nama orang tua."}{" "}
              Perubahan nama setelahnya dikenakan biaya <b>{rupiah(settings.revisionPrice)} per revisi</b>. Pastikan penulisan nama dan gelar sudah benar.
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
                <input
                  className="input"
                  value={names[f.key] ?? ""}
                  maxLength={120}
                  disabled={!namesEditable}
                  onChange={(e) => setNames({ ...names, [f.key]: e.target.value })}
                />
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

      {/* ACARA */}
      <section className="card">
        <h2 className="font-semibold">Acara</h2>
        <p className="text-sm text-stone-500">Tanggal, jam, dan lokasi bisa diubah kapan saja tanpa biaya.</p>
        <div className="mt-4 space-y-4">
          {events.map((ev, i) => (
            <div key={i} className="rounded-lg border border-stone-200 p-4">
              <div className="flex items-center justify-between gap-2">
                <input
                  className="input max-w-xs font-medium"
                  placeholder="Nama acara (mis. Resepsi)"
                  value={ev.label}
                  onChange={(e) => updateEvent(i, { label: e.target.value })}
                />
                <button onClick={() => setEvents(events.filter((_, idx) => idx !== i))} className="text-sm text-red-600">
                  Hapus
                </button>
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
            <button onClick={() => setEvents([...events, { ...EMPTY_EVENT }])} className="btn-outline">
              + Tambah acara
            </button>
          )}
        </div>
      </section>

      {/* KUTIPAN */}
      <section className="card">
        <h2 className="font-semibold">Kutipan / doa</h2>
        <textarea
          className="input mt-3"
          rows={3}
          maxLength={600}
          placeholder="Mis. QS. Ar-Rum: 21 atau kata-kata pembuka"
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
        />
      </section>

      {/* PAKET (saat draft) */}
      {isDraft && (
        <section className="card">
          <h2 className="font-semibold">Paket</h2>
          <p className="text-sm text-stone-500">Paket masih bisa diganti sebelum pembayaran.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-4">
            {packages.map((p) => (
              <label key={p.code} className={`cursor-pointer rounded-lg border transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97] p-3 text-sm ${packageCode === p.code ? "border-brand ring-2 ring-brand/20" : "border-stone-200"}`}>
                <input type="radio" className="sr-only" checked={packageCode === p.code} onChange={() => setPackageCode(p.code)} />
                <span className="font-medium">{p.name}</span>
                <span className="block text-stone-500">{rupiah(p.price)}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      {/* TEMPLATE */}
      <section className="card">
        <h2 className="font-semibold">Template</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {templates.map((t) => {
            const locked = t.min_tier > currentPkg.tier;
            return (
              <label key={t.id} className={`cursor-pointer rounded-lg border transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97] p-2 text-sm ${templateId === t.id ? "border-brand ring-2 ring-brand/20" : "border-stone-200"} ${locked ? "cursor-not-allowed opacity-50" : ""}`}>
                <input type="radio" className="sr-only" disabled={locked} checked={templateId === t.id} onChange={() => setTemplateId(t.id)} />
                <div className="h-20 rounded" style={{ background: getTheme(t.slug).thumb }} />
                <span className="mt-2 block font-medium">{t.name}</span>
                {locked && <span className="text-xs text-stone-500">Mulai {TIER_NAME[t.min_tier]}</span>}
              </label>
            );
          })}
        </div>
      </section>

      {/* MUSIK */}
      <SongPicker
        songs={songs}
        tier={currentPkg.tier}
        enabled={currentPkg.song_change_limit !== 0}
        value={songId}
        onChange={setSongId}
        changesLeft={
          !isDraft && currentPkg.song_change_limit !== null
            ? Math.max(0, currentPkg.song_change_limit - invitation.song_changes)
            : null
        }
        locked={!isDraft && currentPkg.song_change_limit !== null && invitation.song_changes >= currentPkg.song_change_limit && !!invitation.song_id}
      />

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur">
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? "Menyimpan..." : "Simpan"}
        </button>
        {isDraft && (
          <button onClick={goToPayment} className="btn-outline">
            Lanjut ke pembayaran →
          </button>
        )}
        {message && (
          <p className={`text-sm ${message.type === "error" ? "text-red-700" : "text-green-700"}`}>{message.text}</p>
        )}
      </div>
    </div>
  );
}

function SongPicker({
  songs,
  tier,
  enabled,
  value,
  onChange,
  changesLeft,
  locked,
}: {
  songs: ManagerProps["songs"];
  tier: number;
  enabled: boolean;
  value: string;
  onChange: (id: string) => void;
  changesLeft: number | null;
  locked: boolean;
}) {
  const [category, setCategory] = useState<string>("Semua");
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  function toggle(id: string, path: string) {
    if (playing === id) {
      audio.current?.pause();
      setPlaying(null);
      return;
    }
    audio.current?.pause();
    audio.current = new Audio(storageUrl("songs", path));
    audio.current.play().catch(() => setPlaying(null));
    audio.current.onended = () => setPlaying(null);
    setPlaying(id);
  }

  if (!enabled) {
    return (
      <section className="card">
        <h2 className="font-semibold">Musik</h2>
        <p className="mt-2 text-sm text-stone-500">Musik tersedia mulai paket Standar.</p>
      </section>
    );
  }

  const list = songs.filter(
    (s) =>
      (category === "Semua" || s.category === category) &&
      (s.title + " " + s.artist).toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Musik</h2>
        {changesLeft !== null && <span className="text-sm text-stone-500">Sisa ganti lagu: {changesLeft}x</span>}
      </div>
      {locked && <p className="mt-2 text-sm text-amber-700">Kuota ganti lagu sudah habis untuk paket ini.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {["Semua", ...SONG_CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-3 py-1 text-sm ${category === c ? "bg-brand text-white" : "bg-stone-100 text-stone-700"}`}
          >
            {c}
          </button>
        ))}
      </div>
      <input className="input mt-3" placeholder="Cari judul lagu..." value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul className="mt-3 max-h-80 divide-y divide-stone-100 overflow-y-auto">
        <li className="flex items-center gap-3 py-2">
          <input type="radio" checked={value === ""} disabled={locked} onChange={() => onChange("")} />
          <span className="text-sm text-stone-500">Tanpa musik</span>
        </li>
        {list.map((s) => {
          const tierLocked = s.min_tier > tier;
          return (
            <li key={s.id} className={`flex items-center gap-3 py-2 ${tierLocked ? "opacity-50" : ""}`}>
              <input type="radio" checked={value === s.id} disabled={tierLocked || locked} onChange={() => onChange(s.id)} />
              <button onClick={() => toggle(s.id, s.file_path)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs" aria-label="Putar contoh">
                {playing === s.id ? "❚❚" : "▶"}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {s.title} {s.is_popular && <span className="ml-1 text-xs text-brand">★ Populer</span>}
                </p>
                <p className="truncate text-xs text-stone-500">
                  {s.artist} · {s.category}
                  {tierLocked && ` · Mulai ${TIER_NAME[s.min_tier]}`}
                </p>
              </div>
            </li>
          );
        })}
        {list.length === 0 && <li className="py-4 text-center text-sm text-stone-500">Lagu tidak ditemukan.</li>}
      </ul>
    </section>
  );
}
