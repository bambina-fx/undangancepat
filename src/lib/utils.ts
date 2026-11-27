import { TIMEZONE_OFFSET, TIMEZONES } from "./constants";

export function rupiah(n: number) {
  return "Rp" + n.toLocaleString("id-ID");
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);
}

export function randomSuffix(len = 5) {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, (v) => chars[v % chars.length]).join("");
}

export function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export function storageUrl(bucket: string, path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}

/** Waktu acara dalam ISO lengkap dengan zona waktu (WIB/WITA/WIT). */
export function eventDateTime(date: string, time: string, tz: string) {
  if (!date) return null;
  return new Date(`${date}T${time || "00:00"}:00${TIMEZONE_OFFSET[tz] ?? "+07:00"}`);
}

export function tzLabel(tz: string) {
  return TIMEZONES.find((t) => t.value === tz)?.label ?? "WIB";
}

export function formatDateId(date: string) {
  if (!date) return "";
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateTimeId(iso: string | null) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

export function daysLeft(iso: string | null) {
  if (!iso) return null;
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
}

/** Ubah pesan error Postgres "KODE: pesan" menjadi pesan yang ramah. */
export function friendlyError(message: string | undefined) {
  if (!message) return "Terjadi kesalahan. Coba lagi.";
  const m = message.match(/^[A-Z_]+: (.+)$/);
  return m ? m[1] : message;
}

export function waLink(phone: string, text: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** ID acak; cadangan untuk browser lama yang belum punya crypto.randomUUID. */
export function uid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
