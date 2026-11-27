"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useDialog } from "@/components/dialog";
import { SONG_CATEGORIES, TIER_NAME } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Song } from "@/lib/types";
import { friendlyError, storageUrl } from "@/lib/utils";

function readDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const a = new Audio();
    a.preload = "metadata";
    a.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(a.duration) ? Math.round(a.duration) : null);
    };
    a.onerror = () => resolve(null);
    a.src = url;
  });
}

function mmss(sec: number | null) {
  if (!sec) return "-";
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

export function SongsManager({ songs }: { songs: Song[] }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const dialog = useDialog();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [category, setCategory] = useState<string>(SONG_CATEGORIES[0]);
  const [minTier, setMinTier] = useState(2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return setError("Pilih file MP3.");
    if (file.type !== "audio/mpeg") return setError("File harus MP3.");
    if (file.size > 10 * 1024 * 1024) return setError("Ukuran maksimal 10 MB.");
    setBusy(true);
    setError("");
    const duration = await readDuration(file);
    const path = `${crypto.randomUUID()}.mp3`;
    const up = await supabase.storage.from("songs").upload(path, file, { contentType: "audio/mpeg" });
    if (up.error) {
      setBusy(false);
      return setError("Gagal mengunggah: " + up.error.message);
    }
    const { error } = await supabase.from("songs").insert({
      title: title.trim(),
      artist: artist.trim(),
      category,
      min_tier: minTier,
      duration_sec: duration,
      file_path: path,
    });
    setBusy(false);
    if (error) {
      await supabase.storage.from("songs").remove([path]);
      return setError(friendlyError(error.message));
    }
    setFile(null);
    setTitle("");
    setArtist("");
    (e.target as HTMLFormElement).reset();
    router.refresh();
  }

  async function update(id: string, patch: Partial<Song>) {
    const { error } = await supabase.from("songs").update(patch).eq("id", id);
    if (error) setError(friendlyError(error.message));
    router.refresh();
  }

  async function remove(s: Song) {
    if (!(await dialog.confirm({ title: `Hapus lagu "${s.title}"?`, message: "Lagu dihapus permanen. Undangan yang memakai lagu ini akan menjadi tanpa musik.", confirmText: "Hapus", danger: true }))) return;
    await supabase.from("songs").delete().eq("id", s.id);
    await supabase.storage.from("songs").remove([s.file_path]);
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-6">
      <form onSubmit={upload} className="card grid gap-3 sm:grid-cols-6">
        <div className="sm:col-span-2">
          <label className="label">Judul</label>
          <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Artis</label>
          <input className="input" value={artist} onChange={(e) => setArtist(e.target.value)} />
        </div>
        <div>
          <label className="label">Kategori</label>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {SONG_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Paket minimum</label>
          <select className="input" value={minTier} onChange={(e) => setMinTier(Number(e.target.value))}>
            {[2, 3, 4].map((t) => (
              <option key={t} value={t}>{TIER_NAME[t]}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-4">
          <label className="label">File MP3</label>
          <input type="file" accept="audio/mpeg" className="input" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </div>
        <div className="flex items-end sm:col-span-2">
          <button disabled={busy} className="btn-primary w-full">{busy ? "Mengunggah..." : "Tambah lagu"}</button>
        </div>
        {error && <p className="text-sm text-red-700 sm:col-span-6">{error}</p>}
      </form>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-stone-500">
            <tr>
              <th className="px-4 py-2 font-medium">Lagu</th>
              <th className="px-4 py-2 font-medium">Kategori</th>
              <th className="px-4 py-2 font-medium">Paket min.</th>
              <th className="px-4 py-2 font-medium">Durasi</th>
              <th className="px-4 py-2 font-medium">Urutan</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {songs.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-stone-500">Belum ada lagu.</td>
              </tr>
            )}
            {songs.map((s) => (
              <tr key={s.id} className={s.is_active ? "" : "opacity-50"}>
                <td className="px-4 py-2">
                  <p className="font-medium">{s.title}</p>
                  <p className="text-xs text-stone-500">{s.artist}</p>
                  <audio controls preload="none" src={storageUrl("songs", s.file_path)} className="mt-1 h-8 w-48" />
                </td>
                <td className="px-4 py-2">
                  <select className="input py-1.5" value={s.category} onChange={(e) => update(s.id, { category: e.target.value })}>
                    {SONG_CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-2">
                  <select className="input py-1.5" value={s.min_tier} onChange={(e) => update(s.id, { min_tier: Number(e.target.value) })}>
                    {[2, 3, 4].map((t) => (
                      <option key={t} value={t}>{TIER_NAME[t]}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-2">{mmss(s.duration_sec)}</td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    className="input w-20 py-1.5"
                    defaultValue={s.sort}
                    onBlur={(e) => Number(e.target.value) !== s.sort && update(s.id, { sort: Number(e.target.value) })}
                  />
                </td>
                <td className="space-y-1 px-4 py-2">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={s.is_active} onChange={(e) => update(s.id, { is_active: e.target.checked })} /> Aktif
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={s.is_popular} onChange={(e) => update(s.id, { is_popular: e.target.checked })} /> Populer
                  </label>
                </td>
                <td className="px-4 py-2">
                  <button onClick={() => remove(s)} className="text-red-600">Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
