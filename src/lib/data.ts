import { createClient } from "./supabase/server";
import type { Package } from "./types";

// Dipakai jika database belum tersambung (mis. saat membuka landing page pertama kali)
export const FALLBACK_PACKAGES: Package[] = [
  { code: "basic", name: "Basic", tier: 1, price: 15000, active_days: 7, max_photos: 0, song_change_limit: 0, features: {}, sort: 1 },
  { code: "standar", name: "Standar", tier: 2, price: 25000, active_days: 30, max_photos: 5, song_change_limit: 1, features: {}, sort: 2 },
  { code: "premium", name: "Premium", tier: 3, price: 35000, active_days: 30, max_photos: 20, song_change_limit: 3, features: {}, sort: 3 },
  { code: "platinum", name: "Platinum", tier: 4, price: 49000, active_days: 30, max_photos: null, song_change_limit: null, features: {}, sort: 4 },
];

export async function getPackages(): Promise<Package[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return FALLBACK_PACKAGES;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("packages").select("*").order("sort");
    return data && data.length ? (data as Package[]) : FALLBACK_PACKAGES;
  } catch {
    return FALLBACK_PACKAGES;
  }
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return { supabase, user, profile: profile as { id: string; full_name: string; whatsapp: string; role: string } | null };
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const supabase = await createClient();
  const { data } = await supabase.from("settings").select("value").eq("key", key).maybeSingle();
  return (data?.value as T) ?? fallback;
}

/** Untuk header publik: tampilkan "Dashboard" bila sudah masuk. */
export async function isLoggedIn() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return !!user;
  } catch {
    return false;
  }
}
