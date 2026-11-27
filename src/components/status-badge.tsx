import { daysLeft } from "@/lib/utils";

export function InvitationStatus({ status, expiresAt }: { status: string; expiresAt: string | null }) {
  if (status === "draft") return <Badge tone="stone">Draft</Badge>;
  if (status === "disabled") return <Badge tone="red">Dinonaktifkan</Badge>;
  const left = daysLeft(expiresAt);
  if (left !== null && left <= 0) return <Badge tone="red">Kedaluwarsa</Badge>;
  return <Badge tone="green">Aktif · {left} hari lagi</Badge>;
}

export function Badge({ tone, children }: { tone: "stone" | "green" | "red" | "amber" | "blue"; children: React.ReactNode }) {
  const cls = {
    stone: "bg-stone-100 text-stone-700",
    green: "bg-green-100 text-green-800",
    red: "bg-red-100 text-red-800",
    amber: "bg-amber-100 text-amber-800",
    blue: "bg-blue-100 text-blue-800",
  }[tone];
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

export function OrderStatusBadge({ status }: { status: string }) {
  const map: Record<string, ["stone" | "green" | "red" | "amber" | "blue", string]> = {
    waiting_payment: ["amber", "Menunggu Pembayaran"],
    waiting_verification: ["blue", "Menunggu Verifikasi"],
    paid: ["green", "Lunas"],
    cancelled: ["red", "Dibatalkan"],
  };
  const [tone, label] = map[status] ?? ["stone", status];
  return <Badge tone={tone}>{label}</Badge>;
}
