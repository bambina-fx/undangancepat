"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { EventType } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { FONT_FAMILY, FONT_PAIRS, TEMPLATE_FONT_VARS } from "@/lib/templates/fonts";
import type { TemplateDef } from "@/lib/templates/registry";
import { resolveSections, type ResolvedSection } from "@/lib/templates/sections";
import type { EventItem, InvitationData, Wish } from "@/lib/types";
import { eventDateTime, formatDateId, formatDateTimeId, friendlyError, tzLabel, waLink, uid } from "@/lib/utils";
import { CoverDecor, Divider, M, patternFor, StillContext } from "./ornaments";

export type ViewMode = "live" | "preview" | "demo" | "editor";

export type InvitationViewProps = {
  template: TemplateDef;
  eventType: EventType;
  data: InvitationData;
  features: { rsvp: boolean; wishes: boolean; watermark: boolean };
  allowPhotos: boolean;
  photos: string[];
  songUrl: string | null;
  guestName: string;
  wishes: Wish[];
  invitationId?: string;
  mode: ViewMode;
};

type Ctx = {
  t: TemplateDef;
  p: TemplateDef["palette"];
  heading: string;
  body: string;
  script: string;
  radius: string;
  mode: ViewMode;
};

const RADIUS = { none: "rounded-none", md: "rounded-xl", xl: "rounded-3xl", full: "rounded-[2rem]" };

