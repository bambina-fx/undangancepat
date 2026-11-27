import { createClient } from "@/lib/supabase/server";
import { rupiah } from "@/lib/utils";
import { OrdersTable, type AdminOrder } from "./orders-table";

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  await supabase.rpc("cancel_stale_orders");

  const { data } = await supabase
    .from("orders")
    .select("*, profiles!orders_user_id_fkey(full_name, whatsapp), invitations(slug, package_code, data, event_type)")
    .order("created_at", { ascending: false })
    .limit(300);
  const orders = (data ?? []) as AdminOrder[];

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(startOfDay.getFullYear(), startOfDay.getMonth(), 1);
  const paid = orders.filter((o) => o.status === "paid" && o.confirmed_at);
  const sum = (from: Date) =>
    paid.filter((o) => new Date(o.confirmed_at!) >= from).reduce((s, o) => s + o.amount, 0);

  const { count: activeCount } = await supabase
    .from("invitations")
    .select("id", { count: "exact", head: true })
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString());

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Menunggu verifikasi" value={String(orders.filter((o) => o.status === "waiting_verification").length)} />
        <Stat label="Menunggu pembayaran" value={String(orders.filter((o) => o.status === "waiting_payment").length)} />
        <Stat label="Pendapatan hari ini" value={rupiah(sum(startOfDay))} />
        <Stat label="Pendapatan bulan ini" value={rupiah(sum(startOfMonth))} />
      </div>
      <p className="mt-2 text-sm text-stone-500">Undangan aktif: {activeCount ?? 0}</p>
      <OrdersTable orders={orders} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <p className="text-xs text-stone-500">{label}</p>
      <p className="mt-1 font-serif text-2xl">{value}</p>
    </div>
  );
}
