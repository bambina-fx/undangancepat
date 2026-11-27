import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationView } from "@/components/invitation/view";
import { createClient } from "@/lib/supabase/server";
import { getTemplate } from "@/lib/templates/registry";
import type { Invitation, Package, Song, Wish } from "@/lib/types";
import { storageUrl } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ to?: string }> };

async function load(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("invitations")
    .select("*, packages(*), templates(slug)")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return null;
  return { supabase, inv: data as Invitation & { packages: Package; templates: { slug: string } | null } };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const res = await load(slug);
  const robots = { index: false, follow: false };
  if (!res) return { title: "Undangan", robots };
  const n = res.inv.data.names ?? {};
  const title =
    res.inv.event_type === "wedding"
      ? `Undangan Pernikahan ${n.groom ?? ""} & ${n.bride ?? ""}`
      : res.inv.event_type === "birthday"
        ? `Undangan Ulang Tahun ${n.celebrant ?? ""}`
        : `Undangan ${n.title ?? ""}`;
  return {
    title,
    description: "Kami mengundang Anda untuk hadir. Buka undangan untuk info lengkap acara.",
    robots,
    openGraph: { title, description: "Buka undangan untuk info lengkap acara.", type: "website" },
  };
}

export default async function InvitationPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { to } = await searchParams;
  const res = await load(slug);
  if (!res) notFound();
  const { supabase, inv } = res;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwner = user?.id === inv.owner_id;
  const expired = inv.status === "active" && inv.expires_at && new Date(inv.expires_at) < new Date();

  if (inv.status === "disabled" || (expired && !isOwner)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream p-6 text-center">
        <div>
          <p className="font-serif text-3xl">Acara telah selesai</p>
          <p className="mt-2 text-stone-600">Terima kasih atas doa dan kehadiran Anda.</p>
        </div>
      </main>
    );
  }

  const f = inv.packages.features;
  const [song, photos, wishes] = await Promise.all([
    inv.song_id ? supabase.from("songs").select("*").eq("id", inv.song_id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("invitation_photos").select("file_path").eq("invitation_id", inv.id).order("sort"),
    f.wishes
      ? supabase
          .from("wishes")
          .select("id, invitation_id, guest_name, message, created_at, is_hidden")
          .eq("invitation_id", inv.id)
          .eq("is_hidden", false)
          .order("created_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),
  ]);
  const songRow = song.data as Song | null;

  return (
    <InvitationView
      template={getTemplate(inv.templates?.slug)}
      eventType={inv.event_type}
      data={inv.data}
      features={{ rsvp: !!f.rsvp, wishes: !!f.wishes, watermark: !!f.watermark }}
      allowPhotos={inv.packages.max_photos !== 0}
      photos={(photos.data ?? []).map((p) => storageUrl("photos", p.file_path))}
      songUrl={songRow?.file_path ? storageUrl("songs", songRow.file_path) : null}
      guestName={to?.slice(0, 80) ?? ""}
      wishes={(wishes.data ?? []) as Wish[]}
      invitationId={inv.id}
      mode={inv.status === "draft" ? "preview" : "live"}
    />
  );
}
