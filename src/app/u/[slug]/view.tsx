"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getTheme, type Theme } from "@/lib/themes";
import type { EventItem, Invitation, Package, Wish } from "@/lib/types";
import { eventDateTime, formatDateId, formatDateTimeId, friendlyError, tzLabel } from "@/lib/utils";

type Props = {
  invitation: Invitation;
  pkg: Package;
  themeSlug: string;
  guestName: string;
  songUrl: string | null;
  photos: string[];
  wishes: Wish[];
  preview: boolean;
};

export function InvitationView({ invitation, pkg, themeSlug, guestName, songUrl, photos, wishes, preview }: Props) {
  const t = getTheme(themeSlug);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  const n = invitation.data.names ?? {};
  const events = (invitation.data.events ?? []).filter((e) => e.date);
  const isWedding = invitation.event_type === "wedding";
  const title = isWedding ? `${n.groom || "Mempelai Pria"} & ${n.bride || "Mempelai Wanita"}` : n.celebrant || n.title || "Undangan";
  const shortTitle = isWedding ? `${firstName(n.groom) || "..."} & ${firstName(n.bride) || "..."}` : title;

  // Foto contoh saat preview (paket dengan foto yang belum diunggah)
  const allowPhotos = pkg.max_photos !== 0;
  const gallery = allowPhotos ? photos : [];
  const showPlaceholders = allowPhotos && gallery.length === 0 && preview;
  const cover = gallery[0];

  function open() {
    setOpened(true);
    if (songUrl && audio.current) {
      audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }
  function toggleMusic() {
    if (!audio.current) return;
    if (playing) {
      audio.current.pause();
      setPlaying(false);
    } else {
      audio.current.play().then(() => setPlaying(true)).catch(() => {});
    }
  }

  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened]);

  return (
    <div data-silent style={{ background: t.bg, color: t.text }} className="min-h-screen">
      {songUrl && <audio ref={audio} src={songUrl} loop preload="none" />}

      {preview && (
        <div className="fixed inset-x-0 top-0 z-50 bg-amber-400 px-4 py-1.5 text-center text-xs font-medium text-amber-950">
          PREVIEW — undangan belum aktif dan belum bisa dibuka tamu
        </div>
      )}

      {/* COVER */}
      <section
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center text-white transition-transform duration-700 ${opened ? "-translate-y-full" : ""}`}
        style={{ background: cover ? `${t.coverOverlay}, url(${cover}) center/cover` : `${t.coverOverlay}, ${t.thumb}` }}
      >
        <p className="text-sm uppercase tracking-[0.3em] opacity-90">{isWedding ? "The Wedding of" : "Undangan"}</p>
        <h1 className="mt-4 font-serif text-4xl sm:text-6xl">{shortTitle}</h1>
        {events[0] && <p className="mt-4 opacity-90">{formatDateId(events[0].date)}</p>}
        <div className="mt-10">
          <p className="text-sm opacity-80">Kepada Yth. Bapak/Ibu/Saudara/i</p>
          <p className="mt-1 text-xl font-semibold">{guestName || "Tamu Undangan"}</p>
          <p className="mt-1 text-xs opacity-70">Mohon maaf apabila ada kesalahan penulisan nama/gelar</p>
        </div>
        <button onClick={open} className="mt-8 rounded-full bg-white px-6 py-3 text-sm font-semibold" style={{ color: t.accent }}>
          ✉ Buka Undangan
        </button>
      </section>

      <main className="mx-auto max-w-xl">
        {/* PEMBUKA */}
        <Section t={t} className="pt-16 text-center">
          <p className="text-sm uppercase tracking-[0.3em]" style={{ color: t.accent }}>
            {isWedding ? "Bismillahirrahmanirrahim" : "Dengan hormat"}
          </p>
          {invitation.data.quote && <p className="mt-6 whitespace-pre-line italic leading-relaxed" style={{ color: t.muted }}>{invitation.data.quote}</p>}
          <p className="mt-6 leading-relaxed" style={{ color: t.muted }}>
            {isWedding
              ? "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:"
              : "Kami mengundang Anda untuk hadir di acara kami:"}
          </p>
        </Section>

        {/* MEMPELAI */}
        {isWedding ? (
          <Section t={t} className="text-center">
            <Person t={t} name={n.groom || "Nama Mempelai Pria"} sub={n.groom_parents ? `Putra dari ${n.groom_parents}` : ""} photo={gallery[1]} placeholder={showPlaceholders} />
            <p className="my-6 font-serif text-4xl" style={{ color: t.accent }}>&amp;</p>
            <Person t={t} name={n.bride || "Nama Mempelai Wanita"} sub={n.bride_parents ? `Putri dari ${n.bride_parents}` : ""} photo={gallery[2]} placeholder={showPlaceholders} />
          </Section>
        ) : (
          <Section t={t} className="text-center">
            <h2 className="font-serif text-3xl">{title}</h2>
          </Section>
        )}

        {/* COUNTDOWN */}
        {events[0] && (
          <Section t={t} className="text-center">
            <Countdown t={t} target={eventDateTime(events[0].date, events[0].time_start, events[0].timezone)} />
          </Section>
        )}

        {/* ACARA */}
        {events.length > 0 && (
          <Section t={t}>
            <h2 className="text-center font-serif text-3xl">Waktu &amp; Tempat</h2>
            <div className="mt-6 space-y-4">
              {events.map((e, i) => (
                <EventCard key={i} t={t} event={e} title={title} />
              ))}
            </div>
          </Section>
        )}

        {/* GALERI */}
        {(gallery.length > 0 || showPlaceholders) && (
          <Section t={t}>
            <h2 className="text-center font-serif text-3xl">Galeri</h2>
            <div className="mt-6 grid grid-cols-2 gap-2">
              {showPlaceholders
                ? Array.from({ length: 4 }).map((_, i) => <PhotoPlaceholder key={i} t={t} />)
                : gallery.map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src} src={src} alt="" loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
                  ))}
            </div>
          </Section>
        )}

        {/* RSVP */}
        {pkg.features.rsvp && <Rsvp t={t} invitationId={invitation.id} guestName={guestName} disabled={preview} />}

        {/* UCAPAN */}
        {pkg.features.wishes && <Wishes t={t} invitationId={invitation.id} guestName={guestName} initial={wishes} disabled={preview} />}

        <Section t={t} className="pb-24 text-center">
          <p style={{ color: t.muted }}>
            Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
          </p>
          <p className="mt-6 font-serif text-2xl">{shortTitle}</p>
          {pkg.features.watermark && (
            <p className="mt-10 text-xs" style={{ color: t.muted }}>
              Dibuat dengan <Link href="/" className="underline">UndanganCepat</Link>
            </p>
          )}
        </Section>
      </main>

      {songUrl && opened && (
        <button
          onClick={toggleMusic}
          aria-label={playing ? "Jeda musik" : "Putar musik"}
          className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg"
          style={{ background: t.accent }}
        >
          <span className={playing ? "animate-spin [animation-duration:3s]" : ""}>{playing ? "♫" : "▶"}</span>
        </button>
      )}
    </div>
  );
}

function firstName(s?: string) {
  return (s ?? "").trim().split(/\s+/)[0] ?? "";
}

function Section({ t, className = "", children }: { t: Theme; className?: string; children: React.ReactNode }) {
  return (
    <section className={`px-6 py-12 ${className}`} style={{ borderBottom: `1px solid ${t.accent}22` }}>
      {children}
    </section>
  );
}

function PhotoPlaceholder({ t, round = false }: { t: Theme; round?: boolean }) {
  return (
    <div
      className={`flex aspect-square w-full items-center justify-center text-xs ${round ? "rounded-full" : "rounded-lg"}`}
      style={{ background: t.thumb, color: "#fff" }}
    >
      Foto contoh
    </div>
  );
}

function Person({ t, name, sub, photo, placeholder }: { t: Theme; name: string; sub: string; photo?: string; placeholder: boolean }) {
  return (
    <div>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="mx-auto h-36 w-36 rounded-full object-cover" style={{ border: `3px solid ${t.accent}` }} />
      ) : placeholder ? (
        <div className="mx-auto h-36 w-36">
          <PhotoPlaceholder t={t} round />
        </div>
      ) : null}
      <h3 className="mt-4 font-serif text-3xl">{name}</h3>
      {sub && <p className="mt-2 text-sm" style={{ color: t.muted }}>{sub}</p>}
    </div>
  );
}

function Countdown({ t, target }: { t: Theme; target: Date | null }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!target || now === null) return <div className="h-20" />;
  const diff = Math.max(0, target.getTime() - now);
  const parts = [
    ["Hari", Math.floor(diff / 86_400_000)],
    ["Jam", Math.floor(diff / 3_600_000) % 24],
    ["Menit", Math.floor(diff / 60_000) % 60],
    ["Detik", Math.floor(diff / 1000) % 60],
  ] as const;
  if (diff === 0) return <p className="font-serif text-2xl">Hari bahagia telah tiba</p>;
  return (
    <div className="flex justify-center gap-3">
      {parts.map(([label, v]) => (
        <div key={label} className="w-16 rounded-lg py-3" style={{ background: t.surface }}>
          <p className="font-serif text-2xl" style={{ color: t.accent }}>{v}</p>
          <p className="text-xs" style={{ color: t.muted }}>{label}</p>
        </div>
      ))}
    </div>
  );
}

function calendarLink(e: EventItem, title: string) {
  const start = eventDateTime(e.date, e.time_start, e.timezone);
  const end = eventDateTime(e.date, e.time_end || e.time_start, e.timezone);
  if (!start || !end) return null;
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${e.label} ${title}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: [e.venue, e.address].filter(Boolean).join(", "),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function EventCard({ t, event: e, title }: { t: Theme; event: EventItem; title: string }) {
  const cal = calendarLink(e, title);
  const maps = e.maps_url && /^https?:\/\//.test(e.maps_url) ? e.maps_url : null;
  return (
    <div className="rounded-xl p-6 text-center" style={{ background: t.surface }}>
      <h3 className="font-serif text-2xl" style={{ color: t.accent }}>{e.label}</h3>
      <p className="mt-3 font-medium">{formatDateId(e.date)}</p>
      <p className="text-sm" style={{ color: t.muted }}>
        {e.time_start}
        {e.time_end ? ` – ${e.time_end}` : ""} {tzLabel(e.timezone)}
      </p>
      {e.venue && <p className="mt-3 font-medium">{e.venue}</p>}
      {e.address && <p className="text-sm" style={{ color: t.muted }}>{e.address}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {maps && (
          <a href={maps} target="_blank" rel="noopener noreferrer" className="rounded-full px-4 py-2 text-sm text-white" style={{ background: t.accent }}>
            Lihat Lokasi
          </a>
        )}
        {cal && (
          <a href={cal} target="_blank" rel="noopener noreferrer" className="rounded-full border px-4 py-2 text-sm" style={{ borderColor: t.accent, color: t.accent }}>
            Simpan ke Kalender
          </a>
        )}
      </div>
    </div>
  );
}

function Rsvp({ t, invitationId, guestName, disabled }: { t: Theme; invitationId: string; guestName: string; disabled: boolean }) {
  const supabase = useMemo(() => createClient(), []);
  const [name, setName] = useState(guestName);
  const [attending, setAttending] = useState<boolean | null>(null);
  const [pax, setPax] = useState(1);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (disabled) return setError("RSVP aktif setelah undangan diaktifkan.");
    if (attending === null) return setError("Pilih kehadiran.");
    setState("sending");
    setError("");
    const { error } = await supabase
      .from("rsvps")
      .insert({ invitation_id: invitationId, guest_name: name.trim(), attending, pax: attending ? pax : 0 });
    if (error) {
      setState("idle");
      return setError(friendlyError(error.message));
    }
    setState("done");
  }

  return (
    <Section t={t}>
      <h2 className="text-center font-serif text-3xl">Konfirmasi Kehadiran</h2>
      {state === "done" ? (
        <p className="mt-6 text-center">Terima kasih, konfirmasi Anda sudah kami terima.</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-3 rounded-xl p-5" style={{ background: t.surface }}>
          <input className="input" placeholder="Nama" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            {[
              [true, "Hadir"],
              [false, "Tidak hadir"],
            ].map(([v, label]) => (
              <button
                type="button"
                key={String(v)}
                onClick={() => setAttending(v as boolean)}
                className="rounded-lg border px-3 py-2.5 text-sm"
                style={attending === v ? { background: t.accent, color: "#fff", borderColor: t.accent } : { borderColor: "#d6d3d1" }}
              >
                {label as string}
              </button>
            ))}
          </div>
          {attending && (
            <select className="input" value={pax} onChange={(e) => setPax(Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{n} orang</option>
              ))}
            </select>
          )}
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button disabled={state === "sending"} className="w-full rounded-lg py-2.5 text-sm font-semibold text-white" style={{ background: t.accent }}>
            {state === "sending" ? "Mengirim..." : "Kirim"}
          </button>
        </form>
      )}
    </Section>
  );
}

function Wishes({ t, invitationId, guestName, initial, disabled }: { t: Theme; invitationId: string; guestName: string; initial: Wish[]; disabled: boolean }) {
  const supabase = useMemo(() => createClient(), []);
  const [list, setList] = useState(initial);
  const [name, setName] = useState(guestName);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (disabled) return setError("Ucapan aktif setelah undangan diaktifkan.");
    setSending(true);
    setError("");
    const row = { invitation_id: invitationId, guest_name: name.trim(), message: message.trim() };
    const { error } = await supabase.from("wishes").insert(row);
    setSending(false);
    if (error) return setError(friendlyError(error.message));
    setList([{ ...row, id: crypto.randomUUID(), is_hidden: false, created_at: new Date().toISOString() }, ...list]);
    setMessage("");
  }

  return (
    <Section t={t}>
      <h2 className="text-center font-serif text-3xl">Ucapan &amp; Doa</h2>
      <form onSubmit={submit} className="mt-6 space-y-3 rounded-xl p-5" style={{ background: t.surface }}>
        <input className="input" placeholder="Nama" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        <textarea className="input" placeholder="Tulis ucapan dan doa..." required maxLength={500} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={sending} className="w-full rounded-lg py-2.5 text-sm font-semibold text-white" style={{ background: t.accent }}>
          {sending ? "Mengirim..." : "Kirim Ucapan"}
        </button>
      </form>
      <div className="mt-6 max-h-96 space-y-3 overflow-y-auto">
        {list.map((w) => (
          <div key={w.id} className="rounded-xl p-4" style={{ background: t.surface }}>
            <p className="font-semibold">{w.guest_name}</p>
            <p className="mt-1 whitespace-pre-line text-sm" style={{ color: t.muted }}>{w.message}</p>
            <p className="mt-2 text-xs" style={{ color: t.muted }}>{formatDateTimeId(w.created_at)}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
