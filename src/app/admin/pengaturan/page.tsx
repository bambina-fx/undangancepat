import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "./settings-form";

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("settings").select("*");
  const map = Object.fromEntries((data ?? []).map((s) => [s.key, s.value]));
  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-2xl">Pengaturan</h1>
      <SettingsForm
        initial={{
          admin_whatsapp: (map.admin_whatsapp as string) ?? "",
          bank_accounts: (map.bank_accounts as { bank: string; number: string; holder: string }[]) ?? [],
          revision_price: (map.revision_price as number) ?? 5000,
          extension_price: (map.extension_price as number | null) ?? null,
          extension_days: (map.extension_days as number) ?? 30,
        }}
      />
    </div>
  );
}
