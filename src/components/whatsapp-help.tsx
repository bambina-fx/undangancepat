import { getSetting } from "@/lib/data";
import { WhatsAppHelpWidget } from "./whatsapp-help-widget";

/** Tombol bantuan WhatsApp. Nomor diambil dari Panel Admin → Pengaturan → WhatsApp admin. */
export async function WhatsAppHelp({ raised = false }: { raised?: boolean }) {
  let phone = "";
  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) phone = await getSetting<string>("admin_whatsapp", "");
  } catch {
    phone = "";
  }
  return <WhatsAppHelpWidget phone={String(phone).replace(/\D/g, "")} raised={raised} />;
}
