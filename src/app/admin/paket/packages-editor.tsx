"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Package } from "@/lib/types";
import { friendlyError } from "@/lib/utils";

function toNullable(v: string) {
  return v.trim() === "" ? null : Number(v);
}

export function PackagesEditor({ packages }: { packages: Package[] }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState(packages);
  const [msg, setMsg] = useState("");

  function set(code: string, patch: Partial<Package>) {
    setRows((r) => r.map((p) => (p.code === code ? { ...p, ...patch } : p)));
  }

  async function save(p: Package) {
    setMsg("");
    const { error } = await supabase
      .from("packages")
      .update({
        price: p.price,
        active_days: p.active_days,
        max_photos: p.max_photos,
        song_change_limit: p.song_change_limit,
      })
      .eq("code", p.code);
    setMsg(error ? friendlyError(error.message) : `Paket ${p.name} tersimpan.`);
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-4">
      {msg && <p className="text-sm text-stone-700">{msg}</p>}
      {rows.map((p) => (
        <div key={p.code} className="card grid items-end gap-3 sm:grid-cols-6">
          <p className="font-semibold sm:col-span-1">{p.name}</p>
          <div>
            <label className="label">Harga (Rp)</label>
            <input type="number" className="input" value={p.price} onChange={(e) => set(p.code, { price: Number(e.target.value) })} />
          </div>
          <div>
            <label className="label">Masa aktif (hari)</label>
            <input type="number" className="input" value={p.active_days} onChange={(e) => set(p.code, { active_days: Number(e.target.value) })} />
          </div>
          <div>
            <label className="label">Maks foto</label>
            <input
              className="input"
              placeholder="kosong = tanpa batas"
              value={p.max_photos ?? ""}
              onChange={(e) => set(p.code, { max_photos: toNullable(e.target.value) })}
            />
          </div>
          <div>
            <label className="label">Ganti lagu</label>
            <input
              className="input"
              placeholder="kosong = bebas"
              value={p.song_change_limit ?? ""}
              onChange={(e) => set(p.code, { song_change_limit: toNullable(e.target.value) })}
            />
          </div>
          <button onClick={() => save(p)} className="btn-primary">Simpan</button>
        </div>
      ))}
      <p className="text-xs text-stone-500">Maks foto 0 = teks saja. Ganti lagu 0 = paket tanpa musik.</p>
    </div>
  );
}
