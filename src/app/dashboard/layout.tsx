import { redirect } from "next/navigation";
import { AccountMenu } from "@/components/account-menu";
import { Logo } from "@/components/logo";
import { WhatsAppHelp } from "@/components/whatsapp-help";
import { getCurrentUser } from "@/lib/data";
import { signOut } from "../(auth)/actions";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/masuk");

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
          <Logo href="/dashboard" />
          <AccountMenu
            name={profile?.full_name ?? ""}
            email={user.email ?? ""}
            isAdmin={profile?.role === "admin"}
            signOut={signOut}
          />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
      <WhatsAppHelp raised />
    </div>
  );
}
