"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { OrderStatusBadge } from "@/components/status-badge";
import { NAME_FIELDS, ORDER_KIND_LABEL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Order } from "@/lib/types";
import { formatDateTimeId, friendlyError, rupiah, waLink } from "@/lib/utils";
import type { ManagerProps } from "./manager";

export function PaymentTab({ invitation, pkg, orders, settings }: ManagerProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const names = invitation.data.names ?? {};
  const fields = NAME_FIELDS[invitation.event_type];
  const missingNames = fields.filter((f) => !f.key.endsWith("parents") && !names[f.key]);

  async function createOrder(kind: Order["kind"]) {
    setBusy(true);
    setError("");
    const { error } = await supabase.rpc("create_order", { p_invitation: invitation.id, p_kind: kind });
    setBusy(false);
    setConfirming(false);
    if (error) return setError(friendlyError(error.message));
    router.refresh();
  }

  const isDraft = invitation.status === "draft";
  const hasOpenActivation = orders.some(
    (o) => o.kind === "activation" && (o.status === "waiting_payment" || o.status === "waiting_verification"),
  );

  return (
    <div className="space-y-6">
      {isDraft && !hasOpenActivation && (
        <section className="card">
          <h2 className="font-semibold">Aktivasi undangan</h2>
          <p className="mt-1 text-sm text-stone-600">
            Paket {pkg.name} · {rupiah(pkg.price)} · aktif {pkg.active_days} hari sejak pembayaran dikonfirmasi.
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-stone-600">
            <li>Nominal transfer ditambah kode unik 3 digit agar mudah dicocokkan.</li>
            <li>Order batal otomatis jika belum dibayar dalam 24 jam.</li>
            <li>Setelah aktif, nama akan dikunci dan foto bisa diunggah.</li>
          </ul>
          {!invitation.lock_consent_at ? (
            <p className="mt-4 text-sm text-amber-700">Isi dan setujui ketentuan nama di tab Isi Undangan terlebih dahulu.</p>
          ) : missingNames.length > 0 ? (
            <p className="mt-4 text-sm text-amber-700">
              Lengkapi dulu: {missingNames.map((f) => f.label).join(", ")}.
            </p>
          ) : (
            <button onClick={() => setConfirming(true)} className="btn-primary mt-4">
              Bayar via WhatsApp
            </button>
          )}
        </section>
      )}

      {!isDraft && (
        <section className="card">
          <h2 className="font-semibold">Revisi & perpanjangan</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {invitation.names_locked && (
              <button disabled={busy} onClick={() => createOrder("name_revision")} className="btn-outline">
                Ajukan Revisi Nama ({rupiah(settings.revisionPrice)})
              </button>
            )}
            {settings.extensionPrice !== null && (
              <button disabled={busy} onClick={() => createOrder("extension")} className="btn-outline">
                Perpanjang masa aktif ({rupiah(settings.extensionPrice)})
              </button>
            )}
          </div>
          {invitation.name_edit_credits > 0 && (
            <p className="mt-3 text-sm text-green-700">
              Revisi nama sudah dibayar. Ubah nama di tab Isi Undangan lalu simpan (berlaku sekali simpan).
            </p>
          )}
        </section>
      )}

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <section>
        <h2 className="mb-3 font-semibold">Riwayat order</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-stone-500">Belum ada order.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <OrderCard key={o.id} order={o} pkgName={pkg.name} settings={settings} />
            ))}
          </div>
        )}
      </section>

      {confirming && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <h3 className="font-serif text-xl">Apakah nama ini sudah benar?</h3>
            <p className="mt-1 text-sm text-stone-600">
              Setelah undangan aktif, nama dikunci. Perubahan dikenakan biaya {rupiah(settings.revisionPrice)} per revisi.
            </p>
            <dl className="mt-4 space-y-2 rounded-lg bg-stone-50 p-4 text-sm">
              {fields.map((f) => (
                <div key={f.key}>
                  <dt className="text-stone-500">{f.label}</dt>
                  <dd className="font-medium">{names[f.key] || "-"}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setConfirming(false)} className="btn-outline flex-1">
                Periksa lagi
              </button>
              <button onClick={() => createOrder("activation")} disabled={busy} className="btn-primary flex-1">
                {busy ? "Membuat order..." : "Ya, benar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderCard({ order, pkgName, settings }: { order: Order; pkgName: string; settings: ManagerProps["settings"] }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const open = order.status === "waiting_payment" || order.status === "waiting_verification";

  const message =
    `Halo Admin, saya ingin ${ORDER_KIND_LABEL[order.kind].toLowerCase()} undangan.\n` +
    `No. Order: ${order.order_no}\n` +
    (order.kind === "activation" ? `Paket: ${pkgName}\n` : "") +
    `Total: ${rupiah(order.amount)}`;

  async function uploadProof(file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setError("Format harus JPG, PNG, atau WebP.");
    if (file.size > 5 * 1024 * 1024) return setError("Ukuran maksimal 5 MB.");
    setUploading(true);
    setError("");
    const ext = file.type.split("/")[1];
    const path = `${order.user_id}/${order.order_no}-${Date.now()}.${ext}`;
    const up = await supabase.storage.from("proofs").upload(path, file, { contentType: file.type });
    if (up.error) {
      setUploading(false);
      return setError("Gagal mengunggah bukti.");
    }
    const { error } = await supabase.from("orders").update({ proof_path: path }).eq("id", order.id);
    setUploading(false);
    if (error) return setError(friendlyError(error.message));
    router.refresh();
  }

  return (
    <div className="card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-sm font-semibold">{order.order_no}</p>
          <p className="text-sm text-stone-600">
            {ORDER_KIND_LABEL[order.kind]} · {formatDateTimeId(order.created_at)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <p className="mt-3 text-sm text-stone-600">Total transfer</p>
      <p className="font-serif text-2xl">{rupiah(order.amount)}</p>
      {open && (
        <p className="text-xs text-stone-500">
          Transfer tepat sampai 3 digit terakhir. Batas bayar: {formatDateTimeId(order.expires_at)} WIB
        </p>
      )}

      {order.admin_note && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">Catatan admin: {order.admin_note}</p>
      )}

      {open && (
        <>
          <div className="mt-4 space-y-2">
            {settings.bankAccounts.map((b) => (
              <div key={b.number} className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-sm">
                <div>
                  <p className="font-medium">
                    {b.bank} · {b.number}
                  </p>
                  <p className="text-stone-500">a.n. {b.holder}</p>
                </div>
                <button onClick={() => navigator.clipboard.writeText(b.number)} className="text-brand">
                  Salin
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={waLink(settings.adminWhatsapp, message)} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Kirim ke WhatsApp Admin
            </a>
            <label className="btn-outline cursor-pointer">
              {uploading ? "Mengunggah..." : order.proof_path ? "Ganti bukti transfer" : "Upload bukti transfer"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploading}
                onChange={(e) => e.target.files?.[0] && uploadProof(e.target.files[0])}
              />
            </label>
          </div>
          {order.proof_path && <p className="mt-2 text-sm text-green-700">Bukti transfer terkirim, menunggu verifikasi admin.</p>}
        </>
      )}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
