import { getCurrentUser, getPackages } from "@/lib/data";
import type { Template } from "@/lib/types";
import { CreateForm } from "./create-form";

export default async function BuatPage({ searchParams }: { searchParams: Promise<{ paket?: string; template?: string }> }) {
  const { paket, template } = await searchParams;
  const { supabase } = await getCurrentUser();
  const packages = await getPackages();
  const { data: templates } = await supabase.from("templates").select("*").eq("is_active", true).order("sort");

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-serif text-2xl">Buat Undangan</h1>
      <p className="text-sm text-stone-600">Pilih jenis acara, paket, dan template. Semua bisa diubah selama masih draft.</p>
      <CreateForm packages={packages} templates={(templates ?? []) as Template[]} defaultPackage={paket} defaultTemplate={template} />
    </div>
  );
}
