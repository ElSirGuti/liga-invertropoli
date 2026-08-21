"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { dbError } from "@/lib/actions/db-errors";
import { emptyToNull, parseOrThrow } from "@/lib/actions/form-utils";

const seasonSchema = z.object({
  name: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Solo minúsculas, números y guiones."),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
  points_win: z.coerce.number().int().min(0).default(3),
  points_draw: z.coerce.number().int().min(0).default(1),
  points_loss: z.coerce.number().int().min(0).default(0),
});

function normalizeSlug(raw: Record<string, FormDataEntryValue>) {
  if (typeof raw.slug === "string" && raw.slug) raw.slug = slugify(raw.slug);
  return raw;
}

export async function createSeason(formData: FormData) {
  const raw = emptyToNull(normalizeSlug(Object.fromEntries(formData)), ["start_date", "end_date"]);
  const parsed = parseOrThrow(seasonSchema, raw);
  const supabase = await createClient();

  const { error } = await supabase.from("seasons").insert(parsed);
  if (error) throw dbError(error);

  revalidatePath("/admin/temporadas");
}

export async function updateSeason(seasonId: string, formData: FormData) {
  const raw = emptyToNull(normalizeSlug(Object.fromEntries(formData)), ["start_date", "end_date"]);
  const parsed = parseOrThrow(seasonSchema.partial(), raw);
  const supabase = await createClient();

  const { error } = await supabase.from("seasons").update(parsed).eq("id", seasonId);
  if (error) throw dbError(error);

  revalidatePath("/admin/temporadas");
  revalidatePath(`/admin/temporadas/${seasonId}`);
}

export async function setActiveSeason(seasonId: string) {
  const supabase = await createClient();

  // Solo puede haber una temporada activa (índice único parcial en la DB la protege igual).
  const { error: clearError } = await supabase
    .from("seasons")
    .update({ is_active: false })
    .eq("is_active", true);
  if (clearError) throw dbError(clearError);

  const { error } = await supabase.from("seasons").update({ is_active: true }).eq("id", seasonId);
  if (error) throw dbError(error);

  revalidatePath("/", "layout");
}

export async function addTeamToSeason(seasonId: string, teamId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("season_teams").insert({ season_id: seasonId, team_id: teamId });
  if (error) throw dbError(error);

  revalidatePath(`/admin/temporadas/${seasonId}`);
}

export async function removeTeamFromSeason(seasonId: string, teamId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("season_teams")
    .delete()
    .eq("season_id", seasonId)
    .eq("team_id", teamId);
  if (error) throw dbError(error);

  revalidatePath(`/admin/temporadas/${seasonId}`);
}

export async function setTeamRoster(
  seasonId: string,
  teamId: string,
  playerId: string,
  jerseyNumber: number | null,
  isCaptain: boolean
) {
  const supabase = await createClient();
  const { error } = await supabase.from("team_season_players").upsert(
    {
      season_id: seasonId,
      team_id: teamId,
      player_id: playerId,
      jersey_number: jerseyNumber,
      is_captain: isCaptain,
    },
    { onConflict: "season_id,player_id" }
  );
  if (error) throw dbError(error);

  revalidatePath(`/admin/temporadas/${seasonId}/roster`);
}

// Capitán por defecto del equipo para toda la temporada (se muestra en la ficha pública
// del equipo). Al designar uno nuevo se le saca la cinta al anterior del mismo equipo.
export async function setSeasonCaptain(seasonId: string, teamId: string, playerId: string) {
  const supabase = await createClient();

  const { error: clearError } = await supabase
    .from("team_season_players")
    .update({ is_captain: false })
    .eq("season_id", seasonId)
    .eq("team_id", teamId)
    .eq("is_captain", true);
  if (clearError) throw dbError(clearError);

  const { error } = await supabase
    .from("team_season_players")
    .update({ is_captain: true })
    .eq("season_id", seasonId)
    .eq("player_id", playerId);
  if (error) throw dbError(error);

  revalidatePath(`/admin/temporadas/${seasonId}/roster`);
  revalidatePath("/equipos");
}

export async function removeFromRoster(seasonId: string, playerId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("team_season_players")
    .delete()
    .eq("season_id", seasonId)
    .eq("player_id", playerId);
  if (error) throw dbError(error);

  revalidatePath(`/admin/temporadas/${seasonId}/roster`);
}
