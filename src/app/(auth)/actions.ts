"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/utils";

/** Alamat website yang sedang dibuka (localhost, Vercel, atau domain sendiri). */
async function currentOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host) {
    const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    return `${proto}://${host}`;
  }
  return siteUrl();
}

export type FormState = { error?: string; success?: string } | undefined;

const passwordRule = z
  .string()
  .min(8, "Password minimal 8 karakter.")
  .regex(/[a-zA-Z]/, "Password harus mengandung huruf.")
  .regex(/[0-9]/, "Password harus mengandung angka.");

const signUpSchema = z
  .object({
    full_name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
    whatsapp: z
      .string()
      .trim()
      .regex(/^(\+?62|0)8[0-9]{7,12}$/, "Nomor WhatsApp tidak valid (contoh: 081234567890)."),
    email: z.string().trim().toLowerCase().email("Email tidak valid."),
    password: passwordRule,
    confirm: z.string(),
    terms: z.literal("on", { message: "Anda harus menyetujui syarat & ketentuan." }),
  })
  .refine((d) => d.password === d.confirm, { message: "Konfirmasi password tidak sama.", path: ["confirm"] });

function normalizeWa(wa: string) {
  const digits = wa.replace(/\D/g, "");
  return digits.startsWith("0") ? "62" + digits.slice(1) : digits;
}

export async function signUp(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { full_name, whatsapp, email, password } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await currentOrigin()}/auth/callback?next=/dashboard`,
      data: { full_name, whatsapp: normalizeWa(whatsapp) },
    },
  });

  if (error) {
    // Jangan bocorkan apakah email sudah terdaftar
    if (error.status === 429) return { error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." };
    if (error.code === "weak_password") return { error: "Password terlalu lemah. Gunakan kombinasi yang lebih kuat." };
    if (error.code !== "user_already_exists") return { error: "Pendaftaran gagal. Coba lagi." };
  }
  return { success: `Kami mengirim link verifikasi ke ${email}. Buka email Anda untuk mengaktifkan akun.` };
}

const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid."),
  password: z.string().min(1, "Password wajib diisi."),
  next: z.string().optional(),
});

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    if (error.status === 429) return { error: "Terlalu banyak percobaan login. Coba lagi beberapa menit lagi." };
    if (error.code === "email_not_confirmed") return { error: "Email belum diverifikasi. Cek kotak masuk email Anda." };
    return { error: "Email atau password salah." };
  }

  const next = parsed.data.next;
  redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const email = z.string().trim().toLowerCase().email().safeParse(formData.get("email"));
  if (!email.success) return { error: "Email tidak valid." };

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${await currentOrigin()}/auth/callback?next=/reset-password`,
  });
  // Pesan sama untuk email terdaftar maupun tidak
  return { success: "Jika email terdaftar, link reset password sudah dikirim. Link berlaku 1 jam." };
}

export async function updatePassword(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z
    .object({ password: passwordRule, confirm: z.string() })
    .refine((d) => d.password === d.confirm, { message: "Konfirmasi password tidak sama." })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Link sudah kedaluwarsa atau tidak valid. Minta link reset baru." };
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