export function InvitationView(props: InvitationViewProps) {
  const { template, eventType, data, features, allowPhotos, photos, songUrl, guestName, wishes, invitationId, mode } = props;
  const layout = data.layout;
  const embedded = mode === "editor";
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  // Warna & huruf (bisa diganti manual oleh client)
  const ctx = useCtx(template, layout, mode);
  const t = ctx.t;

  const placeholders = allowPhotos && photos.length === 0 && mode !== "live";
  const gallery = allowPhotos ? photos : [];
  const sections = resolveSections(eventType, layout, { rsvp: features.rsvp, wishes: features.wishes, gallery: allowPhotos });
  const firstEvent = (data.events ?? []).find((e) => e.date);

  function open() {
    setOpened(true);
    if (songUrl && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }
  function toggleMusic() {
    if (!audio.current) return;
    if (playing) {
      audio.current.pause();
      setPlaying(false);
    } else audio.current.play().then(() => setPlaying(true)).catch(() => {});
  }

  useEffect(() => {
    if (embedded) return;
    document.body.style.overflow = opened ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened, embedded]);

  const pattern = patternFor(t.ornament, t.palette);

  return (
    <div
      data-silent
      className={`${TEMPLATE_FONT_VARS} ${embedded ? "relative h-full overflow-hidden" : "min-h-screen"}`}
      style={{ background: t.palette.bg, color: t.palette.text, fontFamily: ctx.body }}
    >
      {songUrl && <audio ref={audio} src={songUrl} loop preload="none" />}

      {(mode === "preview" || mode === "demo") && (
        <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-3 bg-amber-400 px-4 py-1.5 text-center text-xs font-medium text-amber-950">
          {mode === "preview" ? (
            "PREVIEW — undangan belum aktif dan belum bisa dibuka tamu"
          ) : (
            <>
              Contoh template &ldquo;{template.name}&rdquo;
              <Link href={`/dashboard/buat?template=${template.slug}`} className="rounded-full bg-amber-950 px-3 py-0.5 text-amber-50">
                Pakai template ini
              </Link>
            </>
          )}
        </div>
      )}

      <Cover ctx={ctx} eventType={eventType} data={data} guestName={guestName} photo={gallery[0]} placeholder={placeholders} opened={opened} onOpen={open} embedded={embedded} />

      <div className={embedded ? "h-full overflow-y-auto" : ""} style={{ backgroundImage: pattern }}>
        <main className="mx-auto max-w-xl pb-10">
          {sections
            .filter((s) => !s.hidden)
            .map((s, i) => (
              <SectionShell key={s.id} ctx={ctx} s={s} first={i === 0}>
                <SectionBody
                  ctx={ctx}
                  s={s}
                  eventType={eventType}
                  data={data}
                  gallery={gallery}
                  placeholders={placeholders}
                  firstEvent={firstEvent}
                  wishes={wishes}
                  invitationId={invitationId}
                  guestName={guestName}
                />
              </SectionShell>
            ))}
          {features.watermark && (
            <p className="px-6 pb-16 text-center text-xs" style={{ color: t.palette.muted }}>
              Dibuat dengan{" "}
              <Link href="/" className="underline">
                UndanganCepat
              </Link>
            </p>
          )}
        </main>
      </div>

      {songUrl && opened && (
        <button
          onClick={toggleMusic}
          aria-label={playing ? "Jeda musik" : "Putar musik"}
          className={`${embedded ? "absolute" : "fixed"} bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full shadow-lg`}
          style={{ background: t.palette.accent, color: t.palette.onAccent }}
        >
          <motion.span animate={playing ? { rotate: 360 } : { rotate: 0 }} transition={playing ? { duration: 3, repeat: Infinity, ease: "linear" } : {}}>
            {playing ? "♫" : "▶"}
          </motion.span>
        </button>
      )}
    </div>
  );
}

function useCtx(template: TemplateDef, layout: InvitationData["layout"], mode: ViewMode): Ctx {
  const t = useMemo<TemplateDef>(() => {
    const accent = layout?.accent && /^#[0-9a-f]{6}$/i.test(layout.accent) ? layout.accent : null;
    return accent ? { ...template, palette: { ...template.palette, accent } } : template;
  }, [template, layout?.accent]);
  const pair = FONT_PAIRS.find((f) => f.key === layout?.font);
  return {
    t,
    p: t.palette,
    heading: FONT_FAMILY[pair?.heading ?? t.heading],
    body: FONT_FAMILY[pair?.body ?? t.body],
    script: FONT_FAMILY[pair ? pair.heading : t.script ?? t.heading],
    radius: RADIUS[t.rounded ?? "xl"],
    mode,
  };
}

function titleFontIsScript(t: TemplateDef, eventType: EventType) {
  return (eventType === "wedding" || eventType === "birthday") && !!t.script;
}

/** Warna tombol yang tetap terlihat di atas latar cover. */
function buttonColors(p: TemplateDef["palette"], lightInk: boolean) {
  const hex = p.accent.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (lightInk && lum < 0.25) return { background: "#ffffff", color: "#111111" };
  return { background: p.accent, color: p.onAccent };
}

/** Cover saja, untuk thumbnail template di galeri dan pilihan template. */
export function CoverPreview({ template, eventType, data, photo, still = false }: { template: TemplateDef; eventType: EventType; data: InvitationData; photo?: string; still?: boolean }) {
  const ctx = useCtx(template, data.layout, "demo");
  return (
    <div data-silent className={`${TEMPLATE_FONT_VARS} relative h-full w-full overflow-hidden`} style={{ background: template.palette.bg, fontFamily: ctx.body }}>
      <StillContext.Provider value={still}>
        <Cover ctx={ctx} eventType={eventType} data={data} guestName="Bapak/Ibu Tamu" photo={photo} placeholder={false} opened={false} onOpen={() => {}} embedded />
      </StillContext.Provider>
    </div>
  );
}

/* ================= COVER ================= */

function coverText(eventType: EventType, data: InvitationData) {
  const n = data.names ?? {};
  const e = data.extra ?? {};
  const first = (s?: string) => (s ?? "").trim().split(/\s+/)[0];
  const date = (data.events ?? []).find((x) => x.date)?.date;
  switch (eventType) {
    case "wedding":
      return { eyebrow: "The Wedding of", title: `${first(n.groom) || "Pria"} & ${first(n.bride) || "Wanita"}`, sub: date ? formatDateId(date) : "", to: "Kepada Yth." };
    case "birthday":
      return { eyebrow: e.age ? `Ulang Tahun ke-${e.age}` : "Undangan Ulang Tahun", title: first(n.celebrant) || "Nama Anak", sub: date ? formatDateId(date) : "", to: "Untuk:" };
    case "family":
      return { eyebrow: "Undangan Keluarga", title: n.title || "Nama Acara Keluarga", sub: date ? formatDateId(date) : "", to: "Kepada Yth." };
    case "business":
      return { eyebrow: n.company || "Nama Perusahaan", title: n.title || "Judul Acara", sub: date ? formatDateId(date) : "", to: "Kepada Yth." };
  }
}

function Cover({
  ctx,
  eventType,
  data,
  guestName,
  photo,
  placeholder,
  opened,
  onOpen,
  embedded,
}: {
  ctx: Ctx;
  eventType: EventType;
  data: InvitationData;
  guestName: string;
  photo?: string;
  placeholder: boolean;
  opened: boolean;
  onOpen: () => void;
  embedded: boolean;
}) {
  const { t, p } = ctx;
  const c = coverText(eventType, data);
  const style = t.cover;
  const hasBgPhoto = (style === "frame" || style === "full") && !!photo;
  const defaultInk = style === "frame" || style === "full" || style === "minimal" ? "light" : "dark";
  const lightInk = hasBgPhoto || (t.coverInk ?? defaultInk) === "light";
  const ink = lightInk ? "#ffffff" : p.text;
  const [ovTop, ovBottom] = t.overlay ?? ["rgba(0,0,0,.35)", "rgba(0,0,0,.75)"];
  const bgPhoto = hasBgPhoto ? `linear-gradient(180deg,${ovTop},${ovBottom}), url(${photo}) center/cover` : t.coverBg;

  const long = c.title.length > 26 ? 0.62 : c.title.length > 16 ? 0.8 : 1;
  const titleSize = `${(titleFontIsScript(t, eventType) ? 3.6 : t.upper ? 2.4 : 3) * long}rem`;
  const titleFont = eventType === "wedding" || (t.script && eventType === "birthday") ? ctx.script : ctx.heading;
  const title = (
    <h1
      className={`leading-[1.05] ${t.upper ? "uppercase tracking-[0.08em]" : ""}`}
      style={{ fontFamily: titleFont, fontSize: titleSize, fontWeight: t.heading === "montserrat" || t.heading === "inter" ? 700 : 500 }}
    >
      {c.title}
    </h1>
  );
  const guest = (
    <div className="mt-8">
      <p className="text-xs uppercase tracking-[0.25em] opacity-75">{c.to}</p>
      <p className="mt-1 text-xl font-semibold">{guestName || "Tamu Undangan"}</p>
      <p className="mt-1 text-[11px] opacity-60">Mohon maaf apabila ada kesalahan penulisan nama/gelar</p>
    </div>
  );
  const button = (
    <M.button
      onClick={onOpen}
      whileTap={{ scale: 0.95 }}
      animate={{ scale: [1, 1.04, 1] }}
      transition={{ duration: 2.2, repeat: Infinity }}
      className={`mt-7 px-7 py-3 text-sm font-semibold shadow-lg ${t.rounded === "none" ? "" : "rounded-full"}`}
      style={buttonColors(p, lightInk)}
    >
      ✉ Buka Undangan
    </M.button>
  );
  const photoBox = (cls: string) =>
    photo ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photo} alt="" decoding="async" className={`object-cover ${cls}`} />
    ) : placeholder ? (
      <div className={`flex items-center justify-center text-xs ${cls}`} style={{ background: p.accent2, color: p.onAccent, opacity: 0.8 }}>
        Foto contoh
      </div>
    ) : null;

  let inner: React.ReactNode;
  switch (style) {
    case "arch":
      inner = (
        <div className="relative flex h-full flex-col items-center justify-center px-8 text-center">
          {(photo || placeholder) && photoBox("mb-6 h-56 w-44 rounded-t-full rounded-b-2xl border-4 border-white shadow-xl")}
          <p className="text-xs uppercase tracking-[0.35em]" style={{ color: p.accent }}>{c.eyebrow}</p>
          <div className="mt-3">{title}</div>
          {c.sub && <p className="mt-3 text-sm opacity-70">{c.sub}</p>}
          {guest}
          {button}
        </div>
      );
      break;
    case "split":
      inner = (
        <div className="flex h-full flex-col">
          <div className="relative h-[42%] w-full shrink-0">
            {photo || placeholder ? photoBox("h-full w-full") : <div className="h-full w-full" style={{ background: t.coverBg }} />}
          </div>
          <div className="flex flex-1 flex-col justify-center px-8 py-6" style={{ background: p.bg, color: p.text }}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.35em]" style={{ color: p.muted }}>{c.eyebrow}</p>
            <div className="mt-3">{title}</div>
            {c.sub && <p className="mt-3 text-sm" style={{ color: p.muted }}>{c.sub}</p>}
            <div className="[&>div]:mt-5">{guest}</div>
            <div className="[&>button]:mt-4">{button}</div>
          </div>
        </div>
      );
      break;
    case "card":
      inner = (
        <div className="flex h-full items-center justify-center px-6">
          <div className={`relative w-full max-w-sm px-7 py-10 text-center shadow-xl ${ctx.radius}`} style={{ background: p.surface, color: p.text }}>
            {(photo || placeholder) && photoBox("mx-auto mb-5 h-32 w-32 rounded-full border-4 shadow-md")}
            <p className="text-xs uppercase tracking-[0.3em]" style={{ color: p.accent }}>{c.eyebrow}</p>
            <div className="mt-2">{title}</div>
            {c.sub && <p className="mt-2 text-sm" style={{ color: p.muted }}>{c.sub}</p>}
            {guest}
            {button}
          </div>
        </div>
      );
      break;
    case "minimal":
      inner = (
        <div className="flex h-full flex-col justify-between px-8 py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.35em] opacity-70">{c.eyebrow}</p>
          <div>
            <div className="h-px w-12" style={{ background: p.accent }} />
            <div className="mt-6">{title}</div>
            {c.sub && <p className="mt-4 text-sm opacity-70">{c.sub}</p>}
          </div>
          <div className="flex items-end justify-between gap-4">
            {guest}
            {button}
          </div>
        </div>
      );
      break;
    case "playful":
      inner = (
        <div className="relative flex h-full flex-col items-center justify-center px-8 text-center">
          {(photo || placeholder) && (
            <M.div animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 4, repeat: Infinity }}>
              {photoBox("mb-6 h-44 w-44 rounded-full border-8 border-white shadow-xl")}
            </M.div>
          )}
          <M.p
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", bounce: 0.6 }}
            className="rounded-full px-4 py-1 text-sm font-semibold"
            style={{ background: p.accent2, color: t.dark ? p.bg : "#ffffff" }}
          >
            {c.eyebrow}
          </M.p>
          <M.div className="mt-4" animate={{ y: [0, -6, 0] }} transition={{ duration: 2.5, repeat: Infinity }}>
            {title}
          </M.div>
          {c.sub && <p className="mt-2 font-medium opacity-75">{c.sub}</p>}
          {guest}
          {button}
        </div>
      );
      break;
    default: // frame & full
      inner = (
        <div className={`relative flex h-full flex-col px-8 text-center ${style === "full" ? "justify-end pb-20" : "items-center justify-center"}`}>
          {style === "frame" && <div className="pointer-events-none absolute inset-6 border" style={{ borderColor: `${p.accent}88` }} />}
          <p className="text-xs uppercase tracking-[0.35em]" style={{ color: p.accent }}>{c.eyebrow}</p>
          <div className="mt-3">{title}</div>
          {c.sub && <p className="mt-3 text-sm opacity-80">{c.sub}</p>}
          <div>{guest}</div>
          <div>{button}</div>
        </div>
      );
  }

  return (
    <section
      className={`${embedded ? "absolute" : "fixed"} inset-0 z-40 overflow-hidden transition-transform duration-[900ms] ease-[cubic-bezier(.7,0,.2,1)] ${opened ? "-translate-y-full" : ""}`}
      style={{ background: bgPhoto, color: ink }}
    >
      <div className="absolute inset-0" style={{ color: lightInk ? "#ffffff" : p.accent }}>
        <CoverDecor t={t} />
      </div>
      <div className="relative h-full">{inner}</div>
    </section>
  );
}

