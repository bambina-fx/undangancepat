import { createClient } from "@/lib/supabase/server";
import type { Package } from "@/lib/types";
import { PackagesEditor } from "./packages-editor";

export default async function AdminPackagesPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("packages").select("*").order("sort");
  return (
    <div>
      <h1 className="font-serif text-2xl">Paket & Harga</h1>
      <p className="text-sm text-stone-600">Perubahan berlaku untuk order baru. Order yang sudah dibuat tetap memakai harga lama.</p>
      <PackagesEditor packages={(data ?? []) as Package[]} />
    </div>
  );
}
