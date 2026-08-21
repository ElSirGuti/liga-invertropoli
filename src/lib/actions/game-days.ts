"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dbError } from "@/lib/actions/db-errors";
import { emptyToNull, parseOrThrow, uuidLike } from "@/lib/actions/form-utils";

const gameDaySchema = z.object({
  season_id: uuidLike,
  date: z.string().min(1),
  venue: z.string().optional().nullable(),
  start_time: z.string().optional().nullable(),
  end_time: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function createGameDay(formData: FormData) {
  const raw = emptyToNull(Object.fromEntries(formData), ["start_time", "end_time"]);
  const parsed = parseOrThrow(gameDaySchema, raw);
  const supabase = await createClient();

  const { data, error } = await supabase.from("game_days").insert(parsed).select("id").single();
  if (error) throw dbError(error);

  revalidatePath("/admin/jornadas");
  return data.id as string;
}

export async function updateGameDay(gameDayId: string, formData: FormData) {
  const raw = emptyToNull(Object.fromEntries(formData), ["start_time", "end_time"]);
  const parsed = parseOrThrow(gameDaySchema.partial(), raw);
  const supabase = await createClient();

  const { error } = await supabase.from("game_days").update(parsed).eq("id", gameDayId);
  if (error) throw dbError(error);

  revalidatePath("/admin/jornadas");
  revalidatePath(`/admin/jornadas/${gameDayId}`);
}

export async function deleteGameDay(gameDayId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("game_days").delete().eq("id", gameDayId);
  if (error) throw dbError(error);

  revalidatePath("/admin/jornadas");
}
