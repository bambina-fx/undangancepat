import type { EventType, PackageCode } from "./constants";

export type Package = {
  code: PackageCode;
  name: string;
  tier: number;
  price: number;
  active_days: number;
  max_photos: number | null;
  song_change_limit: number | null;
  features: Record<string, boolean>;
  sort: number;
};

export type Template = {
  id: string;
  slug: string;
  name: string;
  event_type: EventType;
  min_tier: number;
  is_active: boolean;
};

export type Song = {
  id: string;
  title: string;
  artist: string;
  duration_sec: number | null;
  category: string;
  min_tier: number;
  file_path: string;
  is_active: boolean;
  is_popular: boolean;
  sort: number;
};

export type EventItem = {
  label: string;
  date: string; // YYYY-MM-DD
  time_start: string; // HH:mm
  time_end: string;
  timezone: string;
  venue: string;
  address: string;
  maps_url: string;
};

export type AgendaItem = { time: string; title: string };
export type Speaker = { name: string; role: string };

/** Isian tambahan sesuai jenis acara (tidak dikunci). */
export type InvitationExtra = {
  age?: string; // ulang tahun ke-
  parents?: string; // nama orang tua (ulang tahun anak)
  dress_code?: string;
  agenda?: AgendaItem[]; // rundown / agenda
  speakers?: Speaker[]; // pembicara (bisnis)
  contact_name?: string;
  contact_phone?: string;
  host_note?: string; // keterangan tuan rumah (keluarga)
};

export type Align = "left" | "center" | "right";

/** Tata letak & teks manual yang diatur client. */
export type LayoutConfig = {
  order?: string[];
  hidden?: string[];
  text?: Record<string, { heading?: string; body?: string }>;
  align?: Record<string, Align>;
  font?: string; // kunci pasangan huruf, kosong = bawaan template
  accent?: string; // warna aksen #rrggbb, kosong = bawaan
};

export type InvitationData = {
  names?: Record<string, string>;
  quote?: string;
  events?: EventItem[];
  extra?: InvitationExtra;
  layout?: LayoutConfig;
};

export type Invitation = {
  id: string;
  owner_id: string;
  event_type: EventType;
  package_code: PackageCode;
  template_id: string | null;
  slug: string;
  status: "draft" | "active" | "disabled";
  data: InvitationData;
  song_id: string | null;
  song_changes: number;
  names_locked: boolean;
  lock_consent_at: string | null;
  name_edit_credits: number;
  activated_at: string | null;
  expires_at: string | null;
  created_at: string;
};

export type Order = {
  id: string;
  order_no: string;
  user_id: string;
  invitation_id: string;
  kind: "activation" | "name_revision" | "extension";
  base_amount: number;
  unique_code: number;
  amount: number;
  status: "waiting_payment" | "waiting_verification" | "paid" | "cancelled";
  proof_path: string | null;
  admin_note: string | null;
  confirmed_at: string | null;
  expires_at: string;
  created_at: string;
};

export type Wish = {
  id: string;
  invitation_id: string;
  guest_name: string;
  message: string;
  is_hidden: boolean;
  created_at: string;
};

export type Rsvp = {
  id: string;
  guest_name: string;
  attending: boolean;
  pax: number;
  created_at: string;
};
