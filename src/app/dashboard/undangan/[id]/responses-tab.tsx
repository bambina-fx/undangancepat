"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useDialog } from "@/components/dialog";
import { createClient } from "@/lib/supabase/client";
import { formatDateTimeId } from "@/lib/utils";
import type { ManagerProps } from "./manager";

export function RsvpTab({ rsvps }: ManagerProps) {
  const yes = rsvps.filter((r) => r.attending);
  const pax = yes.reduce((s, r) => s + r.pax, 0);

  function exportCsv() {
    const rows = [["Nama", "Kehadiran", "Jumlah", "Waktu"], ...rsvps.map((r) => [r.guest_name, r.attending ? "Hadir" : "Tidak hadir", String(r.pax), formatDateTimeId(r.created_at)])];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "rsvp.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Konfirmasi hadir" value={yes.length} />
        <Stat label="Total orang" value={pax} />
        <Stat label="Tidak hadir" value={rsvps.length - yes.length} />
      </div>
      <div className="mt-6 flex items-center justify-between">
        <h2 className="font-semibold">Daftar RSVP</h2>
        {rsvps.length > 0 && (
          <button onClick={exportCsv} className="btn-outline">Ekspor Excel (CSV)</button>
        )}
      </div>
      {rsvps.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">Belum ada RSVP.</p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left text-stone-500">
              <tr>
                <th className="px-4 py-2 font-medium">Nama</th>
                <th className="px-4 py-2 font-medium">Kehadiran</th>
                <th className="px-4 py-2 font-medium">Jumlah</th>
                <th className="px-4 py-2 font-medium">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rsvps.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2">{r.guest_name}</td>
                  <td className="px-4 py-2">{r.attending ? "Hadir" : "Tidak hadir"}</td>
                  <td className="px-4 py-2">{r.pax}</td>
                  <td className="px-4 py-2 text-stone-500">{formatDateTimeId(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card text-center">
      <p className="font-serif text-3xl">{value}</p>
      <p className="text-xs text-stone-500">{label}</p>
    </div>
  );
}

export function WishesTab({ wishes, invitation }: ManagerProps) {
  const router = useRouter();
  const dialog = useDialog();
  const supabase = useMemo(() => createClient(), []);
  const lastSeenKey = `wishes-seen-${invitation.id}`;
  // Ucapan setelah kunjungan terakhir ditandai "Baru"
  const [lastSeen] = useState(() => Number(safeGet(lastSeenKey) ?? 0));
  useEffect(() => {
    safeSet(lastSeenKey, String(Date.now()));
  }, [lastSeenKey]);

  async function setHidden(id: string, hidden: boolean) {
    await supabase.from("wishes").update({ is_hidden: hidden }).eq("id", id);
    router.refresh();
  }
  async function remove(id: string) {
    if (!(await dialog.confirm({ title: "Hapus ucapan?", message: "Ucapan akan dihapus permanen dan tidak bisa dikembalikan.", confirmText: "Hapus permanen", danger: true }))) return;
    await supabase.from("wishes").delete().eq("id", id);
    router.refresh();
  }

  if (wishes.length === 0) return <p className="text-sm text-stone-500">Belum ada ucapan.</p>;

  return (
    <div className="space-y-3">
      <p className="text-sm text-stone-500">
        <b>Sembunyikan</b>: hilang dari undangan, bisa ditampilkan lagi. <b>Hapus</b>: permanen.
      </p>
      {wishes.map((w) => (
        <div key={w.id} className={`card ${w.is_hidden ? "opacity-60" : ""}`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-medium">
                {w.guest_name}
                {new Date(w.created_at).getTime() > lastSeen && (
                  <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-xs text-brand">Baru</span>
                )}
                {w.is_hidden && <span className="ml-2 text-xs text-stone-500">(disembunyikan)</span>}
              </p>
              <p className="text-xs text-stone-500">{formatDateTimeId(w.created_at)}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setHidden(w.id, !w.is_hidden)} className="btn-outline px-3 py-1.5 text-xs">
                {w.is_hidden ? "Tampilkan" : "Sembunyikan"}
              </button>
              <button onClick={() => remove(w.id)} className="btn-danger px-3 py-1.5 text-xs">
                Hapus
              </button>
            </div>
          </div>
          <p className="mt-2 whitespace-pre-line text-sm">{w.message}</p>
        </div>
      ))}
    </div>
  );
}

function safeGet(k: string) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function safeSet(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {}
}