/* ================= BAGIAN ================= */

function SectionShell({ ctx, s, first, children }: { ctx: Ctx; s: ResolvedSection; first: boolean; children: React.ReactNode }) {
  const align = s.align === "left" ? "text-left" : s.align === "right" ? "text-right" : "text-center";
  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`px-6 ${first ? "pt-16" : "pt-12"} pb-4 ${align}`}
    >
      {!first && <Divider t={ctx.t} />}
      {s.heading && (
        <h2
          className={`mt-4 text-3xl leading-tight ${ctx.t.upper ? "text-xl font-bold uppercase tracking-[0.15em]" : ""}`}
          style={{ fontFamily: ctx.heading, color: ctx.t.eventType === "birthday" ? ctx.p.accent : ctx.p.text }}
        >
          {s.heading}
        </h2>
      )}
      {s.body && (
        <p className="mt-3 whitespace-pre-line leading-relaxed" style={{ color: ctx.p.muted }}>
          {s.body}
        </p>
      )}
      <div className="mt-6">{children}</div>
    </motion.section>
  );
}

function Hint({ ctx, children }: { ctx: Ctx; children: React.ReactNode }) {
  if (ctx.mode !== "editor" && ctx.mode !== "preview") return null;
  return (
    <p className={`border border-dashed px-4 py-3 text-sm ${ctx.radius}`} style={{ borderColor: ctx.p.line, color: ctx.p.muted }}>
      {children}
    </p>
  );
}

