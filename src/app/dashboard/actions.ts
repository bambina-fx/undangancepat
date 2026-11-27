"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { friendlyError, randomSuffix } from "@/lib/utils";

export type CreateState = { error?: string } | undefined;

const schema = z.object({
  event_type: z.enum(["wedding", "birthday", "family", "business"]),
  package_code: z.enum(["basic", "standar", "premium", "platinum"]),
  template_id: z.string().uuid("Pilih template."),
});

export async function createInvitation(_: CreateState, formData: FormData): Promise<CreateState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data, error } = await supabase
    .from("invitations")
    .insert({
      ...parsed.data,
      owner_id: user.id,
      slug: `undangan-${randomSuffix(6)}`,
      data: {
        events: [
          { label: "Akad Nikah", date: "", time_start: "08:00", time_end: "10:00", timezone: "Asia/Jakarta", venue: "", address: "", maps_url: "" },
          { label: "Resepsi", date: "", time_start: "11:00", time_end: "14:00", timezone: "Asia/Jakarta", venue: "", address: "", maps_url: "" },
        ],
      },
    })
    .select("id")
    .single();

  if (error) return { error: friendlyError(error.message) };
  redirect(`/dashboard/undangan/${data.id}`);
}
