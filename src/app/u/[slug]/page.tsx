import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Invitation, Package, Song, Wish } from "@/lib/types";
import { storageUrl } from "@/lib/utils";
import { InvitationView } from "./view";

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
      : `Undangan ${n.celebrant ?? n.title ?? ""}`;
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

  const [song, photos, wishes] = await Promise.all([
    inv.song_id ? supabase.from("songs").select("*").eq("id", inv.song_id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("invitation_photos").select("file_path").eq("invitation_id", inv.id).order("sort"),
    inv.packages.features.wishes
      ? supabase
          .from("wishes")
          .select("id, guest_name, message, created_at, is_hidden")
          .eq("invitation_id", inv.id)
          .eq("is_hidden", false)
          .order("created_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <InvitationView
      invitation={inv}
      pkg={inv.packages}
      themeSlug={inv.templates?.slug ?? "klasik"}
      guestName={to?.slice(0, 80) ?? ""}
      songUrl={(song.data as Song | null)?.file_path ? storageUrl("songs", (song.data as Song).file_path) : null}
      photos={(photos.data ?? []).map((p) => storageUrl("photos", p.file_path))}
      wishes={(wishes.data ?? []) as Wish[]}
      preview={inv.status === "draft"}
    />
  );
}
