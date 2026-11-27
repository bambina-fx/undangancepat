export type EventType = "wedding" | "birthday" | "family" | "business";
export type PackageCode = "basic" | "standar" | "premium" | "platinum";

export const EVENT_TYPES: { value: EventType; label: string; available: boolean }[] = [
  { value: "wedding", label: "Pernikahan", available: true },
  { value: "birthday", label: "Ulang Tahun", available: false },
  { value: "family", label: "Meet Keluarga", available: false },
  { value: "business", label: "Meet Bisnis", available: false },
];

export const EVENT_LABEL: Record<EventType, string> = {
  wedding: "Pernikahan",
  birthday: "Ulang Tahun",
  family: "Meet Keluarga",
  business: "Meet Bisnis",
};

// Kolom yang DIKUNCI setelah undangan aktif (disimpan di data.names)
export const NAME_FIELDS: Record<EventType, { key: string; label: string }[]> = {
  wedding: [
    { key: "groom", label: "Nama mempelai pria" },
    { key: "groom_parents", label: "Putra dari (Bapak & Ibu)" },
    { key: "bride", label: "Nama mempelai wanita" },
    { key: "bride_parents", label: "Putri dari (Bapak & Ibu)" },
  ],
  birthday: [{ key: "celebrant", label: "Nama yang berulang tahun" }],
  family: [{ key: "title", label: "Nama keluarga / judul acara" }],
  business: [
    { key: "company", label: "Nama perusahaan" },
    { key: "title", label: "Judul acara" },
  ],
};

export const TIMEZONES = [
  { value: "Asia/Jakarta", label: "WIB" },
  { value: "Asia/Makassar", label: "WITA" },
  { value: "Asia/Jayapura", label: "WIT" },
] as const;

export const TIMEZONE_OFFSET: Record<string, string> = {
  "Asia/Jakarta": "+07:00",
  "Asia/Makassar": "+08:00",
  "Asia/Jayapura": "+09:00",
};

// Tabel perbandingan paket untuk landing page (harga dibaca dari database)
export const PACKAGE_FEATURES: { label: string; values: Record<PackageCode, string> }[] = [
  { label: "Masa aktif", values: { basic: "1 minggu", standar: "1 bulan", premium: "1 bulan", platinum: "1 bulan" } },
  { label: "Foto", values: { basic: "Teks saja", standar: "Maks 5", premium: "Maks 20", platinum: "Tanpa batas" } },
  { label: "Nama tamu di link", values: { basic: "✓", standar: "✓", premium: "✓", platinum: "✓" } },
  { label: "Countdown & maps", values: { basic: "✓", standar: "✓", premium: "✓", platinum: "✓" } },
  { label: "RSVP & ucapan", values: { basic: "—", standar: "✓", premium: "✓", platinum: "✓" } },
  { label: "Musik", values: { basic: "—", standar: "Lagu standar", premium: "+ lagu premium", platinum: "Semua lagu" } },
  { label: "Ganti lagu setelah aktif", values: { basic: "—", standar: "1x", premium: "3x", platinum: "Bebas" } },
  { label: "QR Code check-in", values: { basic: "—", standar: "—", premium: "✓", platinum: "✓" } },
  { label: "Amplop digital", values: { basic: "—", standar: "—", premium: "✓", platinum: "✓" } },
  { label: "Tanpa watermark", values: { basic: "—", standar: "—", premium: "✓", platinum: "✓" } },
];

export const ORDER_STATUS_LABEL: Record<string, string> = {
  waiting_payment: "Menunggu Pembayaran",
  waiting_verification: "Menunggu Verifikasi",
  paid: "Lunas",
  cancelled: "Dibatalkan",
};

export const ORDER_KIND_LABEL: Record<string, string> = {
  activation: "Aktivasi paket",
  name_revision: "Revisi nama",
  extension: "Perpanjangan",
};

export const SONG_CATEGORIES = ["Romantis", "Islami", "Ceria", "Instrumental", "Formal"] as const;

export const TIER_NAME: Record<number, string> = { 1: "Basic", 2: "Standar", 3: "Premium", 4: "Platinum" };
