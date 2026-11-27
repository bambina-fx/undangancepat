"use client";

import { useRef, useState } from "react";
import { SONG_CATEGORIES, TIER_NAME } from "@/lib/constants";
import { storageUrl } from "@/lib/utils";
import type { ManagerProps } from "./manager";

export function SongPicker({
  songs,
  tier,
  enabled,
  value,
  onChange,
  changesLeft,
  locked,
}: {
  songs: ManagerProps["songs"];
  tier: number;
  enabled: boolean;
  value: string;
  onChange: (id: string) => void;
  changesLeft: number | null;
  locked: boolean;
}) {
  const [category, setCategory] = useState<string>("Semua");
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  function toggle(id: string, path: string) {
    if (playing === id) {
      audio.current?.pause();
      setPlaying(null);
      return;
    }
    audio.current?.pause();
    audio.current = new Audio(storageUrl("songs", path));
    audio.current.play().catch(() => setPlaying(null));
    audio.current.onended = () => setPlaying(null);
    setPlaying(id);
  }

  if (!enabled) {
    return (
      <section className="card">
        <h2 className="font-semibold">Musik</h2>
        <p className="mt-2 text-sm text-stone-500">Musik tersedia mulai paket Standar.</p>
      </section>
    );
  }

  const list = songs.filter(
    (s) =>
      (category === "Semua" || s.category === category) &&
      (s.title + " " + s.artist).toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Musik</h2>
        {changesLeft !== null && <span className="text-sm text-stone-500">Sisa ganti lagu: {changesLeft}x</span>}
      </div>
      {locked && <p className="mt-2 text-sm text-amber-700">Kuota ganti lagu sudah habis untuk paket ini.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {["Semua", ...SONG_CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-3 py-1 text-sm ${category === c ? "bg-brand text-white" : "bg-stone-100 text-stone-700"}`}
          >
            {c}
          </button>
        ))}
      </div>
      <input className="input mt-3" placeholder="Cari judul lagu..." value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul className="mt-3 max-h-80 divide-y divide-stone-100 overflow-y-auto">
        <li className="flex items-center gap-3 py-2">
          <input type="radio" checked={value === ""} disabled={locked} onChange={() => onChange("")} />
          <span className="text-sm text-stone-500">Tanpa musik</span>
        </li>
        {list.map((s) => {
          const tierLocked = s.min_tier > tier;
          return (
            <li key={s.id} className={`flex items-center gap-3 py-2 ${tierLocked ? "opacity-50" : ""}`}>
              <input type="radio" checked={value === s.id} disabled={tierLocked || locked} onChange={() => onChange(s.id)} />
              <button onClick={() => toggle(s.id, s.file_path)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs" aria-label="Putar contoh">
                {playing === s.id ? "❚❚" : "▶"}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {s.title} {s.is_popular && <span className="ml-1 text-xs text-brand">★ Populer</span>}
                </p>
                <p className="truncate text-xs text-stone-500">
                  {s.artist} · {s.category}
                  {tierLocked && ` · Mulai ${TIER_NAME[s.min_tier]}`}
                </p>
              </div>
            </li>
          );
        })}
        {list.length === 0 && <li className="py-4 text-center text-sm text-stone-500">Lagu tidak ditemukan.</li>}
      </ul>
    </section>
  );
}
