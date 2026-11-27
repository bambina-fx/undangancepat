"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function ToggleInvitation({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  async function toggle() {
    const next = status === "disabled" ? "active" : "disabled";
    if (next === "disabled" && !confirm("Nonaktifkan undangan ini? Tamu tidak bisa membukanya.")) return;
    await createClient().from("invitations").update({ status: next }).eq("id", id);
    router.refresh();
  }
  return (
    <button onClick={toggle} className={status === "disabled" ? "btn-outline" : "btn-danger"}>
      {status === "disabled" ? "Aktifkan" : "Nonaktifkan"}
    </button>
  );
}
