import Link from "next/link";
import { notFound } from "next/navigation";
import { InvitationStatus } from "@/components/status-badge";
import { EVENT_LABEL } from "@/lib/constants";
import { getCurrentUser } from "@/lib/data";
import type { Invitation, Order, Package, Rsvp, Song, Template, Wish } from "@/lib/types";
import { Manager } from "./manager";

export default async function UndanganPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await getCurrentUser();

  const { data: inv } = await supabase.from("invitations").select("*").eq("id", id).maybeSingle();
  if (!inv || inv.owner_id !== user!.id) notFound();
  const invitation = inv as Invitation;

  const [pkgs, templates, songs, orders, wishes, rsvps, photos, settings] = await Promise.all([
    supabase.from("packages").select("*").order("sort"),
    supabase.from("templates").select("*").eq("is_active", true).eq("event_type", invitation.event_type).order("sort"),
    supabase.from("songs").select("*").eq("is_active", true).order("is_popular", { ascending: false }).order("sort"),
    supabase.from("orders").select("*").eq("invitation_id", id).order("created_at", { ascending: false }),
    supabase.from("wishes").select("*").eq("invitation_id", id).order("created_at", { ascending: false }),
    supabase.from("rsvps").select("*").eq("invitation_id", id).order("created_at", { ascending: false }),
    supabase.from("invitation_photos").select("*").eq("invitation_id", id).order("sort"),
    supabase.from("settings").select("*").in("key", ["admin_whatsapp", "bank_accounts", "revision_price", "extension_price"]),
  ]);

  const settingMap = Object.fromEntries((settings.data ?? []).map((s) => [s.key, s.value]));
  const packages = (pkgs.data ?? []) as Package[];
  const pkg = packages.find((p) => p.code === invitation.package_code)!;

  return (
    <div>
      <Link href="/dashboard" className="text-sm text-stone-500 hover:text-ink">← Undangan Saya</Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl">Kelola Undangan</h1>
          <p className="text-sm text-stone-600">
            {EVENT_LABEL[invitation.event_type]} · Paket {pkg?.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <InvitationStatus status={invitation.status} expiresAt={invitation.expires_at} />
          <Link href={`/u/${invitation.slug}`} target="_blank" className="btn-outline">
            {invitation.status === "draft" ? "Preview" : "Lihat undangan"}
          </Link>
        </div>
      </div>

      <Manager
        invitation={invitation}
        pkg={pkg}
        packages={packages}
        templates={(templates.data ?? []) as Template[]}
        songs={(songs.data ?? []) as Song[]}
        orders={(orders.data ?? []) as Order[]}
        wishes={(wishes.data ?? []) as Wish[]}
        rsvps={(rsvps.data ?? []) as Rsvp[]}
        photos={(photos.data ?? []) as { id: string; file_path: string }[]}
        settings={{
          adminWhatsapp: (settingMap.admin_whatsapp as string) ?? "",
          bankAccounts: (settingMap.bank_accounts as { bank: string; number: string; holder: string }[]) ?? [],
          revisionPrice: (settingMap.revision_price as number) ?? 5000,
          extensionPrice: (settingMap.extension_price as number | null) ?? null,
        }}
      />
    </div>
  );
}
