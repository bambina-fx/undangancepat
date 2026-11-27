import Link from "next/link";
import { InvitationStatus } from "@/components/status-badge";
import { EVENT_LABEL } from "@/lib/constants";
import { getCurrentUser } from "@/lib/data";
import type { Invitation } from "@/lib/types";

export default async function DashboardPage() {
  const { supabase, user } = await getCurrentUser();
  const { data } = await supabase
    .from("invitations")
    .select("*, packages(name)")
    .eq("owner_id", user!.id)
    .order("created_at", { ascending: false });
  const invitations = (data ?? []) as (Invitation & { packages: { name: string } })[];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl">Undangan Saya</h1>
          <p className="text-sm text-stone-600">Kelola undangan, tamu, RSVP, dan pembayaran.</p>
        </div>
        <Link href="/dashboard/buat" className="btn-primary">+ Buat Undangan</Link>
      </div>

      {invitations.length === 0 ? (
        <div className="card mt-8 text-center">
          <p className="font-medium">Belum ada undangan</p>
          <p className="mt-1 text-sm text-stone-600">Buat undangan pertama Anda sekarang.</p>
          <Link href="/dashboard/buat" className="btn-primary mt-4">Buat Undangan</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {invitations.map((inv) => {
            const n = inv.data?.names ?? {};
            const title =
              inv.event_type === "wedding" && (n.groom || n.bride)
                ? `${n.groom || "..."} & ${n.bride || "..."}`
                : "Undangan tanpa judul";
            return (
              <Link key={inv.id} href={`/dashboard/undangan/${inv.id}`} className="card block transition hover:border-brand">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold">{title}</p>
                  <InvitationStatus status={inv.status} expiresAt={inv.expires_at} />
                </div>
                <p className="mt-1 text-sm text-stone-600">
                  {EVENT_LABEL[inv.event_type]} · Paket {inv.packages?.name}
                </p>
                {inv.status === "draft" && (
                  <p className="mt-3 text-xs text-stone-500">
                    Draft yang belum dibayar akan dihapus otomatis 7 hari setelah dibuat.
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
