import { Logo } from "@/components/logo";
import { WhatsAppHelp } from "@/components/whatsapp-help";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <Logo className="mb-8" />
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        {children}
      </div>
      <WhatsAppHelp />
    </div>
  );
}
