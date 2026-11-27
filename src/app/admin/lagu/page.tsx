import { createClient } from "@/lib/supabase/server";
import type { Song } from "@/lib/types";
import { SongsManager } from "./songs-manager";

export default async function AdminSongsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("songs").select("*").order("sort").order("created_at", { ascending: false });
  return (
    <div>
      <h1 className="font-serif text-2xl">Library Lagu</h1>
      <p className="text-sm text-stone-600">
        Unggah MP3 (maks 10 MB, disarankan 128 kbps). Gunakan lagu bebas royalti atau yang sudah berlisensi.
      </p>
      <SongsManager songs={(data ?? []) as Song[]} />
    </div>
  );
}
