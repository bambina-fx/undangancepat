"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useDialog } from "@/components/dialog";
import { createClient } from "@/lib/supabase/client";
import { friendlyError, storageUrl } from "@/lib/utils";
import type { ManagerProps } from "./manager";

/** Kecilkan foto di browser (maks 1600px, WebP) agar undangan cepat dibuka. */
async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("compress"))), "image/webp", 0.82),
  );
}

export function PhotosTab({ invitation, pkg, photos }: ManagerProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const dialog = useDialog();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const limit = pkg.max_photos;
  const full = limit !== null && photos.length >= limit;

  if (invitation.status !== "active") {
    return (
      <div className="card text-center">
        <p className="font-medium">Foto bisa diunggah setelah pembayaran dikonfirmasi.</p>
        <p className="mt-1 text-sm text-stone-600">Sementara itu, preview undangan menampilkan foto contoh.</p>
      </div>
    );
  }

  async function upload(files: FileList) {
    setBusy(true);
    setError("");
    let count = photos.length;
    for (const file of Array.from(files)) {
      if (limit !== null && count >= limit) {
        setError(`Batas paket ${pkg.name}: maksimal ${limit} foto.`);
        break;
      }
      if (!file.type.startsWith("image/")) continue;
      try {
        const blob = await compress(file);
        const path = `${invitation.id}/${crypto.randomUUID()}.webp`;
        const up = await supabase.storage.from("photos").upload(path, blob, { contentType: "image/webp" });
        if (up.error) throw new Error(up.error.message);
        const { error } = await supabase
          .from("invitation_photos")
          .insert({ invitation_id: invitation.id, file_path: path, sort: count });
        if (error) {
          await supabase.storage.from("photos").remove([path]);
          throw new Error(error.message);
        }
        count++;
      } catch (e) {
        setError(friendlyError((e as Error).message));
        break;
      }
    }
    setBusy(false);
    router.refresh();
  }

  async function remove(id: string, path: string) {
    if (!(await dialog.confirm({ title: "Hapus foto ini?", confirmText: "Hapus", danger: true }))) return;
    await supabase.from("invitation_photos").delete().eq("id", id);
    await supabase.storage.from("photos").remove([path]);
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-600">
          {photos.length} {limit !== null ? `/ ${limit}` : ""} foto. Foto pertama menjadi foto sampul.
        </p>
        <label className={`btn-primary cursor-pointer ${full || busy ? "pointer-events-none opacity-50" : ""}`}>
          {busy ? "Mengunggah..." : "+ Tambah foto"}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={full || busy}
            onChange={(e) => e.target.files && upload(e.target.files)}
          />
        </label>
      </div>
      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((p) => (
          <div key={p.id} className="group relative aspect-square overflow-hidden rounded-lg bg-stone-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={storageUrl("photos", p.file_path)} alt="" className="h-full w-full object-cover" />
            <button
              onClick={() => remove(p.id, p.file_path)}
              className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-xs text-red-700"
            >
              Hapus
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
