"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dbError } from "@/lib/actions/db-errors";
import { parseOrThrow } from "@/lib/actions/form-utils";

const eventSchema = z
  .object({
    match_id: z.string().uuid(),
    season_id: z.string().uuid(),
    type: z.enum(["goal", "own_goal", "yellow_card", "red_card"]),
    team_id: z.string().uuid(),
    player_id: z.string().uuid().optional().nullable(),
    assist_player_id: z.string().uuid().optional().nullable(),
    minute: z.coerce.number().int().min(0).optional().nullable(),
    is_penalty: z.coerce.boolean().default(false),
  })
  .refine((v) => v.type !== "goal" || !v.assist_player_id || v.assist_player_id !== v.player_id, {
    message: "El asistidor no puede ser el mismo jugador que anota.",
  })
  .refine((v) => !v.is_penalty || v.type === "goal", {
    message: "Solo un gol puede marcarse como penal.",
  });

// Nota: el gol/autogol/tarjeta se acredita al jugador y equipo tal cual jugó ESE partido
// (match_participants.team_id), que puede diferir de su equipo de temporada si estaba prestado.
export async function addMatchEvent(formData: FormData) {
  const raw = Object.fromEntries(formData);
  const parsed = parseOrThrow(eventSchema, {
    ...raw,
    assist_player_id: raw.assist_player_id || null,
    minute: raw.minute || null,
  });

  const supabase = await createClient();
  const { error } = await supabase.from("match_events").insert(parsed);
  if (error) throw dbError(error);

  revalidatePath(`/admin/partidos/${parsed.match_id}`);
  revalidatePath("/jugadores");
  revalidatePath("/tabla");
}

export async function deleteMatchEvent(eventId: string, matchId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("match_events").delete().eq("id", eventId);
  if (error) throw dbError(error);

  revalidatePath(`/admin/partidos/${matchId}`);
  revalidatePath("/jugadores");
  revalidatePath("/tabla");
}
