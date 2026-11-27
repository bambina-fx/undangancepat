import { InvitationStatus } from "@/components/status-badge";
import { EVENT_LABEL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { Invitation } from "@/lib/types";
import { formatDateTimeId } from "@/lib/utils";
import { ToggleInvitation } from "./toggle";

export default async function AdminInvitationsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("invitations")
    .select("*, profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(300);
  const list = (data ?? []) as (Invitation & { profiles: { full_name: string } | null })[];

  return (
    <div>
      <h1 className="font-serif text-2xl">Semua Undangan</h1>
      <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-stone-500">
            <tr>
              <th className="px-4 py-2 font-medium">Undangan</th>
              <th className="px-4 py-2 font-medium">Pemilik</th>
              <th className="px-4 py-2 font-medium">Paket</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Berakhir</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {list.map((inv) => {
              const n = inv.data?.names ?? {};
              return (
                <tr key={inv.id}>
                  <td className="px-4 py-2">
                    <a href={`/u/${inv.slug}`} target="_blank" className="font-medium text-brand">
                      {n.groom || n.bride ? `${n.groom ?? ""} & ${n.bride ?? ""}` : inv.slug}
                    </a>
                    <p className="text-xs text-stone-500">{EVENT_LABEL[inv.event_type]}</p>
                  </td>
                  <td className="px-4 py-2">{inv.profiles?.full_name}</td>
                  <td className="px-4 py-2 capitalize">{inv.package_code}</td>
                  <td className="px-4 py-2"><InvitationStatus status={inv.status} expiresAt={inv.expires_at} /></td>
                  <td className="px-4 py-2 text-stone-500">{formatDateTimeId(inv.expires_at)}</td>
                  <td className="px-4 py-2">
                    {inv.status !== "draft" && <ToggleInvitation id={inv.id} status={inv.status} />}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
