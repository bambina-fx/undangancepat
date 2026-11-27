"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Bank = { bank: string; number: string; holder: string };
type Values = {
  admin_whatsapp: string;
  bank_accounts: Bank[];
  revision_price: number;
  extension_price: number | null;
  extension_days: number;
};

export function SettingsForm({ initial }: { initial: Values }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [v, setV] = useState(initial);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  function setBank(i: number, patch: Partial<Bank>) {
    setV({ ...v, bank_accounts: v.bank_accounts.map((b, idx) => (idx === i ? { ...b, ...patch } : b)) });
  }

  async function save() {
    setSaving(true);
    setMsg("");
    const rows = [
      { key: "admin_whatsapp", value: v.admin_whatsapp.replace(/\D/g, "").replace(/^0/, "62") },
      { key: "bank_accounts", value: v.bank_accounts.filter((b) => b.bank && b.number) },
      { key: "revision_price", value: v.revision_price },
      { key: "extension_price", value: v.extension_price },
      { key: "extension_days", value: v.extension_days },
    ];
    const { error } = await supabase.from("settings").upsert(rows);
    setSaving(false);
    setMsg(error ? "Gagal menyimpan: " + error.message : "Pengaturan tersimpan.");
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-6">
      <section className="card space-y-3">
        <h2 className="font-semibold">WhatsApp admin</h2>
        <input
          className="input"
          placeholder="6281234567890"
          value={v.admin_whatsapp}
          onChange={(e) => setV({ ...v, admin_whatsapp: e.target.value })}
        />
        <p className="text-xs text-stone-500">Nomor tujuan tombol &quot;Bayar via WhatsApp&quot;. Format 62xxx.</p>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Rekening tujuan transfer</h2>
        {v.bank_accounts.map((b, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1.5fr_1.5fr_auto]">
            <input className="input" placeholder="Bank" value={b.bank} onChange={(e) => setBank(i, { bank: e.target.value })} />
            <input className="input" placeholder="No. rekening" value={b.number} onChange={(e) => setBank(i, { number: e.target.value })} />
            <input className="input" placeholder="Atas nama" value={b.holder} onChange={(e) => setBank(i, { holder: e.target.value })} />
            <button
              onClick={() => setV({ ...v, bank_accounts: v.bank_accounts.filter((_, idx) => idx !== i) })}
              className="btn-danger"
            >
              Hapus
            </button>
          </div>
        ))}
        <button
          onClick={() => setV({ ...v, bank_accounts: [...v.bank_accounts, { bank: "", number: "", holder: "" }] })}
          className="btn-outline"
        >
          + Tambah rekening
        </button>
      </section>

      <section className="card grid gap-3 sm:grid-cols-3">
        <div>
          <label className="label">Biaya revisi nama (Rp)</label>
          <input type="number" className="input" value={v.revision_price} onChange={(e) => setV({ ...v, revision_price: Number(e.target.value) })} />
        </div>
        <div>
          <label className="label">Harga perpanjangan (Rp)</label>
          <input
            type="number"
            className="input"
            placeholder="kosong = belum tersedia"
            value={v.extension_price ?? ""}
            onChange={(e) => setV({ ...v, extension_price: e.target.value === "" ? null : Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="label">Perpanjangan (hari)</label>
          <input type="number" className="input" value={v.extension_days} onChange={(e) => setV({ ...v, extension_days: Number(e.target.value) })} />
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? "Menyimpan..." : "Simpan pengaturan"}
        </button>
        {msg && <p className="text-sm text-stone-700">{msg}</p>}
      </div>
    </div>
  );
}