function Card({ ctx, children, className = "" }: { ctx: Ctx; children: React.ReactNode; className?: string }) {
  return (
    <div className={`p-6 ${ctx.radius} ${className}`} style={{ background: ctx.p.surface, border: `1px solid ${ctx.p.line}` }}>
      {children}
    </div>
  );
}

function PhotoOrPlaceholder({ ctx, src, className }: { ctx: Ctx; src?: string; className: string }) {
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" className={`object-cover ${className}`} />;
  return (
    <div className={`flex items-center justify-center text-xs ${className}`} style={{ background: ctx.p.accent2, color: ctx.p.onAccent, opacity: 0.75 }}>
      Foto contoh
    </div>
  );
}

function SectionBody({
  ctx,
  s,
  eventType,
  data,
  gallery,
  placeholders,
  firstEvent,
  wishes,
  invitationId,
  guestName,
}: {
  ctx: Ctx;
  s: ResolvedSection;
  eventType: EventType;
  data: InvitationData;
  gallery: string[];
  placeholders: boolean;
  firstEvent?: EventItem;
  wishes: Wish[];
  invitationId?: string;
  guestName: string;
}) {
  const { p, t } = ctx;
  const n = data.names ?? {};
  const e = data.extra ?? {};
  const center = s.align === "center" ? "mx-auto" : s.align === "right" ? "ml-auto" : "";

  switch (s.id) {
    case "opening":
      return (
        <>
          {t.ornament === "islamic" && eventType === "wedding" && (
            <p className="mb-4 text-3xl" dir="rtl" style={{ fontFamily: FONT_FAMILY.amiri, color: p.accent }}>
              بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم
            </p>
          )}
          {data.quote && <p className="whitespace-pre-line italic leading-relaxed" style={{ color: p.muted }}>&ldquo;{data.quote}&rdquo;</p>}
        </>
      );

    case "hosts":
      if (eventType === "wedding") {
        const person = (name: string, sub: string, photo?: string) => (
          <div>
            {(photo || placeholders) && <PhotoOrPlaceholder ctx={ctx} src={photo} className={`h-36 w-36 rounded-full border-4 ${center}`} />}
            <h3 className="mt-4 text-4xl" style={{ fontFamily: ctx.script, color: p.text }}>{name}</h3>
            {sub && <p className="mt-2 text-sm" style={{ color: p.muted }}>{sub}</p>}
          </div>
        );
        return (
          <div>
            {person(n.groom || "Nama Mempelai Pria", n.groom_parents ? `Putra dari ${n.groom_parents}` : "", gallery[1])}
            <p className="my-6 text-5xl" style={{ fontFamily: ctx.script, color: p.accent }}>&amp;</p>
            {person(n.bride || "Nama Mempelai Wanita", n.bride_parents ? `Putri dari ${n.bride_parents}` : "", gallery[2])}
          </div>
        );
      }
      if (eventType === "birthday") {
        return (
          <div>
            {(gallery[1] || placeholders) && (
              <motion.div animate={{ rotate: [-2, 2, -2] }} transition={{ duration: 3, repeat: Infinity }} className={`w-max ${center}`}>
                <PhotoOrPlaceholder ctx={ctx} src={gallery[1]} className="h-44 w-44 rounded-full border-8 border-white shadow-lg" />
              </motion.div>
            )}
            <h3 className="mt-5 text-4xl font-bold" style={{ fontFamily: ctx.heading, color: p.text }}>{n.celebrant || "Nama Anak"}</h3>
            {e.age && (
              <p className="mt-2 inline-block rounded-full px-4 py-1 text-sm font-semibold" style={{ background: p.accent2, color: t.dark ? p.bg : "#fff" }}>
                Ulang tahun ke-{e.age}
              </p>
            )}
            {e.parents && <p className="mt-3 text-sm" style={{ color: p.muted }}>Putra/putri dari {e.parents}</p>}
          </div>
        );
      }
      return (
        <Card ctx={ctx}>
          {eventType === "business" && n.company && <p className="text-xs font-semibold uppercase tracking-[0.3em]" style={{ color: p.accent }}>{n.company}</p>}
          <h3 className={`mt-2 text-3xl ${t.upper ? "uppercase" : ""}`} style={{ fontFamily: ctx.heading, color: p.text, fontWeight: t.heading === "inter" || t.heading === "montserrat" ? 700 : 500 }}>
            {n.title || (eventType === "business" ? "Judul Acara" : "Nama Acara Keluarga")}
          </h3>
          {e.host_note && <p className="mt-3 whitespace-pre-line text-sm" style={{ color: p.muted }}>{e.host_note}</p>}
        </Card>
      );

    case "countdown":
      return firstEvent ? <Countdown ctx={ctx} target={eventDateTime(firstEvent.date, firstEvent.time_start, firstEvent.timezone)} align={s.align} /> : <Hint ctx={ctx}>Isi tanggal acara untuk menampilkan hitung mundur.</Hint>;

    case "events": {
      const list = (data.events ?? []).filter((x) => x.date || x.venue);
      if (!list.length) return <Hint ctx={ctx}>Isi tanggal dan lokasi acara.</Hint>;
      const title = eventType === "wedding" ? `${n.groom ?? ""} & ${n.bride ?? ""}` : n.title || n.celebrant || "";
      return (
        <div className="space-y-4">
          {list.map((ev, i) => (
            <EventCard key={i} ctx={ctx} ev={ev} title={title} />
          ))}
        </div>
      );
    }

    case "agenda": {
      const items = (e.agenda ?? []).filter((a) => a.title);
      if (!items.length) return <Hint ctx={ctx}>Tambahkan susunan acara di editor.</Hint>;
      return (
        <ol className="space-y-0 text-left">
          {items.map((a, i) => (
            <li key={i} className="relative flex gap-4 pb-6 pl-6">
              <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full" style={{ background: p.accent }} />
              {i < items.length - 1 && <span className="absolute left-[5px] top-5 h-full w-px" style={{ background: p.line }} />}
              <span className="w-16 shrink-0 font-semibold tabular-nums" style={{ color: p.accent }}>{a.time}</span>
              <span>{a.title}</span>
            </li>
          ))}
        </ol>
      );
    }

    case "speakers": {
      const items = (e.speakers ?? []).filter((x) => x.name);
      if (!items.length) return <Hint ctx={ctx}>Tambahkan pembicara di editor.</Hint>;
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((sp, i) => (
            <Card ctx={ctx} key={i} className="flex items-center gap-4 text-left">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-semibold" style={{ background: p.accent, color: p.onAccent }}>
                {sp.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
              </span>
              <span>
                <span className="block font-semibold">{sp.name}</span>
                <span className="block text-sm" style={{ color: p.muted }}>{sp.role}</span>
              </span>
            </Card>
          ))}
        </div>
      );
    }

    case "dresscode":
      return e.dress_code ? (
        <Card ctx={ctx}>
          <p className="text-lg font-medium whitespace-pre-line">{e.dress_code}</p>
        </Card>
      ) : (
        <Hint ctx={ctx}>Isi tema / dress code di editor.</Hint>
      );

    case "contact":
      return e.contact_name ? (
        <Card ctx={ctx}>
          <p className="font-semibold">{e.contact_name}</p>
          {e.contact_phone && (
            <a
              href={waLink(e.contact_phone, "Halo, saya ingin bertanya tentang acara.")}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 inline-block px-5 py-2 text-sm font-semibold ${t.rounded === "none" ? "" : "rounded-full"}`}
              style={{ background: p.accent, color: p.onAccent }}
            >
              Hubungi via WhatsApp
            </a>
          )}
        </Card>
      ) : (
        <Hint ctx={ctx}>Isi nama dan nomor narahubung di editor.</Hint>
      );

    case "gallery":
      if (!gallery.length && !placeholders) return null;
      return (
        <div className="grid grid-cols-2 gap-2">
          {(gallery.length ? gallery : [undefined, undefined, undefined, undefined]).map((src, i) => (
            <PhotoOrPlaceholder key={i} ctx={ctx} src={src} className={`aspect-square w-full ${t.rounded === "none" ? "" : "rounded-xl"}`} />
          ))}
        </div>
      );

    case "rsvp":
      return <Rsvp ctx={ctx} invitationId={invitationId} guestName={guestName} />;

    case "wishes":
      return <Wishes ctx={ctx} invitationId={invitationId} guestName={guestName} initial={wishes} />;

    case "closing":
      return (
        <p className="text-3xl" style={{ fontFamily: eventType === "wedding" ? ctx.script : ctx.heading, color: p.accent }}>
          {eventType === "wedding" ? `${(n.groom ?? "").split(" ")[0]} & ${(n.bride ?? "").split(" ")[0]}` : n.celebrant || n.title || ""}
        </p>
      );
  }
}

function Countdown({ ctx, target, align }: { ctx: Ctx; target: Date | null; align: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!target || now === null) return <div className="h-20" />;
  const diff = Math.max(0, target.getTime() - now);
  if (diff === 0) return <p className="text-2xl" style={{ fontFamily: ctx.heading }}>Hari yang dinanti telah tiba</p>;
  const parts = [
    ["Hari", Math.floor(diff / 86_400_000)],
    ["Jam", Math.floor(diff / 3_600_000) % 24],
    ["Menit", Math.floor(diff / 60_000) % 60],
    ["Detik", Math.floor(diff / 1000) % 60],
  ] as const;
  return (
    <div className={`flex gap-3 ${align === "left" ? "justify-start" : align === "right" ? "justify-end" : "justify-center"}`}>
      {parts.map(([label, v]) => (
        <div key={label} className={`w-[4.5rem] py-3 ${ctx.radius}`} style={{ background: ctx.p.surface, border: `1px solid ${ctx.p.line}` }}>
          <p className="text-2xl tabular-nums" style={{ fontFamily: ctx.heading, color: ctx.p.accent }}>{v}</p>
          <p className="text-[11px]" style={{ color: ctx.p.muted }}>{label}</p>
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
  const params = new URLSearchParams({ action: "TEMPLATE", text: `${e.label} ${title}`.trim(), dates: `${fmt(start)}/${fmt(end)}`, location: [e.venue, e.address].filter(Boolean).join(", ") });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function EventCard({ ctx, ev, title }: { ctx: Ctx; ev: EventItem; title: string }) {
  const { p, t } = ctx;
  const cal = calendarLink(ev, title);
  const maps = ev.maps_url && /^https?:\/\//.test(ev.maps_url) ? ev.maps_url : null;
  const pill = t.rounded === "none" ? "" : "rounded-full";
  return (
    <Card ctx={ctx}>
      <h3 className={`text-2xl ${t.upper ? "text-lg font-bold uppercase tracking-widest" : ""}`} style={{ fontFamily: ctx.heading, color: p.accent }}>{ev.label}</h3>
      {ev.date && <p className="mt-3 font-medium">{formatDateId(ev.date)}</p>}
      <p className="text-sm" style={{ color: p.muted }}>
        {ev.time_start}
        {ev.time_end ? ` – ${ev.time_end}` : ""} {tzLabel(ev.timezone)}
      </p>
      {ev.venue && <p className="mt-3 font-medium">{ev.venue}</p>}
      {ev.address && <p className="text-sm" style={{ color: p.muted }}>{ev.address}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {maps && (
          <a href={maps} target="_blank" rel="noopener noreferrer" className={`px-4 py-2 text-sm font-medium ${pill}`} style={{ background: p.accent, color: p.onAccent }}>
            Lihat Lokasi
          </a>
        )}
        {cal && (
          <a href={cal} target="_blank" rel="noopener noreferrer" className={`border px-4 py-2 text-sm ${pill}`} style={{ borderColor: p.accent, color: p.accent }}>
            Simpan ke Kalender
          </a>
        )}
      </div>
    </Card>
  );
}

function inputStyle(ctx: Ctx): React.CSSProperties {
  return { background: ctx.t.dark ? "rgba(255,255,255,.06)" : "#ffffff", borderColor: ctx.p.line, color: ctx.p.text };
}

function Rsvp({ ctx, invitationId, guestName }: { ctx: Ctx; invitationId?: string; guestName: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [name, setName] = useState(guestName);
  const [attending, setAttending] = useState<boolean | null>(null);
  const [pax, setPax] = useState(1);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const { p } = ctx;

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (ctx.mode === "preview" || ctx.mode === "editor") return setError("RSVP aktif setelah undangan diaktifkan.");
    if (attending === null) return setError("Pilih kehadiran.");
    setState("sending");
    setError("");
    if (ctx.mode === "live" && invitationId) {
      const { error } = await supabase.from("rsvps").insert({ invitation_id: invitationId, guest_name: name.trim(), attending, pax: attending ? pax : 0 });
      if (error) {
        setState("idle");
        return setError(friendlyError(error.message));
      }
    }
    setState("done");
  }

  if (state === "done") return <p>Terima kasih, konfirmasi Anda sudah kami terima.</p>;
  return (
    <form onSubmit={submit} className="space-y-3 text-left">
      <input className="input" style={inputStyle(ctx)} placeholder="Nama" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        {([[true, "Hadir"], [false, "Tidak hadir"]] as const).map(([v, label]) => (
          <button
            type="button"
            key={label}
            onClick={() => setAttending(v)}
            className={`border px-3 py-2.5 text-sm ${ctx.t.rounded === "none" ? "" : "rounded-lg"}`}
            style={attending === v ? { background: p.accent, color: p.onAccent, borderColor: p.accent } : { borderColor: p.line }}
          >
            {label}
          </button>
        ))}
      </div>
      {attending && (
        <select className="input" style={inputStyle(ctx)} value={pax} onChange={(e) => setPax(Number(e.target.value))}>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>{n} orang</option>
          ))}
        </select>
      )}
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button disabled={state === "sending"} className={`w-full py-2.5 text-sm font-semibold ${ctx.t.rounded === "none" ? "" : "rounded-lg"}`} style={{ background: p.accent, color: p.onAccent }}>
        {state === "sending" ? "Mengirim..." : "Kirim"}
      </button>
    </form>
  );
}

function Wishes({ ctx, invitationId, guestName, initial }: { ctx: Ctx; invitationId?: string; guestName: string; initial: Wish[] }) {
  const supabase = useMemo(() => createClient(), []);
  const [list, setList] = useState(initial);
  const [name, setName] = useState(guestName);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const { p } = ctx;

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (ctx.mode === "preview" || ctx.mode === "editor") return setError("Ucapan aktif setelah undangan diaktifkan.");
    setSending(true);
    setError("");
    const row = { invitation_id: invitationId ?? "demo", guest_name: name.trim(), message: message.trim() };
    if (ctx.mode === "live" && invitationId) {
      const { error } = await supabase.from("wishes").insert(row);
      if (error) {
        setSending(false);
        return setError(friendlyError(error.message));
      }
    }
    setSending(false);
    setList([{ ...row, id: uid(), is_hidden: false, created_at: new Date().toISOString() }, ...list]);
    setMessage("");
  }

  return (
    <div className="text-left">
      <form onSubmit={submit} className="space-y-3">
        <input className="input" style={inputStyle(ctx)} placeholder="Nama" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        <textarea className="input" style={inputStyle(ctx)} placeholder="Tulis ucapan dan doa..." required maxLength={500} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button disabled={sending} className={`w-full py-2.5 text-sm font-semibold ${ctx.t.rounded === "none" ? "" : "rounded-lg"}`} style={{ background: p.accent, color: p.onAccent }}>
          {sending ? "Mengirim..." : "Kirim Ucapan"}
        </button>
      </form>
      <div className="mt-6 max-h-96 space-y-3 overflow-y-auto">
        {list.map((w) => (
          <div key={w.id} className={`p-4 ${ctx.radius}`} style={{ background: p.surface, border: `1px solid ${p.line}` }}>
            <p className="font-semibold">{w.guest_name}</p>
            <p className="mt-1 whitespace-pre-line text-sm" style={{ color: p.muted }}>{w.message}</p>
            <p className="mt-2 text-xs" style={{ color: p.muted }}>{formatDateTimeId(w.created_at)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
