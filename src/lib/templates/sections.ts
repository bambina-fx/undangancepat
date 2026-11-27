import type { EventType } from "../constants";
import type { Align, LayoutConfig } from "../types";

export type SectionId =
  | "opening"
  | "hosts"
  | "countdown"
  | "events"
  | "agenda"
  | "speakers"
  | "dresscode"
  | "gallery"
  | "contact"
  | "rsvp"
  | "wishes"
  | "closing";

type Copy = { heading: string; body: string };

export const SECTION_LABEL: Record<SectionId, string> = {
  opening: "Pembuka",
  hosts: "Profil / tuan rumah",
  countdown: "Hitung mundur",
  events: "Waktu & tempat",
  agenda: "Susunan acara",
  speakers: "Pembicara",
  dresscode: "Tema & dress code",
  gallery: "Galeri foto",
  contact: "Narahubung",
  rsvp: "RSVP",
  wishes: "Ucapan",
  closing: "Penutup",
};

/** Urutan bawaan + bagian yang tersedia per jenis acara. */
export const DEFAULT_ORDER: Record<EventType, SectionId[]> = {
  wedding: ["opening", "hosts", "countdown", "events", "gallery", "rsvp", "wishes", "closing"],
  birthday: ["opening", "hosts", "countdown", "events", "dresscode", "gallery", "rsvp", "wishes", "closing"],
  family: ["opening", "hosts", "countdown", "events", "agenda", "dresscode", "gallery", "contact", "rsvp", "wishes", "closing"],
  business: ["opening", "hosts", "events", "countdown", "agenda", "speakers", "dresscode", "contact", "gallery", "rsvp", "wishes", "closing"],
};

/** Bagian yang disembunyikan secara bawaan (bisa dimunculkan client). */
export const DEFAULT_HIDDEN: Record<EventType, SectionId[]> = {
  wedding: [],
  birthday: [],
  family: ["dresscode", "contact"],
  business: ["gallery", "wishes"],
};

export const DEFAULT_COPY: Record<EventType, Partial<Record<SectionId, Copy>>> = {
  wedding: {
    opening: {
      heading: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
      body: "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:",
    },
    hosts: { heading: "Kedua Mempelai", body: "" },
    countdown: { heading: "Menuju Hari Bahagia", body: "" },
    events: { heading: "Waktu & Tempat", body: "" },
    gallery: { heading: "Galeri", body: "" },
    rsvp: { heading: "Konfirmasi Kehadiran", body: "Mohon konfirmasi kehadiran Anda." },
    wishes: { heading: "Ucapan & Doa", body: "Kirimkan doa dan ucapan terbaik untuk kedua mempelai." },
    closing: {
      heading: "Terima Kasih",
      body: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    },
  },
  birthday: {
    opening: { heading: "Hai, Teman-teman!", body: "Yuk datang dan rayakan hari ulang tahunku! Kehadiranmu bikin pestaku makin seru." },
    hosts: { heading: "Yang Berulang Tahun", body: "" },
    countdown: { heading: "Hitung Mundur Pesta!", body: "" },
    events: { heading: "Kapan & Di Mana?", body: "" },
    dresscode: { heading: "Tema & Dress Code", body: "" },
    gallery: { heading: "Momen Seru", body: "" },
    rsvp: { heading: "Kamu Datang, Kan?", body: "Kabari kami ya supaya kue dan hadiahnya cukup!" },
    wishes: { heading: "Kirim Ucapan", body: "Tulis ucapan dan doa terbaikmu." },
    closing: { heading: "Sampai Jumpa di Pesta!", body: "Terima kasih, kehadiranmu adalah hadiah terindah." },
  },
  family: {
    opening: {
      heading: "Keluarga Besar Tercinta",
      body: "Dengan penuh kebahagiaan, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan mempererat tali silaturahmi dalam acara:",
    },
    hosts: { heading: "Tuan Rumah", body: "" },
    countdown: { heading: "Menuju Hari H", body: "" },
    events: { heading: "Waktu & Tempat", body: "" },
    agenda: { heading: "Susunan Acara", body: "" },
    dresscode: { heading: "Dress Code", body: "" },
    gallery: { heading: "Kenangan Keluarga", body: "" },
    contact: { heading: "Narahubung", body: "Hubungi kami untuk informasi lebih lanjut." },
    rsvp: { heading: "Konfirmasi Kehadiran", body: "Mohon kabari kehadiran Anda dan keluarga." },
    wishes: { heading: "Pesan & Doa", body: "Tuliskan pesan untuk keluarga besar." },
    closing: { heading: "Sampai Bertemu", body: "Kehadiran Bapak/Ibu/Saudara/i sangat berarti bagi kami sekeluarga." },
  },
  business: {
    opening: { heading: "Undangan Resmi", body: "Dengan hormat, kami mengundang Bapak/Ibu untuk menghadiri acara berikut:" },
    hosts: { heading: "Diselenggarakan oleh", body: "" },
    events: { heading: "Detail Acara", body: "" },
    countdown: { heading: "Acara Dimulai Dalam", body: "" },
    agenda: { heading: "Agenda", body: "" },
    speakers: { heading: "Pembicara", body: "" },
    dresscode: { heading: "Dress Code", body: "" },
    contact: { heading: "Narahubung", body: "Untuk konfirmasi dan informasi lebih lanjut, silakan hubungi:" },
    gallery: { heading: "Dokumentasi", body: "" },
    rsvp: { heading: "Registrasi Kehadiran", body: "Mohon lakukan registrasi untuk keperluan akomodasi acara." },
    wishes: { heading: "Pesan", body: "" },
    closing: { heading: "Terima Kasih", body: "Atas perhatian dan kehadiran Bapak/Ibu, kami ucapkan terima kasih." },
  },
};

export type ResolvedSection = { id: SectionId; label: string; heading: string; body: string; align: Align; hidden: boolean };

/** Gabungkan tata letak bawaan dengan pengaturan manual client. */
export function resolveSections(
  eventType: EventType,
  layout: LayoutConfig | undefined,
  available: { rsvp: boolean; wishes: boolean; gallery: boolean },
): ResolvedSection[] {
  const base = DEFAULT_ORDER[eventType];
  const saved = (layout?.order ?? []).filter((id): id is SectionId => base.includes(id as SectionId));
  const order = [...saved, ...base.filter((id) => !saved.includes(id))];
  const hidden = layout?.hidden ?? DEFAULT_HIDDEN[eventType];

  return order
    .filter((id) => (id === "rsvp" ? available.rsvp : id === "wishes" ? available.wishes : id === "gallery" ? available.gallery : true))
    .map((id) => {
      const def = DEFAULT_COPY[eventType][id] ?? { heading: SECTION_LABEL[id], body: "" };
      const custom = layout?.text?.[id];
      return {
        id,
        label: SECTION_LABEL[id],
        heading: custom?.heading ?? def.heading,
        body: custom?.body ?? def.body,
        align: layout?.align?.[id] ?? "center",
        hidden: hidden.includes(id),
      };
    });
}
