import Link from "next/link";
import { getCurrentUser, getSetting } from "@/lib/data";
import { formatDateTimeId } from "@/lib/utils";
import { PasswordForm, ProfileForm } from "./forms";

export const metadata = { title: "Profil — UndanganCepat" };

export default async function ProfilPage() {
  const { supabase, user, profile } = await getCurrentUser();
  const [{ count }, adminWa] = await Promise.all([
    supabase.from("invitations").select("id", { count: "exact", head: true }).eq("owner_id", user!.id),
    getSetting<string>("admin_whatsapp", ""),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/dashboard" className="text-sm text-stone-500 hover:text-ink">← Undangan Saya</Link>
      <h1 className="mt-2 font-serif text-2xl">Profil</h1>
      <p className="text-sm text-stone-600">Kelola data akun dan password Anda.</p>

      <section className="card mt-6">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-semibold text-white">
            {(profile?.full_name || user!.email || "?").slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold">{profile?.full_name || "Tanpa nama"}</p>
            <p className="truncate text-sm text-stone-500">{user!.email}</p>
            <p className="text-xs text-stone-400">
              Bergabung {formatDateTimeId(user!.created_at)} · {count ?? 0} undangan
              {profile?.role === "admin" && " · Admin"}
            </p>
          </div>
        </div>
      </section>

      <ProfileForm initialName={profile?.full_name ?? ""} initialWhatsapp={profile?.whatsapp ?? ""} userId={user!.id} />
      <PasswordForm />

      <section className="card mt-6">
        <h2 className="font-semibold">Hapus akun</h2>
        <p className="mt-1 text-sm text-stone-600">
          Untuk menghapus akun beserta semua undangan dan datanya, hubungi admin. Permintaan diproses maksimal 3 hari kerja.
        </p>
        {adminWa && (
          <a
            href={`https://wa.me/${String(adminWa).replace(/\D/g, "")}?text=${encodeURIComponent(`Halo Admin, saya ingin menghapus akun ${user!.email}.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-danger mt-4"
          >
            Minta hapus akun via WhatsApp
          </a>
        )}
      </section>
    </div>
  );
}
