"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

function normalizeWa(wa: string) {
  const d = wa.replace(/\D/g, "");
  return d.startsWith("0") ? "62" + d.slice(1) : d;
}

export function ProfileForm({ initialName, initialWhatsapp, userId }: { initialName: string; initialWhatsapp: string; userId: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [name, setName] = useState(initialName);
  const [wa, setWa] = useState(initialWhatsapp);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const fullName = name.trim();
    const whatsapp = normalizeWa(wa);
    if (fullName.length < 2) return setMsg({ ok: false, text: "Nama minimal 2 karakter." });
    if (!/^628[0-9]{7,12}$/.test(whatsapp)) return setMsg({ ok: false, text: "Nomor WhatsApp tidak valid (contoh: 081234567890)." });
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ full_name: fullName, whatsapp }).eq("id", userId);
    setBusy(false);
    if (error) return setMsg({ ok: false, text: "Gagal menyimpan. Coba lagi." });
    setWa(whatsapp);
    setMsg({ ok: true, text: "Profil tersimpan." });
    router.refresh();
  }

  return (
    <form onSubmit={save} className="card mt-6 space-y-4">
      <h2 className="font-semibold">Data diri</h2>
      <div>
        <label className="label" htmlFor="full_name">Nama lengkap</label>
        <input id="full_name" className="input" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="whatsapp">No. WhatsApp</label>
        <input id="whatsapp" className="input" inputMode="tel" maxLength={20} value={wa} onChange={(e) => setWa(e.target.value)} placeholder="081234567890" autoComplete="tel" />
        <p className="mt-1 text-xs text-stone-500">Dipakai admin untuk menghubungi Anda soal pembayaran.</p>
      </div>
      {msg && <p className={`rounded-lg px-3 py-2 text-sm ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
      <button disabled={busy} className="btn-primary w-full sm:w-auto">{busy ? "Menyimpan..." : "Simpan profil"}</button>
    </form>
  );
}

export function PasswordForm() {
  const supabase = useMemo(() => createClient(), []);
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (pw.length < 8 || !/[a-zA-Z]/.test(pw) || !/[0-9]/.test(pw))
      return setMsg({ ok: false, text: "Password minimal 8 karakter, kombinasi huruf dan angka." });
    if (pw !== confirm) return setMsg({ ok: false, text: "Konfirmasi password tidak sama." });
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) {
      const text =
        error.code === "same_password"
          ? "Password baru tidak boleh sama dengan yang lama."
          : error.code === "reauthentication_needed"
            ? "Demi keamanan, silakan keluar lalu masuk lagi sebelum mengganti password."
            : "Gagal mengganti password. Coba lagi.";
      return setMsg({ ok: false, text });
    }
    setPw("");
    setConfirm("");
    setMsg({ ok: true, text: "Password berhasil diganti." });
  }

  return (
    <form onSubmit={save} className="card mt-6 space-y-4">
      <h2 className="font-semibold">Ganti password</h2>
      <div>
        <label className="label" htmlFor="new_password">Password baru</label>
        <input id="new_password" type={show ? "text" : "password"} className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
      </div>
      <div>
        <label className="label" htmlFor="confirm_password">Ulangi password baru</label>
        <input id="confirm_password" type={show ? "text" : "password"} className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
      </div>
      <label className="flex items-center gap-2 text-sm text-stone-600">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Tampilkan password
      </label>
      {msg && <p className={`rounded-lg px-3 py-2 text-sm ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
      <button disabled={busy || !pw} className="btn-primary w-full sm:w-auto">{busy ? "Menyimpan..." : "Ganti password"}</button>
    </form>
  );
}
