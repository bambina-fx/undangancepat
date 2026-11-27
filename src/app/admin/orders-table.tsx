"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { OrderStatusBadge } from "@/components/status-badge";
import { useDialog } from "@/components/dialog";
import { ORDER_KIND_LABEL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { InvitationData, Order } from "@/lib/types";
import { formatDateTimeId, friendlyError, rupiah, waLink } from "@/lib/utils";

export type AdminOrder = Order & {
  profiles: { full_name: string; whatsapp: string } | null;
  invitations: { slug: string; package_code: string; data: InvitationData; event_type: string } | null;
};

const FILTERS = [
  { key: "open", label: "Perlu diproses" },
  { key: "paid", label: "Lunas" },
  { key: "cancelled", label: "Dibatalkan" },
  { key: "all", label: "Semua" },
];

export function OrdersTable({ orders }: { orders: AdminOrder[] }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const dialog = useDialog();
  const [filter, setFilter] = useState("open");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const list = orders.filter((o) => {
    if (filter === "open" && !["waiting_payment", "waiting_verification"].includes(o.status)) return false;
    if (filter === "paid" && o.status !== "paid") return false;
    if (filter === "cancelled" && o.status !== "cancelled") return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      o.order_no.toLowerCase().includes(q) ||
      String(o.amount).includes(q.replace(/\D/g, "") || "x") ||
      (o.profiles?.full_name ?? "").toLowerCase().includes(q)
    );
  });

  async function confirmOrder(o: AdminOrder) {
    const ok = await dialog.confirm({
      title: "Konfirmasi lunas?",
      message: `Order ${o.order_no} sebesar ${rupiah(o.amount)}.\nPastikan dana sudah masuk di mutasi rekening. Undangan akan langsung aktif.`,
      confirmText: "Ya, lunas",
    });
    if (!ok) return;
    setBusy(o.id);
    setError("");
    const { error } = await supabase.rpc("confirm_order", { p_order: o.id });
    setBusy(null);
    if (error) return setError(friendlyError(error.message));
    router.refresh();
  }

  async function rejectOrder(o: AdminOrder) {
    const note = await dialog.prompt({
      title: "Tolak / minta kirim ulang",
      message: "Alasan ini akan terlihat oleh client.",
      defaultValue: "Bukti transfer tidak sesuai, mohon kirim ulang.",
      confirmText: "Kirim ke client",
      danger: true,
    });
    if (note === null) return;
    setBusy(o.id);
    const { error } = await supabase.rpc("reject_order", { p_order: o.id, p_note: note });
    setBusy(null);
    if (error) return setError(friendlyError(error.message));
    router.refresh();
  }

  async function viewProof(path: string) {
    const { data, error } = await supabase.storage.from("proofs").createSignedUrl(path, 120);
    if (error || !data) return setError("Gagal membuka bukti transfer.");
    window.open(data.signedUrl, "_blank", "noopener");
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-3 py-1.5 text-sm ${filter === f.key ? "bg-ink text-white" : "bg-white text-stone-600"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          className="input max-w-xs"
          placeholder="Cari no. order, nominal, nama"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="mt-4 space-y-3">
        {list.length === 0 && <p className="text-sm text-stone-500">Tidak ada order.</p>}
        {list.map((o) => {
          const n = o.invitations?.data?.names ?? {};
          const open = o.status === "waiting_payment" || o.status === "waiting_verification";
          return (
            <div key={o.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold">{o.order_no}</p>
                  <p className="text-sm text-stone-600">
                    {ORDER_KIND_LABEL[o.kind]} · paket {o.invitations?.package_code} · {formatDateTimeId(o.created_at)}
                  </p>
                  <p className="mt-1 text-sm">
                    {o.profiles?.full_name}{" "}
                    {o.profiles?.whatsapp && (
                      <a href={waLink(o.profiles.whatsapp, `Halo, terkait order ${o.order_no}`)} target="_blank" rel="noopener noreferrer" className="text-brand">
                        ({o.profiles.whatsapp})
                      </a>
                    )}
                  </p>
                  {(n.groom || n.bride) && (
                    <p className="text-sm text-stone-500">
                      {n.groom} & {n.bride} · /u/{o.invitations?.slug}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <OrderStatusBadge status={o.status} />
                  <p className="mt-2 font-serif text-2xl">{rupiah(o.amount)}</p>
                  <p className="text-xs text-stone-500">
                    {rupiah(o.base_amount)} + kode {o.unique_code}
                  </p>
                </div>
              </div>
              {o.admin_note && <p className="mt-2 text-sm text-stone-500">Catatan: {o.admin_note}</p>}
              {open && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {o.proof_path && (
                    <button onClick={() => viewProof(o.proof_path!)} className="btn-outline">
                      Lihat bukti transfer
                    </button>
                  )}
                  <button disabled={busy === o.id} onClick={() => confirmOrder(o)} className="btn-primary">
                    Konfirmasi Lunas
                  </button>
                  <button disabled={busy === o.id} onClick={() => rejectOrder(o)} className="btn-danger">
                    Tolak / minta kirim ulang
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
