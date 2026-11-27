"use client";

import { useRouter } from "next/navigation";
import { useDialog } from "@/components/dialog";
import { createClient } from "@/lib/supabase/client";

export function ToggleInvitation({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const dialog = useDialog();
  async function toggle() {
    const next = status === "disabled" ? "active" : "disabled";
    if (next === "disabled" && !(await dialog.confirm({ title: "Nonaktifkan undangan?", message: "Tamu tidak bisa membuka undangan ini sampai diaktifkan lagi.", confirmText: "Nonaktifkan", danger: true }))) return;
    await createClient().from("invitations").update({ status: next }).eq("id", id);
    router.refresh();
  }
  return (
    <button onClick={toggle} className={status === "disabled" ? "btn-outline" : "btn-danger"}>
      {status === "disabled" ? "Aktifkan" : "Nonaktifkan"}
    </button>
  );
}
