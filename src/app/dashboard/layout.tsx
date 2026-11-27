import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/data";
import { signOut } from "../(auth)/actions";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/masuk");

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <Link href="/dashboard" className="font-serif text-xl font-semibold text-brand">
            Undangan<span className="text-ink">Kita</span>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            {profile?.role === "admin" && (
              <Link href="/admin" className="btn-outline">Panel Admin</Link>
            )}
            <span className="hidden text-stone-600 sm:inline">{profile?.full_name || user.email}</span>
            <form action={signOut}>
              <button className="btn-outline">Keluar</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
