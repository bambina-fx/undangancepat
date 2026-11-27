import type { EventType } from "../constants";
import type { InvitationData, Wish } from "../types";

// Tanggal contoh: 45 hari dari sekarang supaya hitung mundur selalu berjalan
function futureDate(days: number) {
  const d = new Date(Date.now() + days * 86_400_000);
  return d.toISOString().slice(0, 10);
}

const ev = (label: string, days: number, start: string, end: string, venue: string, address: string) => ({
  label,
  date: futureDate(days),
  time_start: start,
  time_end: end,
  timezone: "Asia/Jakarta",
  venue,
  address,
  maps_url: "https://maps.google.com",
});

export const DEMO_DATA: Record<EventType, InvitationData> = {
  wedding: {
    names: { groom: "Raka Pratama", groom_parents: "Bapak Hendra & Ibu Sari", bride: "Nadia Putri", bride_parents: "Bapak Yusuf & Ibu Rina" },
    quote: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya. (QS. Ar-Rum: 21)",
    events: [
      ev("Akad Nikah", 45, "08:00", "10:00", "Masjid Agung Al-Ikhlas", "Jl. Merdeka No. 10, Bandung"),
      ev("Resepsi", 45, "11:00", "14:00", "Gedung Serbaguna Melati", "Jl. Asia Afrika No. 25, Bandung"),
    ],
  },
  birthday: {
    names: { celebrant: "Dirga Aditya" },
    extra: { age: "5", parents: "Bapak Dimas & Ibu Ayu", dress_code: "Pakai baju warna-warni favoritmu!\nAkan ada lomba, badut, dan kue besar." },
    events: [ev("Pesta Ulang Tahun", 30, "15:00", "18:00", "Rumah Dirga", "Perumahan Taman Indah Blok C3, Jakarta Selatan")],
  },
  family: {
    names: { title: "Halalbihalal Keluarga Besar Soedirman" },
    extra: {
      host_note: "Bersama keluarga Bapak Ahmad Soedirman sekeluarga.",
      agenda: [
        { time: "10.00", title: "Kedatangan & ramah tamah" },
        { time: "11.00", title: "Sambutan sesepuh keluarga" },
        { time: "12.00", title: "Makan siang bersama" },
        { time: "13.30", title: "Foto keluarga & arisan" },
      ],
      dress_code: "Batik / nuansa putih",
      contact_name: "Rina (panitia)",
      contact_phone: "6281234567890",
    },
    events: [ev("Halalbihalal", 40, "10:00", "15:00", "Rumah Keluarga Soedirman", "Jl. Cempaka No. 8, Yogyakarta")],
  },
  business: {
    names: { company: "PT Nusantara Digital", title: "Annual Partner Gathering 2027" },
    extra: {
      agenda: [
        { time: "18.30", title: "Registrasi & welcome drink" },
        { time: "19.00", title: "Pembukaan oleh CEO" },
        { time: "19.30", title: "Keynote: Strategi Pertumbuhan 2027" },
        { time: "20.30", title: "Gala dinner & networking" },
      ],
      speakers: [
        { name: "Andi Wijaya", role: "Chief Executive Officer" },
        { name: "Maya Lestari", role: "Head of Partnerships" },
      ],
      dress_code: "Business formal / batik",
      contact_name: "Sekretariat Acara",
      contact_phone: "6281234567890",
    },
    events: [ev("Partner Gathering", 50, "18:30", "22:00", "Ballroom Hotel Grand Mulia", "Jl. Jend. Sudirman Kav. 1, Jakarta")],
  },
};

export const DEMO_PHOTOS: Record<EventType, string[]> = {
  wedding: ["/images/wedding-1.webp", "/images/wedding-2.webp", "/images/wedding-1.webp", "/images/wedding-2.webp"],
  birthday: ["/images/birthday-2.webp", "/images/birthday-1.webp", "/images/birthday-2.webp", "/images/birthday-1.webp"],
  family: ["/images/family-1.webp", "/images/family-2.webp", "/images/family-1.webp", "/images/family-2.webp"],
  business: ["/images/business-1.webp", "/images/business-2.webp"],
};

export const DEMO_WISHES: Wish[] = [
  { id: "d1", invitation_id: "demo", guest_name: "Siti", message: "Selamat ya! Semoga lancar dan penuh berkah.", is_hidden: false, created_at: new Date().toISOString() },
  { id: "d2", invitation_id: "demo", guest_name: "Budi & keluarga", message: "Turut berbahagia, sampai jumpa di hari H!", is_hidden: false, created_at: new Date().toISOString() },
];
