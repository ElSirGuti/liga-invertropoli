"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dbError } from "@/lib/actions/db-errors";
import { parseOrThrow } from "@/lib/actions/form-utils";
import type { MatchStatus } from "@/lib/types/database.types";

const matchSchema = z.object({
  season_id: z.string().uuid(),
  game_day_id: z.string().uuid().optional().nullable().or(z.literal("")),
  home_team_id: z.string().uuid(),
  away_team_id: z.string().uuid(),
  match_date: z.string().min(1),
  duration_minutes: z.coerce.number().int().min(1).default(90),
  venue: z.string().optional().nullable(),
});

export async function createMatch(formData: FormData) {
  const parsed = parseOrThrow(matchSchema, Object.fromEntries(formData));
  if (parsed.home_team_id === parsed.away_team_id) {
    throw new Error("El equipo local y visitante no pueden ser el mismo.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("matches")
    .insert({ ...parsed, game_day_id: parsed.game_day_id || null })
    .select("id")
    .single();
  if (error) throw dbError(error);

  revalidatePath("/admin/partidos");
  if (parsed.game_day_id) revalidatePath(`/admin/jornadas/${parsed.game_day_id}`);
  return data.id as string;
}

export async function updateMatchStatus(matchId: string, status: MatchStatus) {
  const supabase = await createClient();
  const { error } = await supabase.from("matches").update({ status }).eq("id", matchId);
  if (error) throw dbError(error);

  revalidatePath("/admin/partidos");
  revalidatePath(`/admin/partidos/${matchId}`);
  revalidatePath("/partidos");
}

export async function deleteMatch(matchId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("matches").delete().eq("id", matchId);
  if (error) throw dbError(error);

  revalidatePath("/admin/partidos");
  revalidatePath("/partidos");
}
