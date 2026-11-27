import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { getCurrentUser } from "@/lib/data";

const NAV = [
  { href: "/admin", label: "Order" },
  { href: "/admin/undangan", label: "Undangan" },
  { href: "/admin/lagu", label: "Library Lagu" },
  { href: "/admin/paket", label: "Paket & Harga" },
  { href: "/admin/pengaturan", label: "Pengaturan" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/masuk?next=/admin");
  if (profile?.role !== "admin") notFound();

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3"><Logo href="/admin" /><span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-medium text-white">Admin</span></div>
          <Link href="/dashboard" className="btn-outline">Ke Dashboard</Link>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap px-3 py-2.5 text-sm text-stone-600 hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
