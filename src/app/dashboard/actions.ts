"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { friendlyError, randomSuffix } from "@/lib/utils";

const ev = (label: string, start: string, end: string) => ({
  label, date: "", time_start: start, time_end: end, timezone: "Asia/Jakarta", venue: "", address: "", maps_url: "",
});

const DEFAULT_EVENTS = {
  wedding: [ev("Akad Nikah", "08:00", "10:00"), ev("Resepsi", "11:00", "14:00")],
  birthday: [ev("Pesta Ulang Tahun", "15:00", "18:00")],
  family: [ev("Acara Keluarga", "10:00", "14:00")],
  business: [ev("Acara", "09:00", "12:00")],
};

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
      data: { events: DEFAULT_EVENTS[parsed.data.event_type] },
    })
    .select("id")
    .single();

  if (error) return { error: friendlyError(error.message) };
  redirect(`/dashboard/undangan/${data.id}`);
}
